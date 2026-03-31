import "@shopify/shopify-app-react-router/adapters/node";
import {
  ApiVersion,
  AppDistribution,
  shopifyApp,
  BillingInterval,
  BillingReplacementBehavior,
} from "@shopify/shopify-app-react-router/server";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import prisma from "./db.server";

// Plan name constants
export const PLAN_KICKSTART = "kickstart";
export const PLAN_SCALE = "scale";
export const PLAN_UNLIMITED = "unlimited";

export type PlanName = typeof PLAN_KICKSTART | typeof PLAN_SCALE | typeof PLAN_UNLIMITED;

const shopify = shopifyApp({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "",
  apiVersion: ApiVersion.October25,
  scopes: process.env.SCOPES?.split(","),
  appUrl: process.env.SHOPIFY_APP_URL || "",
  authPathPrefix: "/auth",
  sessionStorage: new PrismaSessionStorage(prisma),
  distribution: AppDistribution.AppStore,
  future: {
    expiringOfflineAccessTokens: false,
  },
  billing: {
    "kickstart": {
      amount: 5.0,
      currencyCode: "USD",
      interval: BillingInterval.Every30Days,
      trialDays: 14,
      lineItems: [
        {
          quantity: 1,
          pricing: {
            amount: 5.0,
          },
        },
      ],
    },
    "scale": {
      amount: 10.0,
      currencyCode: "USD",
      interval: BillingInterval.Every30Days,
      trialDays: 14,
      lineItems: [
        {
          quantity: 1,
          pricing: {
            amount: 10.0,
          },
        },
      ],
    },
    "unlimited": {
      amount: 15.0,
      currencyCode: "USD",
      interval: BillingInterval.Every30Days,
      trialDays: 14,
      lineItems: [
        {
          quantity: 1,
          pricing: {
            amount: 15.0,
          },
        },
      ],
    },
  },
  ...(process.env.SHOP_CUSTOM_DOMAIN
    ? { customShopDomains: [process.env.SHOP_CUSTOM_DOMAIN] }
    : {}),
});

export default shopify;
export { BillingInterval, BillingReplacementBehavior };
export const apiVersion = ApiVersion.October25;
export const addDocumentResponseHeaders = shopify.addDocumentResponseHeaders;
export const authenticate = shopify.authenticate;
export const unauthenticated = shopify.unauthenticated;
export const login = shopify.login;
export const registerWebhooks = shopify.registerWebhooks;
export const sessionStorage = shopify.sessionStorage;
