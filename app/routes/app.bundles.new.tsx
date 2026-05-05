import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { redirect } from "react-router";
import { useActionData, useSubmit, useLoaderData, Link, useRouteError } from "react-router";
import { useState, useEffect } from "react";
import { authenticate } from "../shopify.server";
import { BundleService } from "../services/bundle.server";
import { requireActiveSubscription } from "../services/billing.server";
import { ensureBundleMetaobjectDefinition } from "../services/setup.server";
import { ProductSelector } from "../components/ProductSelector";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { useToast } from "../hooks/useToast";

const bundleTypeNames: Record<string, string> = {
  "classic": "Classic Pick & Mix",
  "bundle_pdp": "Premium Buy All",
  "volume_discount": "Volume Discount",
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  try {
    const { session } = await authenticate.admin(request);
    if (!session?.shop) {
      throw new Error("No shop found");
    }

    await requireActiveSubscription(session.shop);

    const url = new URL(request.url);
    const selectedType = url.searchParams.get("type") || "classic";
    return { selectedType };
  } catch (error) {
    // Let Response errors (302 redirects) bubble up to framework
    if (error instanceof Response) {
      console.log("[BUNDLE NEW LOADER] Auth redirect (302):", error.status);
      throw error;
    }
    console.error("[BUNDLE NEW LOADER] Auth failed:", error);
    throw error;
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  try {
    const { admin, session } = await authenticate.admin(request);
    if (!session?.shop) {
      return { error: "❌ No shop found. Please log in again." };
    }

    const formData = await request.formData();
    const submitAction = formData.get("_action");

    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const bundleType = formData.get("bundleType") as any || "classic";
    const discountType = formData.get("discountType") as string;
    const discountValue = parseFloat(formData.get("discountValue") as string) || 0;
    const status = formData.get("status") as string || "draft";
    const productsJson = formData.get("products") as string;
    const tiersJson = formData.get("tiers") as string;

    // Validate
    if (!title?.trim()) {
      return { error: "❌ Bundle title is required" };
    }

    let products = JSON.parse(productsJson || "[]");

    // For volume_discount, get products from tiers if available
    if (bundleType === "volume_discount" && tiersJson) {
      const tiers = JSON.parse(tiersJson);
      if (tiers.length > 0 && tiers[0].products) {
        products = tiers[0].products; // Use products from first tier
      }
    }

    if (products.length === 0) {
      return { error: "❌ At least one product is required" };
    }

    // Create bundle
    const bundleService = new BundleService(request, session.shop, admin);
    const bundleData: any = {
      title,
      description,
      bundleType: bundleType as any,
      discountType: bundleType === "volume_discount" ? "percentage" : (discountType as "fixed" | "percentage" | "none"),
      discountValue: bundleType === "volume_discount" ? 0 : discountValue, // Volume discount doesn't use single discount value
      status: status as "draft" | "active",
      products,
    };

    // For volume_discount bundles, add tier configuration
    if (bundleType === "volume_discount" && tiersJson) {
      const tiers = JSON.parse(tiersJson);
      bundleData.configuration = {
        tiers: tiers.map((t: any) => ({
          qty: parseInt(String(t.qty)) || 1,
          discountPct: parseFloat(String(t.discountPct)) || 0,
        })),
      };
    }

    // Ensure metaobject definition exists (create only if missing, don't delete existing bundles)
    const definitionReady = await ensureBundleMetaobjectDefinition(request, admin);
    if (!definitionReady) {
      return { error: "❌ Failed to prepare bundle metaobject definition. Please try again." };
    }

    // Set status based on action (no draft phase - all bundles go directly to metaobjects)
    if (submitAction === "save_draft") {
      bundleData.status = "draft";
    } else if (submitAction === "publish") {
      bundleData.status = "active";
    } else {
      return { error: "Invalid action" };
    }

    await bundleService.createBundle(bundleData);
    return redirect(`/app/bundles`);
  } catch (error) {
    // Let Response errors (302 redirects) bubble up to framework
    if (error instanceof Response) {
      throw error;
    }
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CREATE BUNDLE ACTION] ✗ Error:", msg);
    return { error: `❌ Failed: ${msg}` };
  }
};

export default function NewBundle() {
  const actionData = useActionData<typeof action>();
  const loaderData = useLoaderData<typeof loader>();
  const submit = useSubmit();

  // Map query param type (with dashes) to schema type (with underscores)
  const selectedTypeFromLoader = (loaderData?.selectedType || "classic").replace(/-/g, "_") as any;

  const [currentTierIdx, setCurrentTierIdx] = useState(0);
  const [showTierEditor, setShowTierEditor] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    bundleType: selectedTypeFromLoader,
    discountType: "percentage" as "percentage" | "fixed" | "none",
    discountValue: "" as string,
    status: "draft" as "draft" | "active",
    products: [] as any[],
    tiers: [] as { qty: number | string; discountPct: number | string }[],
  });

  const handleSubmit = (submitAction: "save_draft" | "publish") => {
    const formDataObj = new FormData();
    formDataObj.append("_action", submitAction);
    formDataObj.append("title", formData.title);
    formDataObj.append("description", formData.description);
    formDataObj.append("bundleType", formData.bundleType);
    formDataObj.append("discountType", formData.discountType);
    formDataObj.append("discountValue", (parseFloat(String(formData.discountValue)) || 0).toString());
    formDataObj.append("status", formData.status);
    formDataObj.append("products", JSON.stringify(formData.products));
    // For volume_discount bundles, include tier configuration
    if (formData.bundleType === "volume_discount") {
      formDataObj.append("tiers", JSON.stringify(formData.tiers));
    }
    submit(formDataObj, { method: "post" });
  };

  return (
    <div style={{ padding: "0", background: "#f9fafb", minHeight: "100vh" }}>
      {/* Top Navigation Bar */}
      <div style={{
        padding: "16px 32px",
        background: "#fff",
        borderBottom: "1px solid #e5e7eb",
        display: "flex",
        alignItems: "center",
        gap: "16px"
      }}>
        <Link to="/app/bundles" style={{
          fontSize: "14px",
          fontWeight: "500",
          color: "#6b7280",
          textDecoration: "none",
          display: "flex",
          alignItems: "center",
          gap: "6px"
        }}>
          ← Bundles
        </Link>
        <div style={{ width: "1px", height: "24px", background: "#e5e7eb" }}></div>
        <h1 style={{ margin: "0", fontSize: "20px", fontWeight: "600", color: "#111827" }}>
          Create New Bundle
        </h1>
      </div>

      <div style={{ padding: "32px" }}>
        {/* Error Message */}
        {actionData?.error && (
          <div style={{
            padding: "12px 16px",
            marginBottom: "24px",
            backgroundColor: "#fee2e2",
            border: "1px solid #fca5a5",
            borderRadius: "8px",
            color: "#991b1b",
            fontSize: "14px",
            fontWeight: "500",
          }}>
            {actionData.error}
          </div>
        )}

        {/* Two Column Layout: Content + Summary */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "32px" }}>

          {/* LEFT COLUMN: Form Content */}
          <div>

        {/* Bundle Type Selector */}
        <div style={{
          marginBottom: "32px",
          padding: "20px",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          backgroundColor: "#fff",
        }}>
          <label style={{ display: "block", marginBottom: "12px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
            Bundle Type*
          </label>
          <select
            value={formData.bundleType}
            onChange={(e: any) => {
              setFormData({ ...formData, bundleType: e.target.value });
            }}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1px solid #e5e7eb",
              borderRadius: "6px",
              fontSize: "14px",
              fontFamily: "inherit",
              backgroundColor: "#f9fafb",
              color: "#111827",
              cursor: "pointer",
            }}
          >
            {Object.entries(bundleTypeNames).map(([key, name]) => (
              <option key={key} value={key}>{name}</option>
            ))}
          </select>
          <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "8px", display: "block" }}>
            Choose the bundle type that works best for your products
          </span>
        </div>

      {/* Status Selector */}
      <div style={{
        marginBottom: "32px",
        padding: "20px",
        border: "1px solid #d1d5db",
        borderRadius: "8px",
        backgroundColor: "#f9fafb",
      }}>
        <label style={{ display: "block", marginBottom: "16px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
          Status*
        </label>
        <div style={{ display: "flex", gap: "16px" }}>
          {/* Draft Option */}
          <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
            <input
              type="radio"
              name="status"
              value="draft"
              checked={formData.status === "draft"}
              onChange={(e: any) => setFormData({ ...formData, status: e.target.value })}
              style={{ cursor: "pointer" }}
            />
            <span style={{ fontSize: "14px", fontWeight: "500", color: "#111827" }}>
              Draft
            </span>
            <span style={{ fontSize: "12px", color: "#6b7280" }}>
              (Not published)
            </span>
          </label>

          {/* Active Option */}
          <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
            <input
              type="radio"
              name="status"
              value="active"
              checked={formData.status === "active"}
              onChange={(e: any) => setFormData({ ...formData, status: e.target.value })}
              style={{ cursor: "pointer" }}
            />
            <span style={{ fontSize: "14px", fontWeight: "500", color: "#111827" }}>
              Active
            </span>
            <span style={{ fontSize: "12px", color: "#6b7280" }}>
              (Published)
            </span>
          </label>
        </div>
        <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "12px", display: "block" }}>
          Draft bundles are saved but not visible to customers
        </span>
      </div>

      {/* Two Column Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "32px" }}>
        {/* Bundle Details Card */}
        <div style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          padding: "28px 29px 37px 31px",
          maxWidth: "501px",
          height: "399px",

        }}>
          <h2 style={{ margin: "0 0 24px 0", fontSize: "18px", fontWeight: "700", color: "#111827", display: "flex", alignItems: "center", gap: "8px" }}>
            Bundle Details
          </h2>

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
              Bundle Title*
            </label>
            <input
              type="text"
              placeholder="e.g., Summer Bundle"
              value={formData.title}
              onInput={(e: any) => setFormData({ ...formData, title: e.target.value })}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
                fontSize: "14px",
                fontFamily: "inherit",
                boxSizing: "border-box",
                background: "#f9fafb",
              }}
            />
            <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", display: "block" }}>
              Give your handle and active name
            </span>
          </div>

          <div>
            <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
              Description
            </label>
            <textarea
              placeholder="Describe what's included in this bundle..."
              value={formData.description}
              onInput={(e: any) => setFormData({ ...formData, description: e.target.value })}
              rows={5}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
                fontSize: "14px",
                fontFamily: "inherit",
                boxSizing: "border-box",
                resize: "vertical",
                background: "#f9fafb",
              }}
            />
            <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", display: "block" }}>
              Help customers understandable the bundle value (optional)
            </span>
          </div>
        </div>

        {/* Pricing & Discount Card - Type-Specific UI */}
        {formData.bundleType === "volume_discount" ? (
          <div style={{
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: "8px",
            padding: "28px 29px 37px 31px",
            maxWidth: "501px",
            height: "399px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            gap: "12px",
          }}>
            <div style={{ fontSize: "32px" }}>🏷️</div>
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "700", color: "#15803d" }}>
              Quantity-Based Discounts
            </h3>
            <p style={{ margin: 0, fontSize: "13px", color: "#166534", lineHeight: "1.6" }}>
              Set your discount tiers below — customers save more the more they buy.
              <br />e.g. Buy 2 → 10% off, Buy 5 → 20% off
            </p>
          </div>
        ) : (
          // Other Bundle Types: Show Standard Discount
          <div style={{
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "28px 29px 37px 31px",
            maxWidth: "501px",
            height: "399px",
          }}>
            <h2 style={{ margin: "0 0 24px 0", fontSize: "18px", fontWeight: "700", color: "#111827", display: "flex", alignItems: "center", gap: "8px" }}>
              Pricing & Discount
            </h2>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
                Discount Type
              </label>
              <select
                value={formData.discountType}
                onChange={(e: any) => setFormData({ ...formData, discountType: e.target.value })}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontFamily: "inherit",
                  backgroundColor: "#f9fafb",
                }}
              >
                <option value="percentage">Percentage off (%)</option>
                <option value="fixed">Fixed Amount Off ($)</option>
                <option value="none">No Discount</option>
              </select>
              <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", display: "block" }}>
                Choose how customers save with this bundle
              </span>
            </div>

            {formData.discountType !== "none" && (
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
                  {formData.discountType === "percentage" ? "Discount Percentage(%)" : "Discount Amount ($)"}
                </label>
                <input
                  type="number"
                  placeholder={formData.discountType === "percentage" ? "e.g., 20" : "e.g., 15"}
                  value={formData.discountValue}
                  onChange={(e: any) => setFormData({ ...formData, discountValue: e.target.value })}
                  min={0}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontFamily: "inherit",
                    boxSizing: "border-box",
                    background: "#f9fafb",
                  }}
                />
                <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", display: "block" }}>
                  {formData.discountType === "percentage" ? "Example: Enter 20 for 20% off" : "Example: Enter 15 for $15 off"}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Products Card - Different UI for Volume Discount */}
      {formData.bundleType === "volume_discount" ? (
        <div style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          padding: "28px 29px 37px 31px",
          marginBottom: "32px",
        }}>
          <h2 style={{ margin: "0 0 24px 0", fontSize: "18px", fontWeight: "700", color: "#111827" }}>
            Select Product
          </h2>
          <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#6b7280" }}>
            Choose ONE product for this volume discount bundle. Delete to change it.
          </p>

          {formData.products.length === 0 ? (
            // Show product selector only when no product selected
            <ProductSelector
              selectedProducts={formData.products}
              onChange={(products) => {
                // Volume discount: only allow 1 product
                setFormData({ ...formData, products: products.slice(0, 1) });
              }}
            />
          ) : (
            // Show selected product with Remove button
            <div style={{ padding: "12px", border: "1px solid #e5e7eb", borderRadius: "6px", backgroundColor: "#f9fafb" }}>
              {formData.products.map((product, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0" }}>
                  <div>
                    <span style={{ fontWeight: "600", color: "#111827" }}>✓ {product.title || product.productId}</span>
                    <span style={{ fontSize: "12px", color: "#6b7280", marginLeft: "8px" }}>Qty: {product.quantity || 1}</span>
                  </div>
                  <button
                    onClick={() => setFormData({ ...formData, products: [] })}
                    style={{
                      padding: "6px 12px",
                      backgroundColor: "#fee2e2",
                      color: "#dc2626",
                      border: "1px solid #fca5a5",
                      borderRadius: "4px",
                      fontSize: "12px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    ✕ Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          padding: "28px 29px 37px 31px",
          marginBottom: "32px",
        }}>
          <h2 style={{ margin: "0 0 24px 0", fontSize: "18px", fontWeight: "700", color: "#111827", display: "flex", alignItems: "center", gap: "8px" }}>
            Bundle Products
          </h2>
          <ProductSelector
            selectedProducts={formData.products}
            onChange={(products) => setFormData({ ...formData, products })}
          />
        </div>
      )}

      {/* Volume Discount Tiers Section - Progressive Disclosure */}
      {formData.bundleType === "volume_discount" && (
        <div style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          padding: "28px 29px 37px 31px",
          marginBottom: "32px",
        }}>
          <h2 style={{ margin: "0 0 24px 0", fontSize: "18px", fontWeight: "700", color: "#111827" }}>
            Discount Tiers
          </h2>

          {formData.tiers.length === 0 ? (
            // Empty State: Show "Add Discount" Button
            <div style={{ textAlign: "center", paddingBottom: "20px" }}>
              <p style={{ fontSize: "13px", color: "#6b7280", marginBottom: "20px" }}>
                Add quantity-based discount tiers for this product
              </p>
              <button
                onClick={() => {
                  setFormData({
                    ...formData,
                    tiers: [{ qty: 2, discountPct: "" }],
                  });
                  setCurrentTierIdx(0);
                }}
                style={{
                  padding: "12px 24px",
                  backgroundColor: "#111827",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                + Add discount
              </button>
            </div>
          ) : (
            // Tiers Exist: Show Tabs and Editor
            <>
              {/* Tier Tabs */}
              <div style={{ display: "flex", gap: "8px", marginBottom: "24px", borderBottom: "2px solid #e5e7eb", paddingBottom: "12px" }}>
                {formData.tiers.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentTierIdx(idx)}
                    style={{
                      padding: "10px 16px",
                      border: "none",
                      borderBottom: currentTierIdx === idx ? "3px solid #111827" : "none",
                      background: "transparent",
                      color: currentTierIdx === idx ? "#111827" : "#6b7280",
                      fontWeight: currentTierIdx === idx ? "700" : "600",
                      fontSize: "14px",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                  >
                    Tier {idx + 1}
                  </button>
                ))}
              </div>

              {/* Current Tier Editor */}
              {formData.tiers[currentTierIdx] && (
                <div style={{ marginBottom: "24px" }}>
                  <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
                      Quantity*
                    </label>
                    <input
                      type="number"
                      value={formData.tiers[currentTierIdx].qty}
                      onChange={(e) => {
                        const newTiers = [...formData.tiers];
                        newTiers[currentTierIdx].qty = e.target.value;
                        setFormData({ ...formData, tiers: newTiers });
                      }}
                      min={1}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontFamily: "inherit",
                        boxSizing: "border-box",
                        background: "#f9fafb",
                      }}
                    />
                    <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", display: "block" }}>
                      Buy this many
                    </span>
                  </div>

                  <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
                      Discount %*
                    </label>
                    <input
                      type="number"
                      value={formData.tiers[currentTierIdx].discountPct}
                      onChange={(e) => {
                        const newTiers = [...formData.tiers];
                        newTiers[currentTierIdx].discountPct = e.target.value;
                        setFormData({ ...formData, tiers: newTiers });
                      }}
                      min={0}
                      max={100}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        border: "1px solid #e5e7eb",
                        borderRadius: "6px",
                        fontSize: "14px",
                        fontFamily: "inherit",
                        boxSizing: "border-box",
                        background: "#f9fafb",
                      }}
                    />
                    <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", display: "block" }}>
                      Save this %
                    </span>
                  </div>
                </div>
              )}

              {/* Add Another / Remove Buttons */}
              <div style={{ display: "flex", gap: "12px", paddingTop: "20px", borderTop: "1px solid #e5e7eb" }}>
                {formData.tiers.length < 5 && (
                  <button
                    onClick={() => {
                      const currentTier = formData.tiers[currentTierIdx];
                      if (!currentTier.discountPct || Number(currentTier.discountPct) === 0) {
                        alert("Please set a discount percentage first");
                        return;
                      }
                      setFormData({
                        ...formData,
                        tiers: [...formData.tiers, { qty: 2, discountPct: "" }],
                      });
                      setCurrentTierIdx(formData.tiers.length);
                    }}
                    style={{
                      flex: 1,
                      padding: "12px 16px",
                      backgroundColor: "#111827",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    + Add another
                  </button>
                )}

                {formData.tiers.length > 1 && (
                  <button
                    onClick={() => {
                      const newTiers = formData.tiers.filter((_, i) => i !== currentTierIdx);
                      setFormData({ ...formData, tiers: newTiers });
                      setCurrentTierIdx(Math.max(0, currentTierIdx - 1));
                    }}
                    style={{
                      flex: 1,
                      padding: "12px 16px",
                      backgroundColor: "#fee2e2",
                      color: "#dc2626",
                      border: "1px solid #fca5a5",
                      borderRadius: "6px",
                      fontSize: "14px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    Remove this tier
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

        </div>

        {/* RIGHT COLUMN: Summary Panel */}
        <div style={{ position: "sticky", top: "32px", height: "fit-content" }}>
          {/* Info Box */}
          <div style={{
            background: "#eff6ff",
            border: "1px solid #bfdbfe",
            borderRadius: "8px",
            padding: "16px",
            marginBottom: "20px",
          }}>
            <p style={{ margin: "0", fontSize: "13px", color: "#1e40af", fontWeight: "500" }}>
              ℹ️ This bundle will be {formData.bundleType === "volume_discount" ? "available with quantity discounts" : "added to your store"}.
            </p>
          </div>

          {/* Status Box */}
          <div style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
            marginBottom: "20px",
          }}>
            <h4 style={{ margin: "0 0 12px 0", fontSize: "13px", fontWeight: "700", color: "#111827" }}>Status</h4>
            <div style={{ fontSize: "13px", color: "#6b7280" }}>
              <strong>{formData.status === "draft" ? "Draft" : "Active"}</strong>
            </div>
          </div>

          {/* Summary Box */}
          {formData.products.length > 0 && (
            <div style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "16px",
            }}>
              <h4 style={{ margin: "0 0 12px 0", fontSize: "13px", fontWeight: "700", color: "#111827" }}>Summary</h4>

              <div style={{ marginBottom: "12px" }}>
                <div style={{ fontSize: "11px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase", marginBottom: "8px" }}>
                  Bundle Details
                </div>
                <div style={{ fontSize: "13px", color: "#111827", fontWeight: "500" }}>
                  {formData.title || "Untitled Bundle"}
                </div>
              </div>

              {formData.bundleType === "volume_discount" && formData.tiers.length > 0 && (
                <div style={{ marginBottom: "12px", paddingTop: "12px", borderTop: "1px solid #e5e7eb" }}>
                  <div style={{ fontSize: "11px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase", marginBottom: "8px" }}>
                    Discount Tiers
                  </div>
                  {formData.tiers.map((tier, idx) => (
                    <div key={idx} style={{ fontSize: "12px", color: "#6b7280", marginBottom: "4px" }}>
                      Buy {tier.qty}+ → <strong style={{ color: "#111827" }}>{tier.discountPct}% off</strong>
                    </div>
                  ))}
                </div>
              )}

              {formData.products.length > 0 && (
                <div style={{ paddingTop: "12px", borderTop: "1px solid #e5e7eb" }}>
                  <div style={{ fontSize: "11px", fontWeight: "600", color: "#6b7280", textTransform: "uppercase", marginBottom: "8px" }}>
                    Products
                  </div>
                  {formData.products.slice(0, 3).map((prod, idx) => (
                    <div key={idx} style={{ fontSize: "12px", color: "#111827", marginBottom: "4px" }}>
                      {prod.title || prod.productId}
                    </div>
                  ))}
                  {formData.products.length > 3 && (
                    <div style={{ fontSize: "12px", color: "#6b7280" }}>
                      +{formData.products.length - 3} more
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

        {/* Action Buttons */}
        <div style={{
          display: "flex",
          gap: "12px",
          marginTop: "32px",
        }}>
          <button
            type="button"
            onClick={() => handleSubmit("publish")}
            disabled={!formData.title || formData.products.length === 0}
            style={{
              flex: 1,
              padding: "12px 16px",
              backgroundColor: !formData.title || formData.products.length === 0 ? "#d1d5db" : "#111827",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: !formData.title || formData.products.length === 0 ? "not-allowed" : "pointer",
              transition: "background-color 0.2s",
            }}
            onMouseEnter={(e) => {
              if (!formData.title || formData.products.length === 0) return;
              e.currentTarget.style.backgroundColor = "#000000";
            }}
            onMouseLeave={(e) => {
              if (!formData.title || formData.products.length === 0) return;
              e.currentTarget.style.backgroundColor = "#111827";
            }}
          >
            Publish Bundle
          </button>

          <button
            type="button"
            onClick={() => handleSubmit("save_draft")}
            disabled={!formData.title}
            style={{
              flex: 1,
              padding: "12px 16px",
              backgroundColor: "#ffffff",
              color: !formData.title ? "#9ca3af" : "#111827",
              border: "1px solid #e5e7eb",
              borderRadius: "6px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: !formData.title ? "not-allowed" : "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              if (!formData.title) return;
              e.currentTarget.style.backgroundColor = "#f3f4f6";
              e.currentTarget.style.borderColor = "#d1d5db";
            }}
            onMouseLeave={(e) => {
              if (!formData.title) return;
              e.currentTarget.style.backgroundColor = "#ffffff";
              e.currentTarget.style.borderColor = "#e5e7eb";
            }}
          >
            Save as Draft
          </button>
        </div>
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
