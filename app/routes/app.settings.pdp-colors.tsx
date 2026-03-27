import type { ActionFunctionArgs, HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, useActionData, Form, Link } from "react-router";
import { authenticate } from "../shopify.server";
import { BrandingService } from "../services/branding.server";
import { useToast } from "../hooks/useToast";
import { useEffect, useState } from "react";
import { boundary } from "@shopify/shopify-app-react-router/server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const brandingService = new BrandingService(request, admin);
  const branding = await brandingService.getBranding("pdp");

  // Fetch actual PDP bundle with products
  let bundleProducts: any[] = [];
  try {
    const response = await fetch("https://admin.shopify.com/api/2024-01/graphql.json", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": session?.accessToken || "",
      },
      body: JSON.stringify({
        query: `query { metaobjects(type: "bundle", first: 100) { edges { node { fields { key value } } } } }`,
      }),
    });
    const data = await response.json();

    if (data.data?.metaobjects?.edges) {
      for (const edge of data.data.metaobjects.edges) {
        const fields = edge.node.fields;
        const bundleType = fields.find((f: any) => f.key === "bundle_type")?.value;

        if (bundleType === "bundle_pdp") {
          const productsStr = fields.find((f: any) => f.key === "products")?.value;
          if (productsStr) {
            const productIds = JSON.parse(productsStr);
            bundleProducts = productIds.slice(0, 3).map((id: string) => ({
              id,
              title: `Product`,
              price: "$99.00"
            }));
          }
          break;
        }
      }
    }
  } catch (error) {
    console.error("Failed to fetch bundles:", error);
  }

  // Fallback products if none found
  if (bundleProducts.length === 0) {
    bundleProducts = [
      { id: "1", title: "Product", price: "$99.00" },
      { id: "2", title: "Product", price: "$79.00" },
      { id: "3", title: "Product", price: "$49.00" }
    ];
  }

  return {
    branding: branding?.fields || {
      accent_color: "#111827",
      button_text_color: "#ffffff",
      button_label: "Shop Bundle"
    },
    bundleProducts
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const brandingService = new BrandingService(request, admin);

  const fields = {
    accent_color: formData.get("accent_color") as string,
    button_text_color: formData.get("button_text_color") as string,
    button_label: formData.get("button_label") as string,
  };

  try {
    await brandingService.updateBranding("pdp", fields);
    return { success: true };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return { success: false, error: errorMsg };
  }
};

export default function PdpBranding() {
  const { branding, bundleProducts } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { showSuccess, showError } = useToast();
  const [formState, setFormState] = useState(branding);

  useEffect(() => {
    if (actionData?.success) {
      showSuccess("PDP Design updated successfully!");
    } else if (actionData?.error) {
      showError(`Failed to save: ${actionData.error}`);
    }
  }, [actionData, showSuccess, showError]);

  const labelStyle = { fontSize: "15px", fontWeight: "500", color: "#434342CC", marginBottom: "8px", display: "block" as const };
  const helperTextStyle = { fontSize: "12px", fontWeight: "400", color: "#A3A39F", marginTop: "6px", display: "block" as const };
  const inputStyle = { width: "95%", padding: "10px 12px", border: "1px solid #CAC4C4", borderRadius: "6px", fontSize: "14px", fontWeight: "400", color: "#434342CC", fontFamily: "inherit" };

  const totalPrice = bundleProducts.length > 0
    ? (bundleProducts.reduce((sum: number, p: any) => sum + parseFloat(p.price.replace("$", "")), 0) * 0.8).toFixed(2)
    : "227.20";

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <div style={{ padding: "20px 32px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Link to="/app/settings" style={{ background: "none", border: "2px solid #111827", width: "30px", height: "25px", borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "18px", color: "#111827" }}>
              <svg style={{width:"14px", height:"14px", color:"#000" }} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12l4-4m-4 4 4 4"/>
              </svg>
            </Link>
            <h1 style={{ fontSize: "22px", fontWeight: "700", color: "#111827", margin: 0 }}>Bundle</h1>
          </div>
          <Form method="post">
            <input type="hidden" name="accent_color" value={formState.accent_color} />
            <input type="hidden" name="button_text_color" value={formState.button_text_color} />
            <input type="hidden" name="button_label" value={formState.button_label} />
            <button type="submit" style={{ background: "#3f3f46", color: "#fff", border: "none", padding: "10px 24px", borderRadius: "6px", fontWeight: "600", cursor: "pointer", fontSize: "14px" }}>
              Save Bundle
            </button>
          </Form>
        </div>
      </div>

      <div style={{ padding: "0 32px 40px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", marginBottom: "32px" }}>
            {/* Left - Settings */}
            <div>
              <div style={{ background: "#f9fafb", padding: "28px", borderRadius: "6px", marginBottom: "24px" }}>
                <h2 style={{ fontSize: "20px", fontWeight: "600", margin: "0", color: "#434342", marginBottom: "17px" }}>Colors</h2>

                <div style={{ marginBottom: "20px" }}>
                  <label style={labelStyle}>Title Color</label>
                  <input type="color" value={formState.accent_color} onChange={e => setFormState({...formState, accent_color: e.target.value})} style={{ ...inputStyle, height: "40px", padding: "4px", cursor: "pointer" }} />
                  <span style={helperTextStyle}>Title & heading text</span>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label style={labelStyle}>Button Label</label>
                  <input type="text" value={formState.button_label} onChange={e => setFormState({...formState, button_label: e.target.value})} style={inputStyle} />
                  <span style={helperTextStyle}>Text on the button</span>
                </div>

                <div>
                  <label style={labelStyle}>Button Text Color</label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {[{ color: "#ffffff", label: "White" }, { color: "#000000", label: "Black" }].map(opt => (
                      <button
                        key={opt.color}
                        onClick={() => setFormState({...formState, button_text_color: opt.color})}
                        style={{
                          flex: 1,
                          padding: "8px 12px",
                          background: opt.color,
                          border: formState.button_text_color === opt.color ? "2px solid #2563eb" : "1px solid #CAC4C4",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                          fontWeight: "600",
                          color: opt.color === "#ffffff" ? "#111827" : "#fff"
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <span style={helperTextStyle}>Text color on button</span>
                </div>
              </div>
            </div>

            {/* Right - Preview */}
            <div style={{ position: "sticky", top: "100px", height: "fit-content" }}>
              <div style={{ background: "#fff", padding: "24px", borderRadius: "12px", border: "1px solid #e5e7eb", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, width: "4px", height: "100%",  }} />

                <h3 style={{ fontSize: "18px", fontWeight: "700", color: formState.accent_color, margin: "0 0 20px 0" }}>
                  Complete Your Bundle
                </h3>

                {/* Product Grid - 3 columns matching bundle_pdp.liquid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "20px" }}>
                  {bundleProducts.slice(0, 3).map((_: any, i: number) => (
                    <div key={i} style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "12px", textAlign: "center", background: "#fff", transition: "all 0.2s" }}>
                      <div style={{ width: "100%", height: "80px", background: "#f3f4f6", borderRadius: "6px", marginBottom: "8px" }} />
                      <div style={{ fontSize: "12px", fontWeight: "600", color: "#111827", marginBottom: "4px" }}>Product</div>
                      <div style={{ fontSize: "13px", fontWeight: "700", color: formState.accent_color }}>$99.00</div>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: "12px", marginBottom: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "13px", color: "#6b7280", fontWeight: "500" }}>Bundle Total:</span>
                    <span style={{ fontSize: "18px", fontWeight: "800", color: formState.accent_color }}>
                      ${totalPrice}
                    </span>
                  </div>
                </div>

                {/* Button */}
                <button style={{
                  width: "100%",
                  background: formState.accent_color,
                  color: formState.button_text_color,
                  border: "none",
                  padding: "12px",
                  borderRadius: "6px",
                  fontWeight: "700",
                  fontSize: "14px",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}>
                  {formState.button_label || "Shop Bundle"}
                </button>
                <p style={{ fontSize: "11px", color: "#9ca3af", textAlign: "center", margin: "8px 0 0" }}>
                  Discounts will be applied at checkout.
                </p>
              </div>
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
