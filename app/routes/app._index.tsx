import React from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, Link } from "react-router";
import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";
import prisma from "../db.server";
import { useToast } from "../hooks/useToast";
import { ensureCartTransformEnabled } from "../utils/cart-transform.server";
import { migrateBrandingDefinitions } from "../services/setup.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session, admin } = await authenticate.admin(request);

  // Fetch published theme ID for app embed
  let themeId: string | null = null;
  if (admin) {
    try {
      const response = await admin.graphql(`
        query {
          themes(first: 1, roles: MAIN) {
            edges {
              node {
                id
                name
              }
            }
          }
        }
      `);
      const data = await response.json();
      if (data.data?.themes?.edges?.[0]?.node?.id) {
        // Extract numeric ID from "gid://shopify/Theme/123456789"
        themeId = data.data.themes.edges[0].node.id.split("/").pop() || null;
        console.log("[THEME] Successfully fetched theme ID:", themeId, "Theme name:", data.data.themes.edges[0].node.name);
      } else {
        console.warn("[THEME] No theme found in response:", data);
      }
    } catch (error) {
      console.warn("[THEME] Error fetching theme ID:", error instanceof Error ? error.message : error);
    }
  }

  // Ensure cart transform is enabled for this store
  if (admin) {
    try {
      await ensureCartTransformEnabled(admin);
    } catch (error) {
      console.warn("[Cart Transform] Error ensuring cart transform (non-critical):", error);
      // Continue anyway, cart transform is optional
    }
  }

  // Migrate branding definitions to latest schema
  try {
    await migrateBrandingDefinitions(request, admin);
  } catch (error) {
    console.warn("Warning: Failed to migrate branding definitions:", error);
  }

  let planInfo: any = null;
  try {
    if (session?.shop) {
      // TODO: Re-enable once Subscription model is created
      // const subscription = await prisma.subscription.findUnique({
      //   where: { shop: session.shop },
      // });
      // if (subscription) {
      //   planInfo = {
      //     planName: subscription.planName,
      //     status: subscription.status,
      //   };
      // }
    }
  } catch (error) {
    console.warn("Error reading subscription:", error);
  }

  return { planInfo, shop: session?.shop, themeId };
};

export default function Index() {
  const { planInfo, shop, themeId } = useLoaderData<typeof loader>();
  const { showSuccess, showError } = useToast();
  const [showNewFeature, setShowNewFeature] = React.useState(true);
  const [showYourPlan, setShowYourPlan] = React.useState(true);
  const [showOnboarding, setShowOnboarding] = React.useState(true);
  const [subscriptionLoaded, setSubscriptionLoaded] = React.useState(false);

  React.useEffect(() => {
    if (!subscriptionLoaded) {
      setSubscriptionLoaded(true);
      // TODO: Re-enable subscription check once billing is set up
      // if (planInfo === null) {
      //   showError("Could not load your subscription information. Please refresh the page.");
      // }
    }
  }, [planInfo, subscriptionLoaded, showError]);

  const cardStyle: React.CSSProperties = {
    background: "#fff",
    border: "1px solid #000",
    borderRadius: "8px",
    padding: "24px",
    marginBottom: "24px",
  };

  const buttonStyle: React.CSSProperties = {
    padding: "0px 12px",
    backgroundColor: "#000",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "400",
    textDecoration: "none",
    cursor: "pointer",
    transition: "background-color 0.2s",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    minHeight:"31px",
  };


  const closeButtonStyle: React.CSSProperties = {
    background: "#666",
    border: "none",
    fontSize: "10px",
    lineHeight:"1",
    cursor: "pointer",
    color: "white",
    padding: "0",
    width: "19px",
    height: "19px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background-color 0.2s",
  };

  return (
    <div  style={{ backgroundColor: "#fff", minHeight: "100vh" }}>
      <div style={{ padding: "40px 30px", minHeight: "100vh" , maxWidth: "914px", margin: "0 auto"}}>
      {/* Header */}
      <div style={{ marginBottom: "15px" }}>
        <h1 style={{ margin: "0", fontSize: "24px", fontWeight: "600", color: "#000" }}>
     Smart Bundle Upsell
        </h1>
      </div>

      {/* Onboarding Banner */}
      {showOnboarding && (
        <div style={{ ...cardStyle, backgroundColor: "#f9f9f9", }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "600", color: "#000" }}>
                  App Deployed Successfully!
                </h3>
              </div>
              <p style={{ color: "#333", fontSize: "14px", margin: "0 0 12px 0", lineHeight: "1.5" }}>
                Your Smart Bundle Upsell app is now live and active. The cart transform function will automatically activate bundle pricing when customers add bundles to their cart.
              </p>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <a
                  href={themeId ? `https://admin.shopify.com/store/${shop}/themes/${themeId}/editor?context=apps` : `https://admin.shopify.com/store/${shop}/themes`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={buttonStyle}
                  title={themeId ? "Go to theme editor" : "Open themes page to find your theme ID"}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = "#333";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = "#000";
                  }}
                >
                  {themeId ? "Add to Theme" : "Go to Themes"}
                </a>
                <a
                  href="/app/bundles"
                  style={buttonStyle}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = "#333";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = "#000";
                  }}
                >
                  Create Your First Bundle
                </a>
              </div>
            </div>
            <button
              onClick={() => setShowOnboarding(false)}
              style={closeButtonStyle}
              aria-label="Dismiss"
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "#444";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "#666";
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Two Column Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
        {/* New Feature Card */}
        {showNewFeature && (
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "400", color: "#000" }}>
                New Feature: Quantity Discounts!
              </h3>
              <button
                onClick={() => setShowNewFeature(false)}
                style={closeButtonStyle}
                aria-label="Dismiss"
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#444";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#666";
                }}
              >
                ✕
              </button>
            </div>
            <p style={{ color: "#555", fontSize: "14px", fontWeight: "300", marginBottom: "12px", margin: "0 0 12px 0" }}>
              We have just released quantity-based discounts, allowing you to offer tiered pricing that encourages customers to buy more units of your best-selling products.
            </p>
            <p style={{ color: "#555", fontSize: "14px", fontWeight: "300", marginBottom: "12px", margin: "0 0 12px 0" }}>
              Our goal is to help you boost your conversion rates. If you have any suggestions for new features, please reach out via the support channel in your Shopify account.
            </p>
            <p style={{ color: "#555", fontSize: "14px", margin: "0" }}>
              Stay tuned for more updates as we continue to build the most premium bundle experience for your store.
            </p>
          </div>
        )}

        {/* Your Plan Card */}
        {showYourPlan && (
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "500", color: "#000" }}>
                Your Plan
              </h3>
              <button
                onClick={() => setShowYourPlan(false)}
                style={closeButtonStyle}
                aria-label="Dismiss"
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#444";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#666";
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "#f0f0f0", borderRadius: "8px", padding: "16px" }}>
              <p style={{
                fontFamily: "'Jost'",
                fontWeight: "400",
                fontSize: "14px",
                lineHeight: "100%",
                letterSpacing: "0%",
                color: "#555",
                margin: "0"
              }}>Current Plan</p>
              <div style={{
                width: "46px",
                height: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#000",
                color: "white",
                borderRadius: "4px",
                fontFamily: "'Jost'",
                fontWeight: "500",
                fontSize: "12px",
                lineHeight: "100%",
                letterSpacing: "0%",
              }}>
                {planInfo?.planName && planInfo.planName !== "free"
                  ? planInfo.planName.replace(/_/g, " ")
                  : "Free"}
              </div>
            </div>
            <p style={{
              fontFamily: "'Jost'",
              fontWeight: "500",
              fontSize: "12px",
              lineHeight: "96%",
              letterSpacing: "0%",
              textAlign: "center",
              color: "#333",
              opacity: "0.91",
              margin: "0 auto 24px auto",
              maxWidth: "293px",
            }}>
              {planInfo?.planName && planInfo.planName !== "free"
                ? "Manage your subscription and see billing details"
                : "Unlock all features and boost conversions with our executive plan"}
            </p>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
              <Link
                to="/app/billing"
                style={{
                  fontFamily: "'Jost'",
                  fontWeight: "400",
                  fontSize: "12px",
                  lineHeight: "100%",
                  letterSpacing: "0%",
                  width: "104px",
                  height: "31px",
                  borderRadius: "7px",
                  padding: "7px 10px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#000",
                  color: "white",
                  border: "none",
                  textDecoration: "none",
                  cursor: "pointer",
                  transition: "background-color 0.2s",
                } as React.CSSProperties}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#333";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#000";
                }}
              >
                {planInfo?.planName && planInfo.planName !== "free" ? "Manage Plan" : "Start Free Trial"}
              </Link>
            </div>
            <a
              href="#"
              style={{
                fontFamily: "'Jost'",
                fontWeight: "300",
                fontStyle: "italic",
                fontSize: "12px",
                lineHeight: "96%",
                letterSpacing: "0%",
                textAlign: "center",
                textDecoration: "underline",
                color: "#000",
                opacity: "0.54",
                display: "block",
                cursor: "pointer",
              } as React.CSSProperties}
            >
              Copy upgrade URL
            </a>
          </div>
        )}
      </div>

      {/* Your bundles will show here */}
      <div style={{ ...cardStyle, display: "flex", flexDirection: "column" }}>
        {/* Header with title and button */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "48px", paddingBottom: "24px", borderBottom: "1px solid #000" }}>
          <div>
            <h3 style={{ margin: "0 0 8px 0", fontFamily: "'Jost'", fontWeight: "500", fontSize: "18px", lineHeight: "100%", letterSpacing: "0%", color: "#000" }}>
              Bundles
            </h3>
            <p style={{ fontFamily: "'Jost'", fontWeight: "300", fontSize: "14px", lineHeight: "100%", letterSpacing: "0%", color: "#555", margin: "0" }}>
              Create & edit bundles to boost your sales and increase average order value.
            </p>
          </div>
          <Link
            to="/app/bundles/new"
            style={{ ...buttonStyle } as React.CSSProperties}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = "#333";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = "#000";
            }}
          >
            + Create Bundle
          </Link>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "400px", gap: "24px" }}>
          <img
            src="/images/empty-bundles.png"
            alt="Empty bundles illustration"
            style={{
              maxWidth: "100%",
              height: "auto",
              maxHeight: "280px",
              objectFit: "contain",
            }}
          />
          <div style={{ textAlign: "center" }}>
            <p style={{ fontFamily: "'Jost'", fontWeight: "300", fontSize: "14px", lineHeight: "100%", letterSpacing: "0%", color: "#000", margin: "0 0 8px 0" }}>
              You don&apos;t have any bundles yet.
            </p>
            <p style={{ fontFamily: "'Jost'", fontWeight: "300", fontSize: "14px", lineHeight: "100%", letterSpacing: "0%", color: "#000", margin: "0" }}>
              Click the <strong style={{ fontWeight: "700" }}>Create bundle</strong> button above to create your first one.
            </p>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
