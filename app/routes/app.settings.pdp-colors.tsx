import type { ActionFunctionArgs, HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, useActionData, Form, Link } from "react-router";
import { authenticate } from "../shopify.server";
import { BrandingService } from "../services/branding.server";
import { useToast } from "../hooks/useToast";
import { useEffect, useState } from "react";
import { boundary } from "@shopify/shopify-app-react-router/server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const brandingService = new BrandingService(request, admin);
  const branding = await brandingService.getBranding("pdp");
  
  return { 
    branding: branding?.fields || {
      primary_color: "#111827",
      accent_color: "#111827",
      button_text_color: "#ffffff",
      border_radius: "12",
      font_family: "Inter",
      shadow_style: "soft"
    }
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const brandingService = new BrandingService(request, admin);
  
  const fields = {
    primary_color: formData.get("primary_color") as string,
    accent_color: formData.get("accent_color") as string,
    button_text_color: formData.get("button_text_color") as string,
    border_radius: formData.get("border_radius") as string,
    font_family: formData.get("font_family") as string,
    shadow_style: formData.get("shadow_style") as string,
  };

  await brandingService.updateBranding("pdp", fields);
  return { success: true };
};

export default function PdpBranding() {
  const { branding } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { showSuccess } = useToast();
  const [formState, setFormState] = useState(branding);

  useEffect(() => {
    if (actionData?.success) {
      showSuccess("PDP Branding updated successfully!");
    }
  }, [actionData]);

  const labelStyle = { display: "block", marginBottom: "6px", fontSize: "12px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase" as const, letterSpacing: "0.05em" };
  const inputStyle = { width: "100%", padding: "12px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#f9fafb", fontSize: "14px", transition: "all 0.2s" };
  const sectionTitleStyle = { fontSize: "14px", fontWeight: "700", marginBottom: "20px", color: "#111827", display: "flex", alignItems: "center", gap: "8px" };

  const shadowStyles: Record<string, string> = {
    none: "none",
    subtle: "0 2px 4px rgba(0,0,0,0.05)",
    soft: "0 10px 25px rgba(0,0,0,0.1)",
    bold: "0 20px 50px rgba(0,0,0,0.15)"
  };

  return (
    <div style={{ padding: "40px", background: "#f3f4f6", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <div style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <Link to="/app/settings" style={{ color: "#6b7280", textDecoration: "none", fontSize: "14px", display: "flex", alignItems: "center", gap: "4px", marginBottom: "8px" }}>
              <span style={{ fontSize: "18px" }}>←</span> Back to Settings
            </Link>
            <h1 style={{ fontSize: "32px", fontWeight: "800", color: "#111827", letterSpacing: "-0.02em" }}>PDP Bundle Branding</h1>
          </div>
          <Form method="post">
            <input type="hidden" name="primary_color" value={formState.primary_color} />
            <input type="hidden" name="accent_color" value={formState.accent_color} />
            <input type="hidden" name="button_text_color" value={formState.button_text_color} />
            <input type="hidden" name="border_radius" value={formState.border_radius} />
            <input type="hidden" name="font_family" value={formState.font_family} />
            <input type="hidden" name="shadow_style" value={formState.shadow_style} />
            <button type="submit" style={{ background: "#111827", color: "#fff", border: "none", padding: "12px 32px", borderRadius: "10px", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", transition: "all 0.2s" }}>
              Publish PDP Design
            </button>
          </Form>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "400px 1fr", gap: "40px", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div style={{ background: "#fff", padding: "32px", borderRadius: "20px", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={sectionTitleStyle}>
                <span style={{ background: "#eff6ff", padding: "8px", borderRadius: "8px", color: "#2563eb" }}>🎨</span> PDP Theme
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={labelStyle}>Primary</label>
                  <input type="color" value={formState.primary_color} onChange={e => setFormState({...formState, primary_color: e.target.value})} style={{ ...inputStyle, padding: "2px", height: "44px" }} />
                </div>
                <div>
                  <label style={labelStyle}>Accent</label>
                  <input type="color" value={formState.accent_color} onChange={e => setFormState({...formState, accent_color: e.target.value})} style={{ ...inputStyle, padding: "2px", height: "44px" }} />
                </div>
              </div>
              <div style={{ marginTop: "16px" }}>
                <label style={labelStyle}>Button Text</label>
                <div style={{ display: "flex", gap: "12px" }}>
                   {["#ffffff", "#000000", "#f3f4f6"].map(c => (
                     <button key={c} onClick={() => setFormState({...formState, button_text_color: c})} style={{ width: "32px", height: "32px", background: c, border: formState.button_text_color === c ? "2px solid #2563eb" : "1px solid #e5e7eb", borderRadius: "50%", cursor: "pointer" }} />
                   ))}
                </div>
              </div>
            </div>

            <div style={{ background: "#fff", padding: "32px", borderRadius: "20px", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={sectionTitleStyle}>
                <span style={{ background: "#f0fdf4", padding: "8px", borderRadius: "8px", color: "#16a34a" }}>✨</span> Aesthetics
              </div>
              <label style={labelStyle}>Font Stack</label>
              <select value={formState.font_family} onChange={e => setFormState({...formState, font_family: e.target.value})} style={inputStyle}>
                <option value="Inter">Inter (System Default)</option>
                <option value="Jost">Jost (Premium Sans)</option>
                <option value="Outfit">Outfit (Modern)</option>
              </select>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "16px" }}>
                <div>
                  <label style={labelStyle}>Radius</label>
                  <input type="number" value={formState.border_radius} onChange={e => setFormState({...formState, border_radius: e.target.value})} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Shadow</label>
                  <select value={formState.shadow_style} onChange={e => setFormState({...formState, shadow_style: e.target.value})} style={inputStyle}>
                    <option value="none">None</option>
                    <option value="subtle">Subtle</option>
                    <option value="soft">Soft</option>
                    <option value="bold">Bold</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div style={{ position: "sticky", top: "40px" }}>
            <div style={{ background: "#fff", padding: "40px", borderRadius: "24px", border: "1px solid #e5e7eb", boxShadow: "0 30px 60px rgba(0,0,0,0.1)" }}>
              <div 
                style={{ 
                  maxWidth: "450px",
                  margin: "0 auto",
                  background: "#fff", 
                  padding: "24px", 
                  borderRadius: `${formState.border_radius}px`, 
                  boxShadow: shadowStyles[formState.shadow_style],
                  border: "1px solid #f3f4f6",
                  fontFamily: formState.font_family,
                  position: "relative",
                  overflow: "hidden"
                }}
              >
                <div style={{ position: "absolute", top: 0, left: 0, width: "4px", height: "100%", background: formState.primary_color }} />
                <h3 style={{ fontSize: "18px", fontWeight: "800", color: formState.accent_color, marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
                   <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                   Frequently Bought Together
                </h3>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" }}>
                   {[1, 2].map(i => (
                     <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px", background: "#f9fafb", borderRadius: "8px" }}>
                        <div style={{ width: "48px", height: "48px", background: "#eee", borderRadius: "6px" }} />
                        <div>
                          <div style={{ height: "10px", width: "120px", background: "#ddd", borderRadius: "4px", marginBottom: "6px" }} />
                          <div style={{ height: "8px", width: "60px", background: "#eee", borderRadius: "4px" }} />
                        </div>
                     </div>
                   ))}
                </div>

                <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                  <span style={{ fontSize: "14px", fontWeight: "500", color: "#6b7280" }}>Bundle Price:</span>
                  <span style={{ fontSize: "18px", fontWeight: "800", color: formState.primary_color }}>$149.00</span>
                </div>

                <button style={{ 
                  width: "100%", 
                  background: formState.primary_color, 
                  color: formState.button_text_color, 
                  border: "none", 
                  padding: "14px", 
                  borderRadius: `${Math.min(parseInt(formState.border_radius), 8)}px`, 
                  fontWeight: "700",
                  cursor: "pointer"
                }}>
                  Add Everything to Cart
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
