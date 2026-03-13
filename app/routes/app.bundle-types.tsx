import React from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function BundleTypes() {
  const bundleTypes = [
    {
      id: "bundle-add-to-cart",
      name: "Koala Classic Pick & Mix",
      tag: "Popular",
      tagColor: "#fef3c7",
      tagTextColor: "#92400e",
      description: "Empower your customers to curate their own collections and save.",
      subtitle: "Dynamic selection with automated discounts",
    },
    {
      id: "bundle_pdp",
      name: "Koala Premium Buy All",
      tag: "Best Value",
      tagColor: "#ecfdf5",
      tagTextColor: "#065f46",
      description: "A high-conversion 'Bundle & Save' layout for your product pages.",
      subtitle: "Seamless one-click upsell experience",
    },
    {
      id: "volume_discount",
      name: "Koala Volume Discount",
      description: "Increase your AOV by rewarding customers for larger purchases.",
      subtitle: "The more they buy, the more they save",
    },
  ];

  const selectButtonStyle: React.CSSProperties = {
    width: "100%",
    padding: "14px 16px",
    backgroundColor: "#111827",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.2s",
    marginTop: "auto",
  };

  const cardStyle: React.CSSProperties = {
    border: "1px solid #e5e7eb",
    borderRadius: "20px",
    padding: "32px",
    background: "#fff",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    transition: "transform 0.2s, box-shadow 0.2s",
  };

  /**
   * Render type-specific bundle preview UI
   */
  const renderBundlePreview = (bundleId: string) => {
    switch (bundleId) {
      case "bundle-add-to-cart":
        return (
          <div style={{ marginBottom: "24px", background: "#f9fafb", borderRadius: "12px", padding: "16px", border: "1px solid #f3f4f6" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#111827" }} />
              <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#d1d5db" }} />
              <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#d1d5db" }} />
            </div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
              <div style={{ flex: 1, height: "40px", background: "#e5e7eb", borderRadius: "6px" }} />
              <div style={{ flex: 1, height: "40px", background: "#e5e7eb", borderRadius: "6px" }} />
            </div>
            <div style={{ height: "32px", background: "#111827", borderRadius: "6px", width: "100%" }} />
          </div>
        );

      case "bundle_pdp":
        return (
          <div style={{ marginBottom: "24px", background: "#fff", borderRadius: "12px", padding: "16px", border: "1px solid #e5e7eb", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, width: "4px", height: "100%", background: "#111827" }} />
            <div style={{ height: "8px", width: "60%", background: "#111827", borderRadius: "4px", marginBottom: "12px" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "24px", height: "24px", background: "#f3f4f6", borderRadius: "4px" }} />
                <div style={{ height: "6px", width: "40%", background: "#f3f4f6", borderRadius: "4px" }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "24px", height: "24px", background: "#f3f4f6", borderRadius: "4px" }} />
                <div style={{ height: "6px", width: "40%", background: "#f3f4f6", borderRadius: "4px" }} />
              </div>
            </div>
            <div style={{ height: "36px", background: "#111827", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "10px", fontWeight: "700" }}>BUY ALL BUNDLE</div>
          </div>
        );

      case "volume_discount":
        return (
          <div style={{ marginBottom: "24px", background: "#f9fafb", borderRadius: "12px", padding: "16px", border: "1px solid #f3f4f6" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "6px" }}>
                <div style={{ height: "6px", width: "30%", background: "#111827", opacity: 0.5, borderRadius: "4px" }} />
                <div style={{ height: "6px", width: "20%", background: "#111827", borderRadius: "4px" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px", background: "#fff", border: "2px solid #111827", borderRadius: "6px" }}>
                <div style={{ height: "6px", width: "30%", background: "#111827", opacity: 0.5, borderRadius: "4px" }} />
                <div style={{ height: "6px", width: "20%", background: "#111827", borderRadius: "4px" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "6px" }}>
                <div style={{ height: "6px", width: "30%", background: "#111827", opacity: 0.5, borderRadius: "4px" }} />
                <div style={{ height: "6px", width: "20%", background: "#111827", borderRadius: "4px" }} />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ padding: "32px", background: "#f9fafb", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px", display: "flex", alignItems: "center", gap: "16px" }}>
        <button
          onClick={() => window.history.back()}
          style={{
            background: "none",
            border: "2px solid #111827",
            width: "36px",
            height: "36px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "18px",
            color: "#111827",
          }}
        >
          Back
        </button>
        <h1 style={{ margin: "0", fontSize: "28px", fontWeight: "700", color: "#111827" }}>
          Select the bundle type which suits you best
        </h1>
      </div>

      {/* Bundle Types Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "24px", marginBottom: "24px" }}>
        {bundleTypes.map((bundle) => (
          <div key={bundle.id} style={cardStyle}>
            {/* Header with tag */}
            <div style={{ marginBottom: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                <h3 style={{ margin: "0", fontSize: "16px", fontWeight: "700", color: "#111827" }}>
                  {bundle.name}
                </h3>
                {bundle.tag && (
                  <div
                    style={{
                      display: "inline-block",
                      padding: "4px 8px",
                      backgroundColor: bundle.tagColor,
                      color: bundle.tagTextColor,
                      borderRadius: "4px",
                      fontSize: "11px",
                      fontWeight: "600",
                    }}
                  >
                    {bundle.tag}
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            <div style={{ flex: 1, marginBottom: "16px" }}>
              {/* Description */}
              {bundle.description && (
                <p style={{ margin: "0 0 8px 0", fontSize: "15px", fontWeight: "600", color: "#111827" }}>
                  {bundle.description}
                </p>
              )}
              {bundle.subtitle && (
                <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#6b7280" }}>
                  {bundle.subtitle}
                </p>
              )}

              {/* Type-Specific Preview */}
              {renderBundlePreview(bundle.id)}
            </div>

            {/* Select Button */}
            <button
              onClick={() => window.location.href = `/app/bundles/new?type=${bundle.id}`}
              style={selectButtonStyle}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "#2a2a2a";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "#3f3f3f";
              }}
            >
              Select
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
