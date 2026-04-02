import type { LoaderFunctionArgs, HeadersFunction } from "react-router";
import { useLoaderData, Link, useRouteError } from "react-router";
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
    // Let Response errors (302 redirects) bubble up to framework
    if (error instanceof Response) {
      throw error;
    }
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
    <div style={{ padding: "32px", background: "#fff", minHeight: "100vh" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ margin: "0", fontWeight: "700", fontSize: "28px", color: "#111827" }}>My Bundles</h1>
          <Link
            to="/app/bundles/new"
            style={{
              fontWeight: "600",
              fontSize: "14px",
              padding: "10px 20px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#111827",
              color: "white",
              border: "none",
              borderRadius: "6px",
              textDecoration: "none",
              cursor: "pointer",
              transition: "background-color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#000";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#111827";
            }}
          >
            + Create Bundle
          </Link>
        </div>

        {/* Content */}
        {bundles.length === 0 ? (
          <div
            style={{
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "48px 32px",
              textAlign: "center",
            }}
          >
            <h2 style={{ margin: "0 0 8px 0", fontSize: "18px", fontWeight: "600", color: "#111827" }}>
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
                backgroundColor: "#111827",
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
          <div style={{ background: "#fff", borderRadius: "8px", border: "1px solid #e5e7eb", overflow: "hidden" }}>
            {/* Table Header */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
              gap: "16px",
              padding: "16px 20px",
              background: "#f9fafb",
              borderBottom: "1px solid #e5e7eb",
              fontWeight: "600",
              fontSize: "13px",
              color: "#6b7280",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}>
              <div>Bundle Name</div>
              <div>Products</div>
              <div>Discount</div>
              <div>Status</div>
              <div style={{ textAlign: "right" }}>Actions</div>
            </div>

            {/* Table Rows */}
            {bundles.map((bundle: any, idx: number) => {
              const statusColor = getStatusColor(bundle.status);
              return (
                <div
                  key={bundle.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
                    gap: "16px",
                    padding: "16px 20px",
                    borderBottom: idx < bundles.length - 1 ? "1px solid #e5e7eb" : "none",
                    alignItems: "center",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#f9fafb";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  {/* Bundle Name */}
                  <div style={{ fontWeight: "600", fontSize: "14px", color: "#111827" }}>
                    {bundle.title}
                  </div>

                  {/* Product Count */}
                  <div style={{ fontSize: "14px", color: "#6b7280" }}>
                    {bundle.products.length} {bundle.products.length === 1 ? "item" : "items"}
                  </div>

                  {/* Discount */}
                  <div style={{ fontSize: "14px", color: "#6b7280" }}>
                    {bundle.discountType === "percentage"
                      ? `${bundle.discountValue}% Off`
                      : bundle.discountType === "fixed"
                      ? `$${bundle.discountValue} Off`
                      : "—"}
                  </div>

                  {/* Status Badge */}
                  <div
                    style={{
                      display: "inline-block",
                      padding: "4px 10px",
                      backgroundColor: statusColor.bg,
                      color: statusColor.text,
                      borderRadius: "4px",
                      fontSize: "12px",
                      fontWeight: "500",
                      width: "fit-content",
                    }}
                  >
                    {statusColor.label}
                  </div>

                  {/* Edit Action */}
                  <Link
                    to={`/app/bundles/${encodeURIComponent(bundle.id)}`}
                    style={{
                      display: "inline-block",
                      padding: "8px 12px",
                      fontSize: "13px",
                      fontWeight: "500",
                      color: "#111827",
                      backgroundColor: "#f3f4f6",
                      borderRadius: "4px",
                      textDecoration: "none",
                      border: "1px solid #e5e7eb",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#e5e7eb";
                      e.currentTarget.style.borderColor = "#d1d5db";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#f3f4f6";
                      e.currentTarget.style.borderColor = "#e5e7eb";
                    }}
                  >
                    Edit
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
