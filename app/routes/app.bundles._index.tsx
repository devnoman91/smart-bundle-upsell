import type { LoaderFunctionArgs, HeadersFunction } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { BundleService } from "../services/bundle.server";
import { useToast } from "../hooks/useToast";
import { useEffect, useState } from "react";

/**
 * LOADER: Bundles List Page
 * Fetches all bundles from Shopify metaobjects
 */
export const loader = async ({ request }: LoaderFunctionArgs) => {

  try {
    const { admin, session } = await authenticate.admin(request);
    if (!session?.shop) {
      console.error("[BUNDLES LIST LOADER] No shop found");
      return { bundles: [] };
    }

    const bundleService = new BundleService(request, session.shop, admin);
    const bundles = await bundleService.listBundles();

    return { bundles };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[BUNDLES LIST LOADER] ✗ Error:", msg);
    // Return empty array on error so page still loads
    return { bundles: [] };
  }
};

export default function BundlesList() {
  const { bundles } = useLoaderData<typeof loader>();
  const { showError } = useToast();
  const [bundlesLoaded, setBundlesLoaded] = useState(false);

  useEffect(() => {
    if (!bundlesLoaded) {
      setBundlesLoaded(true);
      if (!bundles || bundles.length === 0) {
        // Only show error if it's truly an empty result, not just no bundles
        // This is handled silently in the loader, so we won't show error here
      }
    }
  }, [bundles, bundlesLoaded]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return { bg: "#dcfce7", text: "#166534", label: "Active" };
      case "draft":
        return { bg: "#dbeafe", text: "#1e40af", label: "Draft" };
      case "archived":
        return { bg: "#f3f4f6", text: "#6b7280", label: "Archived" };
      default:
        return { bg: "#f3f4f6", text: "#6b7280", label: status };
    }
  };

  return (
    <div style={{ padding: "32px", background: "#f5f5f5", minHeight: "100vh" }}>
      <div style={{ maxWidth: "1007px", margin: "0 auto" }}>
         {/* Header */}
      <div style={{ marginBottom: "48px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ margin: "0", fontFamily: "'Jost'", fontWeight: "600", fontSize: "32px", lineHeight: "100%", letterSpacing: "0%", color: "#434342" }}>My Bundles</h1>
        <a
          href="/app/bundles/new"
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
            backgroundColor: "#434342",
            color: "white",
            border: "none",
            textDecoration: "none",
            cursor: "pointer",
            transition: "background-color 0.2s",
            gap: "10px",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#2a2a2a";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#434342";
          }}
        >
          Create Bundle
        </a>
      </div>

      {/* Content */}
      {bundles.length === 0 ? (
        <div
          style={{
            background: "#fff",
            border: "2px dashed #e5e7eb",
            borderRadius: "8px",
            padding: "48px 32px",
            textAlign: "center",
          }}
        >
          <h2 style={{ margin: "0 0 8px 0", fontSize: "20px", fontWeight: "600", color: "#111827" }}>
            No bundles yet
          </h2>
          <p style={{ margin: "0 0 24px 0", fontSize: "14px", color: "#6b7280" }}>
            Create your first bundle to start selling product combinations with discounts.
          </p>
          <a
            href="/app/bundles/new"
            style={{
              display: "inline-block",
              padding: "10px 16px",
              backgroundColor: "#3f3f3f",
              color: "white",
              borderRadius: "6px",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            Create Bundle
          </a>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "24px" }}>
          {bundles.map((bundle: any) => {
            const statusColor = getStatusColor(bundle.status);
            return (
              <div
                key={bundle.id}
                style={{
                  display: "block",
                  background: "#fff",
                  // border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  padding: "28px 0px 23px 31px",
                  textDecoration: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                {/* Title with icon */}
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px", maxWidth: "389px" }}>
                  <span style={{ fontSize: "20px" }}> <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.6308 1.31931H18.0207V6.74077H19.338V0H1.3125V20.6621H8.15831V19.3428H2.6308V1.31931Z" fill="#434342"/>
                  <path d="M22.6872 13.2601H14.8125V24H22.6872V13.2601Z" fill="#434342"/>
                  <path d="M19.9764 10.7389H12.0986V21.4788H13.8454V12.467H19.9764V10.7389Z" fill="#434342"/>
                  <path d="M17.3807 8.05392H9.50293V18.7948H11.2507V9.78518H17.3807V8.05392Z" fill="#434342"/>
                  </svg></span>
                  <h3 style={{ margin: "0", fontSize: "28px", fontWeight: "600", color: "#434342", fontFamily: "'Jost'" }}>
                   

                    {bundle.title}
                  </h3>
                </div>

                {/* Details */}
                <p style={{ margin: "0 0 16px 0", fontSize: "16px", color: "#434342" }}>
                  {bundle.products.length} Product{bundle.products.length !== 1 ? "s" : ""}* {" "}
                  {bundle.discountType === "percentage"
                    ? `${bundle.discountValue}% Off`
                    : bundle.discountType === "fixed"
                    ? `$${bundle.discountValue} Off`
                    : "No discount"}
                </p>

                {/* Status Badge */}
                <div
                  style={{
                    display: "inline-block",
                    padding: "6px 12px",
                    backgroundColor: statusColor.bg,
                    color: statusColor.text,
                    borderRadius: "16px",
                    fontSize: "10px",
                    fontWeight: "300",
                    marginBottom: "16px",
                  }}
                >
                  {statusColor.label}
                </div>

                {/* Edit CTA */}
                <div style={{ marginTop: "16px" }}>
                  <a
                    href={`/app/bundles/${encodeURIComponent(bundle.id)}`}
                    style={{
                      display: "inline-block",
                      fontSize: "10px",
                      fontWeight: "400",
                      color: "#16a34a",
                      textDecoration: "none",
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#15803d";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "#16a34a";
                    }}
                  >
                    Click To Edit →
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
