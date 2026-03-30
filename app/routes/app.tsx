import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";

import { authenticate } from "../shopify.server";
import { ensureBrandingDefinitions, migrateBrandingDefinitions, ensureAppSetup } from "../services/setup.server";
import prisma from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const hasShopParam = url.searchParams.has("shop");

  try {
    // Try to authenticate with Shopify
    const { admin, session } = await authenticate.admin(request);
    await migrateBrandingDefinitions(request, admin);

    if (!session?.shop || !session?.accessToken) {
      throw new Error("No session or shop found");
    }

    await ensureAppSetup(admin);

    const apiKey = process.env.SHOPIFY_API_KEY;
    if (!apiKey) {
      throw new Error("SHOPIFY_API_KEY not configured");
    }

    // Get current plan from Prisma cache
    let currentPlan = null;
    try {
      // TODO: Re-enable once Subscription model is created
      // const subscription = await prisma.subscription.findUnique({
      //   where: { shop: session.shop },
      // });
      // if (subscription) {
      //   currentPlan = subscription.planName;
      // }
    } catch (dbError) {
      console.warn("Error reading subscription from cache:", dbError);
    }

    return {
      apiKey,
      shop: session.shop,
      currentPlan,
    };
  } catch (error) {
    // If this is a Shopify redirect response (302), it means auth failed
    if (error instanceof Response && error.status === 302) {
      console.warn(
        "[APP LOADER] ⚠ Auth failed with 302 redirect (session may have expired)"
      );

      // For internal navigations without shop param, try to find existing session in DB
      if (!hasShopParam) {

        try {
          // Query database for existing sessions
          const sessions = await prisma.session.findMany({
            take: 1,
            orderBy: { id: "desc" },
          });


          if (sessions.length > 0) {
            const session = sessions[0];
            const apiKey = process.env.SHOPIFY_API_KEY;
            if (apiKey && session.shop) {
              return {
                apiKey,
                shop: session.shop,
                currentPlan: null,
              };
            }
          }
        } catch (dbError) {
          console.warn(
            "[APP LOADER] Fallback session lookup failed:",
            dbError instanceof Error ? dbError.message : String(dbError)
          );
        }
      }

      // If we get here, re-throw the auth error to redirect to login
      throw error;
    }

    // For other errors, log and re-throw
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[APP LOADER] ✗ Error:", msg);
    throw error;
  }
};

export default function App() {
  const { apiKey, currentPlan } = useLoaderData<typeof loader>();

  return (
    <AppProvider embedded apiKey={apiKey}>
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <s-app-nav>


          <s-link href="/app/bundles">My Bundles</s-link>
          <s-link href="/app/bundle-types">Bundle Types</s-link>
          <s-link href="/app/billing">
            Billing {currentPlan && currentPlan !== "free" ? `(${currentPlan.replace(/_/g, " ")})` : ""}
          </s-link>
          <s-link href="/app/settings">Settings</s-link>
          <s-link href="/app/help">Help & Support</s-link>
        </s-app-nav>
        <div style={{ flex: 1 }}>
          <Outlet />
        </div>
        <footer style={{ padding: "16px 20px", borderTop: "1px solid #e5e7eb", fontSize: "12px", color: "#666", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", gap: "20px", flexWrap: "wrap" }}>
            <a href="/app/help" style={{ color: "#2563eb", textDecoration: "none" }}>Help & Support</a>
            <a href="/app/privacy" style={{ color: "#2563eb", textDecoration: "none" }}>Privacy Policy</a>
            <a href="/app/terms" style={{ color: "#2563eb", textDecoration: "none" }}>Terms of Service</a>
          </div>
          <p style={{ margin: "8px 0 0 0" }}>Smart Bundle Upsell © 2026</p>
        </footer>
      </div>
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  const error = useRouteError();

  // Check if this is an auth redirect Response (302 to /auth/login)
  if (error instanceof Response && error.status === 302) {
    const location = error.headers.get("location");
    console.warn(
      "[ERROR BOUNDARY] Auth redirect detected:",
      location || "(no location)"
    );
    // Let the boundary handle the redirect properly
    return boundary.error(error);
  }

  const errorMsg = error instanceof Error ? error.message : String(error);
  console.error("[ERROR BOUNDARY] Route error:", errorMsg);
  return boundary.error(error);
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
