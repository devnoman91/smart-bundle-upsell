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
  const branding = await brandingService.getBranding("volume");
  
  return { 
    branding: branding?.fields || {
      tier_active_color: "#111827",
      tier_border_color: "#e5e7eb",
      badge_color: "#dc2626",
      popular_highlight_color: "#fdf2f2",
      border_radius: "16",
      font_family: "Jost",
      title_font_size: "18",
      discount_font_size: "28",
    }
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const formData = await request.formData();
  const brandingService = new BrandingService(request, admin);
  
  const fields = {
    tier_active_color: formData.get("tier_active_color") as string,
    tier_border_color: formData.get("tier_border_color") as string,
    badge_color: formData.get("badge_color") as string,
    popular_highlight_color: formData.get("popular_highlight_color") as string,
    border_radius: formData.get("border_radius") as string,
    font_family: formData.get("font_family") as string,
    title_font_size: formData.get("title_font_size") as string,
    discount_font_size: formData.get("discount_font_size") as string,
  };

  await brandingService.updateBranding("volume", fields);
  return { success: true };
};

export default function VolumeBranding() {
  const { branding } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { showSuccess } = useToast();
  const [formState, setFormState] = useState(branding);

  useEffect(() => {
    if (actionData?.success) {
      showSuccess("Branding updated successfully!");
    }
  }, [actionData]);

  const labelStyle = { display: "block", marginBottom: "6px", fontSize: "12px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase" as const, letterSpacing: "0.05em" };
  const inputStyle = { width: "100%", padding: "12px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#f9fafb", fontSize: "14px" };
  const sectionTitleStyle = { fontSize: "14px", fontWeight: "700", marginBottom: "20px", color: "#111827", display: "flex", alignItems: "center", gap: "8px" };

  return (
    <div style={{ padding: "40px", background: "#f3f4f6", minHeight: "100vh", fontFamily: "'Jost', sans-serif" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <div style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <Link to="/app/settings" style={{ color: "#6b7280", textDecoration: "none", fontSize: "14px", display: "flex", alignItems: "center", gap: "4px", marginBottom: "8px" }}>
              <span style={{ fontSize: "18px" }}>←</span> Back to Settings
            </Link>
            <h1 style={{ fontSize: "32px", fontWeight: "800", color: "#111827", letterSpacing: "-0.02em" }}>Volume Branding</h1>
          </div>
          <Form method="post">
            <input type="hidden" name="tier_active_color" value={formState.tier_active_color} />
            <input type="hidden" name="tier_border_color" value={formState.tier_border_color} />
            <input type="hidden" name="badge_color" value={formState.badge_color} />
            <input type="hidden" name="popular_highlight_color" value={formState.popular_highlight_color} />
            <input type="hidden" name="border_radius" value={formState.border_radius} />
            <input type="hidden" name="font_family" value={formState.font_family} />
            <input type="hidden" name="title_font_size" value={formState.title_font_size} />
            <input type="hidden" name="discount_font_size" value={formState.discount_font_size} />
            <button type="submit" style={{ background: "#111827", color: "#fff", border: "none", padding: "12px 32px", borderRadius: "10px", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
              Publish Changes
            </button>
          </Form>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "450px 1fr", gap: "40px", alignItems: "start" }}>
          {/* Configurator */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            
            {/* Colors Group */}
            <div style={{ background: "#fff", padding: "32px", borderRadius: "20px", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={sectionTitleStyle}>
                <span style={{ background: "#eff6ff", padding: "8px", borderRadius: "8px", color: "#2563eb" }}>🎨</span> Interactive Colors
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={labelStyle}>Active Tier</label>
                  <input type="color" value={formState.tier_active_color} onChange={e => setFormState({...formState, tier_active_color: e.target.value})} style={{ ...inputStyle, padding: "2px", height: "44px" }} />
                </div>
                <div>
                  <label style={labelStyle}>Border Color</label>
                  <input type="color" value={formState.tier_border_color} onChange={e => setFormState({...formState, tier_border_color: e.target.value})} style={{ ...inputStyle, padding: "2px", height: "44px" }} />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "16px" }}>
                <div>
                  <label style={labelStyle}>Badge Color</label>
                  <input type="color" value={formState.badge_color} onChange={e => setFormState({...formState, badge_color: e.target.value})} style={{ ...inputStyle, padding: "2px", height: "44px" }} />
                </div>
                <div>
                  <label style={labelStyle}>Highlight</label>
                  <input type="color" value={formState.popular_highlight_color} onChange={e => setFormState({...formState, popular_highlight_color: e.target.value})} style={{ ...inputStyle, padding: "2px", height: "44px" }} />
                </div>
              </div>
            </div>

            {/* Typography & Shape */}
            <div style={{ background: "#fff", padding: "32px", borderRadius: "20px", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={sectionTitleStyle}>
                <span style={{ background: "#fef2f2", padding: "8px", borderRadius: "8px", color: "#dc2626" }}>🔠</span> Typography & Shape
              </div>
              <label style={labelStyle}>Font Family</label>
              <select value={formState.font_family} onChange={e => setFormState({...formState, font_family: e.target.value})} style={inputStyle}>
                <option value="Jost">Jost (Premium Sans)</option>
                <option value="Inter">Inter (Clean Look)</option>
                <option value="serif">Classic Serif</option>
              </select>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "16px" }}>
                <div>
                  <label style={labelStyle}>Title Size</label>
                  <input type="number" value={formState.title_font_size} onChange={e => setFormState({...formState, title_font_size: e.target.value})} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Discount Size</label>
                  <input type="number" value={formState.discount_font_size} onChange={e => setFormState({...formState, discount_font_size: e.target.value})} style={inputStyle} />
                </div>
              </div>

              <div style={{ marginTop: "16px" }}>
                <label style={labelStyle}>Border Radius (px)</label>
                <input type="range" min="0" max="40" value={formState.border_radius} onChange={e => setFormState({...formState, border_radius: e.target.value})} style={{ width: "100%", margin: "14px 0" }} />
              </div>
            </div>
          </div>

          {/* High Fidelity Preview */}
          <div style={{ position: "sticky", top: "40px" }}>
            <div style={{ background: "#fff", padding: "12px", borderRadius: "24px", border: "1px solid #e5e7eb", boxShadow: "0 30px 60px rgba(0,0,0,0.1)" }}>
              <div style={{ padding: "8px 16px", borderBottom: "1px solid #f3f4f6", display: "flex", gap: "4px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ff5f57" }} />
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ffbd2e" }} />
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#27c93f" }} />
              </div>

              <div style={{ padding: "40px", background: "#fdfdfd" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "450px", margin: "0 auto" }}>
                   
                   {/* Inactive Tier */}
                   <div style={{ padding: "20px", border: `1px solid ${formState.tier_border_color}`, borderRadius: `${formState.border_radius}px`, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: 0.6 }}>
                      <div>
                        <div style={{ fontFamily: formState.font_family, fontSize: "14px", fontWeight: "600", color: "#6b7280" }}>Buy 2+</div>
                        <div style={{ fontFamily: formState.font_family, fontSize: "20px", fontWeight: "800", color: "#111827" }}>Save 10%</div>
                      </div>
                      <div style={{ width: "20px", height: "20px", borderRadius: "50%", border: `2px solid ${formState.tier_border_color}` }} />
                   </div>

                   {/* Active Tier (Popular) */}
                   <div style={{ 
                     padding: "24px", 
                     border: `2.5px solid ${formState.tier_active_color}`, 
                     background: formState.popular_highlight_color,
                     borderRadius: `${formState.border_radius}px`, 
                     position: "relative",
                     boxShadow: "0 10px 20px rgba(0,0,0,0.05)",
                     transition: "all 0.3s ease"
                   }}>
                      <div style={{ 
                        position: "absolute", 
                        top: "-12px", 
                        right: "24px", 
                        background: formState.badge_color, 
                        color: "#fff", 
                        padding: "4px 12px", 
                        borderRadius: "20px", 
                        fontSize: "10px", 
                        fontWeight: "900",
                        letterSpacing: "0.05em"
                      }}>MOST POPULAR</div>
                      
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <div style={{ fontFamily: formState.font_family, fontSize: `${formState.title_font_size}px`, fontWeight: "800", color: "#111827", marginBottom: "4px" }}>Buy 3+</div>
                          <div style={{ fontFamily: formState.font_family, fontSize: `${formState.discount_font_size}px`, fontWeight: "900", color: formState.tier_active_color, letterSpacing: "-0.02em" }}>Save 20%</div>
                        </div>
                        <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: formState.tier_active_color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#fff" }} />
                        </div>
                      </div>
                   </div>

                   {/* Inactive Tier */}
                   <div style={{ padding: "20px", border: `1px solid ${formState.tier_border_color}`, borderRadius: `${formState.border_radius}px`, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: 0.6 }}>
                      <div>
                        <div style={{ fontFamily: formState.font_family, fontSize: "14px", fontWeight: "600", color: "#6b7280" }}>Buy 5+</div>
                        <div style={{ fontFamily: formState.font_family, fontSize: "20px", fontWeight: "800", color: "#111827" }}>Save 30%</div>
                      </div>
                      <div style={{ width: "20px", height: "20px", borderRadius: "50%", border: `2px solid ${formState.tier_border_color}` }} />
                   </div>

                </div>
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
