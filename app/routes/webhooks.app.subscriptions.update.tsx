import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  console.log("[WEBHOOK START] app.subscriptions.update webhook received");
  console.log("[WEBHOOK] Request headers:", request.headers);

  const { shop, topic, payload } = await authenticate.webhook(request);

  console.log("[WEBHOOK] Authenticated webhook");
  console.log("[WEBHOOK] Shop:", shop);
  console.log("[WEBHOOK] Topic:", topic);
  console.log("[WEBHOOK] Payload:", JSON.stringify(payload, null, 2));

  // The webhook payload contains subscription information
  // Example payload structure:
  // {
  //   "id": "gid://shopify/AppSubscription/123",
  //   "name": "kickstart",
  //   "status": "active",
  //   "trialDays": 7,
  //   "returnUrl": "...",
  //   "createdAt": "2026-02-26T...",
  //   "updatedAt": "2026-02-26T...",
  //   "trialEndsAt": "2026-04-09T...",
  //   "billingOn": "2026-04-09T..."
  // }

  if (!payload) {
    console.log("[Webhook] No payload received");
    return new Response("No payload received", { status: 400 });
  }

  try {
    const appSubscription = payload;

    console.log("[Webhook] Upserting subscription:", {
      shop,
      planName: appSubscription.name,
      status: appSubscription.status,
      trialEndsAt: appSubscription.trialEndsAt,
      billingOn: appSubscription.billingOn,
    });

    // Upsert subscription into database
    const result = await prisma.subscription.upsert({
      where: { shop },
      create: {
        shop,
        planName: appSubscription.name || "free",
        status: (appSubscription.status || "active").toLowerCase(),
        trialEndsAt: appSubscription.trialEndsAt
          ? new Date(appSubscription.trialEndsAt)
          : null,
        billingOn: appSubscription.billingOn
          ? new Date(appSubscription.billingOn)
          : null,
      },
      update: {
        planName: appSubscription.name || "free",
        status: (appSubscription.status || "active").toLowerCase(),
        trialEndsAt: appSubscription.trialEndsAt
          ? new Date(appSubscription.trialEndsAt)
          : null,
        billingOn: appSubscription.billingOn
          ? new Date(appSubscription.billingOn)
          : null,
      },
    });

    console.log("[Webhook] Subscription upserted:", result);

  } catch (error) {
    console.error(`[Webhook] Error processing subscription webhook for ${shop}:`, error);
    return new Response("Error processing webhook", { status: 500 });
  }

  return new Response();
};
