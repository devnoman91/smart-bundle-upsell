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
    padding: "4px 16px",
    backgroundColor: "#434342",
    color: "white",
    border: "none",
    borderRadius: "5px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    marginTop: "auto",
  };

  const cardStyle: React.CSSProperties = {
    border: "1px solid #000",
    borderRadius: "20px",
    padding: "12px 20px",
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
          <div style={{ marginBottom: "24px", background: "#f9fafb", borderRadius: "12px", padding: "16px", border: "1px dashed #7EBCE8" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#111827" }} />
              <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#d1d5db" }} />
              <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#d1d5db" }} />
            </div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
              <div style={{ flex: 1, height: "111px", background: "#e5e7eb", borderRadius: "6px" }} />
              <div style={{ flex: 1, height: "111px", background: "#e5e7eb", borderRadius: "6px" }} />
            </div>
          <div style={{}} >
              <p
                style={{
                  margin: "0 0 5px 0",
                  fontSize: "12px",
                  color: "#434342",
                  textAlign: "center",
                  fontWeight: "300",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center"
                }}
              >
                <span style={{ fontWeight: "600",marginRight: "6px" }}>Total:</span>
                $196.00
              </p>
            </div>
    

            <div
                  style={{
                    height: "30px",
                    background: "#005089",
                    borderRadius: "3px",
                    width: "100%",
                    display: "flex",
                      justifyContent: "center",
                      alignItems: "center"
                  }}
                >
                  <p
                    style={{
                      margin: "0",
                      fontSize: "12px",
                      color: "#fff",
                      textAlign: "center",
                      fontWeight: "600",
                      
                    }}
                  >
                    Add Both to Cart
                  </p>
                </div>

                <div style={{}} >
                    <p
                      style={{
                        margin: "5px 0 0 0",
                        fontSize: "12px",
                        color: "#434342",
                        textAlign: "center",
                        fontWeight: "300",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center"
                      }}
                    >
                      Buy Now
                    </p>
                  </div>
            
          </div>
        );

      case "bundle_pdp":
        return (
          <div style={{ marginBottom: "24px", background: "#fff", borderRadius: "12px", padding: "16px", border: "1px dashed #7EBCE8", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)", position: "relative", overflow: "hidden" }}>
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
          <div style={{ marginBottom: "24px", background: "#f9fafb", borderRadius: "12px", padding: "16px", border: "1px dashed #7EBCE8" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ alignItems:"center", display: "flex", justifyContent: "space-between", padding: "8px 8px 8px 11px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "6px" }}>
                <div style={{ fontSize: "12px", color: "#434342", fontWeight: "300" }}>
                  buy 2 and get a discount!
                </div>
                <div style={{ alignItems:"center", display: "flex", justifyContent: "center", height: "20px", width: "70px", background: "#005089", borderRadius: "2px", fontSize: "11px", color: "#fff", fontWeight: "500", textAlign:"center" }}>
                   Save Now
                </div>
              </div>
              <div style={{ alignItems:"center", display: "flex", justifyContent: "space-between", padding: "8px 8px 8px 11px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "6px" }}>
                <div style={{ fontSize: "12px", color: "#434342", fontWeight: "300" }}>
                  buy 2 and get a discount!
                </div>
                <div style={{ alignItems:"center", display: "flex", justifyContent: "center", height: "20px", width: "70px", background: "#005089", borderRadius: "2px", fontSize: "11px", color: "#fff", fontWeight: "500", textAlign:"center" }}>
                   Save Now
                </div>
              </div>
              <div style={{ alignItems:"center", display: "flex", justifyContent: "space-between", padding: "8px 8px 8px 11px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "6px" }}>
                <div style={{ fontSize: "12px", color: "#434342", fontWeight: "300" }}>
                  buy 2 and get a discount!
                </div>
                <div style={{ alignItems:"center", display: "flex", justifyContent: "center", height: "20px", width: "70px", background: "#005089", borderRadius: "2px", fontSize: "11px", color: "#fff", fontWeight: "500", textAlign:"center" }}>
                   Save Now
                </div>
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
      <div style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "14px" }}>
        <button
          onClick={() => window.history.back()}
          style={{
            background: "none",
            border: "2px solid #111827",
            width: "30px",
            height: "25px",
            borderRadius: "5px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "18px",
            color: "#111827",
          }}
        >
         <svg style={{width:"14px", height:"14px", color:"#000" }} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12l4-4m-4 4 4 4"/>
          </svg>

        </button>
        <h1 style={{ margin: "0", fontSize: "24px", fontWeight: "600", color: "#434342" }}>
          Select the bundle type which suits you best
        </h1>
      </div>

      {/* Bundle Types Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "24px", marginBottom: "24px" }}>
        {bundleTypes.map((bundle) => (
          <div key={bundle.id} style={cardStyle}>
            {/* Header with tag */}
            <div style={{ marginBottom: "10px" }}>
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap:"10px" }}>
                <h3 style={{ margin: "0", fontSize: "20px", fontWeight: "600", color: "#434342" }}>
                  {bundle.name}
                </h3>
                {bundle.tag && (
                  <div
                    style={{
                      display: "inline-block",
                      padding: "4px 10px",
                      backgroundColor: bundle.tagColor,
                      color: bundle.tagTextColor,
                      borderRadius: "34px",
                      fontSize: "12px",
                      fontWeight: "300",
                    }}
                  >
                    {bundle.tag}
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            <div style={{ flex: 1,  }}>
              {/* Description */}
              {bundle.description && (
                <p style={{ margin: "0 0 8px 0", fontSize: "20px",  fontWeight: "600", color: "#434342", textAlign: "center" }}>
                  {bundle.description}
                </p>
              )}
              {bundle.subtitle && (
                <p style={{ margin: "0 0 8px 0", fontSize: "12px", color: "#434342", textAlign:"center",fontWeight:"300" }}>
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
                (e.currentTarget as HTMLElement).style.backgroundColor = "#434342";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "#434342";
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
