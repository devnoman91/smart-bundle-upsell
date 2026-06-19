import { authenticate, PlanName } from "../shopify.server";
import prisma from "../db.server";
import { redirect } from "react-router";

export interface SubscriptionInfo {
  planName: PlanName | null;
  status: "active" | "pending" | "declined" | "expired" | "frozen" | "paused" | null;
  trialEndsAt: Date | null;
  billingOn: Date | null;
  subscriptionId?: string | null;
  billingUnavailable?: boolean;
}

const ACTIVE_SUBSCRIPTIONS_QUERY = `#graphql
  query GetActiveSubscriptions {
    currentAppInstallation {
      activeSubscriptions {
        id
        name
        status
        trialDays
        createdAt
        currentPeriodEnd
      }
    }
  }
`;

const CANCEL_SUBSCRIPTION_MUTATION = `#graphql
  mutation CancelSubscription($id: ID!) {
    appSubscriptionCancel(id: $id) {
      appSubscription {
        id
        status
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const VALID_PLANS = ["kickstart", "scale", "unlimited"] as const;

/**
 * Get the current plan for the shop via direct GraphQL query.
 * Uses activeSubscriptions sorted by createdAt DESC so plan switches
 * always reflect the newest subscription, not the oldest active one.
 */
const IS_TEST = process.env.NODE_ENV !== "production";

export async function getCurrentPlan(request: Request): Promise<SubscriptionInfo> {
  const { session, admin, billing } = await authenticate.admin(request);

  if (!session?.shop) {
    throw new Error("No shop session found");
  }

  let billingUnavailable = false;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (billing as any).check({ plan: "kickstart", isTest: IS_TEST });
  } catch (err: any) {
    const msg: string = err?.message || JSON.stringify(err?.errorData || "");
    if (msg.includes("public distribution")) billingUnavailable = true;
  }

  let activePlan: SubscriptionInfo = {
    planName: null,
    status: null,
    trialEndsAt: null,
    billingOn: null,
    subscriptionId: null,
    billingUnavailable,
  };

  try {
    const response = await admin.graphql(ACTIVE_SUBSCRIPTIONS_QUERY);
    const data = await response.json();

    const subscriptions: any[] =
      data.data?.currentAppInstallation?.activeSubscriptions ?? [];

    // Sort newest first so a plan switch always surfaces the latest subscription
    const sorted = [...subscriptions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const match = sorted.find(
      (sub) =>
        VALID_PLANS.includes(sub.name?.toLowerCase() as any) &&
        (sub.status === "ACTIVE" || sub.status === "PENDING")
    );

    if (match) {
      let trialEndsAt: Date | null = null;
      if (match.createdAt && match.trialDays) {
        const created = new Date(match.createdAt);
        trialEndsAt = new Date(
          created.getTime() + match.trialDays * 24 * 60 * 60 * 1000
        );
      }

      activePlan = {
        planName: match.name.toLowerCase() as PlanName,
        status: match.status.toLowerCase() as any,
        trialEndsAt,
        billingOn: match.currentPeriodEnd ? new Date(match.currentPeriodEnd) : null,
        subscriptionId: match.id,
        billingUnavailable,
      };
    }
  } catch (error) {
    console.error("[getCurrentPlan] GraphQL error:", error);
  }

  await prisma.subscription.upsert({
    where: { shop: session.shop },
    create: {
      shop: session.shop,
      planName: activePlan.planName || "free",
      status: activePlan.status || "inactive",
      trialEndsAt: activePlan.trialEndsAt,
      billingOn: activePlan.billingOn,
    },
    update: {
      planName: activePlan.planName || "free",
      status: activePlan.status || "inactive",
      trialEndsAt: activePlan.trialEndsAt,
      billingOn: activePlan.billingOn,
    },
  });

  return activePlan;
}

/**
 * Request a plan subscription from Shopify.
 * billing.request() issues a redirect — do not wrap in try/catch.
 */
export async function requestPlan(
  request: Request,
  planName: PlanName
): Promise<Response> {
  const { session, billing } = await authenticate.admin(request);

  if (!session?.shop) {
    throw new Error("No shop session found");
  }

  const shopName = session.shop.replace(".myshopify.com", "");
  const returnUrl = `https://admin.shopify.com/store/${shopName}/apps/smart-bundle-upsell-3/app/billing?subscribed=1`;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return await (billing as any).request({ plan: planName, isTest: IS_TEST, returnUrl });
  } catch (err: any) {
    if (err instanceof Response) throw err;
    const msg: string = err?.message || JSON.stringify(err?.errorData || "");
    if (msg.includes("public distribution")) throw new Error("BILLING_UNAVAILABLE");
    throw err;
  }
}

/**
 * Cancel the current plan via Shopify's appSubscriptionCancel mutation.
 */
export async function cancelPlan(request: Request): Promise<void> {
  const { session, admin } = await authenticate.admin(request);

  if (!session?.shop) {
    throw new Error("No shop session found");
  }

  // Get the live subscription ID from Shopify
  const response = await admin.graphql(ACTIVE_SUBSCRIPTIONS_QUERY);
  const data = await response.json();
  const subscriptions: any[] =
    data.data?.currentAppInstallation?.activeSubscriptions ?? [];

  const activeSub = subscriptions.find(
    (sub) =>
      VALID_PLANS.includes(sub.name?.toLowerCase() as any) &&
      (sub.status === "ACTIVE" || sub.status === "PENDING")
  );

  if (!activeSub) {
    throw new Error("No active subscription to cancel");
  }

  const cancelResponse = await admin.graphql(CANCEL_SUBSCRIPTION_MUTATION, {
    variables: { id: activeSub.id },
  });
  const cancelData = await cancelResponse.json();

  const userErrors = cancelData.data?.appSubscriptionCancel?.userErrors ?? [];
  if (userErrors.length > 0) {
    const msg = userErrors.map((e: any) => e.message).join("; ");
    throw new Error(`Failed to cancel subscription: ${msg}`);
  }

  await prisma.subscription.update({
    where: { shop: session.shop },
    data: { status: "cancelled", planName: "free" },
  });
}

/**
 * Ensures the shop has an active subscription (DB-backed check).
 * Redirects to billing if not subscribed.
 */
export async function requireActiveSubscription(shop: string) {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { shop },
    });

    if (!subscription) {
      throw redirect("/app/billing");
    }

    if (subscription.status !== "active" && subscription.status !== "pending") {
      throw redirect("/app/billing");
    }

    return subscription;
  } catch (error) {
    if (error instanceof Response) {
      throw error;
    }
    throw redirect("/app/billing");
  }
}
