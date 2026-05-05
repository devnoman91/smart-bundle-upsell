import type {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  HeadersFunction,
} from "react-router";
import { redirect, useLoaderData, useActionData, useSubmit, Link, useRouteError } from "react-router";
import { useState, useEffect } from "react";
import { authenticate } from "../shopify.server";
import { BundleService } from "../services/bundle.server";
import { requireActiveSubscription } from "../services/billing.server";
import { ProductSelector } from "../components/ProductSelector";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { useToast } from "../hooks/useToast";

/**
 * LOADER: Bundle Edit Page
 * Just returns the bundle ID - bundle data is fetched client-side from metaobjects
 */
export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  try {
    const { session } = await authenticate.admin(request);
    if (!session?.shop) {
      throw new Error("No shop found");
    }

    await requireActiveSubscription(session.shop);

    const bundleId = params.id ? decodeURIComponent(params.id) : undefined;
    return { bundleId, shop: session.shop };
  } catch (error) {
    console.error("[BUNDLE EDIT LOADER] Auth failed:", error);
    throw error;  // Let the framework handle the redirect
  }
};

/**
 * Action: Handle bundle updates (update, publish, delete)
 */
export const action = async ({ request, params }: ActionFunctionArgs) => {

  try {
    // Step 1: Authenticate
    const { admin, session } = await authenticate.admin(request);

    if (!session || !session.shop) {
      console.error("No session or shop found");
      return { error: "Authentication failed. Please log in again." };
    }

    const bundleService = new BundleService(request, session.shop, admin);

    const formData = await request.formData();
    const submitAction = formData.get("_action");
    const bundleId = params.id;


    if (submitAction === "update") {
      const bundleType = formData.get("bundleType") as any;
      const bundleData: any = {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        bundleType,
        discountType: bundleType === "volume_discount" ? "percentage" : (formData.get("discountType") as any),
        discountValue: bundleType === "volume_discount" ? 0 : (parseFloat(formData.get("discountValue") as string) || 0),
        status: formData.get("status") as any,
        products: JSON.parse(
          (formData.get("products") as string) || "[]"
        ),
      };

      // Add tiers for volume_discount bundles
      if (bundleType === "volume_discount") {
        const tiersJson = formData.get("tiers") as string;
        if (tiersJson) {
          const tiers = JSON.parse(tiersJson);
          bundleData.configuration = {
            tiers: tiers.map((t: any) => ({
              qty: t.qty,
              discountPct: t.discountPct,
            })),
          };
        }
      }

      await bundleService.updateBundle(bundleId!, bundleData);
      return { success: true };
    } else if (submitAction === "delete") {
      await bundleService.deleteBundle(bundleId!);
      return redirect("/app/bundles");
    }

    return { error: "Invalid action" };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Bundle operation error:", errorMessage, error);
    return {
      error: `Operation failed: ${errorMessage}`,
    };
  }
};

export default function EditBundle() {
  const loaderData = useLoaderData<typeof loader>();
  const bundleId = loaderData?.bundleId;
  const shop = loaderData?.shop;
  const actionData = useActionData<typeof action>();
  const submit = useSubmit();
  const { showSuccess, showError } = useToast();

  const [bundle, setBundle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    bundleType: "bundle-add-to-cart" as string,
    discountType: "none" as "percentage" | "fixed" | "none",
    discountValue: "" as string,
    status: "draft" as any,
    products: [] as any[],
    tiers: [] as { qty: number; discountPct: number }[],
  });

  useEffect(() => {
    if (!bundleId) return;

    const fetchBundle = async () => {
      try {
        const response = await fetch(`/api/bundles?shop=${encodeURIComponent(shop || "")}`);
        if (!response.ok) {
          throw new Error("Failed to fetch bundles");
        }
        const data = await response.json();
        const bundles = data.bundles || [];
        const foundBundle = bundles.find((b: any) => b.id === bundleId);

        if (!foundBundle) {
          setError("Bundle not found");
          setLoading(false);
          return;
        }

        setBundle(foundBundle);
        setFormData({
          title: foundBundle.title || "",
          description: foundBundle.description || "",
          bundleType: (foundBundle.bundleType || "bundle-add-to-cart") as string,
          discountType: (foundBundle.discountType || "none") as "percentage" | "fixed" | "none",
          discountValue: String(foundBundle.discountValue || ""),
          status: (foundBundle.status || "draft") as any,
          products: (foundBundle.products || []).map((p: any) => ({
            productId: p.productId,
            variantId: p.variantId || p.productId,
            quantity: p.quantity,
            title: p.title,
          })),
          tiers: foundBundle.configuration?.tiers || [],
        });
        setLoading(false);
      } catch (err) {
        console.error("[BUNDLE EDIT] Error fetching bundle:", err);
        setError(err instanceof Error ? err.message : "Error loading bundle");
        setLoading(false);
      }
    };

    fetchBundle();
  }, [bundleId, shop]);

  useEffect(() => {
    if (actionData?.success) {
      showSuccess("Bundle updated successfully!");
    }
    if (actionData?.error) {
      showError(actionData.error);
    }
  }, [actionData?.success, actionData?.error, showSuccess, showError]);

  if (loading) {
    return <div style={{ padding: "20px" }}>Loading bundle...</div>;
  }

  if (error || !bundle) {
    return <div style={{ padding: "20px", color: "#c00" }}>❌ {error || "Bundle not found"}</div>;
  }

  const handleSubmit = (submitAction: "update" | "delete") => {
    const formDataObj = new FormData();
    formDataObj.append("_action", submitAction);
    formDataObj.append("title", formData.title);
    formDataObj.append("description", formData.description);
    formDataObj.append("bundleType", formData.bundleType);
    formDataObj.append("discountType", formData.discountType);
    formDataObj.append("discountValue", (parseFloat(String(formData.discountValue)) || 0).toString());
    formDataObj.append("status", formData.status);
    formDataObj.append("products", JSON.stringify(formData.products));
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
          Edit Bundle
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

        {/* Two Column Layout */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px", marginBottom: "32px" }}>
          {/* Bundle Details Card */}
          <div style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "24px",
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
                Give your bundle a clear name
              </span>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
                Bundle Type*
              </label>
              <select
                value={formData.bundleType}
                onChange={(e: any) => setFormData({ ...formData, bundleType: e.target.value })}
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
                <option value="bundle-add-to-cart">Classic Pick & Mix</option>
                <option value="bundle_pdp">Premium Buy All</option>
                <option value="volume_discount">Volume Discount</option>
              </select>
              <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", display: "block" }}>
                Select which type of bundle this is
              </span>
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
                Description
              </label>
              <textarea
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
                Help customers understand the bundle value (optional)
              </span>
            </div>
          </div>

          {/* Pricing & Discount Card - Different for Volume Discount */}
          {formData.bundleType === "volume_discount" ? (
            <div style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "24px",
            }}>
              <h2 style={{ margin: "0 0 24px 0", fontSize: "18px", fontWeight: "700", color: "#111827", display: "flex", alignItems: "center", gap: "8px" }}>
                Pricing Information
              </h2>

              <div style={{
                padding: "16px",
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: "6px",
                marginBottom: "20px"
              }}>
                <p style={{ margin: "0", fontSize: "14px", color: "#166534", fontWeight: "500" }}>
                  ℹ️ Volume Discount bundles use tier-based pricing (configured in storefront).
                </p>
                <p style={{ margin: "8px 0 0 0", fontSize: "13px", color: "#15803d" }}>
                  Edit tiers in the settings for branding configuration.
                </p>
              </div>

              <div style={{ marginTop: "20px" }}>
                <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e: any) => setFormData({ ...formData, status: e.target.value })}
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
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
                <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", display: "block" }}>
                  Choose bundle visibility status
                </span>
              </div>
            </div>
          ) : (
            <div style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "24px",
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

              <div style={{ marginTop: "20px" }}>
                <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#111827" }}>
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e: any) => setFormData({ ...formData, status: e.target.value })}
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
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
                <span style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", display: "block" }}>
                  Choose bundle visibility status
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Volume Discount Tiers Section */}
        {formData.bundleType === "volume_discount" && formData.tiers.length > 0 && (
          <div style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "24px",
            marginBottom: "32px",
          }}>
            <h2 style={{ margin: "0 0 24px 0", fontSize: "18px", fontWeight: "700", color: "#111827" }}>
              Discount Tiers
            </h2>
            <div style={{ display: "grid", gap: "12px" }}>
              {formData.tiers.map((tier, idx) => (
                <div key={idx} style={{
                  padding: "12px 16px",
                  background: "#f9fafb",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                  display: "grid",
                  gridTemplateColumns: "auto 1fr auto",
                  gap: "16px",
                  alignItems: "center"
                }}>
                  <div style={{ fontWeight: "600", color: "#111827" }}>
                    Tier {idx + 1}
                  </div>
                  <div style={{ fontSize: "14px", color: "#6b7280" }}>
                    {tier.qty}+ items → {tier.discountPct}% off
                  </div>
                  <span style={{ fontSize: "12px", color: "#10b981", fontWeight: "600" }}>
                    ✓ Configured
                  </span>
                </div>
              ))}
            </div>
            <p style={{ margin: "16px 0 0 0", fontSize: "12px", color: "#6b7280" }}>
              Edit tiers in the branding settings
            </p>
          </div>
        )}

        {/* Products Card - Full Width */}
        <div style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          padding: "24px",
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

        {/* Action Buttons */}
        <div style={{
          display: "flex",
          gap: "12px",
        }}>
          <button
            type="button"
            onClick={() => handleSubmit("update")}
            style={{
              flex: 1,
              padding: "12px 16px",
              backgroundColor: "#111827",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background-color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#000000";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#111827";
            }}
          >
            Update Bundle
          </button>

          <button
            type="button"
            onClick={() => handleSubmit("delete")}
            style={{
              flex: 1,
              padding: "12px 16px",
              backgroundColor: "#ffffff",
              color: "#dc2626",
              border: "1px solid #e5e7eb",
              borderRadius: "6px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#fee2e2";
              e.currentTarget.style.borderColor = "#fca5a5";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#ffffff";
              e.currentTarget.style.borderColor = "#e5e7eb";
            }}
          >
            Delete Bundle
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
