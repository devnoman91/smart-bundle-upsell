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
      bundle_name: "Volume discount",
      title: "BUY IN BULK AND GET A DISCOUNT!",
      description: "The more you buy, the more you save!",
      tier1_label: "Buy 2+",
      tier1_discount: "10",
      tier1_price: "2",
      tier2_label: "Buy 3+",
      tier2_discount: "15",
      tier2_price: "3",
      tier3_label: "Buy 5+",
      tier3_discount: "20",
      tier3_price: "5",
      main_bg_color: "#0f8144",
      title_text_color: "#ebec04",
      priority_sequence: "100",
      bundle_status: "Active",
      show_widget: "Show",
      schedule_bundle: false,
      apply_subscription: true,
      renewals: "Unlimited",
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
    bundle_name: formData.get("bundle_name") as string,
    title: formData.get("title") as string,
    description: formData.get("description") as string,
    tier1_label: formData.get("tier1_label") as string,
    tier1_discount: formData.get("tier1_discount") as string,
    tier1_price: formData.get("tier1_price") as string,
    tier2_label: formData.get("tier2_label") as string,
    tier2_discount: formData.get("tier2_discount") as string,
    tier2_price: formData.get("tier2_price") as string,
    tier3_label: formData.get("tier3_label") as string,
    tier3_discount: formData.get("tier3_discount") as string,
    tier3_price: formData.get("tier3_price") as string,
    main_bg_color: formData.get("main_bg_color") as string,
    title_text_color: formData.get("title_text_color") as string,
    priority_sequence: formData.get("priority_sequence") as string,
    bundle_status: formData.get("bundle_status") as string,
    show_widget: formData.get("show_widget") as string,
    schedule_bundle: formData.get("schedule_bundle") === "on",
    apply_subscription: formData.get("apply_subscription") === "on",
    renewals: formData.get("renewals") as string,
    tier_active_color: formData.get("tier_active_color") as string,
    tier_border_color: formData.get("tier_border_color") as string,
    badge_color: formData.get("badge_color") as string,
    popular_highlight_color: formData.get("popular_highlight_color") as string,
    border_radius: formData.get("border_radius") as string,
    font_family: formData.get("font_family") as string,
    title_font_size: formData.get("title_font_size") as string,
    discount_font_size: formData.get("discount_font_size") as string,
  };

  try {
    await brandingService.updateBranding("volume", fields);
    return { success: true };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("Failed to save branding:", errorMsg);
    return { success: false, error: errorMsg };
  }
};

export default function VolumeBranding() {
  const { branding } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { showSuccess, showError } = useToast();
  const [formState, setFormState] = useState(branding);
  const [showBanner, setShowBanner] = useState(true);
  const [selectedTier, setSelectedTier] = useState(1); // 0 = tier 1, 1 = tier 2 (popular), 2 = tier 3

  useEffect(() => {
    if (actionData?.success) {
      showSuccess("Bundle updated successfully!");
    } else if (actionData?.error) {
      showError(`Failed to save: ${actionData.error}`);
    }
  }, [actionData, showSuccess, showError]);

  const labelStyle = { fontSize: "15px", fontWeight: "500", color: "#434342CC", marginBottom: "8px", display: "block" };
  const helperTextStyle = { fontSize: "12px", fontWeight: "400", color: "#A3A39F", marginTop: "6px", display: "block" };
  const inputStyle = { width: "95%", padding: "10px 12px", border: "1px solid #CAC4C4", borderRadius: "6px", fontSize: "14px", fontWeight: "400", color: "#434342CC", fontFamily: "inherit" };
  const selectStyle = {  width: "100%",  padding: "10px 12px", border: "1px solid #CAC4C4", borderRadius: "6px", fontSize: "14px", fontWeight: "400", color: "#434342CC", fontFamily: "inherit" , appearance: "none" as const, backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%236b7280' d='M0 0l6 8 6-8z'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center", paddingRight: "32px" };

  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <div style={{ padding: "20px 32px" }}>
        {/* Header */}
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Link to="/app/settings" style={{ background: "none",
            border: "2px solid #111827",
            width: "30px",
            height: "25px",
            borderRadius: "5px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: "18px",
            color: "#111827", }}>
              <svg style={{width:"14px", height:"14px", color:"#000" }} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12l4-4m-4 4 4 4"/>
          </svg>
              </Link>
            <h1 style={{ fontSize: "22px", fontWeight: "700", color: "#111827", margin: 0 }}>Bundle</h1>
          </div>
          <Form method="post">
            <input type="hidden" name="bundle_name" value={formState.bundle_name} />
            <input type="hidden" name="title" value={formState.title} />
            <input type="hidden" name="description" value={formState.description} />
            <input type="hidden" name="tier1_label" value={formState.tier1_label} />
            <input type="hidden" name="tier1_discount" value={formState.tier1_discount} />
            <input type="hidden" name="tier1_price" value={formState.tier1_price} />
            <input type="hidden" name="tier2_label" value={formState.tier2_label} />
            <input type="hidden" name="tier2_discount" value={formState.tier2_discount} />
            <input type="hidden" name="tier2_price" value={formState.tier2_price} />
            <input type="hidden" name="tier3_label" value={formState.tier3_label} />
            <input type="hidden" name="tier3_discount" value={formState.tier3_discount} />
            <input type="hidden" name="tier3_price" value={formState.tier3_price} />
            <input type="hidden" name="main_bg_color" value={formState.main_bg_color} />
            <input type="hidden" name="title_text_color" value={formState.title_text_color} />
            <input type="hidden" name="priority_sequence" value={formState.priority_sequence} />
            <input type="hidden" name="bundle_status" value={formState.bundle_status} />
            <input type="hidden" name="show_widget" value={formState.show_widget} />
            <input type="hidden" name="schedule_bundle" value={formState.schedule_bundle ? "on" : ""} />
            <input type="hidden" name="apply_subscription" value={formState.apply_subscription ? "on" : ""} />
            <input type="hidden" name="renewals" value={formState.renewals} />
            <input type="hidden" name="tier_active_color" value={formState.tier_active_color} />
            <input type="hidden" name="tier_border_color" value={formState.tier_border_color} />
            <input type="hidden" name="badge_color" value={formState.badge_color} />
            <input type="hidden" name="popular_highlight_color" value={formState.popular_highlight_color} />
            <input type="hidden" name="border_radius" value={formState.border_radius} />
            <input type="hidden" name="font_family" value={formState.font_family} />
            <input type="hidden" name="title_font_size" value={formState.title_font_size} />
            <input type="hidden" name="discount_font_size" value={formState.discount_font_size} />
            <button type="submit" style={{ background: "#3f3f46", color: "#fff", border: "none", padding: "10px 24px", borderRadius: "6px", fontWeight: "600", cursor: "pointer", fontSize: "14px" }}>
              Save Bundle
            </button>
          </Form>
        </div>
      </div>

      <div style={{ padding: "0 32px 40px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* Info Banner */}
          {showBanner && (
            <div style={{ background: "#fff", border: "1px solid #000", borderRadius: "12px", padding: "16px 20px", marginBottom: "32px", display: "flex", gap: "16px", alignItems: "flex-start" }}>
              <span style={{ fontSize: "16px", lineHeight: "1.4", color: "#111827", marginTop: "2px" }}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13 6.5C13 10.0899 10.0899 13 6.5 13C2.91015 13 0 10.0899 0 6.5C0 2.91015 2.91015 0 6.5 0C10.0899 0 13 2.91015 13 6.5Z" fill="#434342"/>
                  <path d="M6.2 4.1H6.9L6.76 7.6H6.34L6.2 4.1ZM6.165 8.72C6.165 8.61267 6.20233 8.52167 6.277 8.447C6.35633 8.37233 6.44733 8.335 6.55 8.335C6.65733 8.335 6.74833 8.37233 6.823 8.447C6.89767 8.52167 6.935 8.61267 6.935 8.72C6.935 8.82267 6.89767 8.91367 6.823 8.993C6.74833 9.06767 6.65733 9.105 6.55 9.105C6.44733 9.105 6.35633 9.06767 6.277 8.993C6.20233 8.91367 6.165 8.82267 6.165 8.72Z" fill="white"/>
                  </svg>
              </span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: "15px", color: "#374151", lineHeight: "1.6" }}>
                  Use this bundle if you can't use the standalone bundle, for example, to combine the bundle with subscription. Volume discount widget will be displayed below the add to cart buttons on product pages. The discount will be automatically applied at checkout. You can quickly learn how to set up this volume discount by watching our <span style={{ textDecoration: "underline", color: "#2563eb" }}>video tutorial</span>
                </p>
              </div>
              <button onClick={() => setShowBanner(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#6b7280", padding: 0, width: "20px", height: "20px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>×</button>
            </div>
          )}
         <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", marginBottom: "32px" }}>
          {/* General information & Widget preview */}
          <div style={{  }}>
            {/* Left - General information */}
            <div style={{ background: "#f9fafb", padding: "28px", borderRadius: "6px", marginBottom: "24px" }} >
              <h2 style={{ fontSize: "20px", fontWeight: "600", margin: "0", color: "#434342", marginBottom: "5px" }}>General information</h2>
              <p style={{ fontSize: "14px", color: "#A3A39F", margin: "0", marginBottom: "17px", fontWeight: "400" }}>Landing page and quick checkout URL will be available after you save the bundle.</p>

              <div style={{ marginBottom: "20px" }}>
                <label style={labelStyle}>Bundle name</label>
                <input type="text" value={formState.bundle_name} onChange={e => setFormState({...formState, bundle_name: e.target.value})} style={inputStyle} />
                <span style={helperTextStyle}>Bundle name will be displayed in checkout.</span>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={labelStyle}>Title</label>
                <input type="text" value={formState.title} onChange={e => setFormState({...formState, title: e.target.value})} style={inputStyle} />
                <span style={helperTextStyle}>Title will be displayed in bundle widgets.</span>
              </div>

            </div>

            {/* Tier Configuration */}
            <div style={{ background: "#f9fafb", padding: "28px", borderRadius: "6px", marginBottom: "24px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: "600", margin: "0", color: "#434342", marginBottom: "17px" }}>Tier Configuration</h2>

              {/* Tier 1 */}
              <div style={{ marginBottom: "24px", padding: "16px", background: "#fff", borderRadius: "6px", border: "1px solid #e5e7eb" }}>
                <h3 style={{ fontSize: "14px", fontWeight: "600", color: "#111827", margin: "0 0 12px 0" }}>Tier 1</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={labelStyle}>Label</label>
                    <input type="text" value={formState.tier1_label || "Buy 2+"} onChange={e => setFormState({...formState, tier1_label: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Discount %</label>
                    <input type="number" value={formState.tier1_discount || "10"} onChange={e => setFormState({...formState, tier1_discount: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Price</label>
                    <input type="number" value={formState.tier1_price || "2"} onChange={e => setFormState({...formState, tier1_price: e.target.value})} style={inputStyle} />
                  </div>
                </div>
              </div>

              {/* Tier 2 */}
              <div style={{ marginBottom: "24px", padding: "16px", background: "#fff", borderRadius: "6px", border: "2px solid #0f8144" }}>
                <h3 style={{ fontSize: "14px", fontWeight: "600", color: "#111827", margin: "0 0 12px 0" }}>Tier 2 <span style={{ color: "#0f8144", fontSize: "12px", fontWeight: "700" }}>(MOST POPULAR)</span></h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={labelStyle}>Label</label>
                    <input type="text" value={formState.tier2_label || "Buy 3+"} onChange={e => setFormState({...formState, tier2_label: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Discount %</label>
                    <input type="number" value={formState.tier2_discount || "15"} onChange={e => setFormState({...formState, tier2_discount: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Price</label>
                    <input type="number" value={formState.tier2_price || "3"} onChange={e => setFormState({...formState, tier2_price: e.target.value})} style={inputStyle} />
                  </div>
                </div>
              </div>

              {/* Tier 3 */}
              <div style={{ padding: "16px", background: "#fff", borderRadius: "6px", border: "1px solid #e5e7eb" }}>
                <h3 style={{ fontSize: "14px", fontWeight: "600", color: "#111827", margin: "0 0 12px 0" }}>Tier 3</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={labelStyle}>Label</label>
                    <input type="text" value={formState.tier3_label || "Buy 5+"} onChange={e => setFormState({...formState, tier3_label: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Discount %</label>
                    <input type="number" value={formState.tier3_discount || "20"} onChange={e => setFormState({...formState, tier3_discount: e.target.value})} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Price</label>
                    <input type="number" value={formState.tier3_price || "5"} onChange={e => setFormState({...formState, tier3_price: e.target.value})} style={inputStyle} />
                  </div>
                </div>
              </div>
            </div>


          {/* Colors */}
          <div style={{ background: "#f9fafb", padding: "28px", borderRadius: "6px" }}>
            <h2 style={{ fontSize: "20px", fontWeight: "600", margin: "0", color: "#434342", marginBottom: "17px" }}>Colors</h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
              <div>
                <label style={labelStyle}>Main Background Color</label>
                <input type="color" value={formState.main_bg_color || "#0f8144"} onChange={e => setFormState({...formState, main_bg_color: e.target.value})} style={{ ...inputStyle, height: "40px", padding: "4px", cursor: "pointer" }} />
                <span style={helperTextStyle}>Background overlay & button color</span>
              </div>
              <div>
                <label style={labelStyle}>Title Text Color</label>
                <input type="color" value={formState.title_text_color || "#ebec04"} onChange={e => setFormState({...formState, title_text_color: e.target.value})} style={{ ...inputStyle, height: "40px", padding: "4px", cursor: "pointer" }} />
                <span style={helperTextStyle}>Title/heading text color</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
              <div>
                <label style={labelStyle}>Active Tier Color</label>
                <input type="color" value={formState.tier_active_color} onChange={e => setFormState({...formState, tier_active_color: e.target.value})} style={{ ...inputStyle, height: "40px", padding: "4px", cursor: "pointer" }} />
                <span style={helperTextStyle}>Selected tier text color</span>
              </div>
              <div>
                <label style={labelStyle}>Border Color</label>
                <input type="color" value={formState.tier_border_color} onChange={e => setFormState({...formState, tier_border_color: e.target.value})} style={{ ...inputStyle, height: "40px", padding: "4px", cursor: "pointer" }} />
                <span style={helperTextStyle}>Inactive tier border color</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div>
                <label style={labelStyle}>Badge Color</label>
                <input type="color" value={formState.badge_color} onChange={e => setFormState({...formState, badge_color: e.target.value})} style={{ ...inputStyle, height: "40px", padding: "4px", cursor: "pointer" }} />
                <span style={helperTextStyle}>Popular tier badge</span>
              </div>
              <div>
                <label style={labelStyle}>Highlight Background</label>
                <input type="color" value={formState.popular_highlight_color} onChange={e => setFormState({...formState, popular_highlight_color: e.target.value})} style={{ ...inputStyle, height: "40px", padding: "4px", cursor: "pointer" }} />
                <span style={helperTextStyle}>Popular tier background</span>
              </div>
            </div>
          </div>
          </div>
          {/* Right - Widget preview */}
         <div style={{padding:"40px 10px",fontFamily: formState.font_family, position: "sticky", top: "100px", height:"fit-content",borderRadius:"10px", overflow:"hidden" }}>
              <h2 style={{fontWeight: 600,
                  fontSize: "clamp(26px, 2vw, 40px)",
                  lineHeight: "100%",
                  color: formState.title_text_color || "#ebec04",
                  margin: "0 0 15px 0",
                  textAlign: "center",position: "relative", zIndex: "2",}}>{formState.title}</h2>
              <div style={{
                position: "absolute",
                top: 0,
                right: 0,
                left: 0,
                margin: "auto",
                width: "100%",
                height: "60%",
                background: formState.main_bg_color || "#0f8144",
                zIndex: "1",
                display: "flex"
              }} />
              <div style={{border:`5px solid ${formState.main_bg_color || "#0f8144"}`,borderRadius:"20px",padding:"20px",background:"#fff", position: "relative", zIndex: "2",}}>

                {[
                  { label: formState.tier1_label || "Buy 2+", discount: formState.tier1_discount || "10", price: formState.tier1_price || "2", popular: false },
                  { label: formState.tier2_label || "Buy 3+", discount: formState.tier2_discount || "15", price: formState.tier2_price || "3", popular: true },
                  { label: formState.tier3_label || "Buy 5+", discount: formState.tier3_discount || "20", price: formState.tier3_price || "5", popular: false }
                ].map((tier,i)=>(
                  <div key={i} onClick={() => setSelectedTier(i)} style={{
                    display:"flex",justifyContent:"space-between",alignItems:"center",
                    border:selectedTier === i ?`2px solid ${formState.main_bg_color || "#0f8144"}`:`1px solid ${formState.tier_border_color}`,
                    borderRadius: `${formState.border_radius}px`,
                    padding:"10px",
                    marginBottom:"10px",
                    background: selectedTier === i ? formState.popular_highlight_color : "transparent",
                    position: "relative",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    boxShadow: selectedTier === i ? "0 2px 8px rgba(0,0,0,0.1)" : "none"
                  }}>
                    {tier.popular && (
                      <div style={{
                        position: "absolute",
                        top: "-12px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        background: formState.badge_color,
                        color: "#fff",
                        padding: "2px 8px",
                        borderRadius: "10px",
                        fontSize: "9px",
                        fontWeight: "700",
                        textTransform: "uppercase",
                        whiteSpace: "nowrap"
                      }}>
                        Most Popular
                      </div>
                    )}
                    <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
                      <input
                        type="radio"
                        checked={selectedTier === i}
                        onChange={() => setSelectedTier(i)}
                        onClick={(e) => e.stopPropagation()}
                        style={{accentColor: formState.main_bg_color || "#0f8144", width: "16px", height: "16px", cursor: "pointer"}}
                      />
                      <b style={{fontSize: `${formState.title_font_size}px`, color: formState.tier_active_color, fontFamily: formState.font_family}}>{tier.label}</b>
                    </div>
                    <span style={{background: formState.main_bg_color || "#0f8144",color:"#fff",padding:"4px 10px",borderRadius:"8px", fontSize: "13px", fontWeight: "600"}}>
                      Save {tier.discount}%
                    </span>
                    <span style={{fontSize: "14px", color: "#6b7280"}}>${tier.price}.00</span>
                  </div>
                ))}

                <button style={{width:"100%",padding:"12px",background: formState.main_bg_color || "#0f8144",color:"#fff",border:"0",borderRadius:"8px", fontWeight: "700", fontSize: "16px", cursor: "pointer"}}>
                  Add To Cart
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
