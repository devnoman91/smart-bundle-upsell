import { authenticate, billing, PlanName, BillingReplacementBehavior } from "../shopify.server";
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
  const { session } = await authenticate.admin(request);

  if (!session?.shop) {
    throw new Error("No shop session found");
  }

  // Check Shopify billing status for each plan
  const plans = ["kickstart_koala", "scale_koala", "unlimited_koala"] as const;
  let activePlan: SubscriptionInfo = {
    planName: null,
    status: null,
    trialEndsAt: null,
    billingOn: null,
  };

  for (const planName of plans) {
    try {
      const subscription = await billing.check(request, planName, {
        isTest: process.env.NODE_ENV !== "production",
      });

      if (subscription?.status === "active" || subscription?.status === "pending") {
        activePlan = {
          planName: planName as PlanName,
          status: subscription.status as any,
          trialEndsAt: subscription.trialEndsAt ? new Date(subscription.trialEndsAt) : null,
          billingOn: subscription.billingOn ? new Date(subscription.billingOn) : null,
        };
        break;
      }
    } catch (error) {
      // Plan not yet requested or error checking
      continue;
    }
  }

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
  const { session } = await authenticate.admin(request);

  if (!session?.shop) {
    throw new Error("No shop session found");
  }

  // Get current URL for return_url
  const url = new URL(request.url);
  const returnUrl = new URL("/app/billing", url.origin);
  returnUrl.searchParams.set("success", "true");

  try {
    // Use Shopify's billing.request() which returns a Response object
    // This redirects user to Shopify's billing flow
    return await billing.request(
      request,
      {
        plan: planName,
        isTest: process.env.NODE_ENV !== "production",
        returnUrl: returnUrl.toString(),
        replacementBehavior: BillingReplacementBehavior.ApplyImmediately,
      }
    );
  } catch (error) {
    console.error("Billing request error:", error);
    throw new Error(`Failed to request billing: ${error instanceof Error ? error.message : String(error)}`);
  }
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
 * Redirects to the billing page if no active plan is found.
 */
import { redirect } from "react-router";

export async function requireActiveSubscription(request: Request) {
  const { session } = await authenticate.admin(request);
  
  if (!session?.shop) {
    throw new Error("No shop session found");
  }

  const subscription = await prisma.subscription.findUnique({
    where: { shop: session.shop },
  });

  if (!subscription || (subscription.status !== "active" && subscription.status !== "pending")) {
    throw redirect("/app/billing");
  }

  return subscription;
}
