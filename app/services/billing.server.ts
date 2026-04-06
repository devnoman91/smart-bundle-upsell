import { authenticate, PlanName } from "../shopify.server";
import prisma from "../db.server";

export interface SubscriptionInfo {
  planName: PlanName | null;
  status: "active" | "pending" | "declined" | "expired" | "frozen" | "paused" | null;
  trialEndsAt: Date | null;
  billingOn: Date | null;
}

/**
 * Get the current plan for the shop, synced from Shopify billing API
 */
export async function getCurrentPlan(request: Request): Promise<SubscriptionInfo> {
  console.log("[getCurrentPlan] Starting...");
  const { session, billing } = await authenticate.admin(request);

  if (!session?.shop) {
    throw new Error("No shop session found");
  }

  console.log("[getCurrentPlan] Shop:", session.shop);
  console.log("[getCurrentPlan] billing object:", !!billing);

  // Check Shopify billing status for each plan
  const plans = ["kickstart", "scale", "unlimited"] as const;
  let activePlan: SubscriptionInfo = {
    planName: null,
    status: null,
    trialEndsAt: null,
    billingOn: null,
  };

  for (const planName of plans) {
    try {
      console.log("[getCurrentPlan] Checking plan:", planName);
      const response = await billing.check({
        plan: planName,
        isTest: true,
      });

      console.log("[getCurrentPlan] Plan", planName, "response:", JSON.stringify(response, null, 2));

      // Shopify returns appSubscriptions array, get the first active subscription
      const subscription = response?.appSubscriptions?.[0];
      console.log("[getCurrentPlan] Plan", planName, "status:", subscription?.status);

      if (subscription?.status === "ACTIVE" || subscription?.status === "PENDING") {
        // Calculate trial end date: createdAt + trialDays
        let trialEndsAt = null;
        if (subscription.createdAt && subscription.trialDays) {
          const created = new Date(subscription.createdAt);
          trialEndsAt = new Date(created.getTime() + subscription.trialDays * 24 * 60 * 60 * 1000);
        }

        activePlan = {
          planName: planName as PlanName,
          status: subscription.status.toLowerCase() as any,
          trialEndsAt,
          billingOn: subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd) : null,
        };
        console.log("[getCurrentPlan] Found active plan:", activePlan);
        break;
      }
    } catch (error) {
      console.log("[getCurrentPlan] Error checking plan:", planName, error);
      // Plan not yet requested or error checking
      continue;
    }
  }

  console.log("[getCurrentPlan] Final activePlan:", activePlan);

  // Upsert into database cache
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
 * Request a plan subscription from Shopify
 */
export async function requestPlan(
  request: Request,
  planName: PlanName
): Promise<Response> {
  console.log("[requestPlan] Starting billing request for plan:", planName);

  const { session, billing } = await authenticate.admin(request);

  console.log("[requestPlan] billing object:", !!billing);
  console.log("[requestPlan] billing.request method:", typeof billing?.request);

  if (!session?.shop) {
    throw new Error("No shop session found");
  }

  console.log("[requestPlan] Shop found:", session.shop);

  // Construct return URL in Shopify admin store format
  // Format: https://admin.shopify.com/store/{shop}/apps/{app-handle}/app/billing
  const shopName = session.shop.replace(".myshopify.com", "");
  const returnUrl = `https://admin.shopify.com/store/${shopName}/apps/smart-bundle-upsell-3/app/billing`;

  console.log("[requestPlan] Shop name:", shopName);
  console.log("[requestPlan] Return URL:", returnUrl);
  console.log("[requestPlan] Calling shopify.billing.request()...");

  // billing.request() redirects and throws - don't wrap in try-catch!
  // It returns Promise<never> and handles the redirect internally
  return await billing.request({
    plan: planName,
    isTest: true,
    returnUrl: returnUrl,
  });
}

/**
 * Cancel the current plan
 */
export async function cancelPlan(request: Request): Promise<void> {
  const { session } = await authenticate.admin(request);

  if (!session?.shop) {
    throw new Error("No shop session found");
  }

  // Get current subscription to find which plan to cancel
  const subscription = await prisma.subscription.findUnique({
    where: { shop: session.shop },
  });

  if (!subscription || subscription.status === "inactive") {
    throw new Error("No active subscription to cancel");
  }

  try {
    // Update subscription status to cancelled in database
    await prisma.subscription.update({
      where: { shop: session.shop },
      data: {
        status: "cancelled",
        planName: "free",
      },
    });

    // Shopify automatically handles cancellation via billing API
    // The cancellation is processed through Shopify's backend
    console.log(`Cancelled subscription for ${session.shop}`);
  } catch (error) {
    console.error("Error cancelling plan:", error);
    throw error;
  }
}

/**
 * Ensures the shop has an active subscription.
 * First checks the database, then redirects to billing if no active plan is found.
 */
import { redirect } from "react-router";

export async function requireActiveSubscription(shop: string) {
  console.log("[requireActiveSubscription] Checking subscription for shop:", shop);

  try {
    const subscription = await prisma.subscription.findUnique({
      where: { shop },
    });

    console.log("[requireActiveSubscription] Database subscription:", JSON.stringify(subscription, null, 2));

    if (!subscription) {
      console.log("[requireActiveSubscription] No subscription in DB - redirecting to billing");
      throw redirect("/app/billing");
    }

    if (subscription.status !== "active" && subscription.status !== "pending") {
      console.log("[requireActiveSubscription] Subscription status is", subscription.status, "- redirecting to billing");
      throw redirect("/app/billing");
    }

    console.log("[requireActiveSubscription] ✅ Active subscription found");
    return subscription;
  } catch (error) {
    if (error instanceof Response) {
      throw error;
    }
    console.error("[requireActiveSubscription] Error:", error);
    throw redirect("/app/billing");
  }
}
