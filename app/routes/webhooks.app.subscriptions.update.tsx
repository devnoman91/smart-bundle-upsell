import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload } = await authenticate.webhook(request);


  // The webhook payload contains subscription information
  // Example payload structure:
  // {
  //   "id": "gid://shopify/AppSubscription/123",
  //   "name": "scale_koala",
  //   "status": "active",
  //   "trialDays": 14,
  //   "returnUrl": "...",
  //   "createdAt": "2026-02-26T...",
  //   "updatedAt": "2026-02-26T...",
  //   "billingOn": "2026-03-12T..."
  // }

  if (!payload) {
    return new Response("No payload received", { status: 400 });
  }

  try {
    const appSubscription = payload;

    // Upsert subscription into database
    await prisma.subscription.upsert({
      where: { shop },
      create: {
        shop,
        planName: appSubscription.name || "free",
        status: appSubscription.status || "active",
        trialEndsAt: appSubscription.trialEndsAt
          ? new Date(appSubscription.trialEndsAt)
          : null,
        billingOn: appSubscription.billingOn
          ? new Date(appSubscription.billingOn)
          : null,
      },
      update: {
        planName: appSubscription.name || "free",
        status: appSubscription.status || "active",
        trialEndsAt: appSubscription.trialEndsAt
          ? new Date(appSubscription.trialEndsAt)
          : null,
        billingOn: appSubscription.billingOn
          ? new Date(appSubscription.billingOn)
          : null,
      },
    });

  } catch (error) {
    console.error(`Error processing subscription webhook for ${shop}:`, error);
    return new Response("Error processing webhook", { status: 500 });
  }

  return new Response();
};
