import type { ActionFunctionArgs, HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, useActionData, useSubmit, Form, Link } from "react-router";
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
      primary_color: "#000000",
      secondary_color: "#ffffff",
      accent_color: "#000000",
      button_text_color: "#ffffff",
      border_radius: "12",
      heading_alignment: "center",
      font_family: "Jost",
      title_font_size: "24",
      price_font_size: "18",
      shadow_style: "none",
      container_padding: "24"
    }
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const formData = await request.formData();
  const brandingService = new BrandingService(request, admin);
  
  const fields = {
    primary_color: formData.get("primary_color") as string,
    secondary_color: formData.get("secondary_color") as string,
    accent_color: formData.get("accent_color") as string,
    button_text_color: formData.get("button_text_color") as string,
    border_radius: formData.get("border_radius") as string,
    heading_alignment: formData.get("heading_alignment") as string,
    font_family: formData.get("font_family") as string,
    title_font_size: formData.get("title_font_size") as string,
    price_font_size: formData.get("price_font_size") as string,
    shadow_style: formData.get("shadow_style") as string,
    container_padding: formData.get("container_padding") as string,
  };

  await brandingService.updateBranding("classic", fields);
  return { success: true };
};

export default function ClassicBranding() {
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
  const inputStyle = { width: "100%", padding: "12px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#f9fafb", fontSize: "14px", transition: "all 0.2s" };
  const sectionTitleStyle = { fontSize: "14px", fontWeight: "700", marginBottom: "20px", color: "#111827", display: "flex", alignItems: "center", gap: "8px" };

  const shadowStyles: Record<string, string> = {
    none: "none",
    subtle: "0 2px 4px rgba(0,0,0,0.05)",
    soft: "0 10px 25px rgba(0,0,0,0.1)",
    bold: "0 20px 50px rgba(0,0,0,0.15)"
  };

  return (
    <div style={{ padding: "40px", background: "#f3f4f6", minHeight: "100vh", fontFamily: "'Jost', sans-serif" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <div style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <Link to="/app/settings" style={{ color: "#6b7280", textDecoration: "none", fontSize: "14px", display: "flex", alignItems: "center", gap: "4px", marginBottom: "8px" }}>
              <span style={{ fontSize: "18px" }}>←</span> Back to Settings
            </Link>
            <h1 style={{ fontSize: "32px", fontWeight: "800", color: "#111827", letterSpacing: "-0.02em" }}>Classical Branding</h1>
          </div>
          <Form method="post">
            <input type="hidden" name="primary_color" value={formState.primary_color} />
            <input type="hidden" name="secondary_color" value={formState.secondary_color} />
            <input type="hidden" name="accent_color" value={formState.accent_color} />
            <input type="hidden" name="button_text_color" value={formState.button_text_color} />
            <input type="hidden" name="border_radius" value={formState.border_radius} />
            <input type="hidden" name="heading_alignment" value={formState.heading_alignment} />
            <input type="hidden" name="font_family" value={formState.font_family} />
            <input type="hidden" name="title_font_size" value={formState.title_font_size} />
            <input type="hidden" name="price_font_size" value={formState.price_font_size} />
            <input type="hidden" name="shadow_style" value={formState.shadow_style} />
            <input type="hidden" name="container_padding" value={formState.container_padding} />
            <button type="submit" style={{ background: "#111827", color: "#fff", border: "none", padding: "12px 32px", borderRadius: "10px", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", transition: "all 0.2s" }}>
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
                <span style={{ background: "#eff6ff", padding: "8px", borderRadius: "8px", color: "#2563eb" }}>🎨</span> Theme Colors
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={labelStyle}>Primary</label>
                  <div style={{ position: "relative" }}>
                    <input type="color" value={formState.primary_color} onChange={e => setFormState({...formState, primary_color: e.target.value})} style={{ ...inputStyle, padding: "2px", height: "44px" }} />
                  </div>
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

            {/* Typography Group */}
            <div style={{ background: "#fff", padding: "32px", borderRadius: "20px", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={sectionTitleStyle}>
                <span style={{ background: "#fef2f2", padding: "8px", borderRadius: "8px", color: "#dc2626" }}>🔤</span> Typography
              </div>
              <label style={labelStyle}>Font Family</label>
              <select value={formState.font_family} onChange={e => setFormState({...formState, font_family: e.target.value})} style={inputStyle}>
                <option value="Jost">Jost (Premium Sans)</option>
                <option value="Inter">Inter (Clean Look)</option>
                <option value="serif">Classic Serif</option>
                <option value="monospace">Modern Mono</option>
              </select>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "16px" }}>
                <div>
                  <label style={labelStyle}>Title Size</label>
                  <input type="number" value={formState.title_font_size} onChange={e => setFormState({...formState, title_font_size: e.target.value})} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Price Size</label>
                  <input type="number" value={formState.price_font_size} onChange={e => setFormState({...formState, price_font_size: e.target.value})} style={inputStyle} />
                </div>
              </div>
            </div>

            {/* Visual Effects Group */}
            <div style={{ background: "#fff", padding: "32px", borderRadius: "20px", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={sectionTitleStyle}>
                <span style={{ background: "#f0fdf4", padding: "8px", borderRadius: "8px", color: "#16a34a" }}>✨</span> Appearance
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={labelStyle}>Roundness</label>
                  <input type="range" min="0" max="40" value={formState.border_radius} onChange={e => setFormState({...formState, border_radius: e.target.value})} style={{ width: "100%", margin: "14px 0" }} />
                </div>
                <div>
                  <label style={labelStyle}>Shadow</label>
                  <select value={formState.shadow_style} onChange={e => setFormState({...formState, shadow_style: e.target.value})} style={inputStyle}>
                    <option value="none">None</option>
                    <option value="subtle">Subtle</option>
                    <option value="soft">Soft Floating</option>
                    <option value="bold">Bold Elevation</option>
                  </select>
                </div>
              </div>
              
              <div style={{ marginTop: "16px" }}>
                <label style={labelStyle}>Heading Align</label>
                <div style={{ background: "#f3f4f6", padding: "4px", borderRadius: "10px", display: "inline-flex", gap: "4px" }}>
                  {["left", "center", "right"].map(align => (
                    <button 
                      key={align} 
                      onClick={() => setFormState({...formState, heading_alignment: align})} 
                      style={{ 
                        padding: "6px 12px", 
                        borderRadius: "8px", 
                        border: "none", 
                        background: formState.heading_alignment === align ? "#fff" : "transparent",
                        boxShadow: formState.heading_alignment === align ? "0 2px 4px rgba(0,0,0,0.1)" : "none",
                        fontSize: "12px",
                        fontWeight: "600",
                        cursor: "pointer",
                        textTransform: "capitalize"
                      }}
                    >
                      {align}
                    </button>
                  ))}
                </div>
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
                <div 
                  style={{ 
                    margin: "0 auto",
                    maxWidth: "500px",
                    background: "#fff", 
                    padding: `${formState.container_padding}px`, 
                    borderRadius: `${formState.border_radius}px`, 
                    boxShadow: shadowStyles[formState.shadow_style],
                    border: "1px solid #f3f4f6",
                    transition: "all 0.3s ease"
                  }}
                >
                   <h3 style={{ 
                     fontFamily: formState.font_family,
                     textAlign: formState.heading_alignment as any, 
                     color: formState.accent_color, 
                     fontSize: `${formState.title_font_size}px`,
                     fontWeight: "800",
                     marginBottom: "20px",
                     letterSpacing: "-0.01em"
                   }}>
                     Limited Edition Collection
                   </h3>
                   
                   <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px", marginBottom: "24px" }}>
                      <div style={{ background: "#f9fafb", borderRadius: "12px", overflow: "hidden" }}>
                        <div style={{ background: "#E5E7EB", height: "140px" }} />
                        <div style={{ padding: "12px" }}>
                          <div style={{ height: "8px", width: "60%", background: "#E5E7EB", borderRadius: "4px", marginBottom: "6px" }} />
                          <div style={{ height: "12px", width: "40%", background: formState.primary_color, opacity: 0.2, borderRadius: "4px" }} />
                        </div>
                      </div>
                      <div style={{ background: "#f9fafb", borderRadius: "12px", overflow: "hidden" }}>
                        <div style={{ background: "#E5E7EB", height: "140px" }} />
                        <div style={{ padding: "12px" }}>
                          <div style={{ height: "8px", width: "60%", background: "#E5E7EB", borderRadius: "4px", marginBottom: "6px" }} />
                          <div style={{ height: "12px", width: "40%", background: formState.primary_color, opacity: 0.2, borderRadius: "4px" }} />
                        </div>
                      </div>
                   </div>

                   <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", padding: "12px", background: "#f9fafb", borderRadius: "8px" }}>
                      <span style={{ fontSize: "14px", color: "#6b7280", fontWeight: "600" }}>Total Bundle Price</span>
                      <span style={{ fontSize: `${formState.price_font_size}px`, fontWeight: "800", color: "#111827" }}>$129.00</span>
                   </div>

                   <button style={{ 
                     width: "100%", 
                     background: formState.primary_color, 
                     color: formState.button_text_color, 
                     border: "none", 
                     padding: "16px", 
                     borderRadius: `${Math.min(parseInt(formState.border_radius), 12)}px`, 
                     fontWeight: "800",
                     fontSize: "14px",
                     cursor: "pointer",
                     transition: "transform 0.1s active"
                   }}>
                     Add Bundle to Cart
                   </button>
                </div>
              </div>
            </div>
            <p style={{ textAlign: "center", fontStyle: "italic", fontSize: "12px", color: "#9ca3af", marginTop: "16px" }}>
              * This is a simulated storefront preview based on your current settings
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
