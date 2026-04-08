import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Link } from "react-router";
import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function Settings() {
  const settingItems = [
    {
      id: "classical-colors",
      title: "Classical Bundle colors",
      description: "Bundle color used for classic bundles",
      href: "/app/settings/classical-colors",
    },
    {
      id: "volume-discount-colors",
      title: "Volume discount colors",
      description: "Colors used for volume discounts",
      href: "/app/settings/volume-discount-colors",
    },
    {
      id: "pdp-colors",
      title: "PDP Bundle colors",
      description: "Colors used for Product Page bundles",
      href: "/app/settings/pdp-colors",
    },
  ];

  const cardStyle: React.CSSProperties = {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "24px",
    textDecoration: "none",
    cursor: "pointer",
    transition: "all 0.2s",
    display: "block",
  };

  return (
    <div style={{ padding: "32px", background: "#f9fafb", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ margin: "0", fontSize: "28px", fontWeight: "700", color: "#111827" }}>
          Settings
        </h1>
      </div>

      {/* Settings Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "24px" }}>
        {settingItems.map((item) => (
          <Link
            key={item.id}
            to={item.href}
            style={cardStyle}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.boxShadow = "0 10px 15px rgba(0,0,0,0.1)";
              (e.currentTarget as HTMLElement).style.borderColor = "#d1d5db";
              (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.boxShadow = "none";
              (e.currentTarget as HTMLElement).style.borderColor = "#e5e7eb";
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
            }}
          >
            <h3 style={{ margin: "0 0 8px 0", fontSize: "16px", fontWeight: "600", color: "#111827" }}>
              {item.title}
            </h3>
            <p style={{ margin: "0", color: "#9ca3af", fontSize: "14px" }}>
              {item.description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
