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
  const branding = await brandingService.getBranding("classic");

  return {
    branding: branding?.fields || {
      primary_color: "#111827",
      accent_color: "#111827",
      button_text_color: "#ffffff",
      border_radius: "8",
      heading_alignment: "left",
    }
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const formData = await request.formData();
  const brandingService = new BrandingService(request, admin);

  const fields = {
    primary_color: formData.get("primary_color") as string,
    accent_color: formData.get("accent_color") as string,
    button_text_color: formData.get("button_text_color") as string,
    border_radius: formData.get("border_radius") as string,
    heading_alignment: formData.get("heading_alignment") as string,
  };

  try {
    await brandingService.updateBranding("classic", fields);
    return { success: true };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return { success: false, error: errorMsg };
  }
};

export default function ClassicBranding() {
  const { branding } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { showSuccess, showError } = useToast();
  const [formState, setFormState] = useState(branding);

  useEffect(() => {
    if (actionData?.success) {
      showSuccess("Branding updated successfully!");
    } else if (actionData?.error) {
      showError(`Failed to save: ${actionData.error}`);
    }
  }, [actionData, showSuccess, showError]);

  const labelStyle = { fontSize: "15px", fontWeight: "500", color: "#434342CC", marginBottom: "8px", display: "block" as const };
  const helperTextStyle = { fontSize: "12px", fontWeight: "400", color: "#A3A39F", marginTop: "6px", display: "block" as const };
  const inputStyle = { width: "95%", padding: "10px 12px", border: "1px solid #CAC4C4", borderRadius: "6px", fontSize: "14px", fontWeight: "400", color: "#434342CC", fontFamily: "inherit" };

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
            <input type="hidden" name="primary_color" value={formState.primary_color} />
            <input type="hidden" name="accent_color" value={formState.accent_color} />
            <input type="hidden" name="button_text_color" value={formState.button_text_color} />
            <input type="hidden" name="border_radius" value={formState.border_radius} />
            <input type="hidden" name="heading_alignment" value={formState.heading_alignment} />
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
                  <label style={labelStyle}>Button & Heading Color</label>
                  <input type="color" value={formState.primary_color} onChange={e => setFormState({...formState, primary_color: e.target.value})} style={{ ...inputStyle, height: "40px", padding: "4px", cursor: "pointer" }} />
                  <span style={helperTextStyle}>Button background & heading color</span>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label style={labelStyle}>Accent Color</label>
                  <input type="color" value={formState.accent_color} onChange={e => setFormState({...formState, accent_color: e.target.value})} style={{ ...inputStyle, height: "40px", padding: "4px", cursor: "pointer" }} />
                  <span style={helperTextStyle}>Secondary text & icons</span>
                </div>

                <div style={{ marginBottom: "20px" }}>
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

              <div style={{ background: "#f9fafb", padding: "28px", borderRadius: "6px" }}>
                <h2 style={{ fontSize: "20px", fontWeight: "600", margin: "0", color: "#434342", marginBottom: "17px" }}>Appearance</h2>

                <div style={{ marginBottom: "20px" }}>
                  <label style={labelStyle}>Border Radius</label>
                  <input type="range" min="0" max="30" value={formState.border_radius} onChange={e => setFormState({...formState, border_radius: e.target.value})} style={{ width: "100%", cursor: "pointer" }} />
                  <span style={helperTextStyle}>{formState.border_radius}px roundness</span>
                </div>

                <div>
                  <label style={labelStyle}>Heading Alignment</label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {["left", "center", "right"].map(align => (
                      <button
                        key={align}
                        onClick={() => setFormState({...formState, heading_alignment: align})}
                        style={{
                          flex: 1,
                          padding: "8px 12px",
                          background: formState.heading_alignment === align ? "#2563eb" : "#f3f4f6",
                          color: formState.heading_alignment === align ? "#fff" : "#111827",
                          border: "1px solid #CAC4C4",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                          fontWeight: "600",
                          textTransform: "capitalize",
                          transition: "all 0.2s"
                        }}
                      >
                        {align}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right - Preview */}
            <div style={{ position: "sticky", top: "100px", height: "fit-content" }}>
              <div style={{ background: "#fff", padding: "24px", borderRadius: "12px", border: "1px solid #e5e7eb" }}>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: formState.primary_color, margin: "0 0 20px 0", textAlign: formState.heading_alignment as any }}>
                  Build Your Bundle
                </h3>

                {/* Product Grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "20px" }}>
                  {[1, 2, 3].map((i) => (
                    <div key={i} style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "12px", textAlign: "center", background: "#f9fafb" }}>
                      <div style={{ width: "100%", height: "80px", background: "#e5e7eb", borderRadius: "6px", marginBottom: "8px" }} />
                      <div style={{ fontSize: "12px", fontWeight: "600", color: "#111827", marginBottom: "4px" }}>Product {i}</div>
                      <div style={{ fontSize: "12px", color: "#6b7280", marginBottom: "8px" }}>$49.00</div>
                      <div style={{ display: "flex", gap: "4px", alignItems: "center", justifyContent: "center" }}>
                        <button style={{ background: "#e5e7eb", border: "none", width: "20px", height: "20px", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>−</button>
                        <span style={{ fontWeight: "700", color: formState.primary_color, minWidth: "20px", textAlign: "center" }}>1</span>
                        <button style={{ background: "#e5e7eb", border: "none", width: "20px", height: "20px", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}>+</button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary */}
                <div style={{ background: "#f9fafb", padding: "16px", borderRadius: "8px", marginBottom: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px" }}>
                    <span style={{ color: "#6b7280" }}>Subtotal:</span>
                    <span style={{ color: "#111827", fontWeight: "600" }}>$147.00</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px" }}>
                    <span style={{ color: "#6b7280" }}>Savings:</span>
                    <span style={{ color: "#16a34a", fontWeight: "600" }}>-$29.40</span>
                  </div>
                  <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: "8px", display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: "700" }}>
                    <span>Total:</span>
                    <span style={{ color: formState.primary_color }}>$117.60</span>
                  </div>
                </div>

                {/* Button */}
                <button style={{
                  width: "100%",
                  background: formState.primary_color,
                  color: formState.button_text_color,
                  border: "none",
                  padding: "12px",
                  borderRadius: `${formState.border_radius}px`,
                  fontWeight: "700",
                  fontSize: "14px",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}>
                  Add Bundle to Cart
                </button>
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
