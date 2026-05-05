import { adminGraphQL } from "../graphql/admin.server";
import {
  CREATE_BUNDLE,
  UPDATE_BUNDLE,
  DELETE_BUNDLE,
  LIST_BUNDLES,
} from "../graphql/queries/bundle-metaobjects";
import { ensureBundleMetaobjectDefinition } from "./setup.server";

export type BundleStatus = "draft" | "active" | "archived";

export type BundleType = "bundle-add-to-cart" | "volume_discount" | "bundle_pdp";

export interface BundleInput {
  title: string;
  description?: string;
  bundleType?: BundleType;
  discountType: "percentage" | "fixed" | "none";
  discountValue: number;
  status: BundleStatus;
  configuration?: Record<string, any>;
  products: {
    productId: string;
    variantId?: string;
    quantity: number;
  }[];
}

export interface Bundle {
  id: string;
  title: string;
  description?: string;
  bundleType: BundleType;
  discountType: "percentage" | "fixed" | "none";
  discountValue: number;
  status: BundleStatus;
  products: {
    productId: string;
    variantId?: string;
    quantity: number;
  }[];
  createdAt?: string;
  publishedAt?: string;
}

export class BundleService {
  constructor(
    private request: Request,
    private shop: string,
    private admin?: any
  ) {}

  /**
   * Create a bundle directly in Shopify metaobjects
   * No database - metaobjects are the source of truth
   */
  async createBundle(input: BundleInput): Promise<Bundle> {

    // Ensure metaobject definition exists (create only if missing, don't delete existing bundles)
    await ensureBundleMetaobjectDefinition(this.request, this.admin);

    // Generate a unique handle from the bundle title
    const baseHandle = input.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "") // Remove special characters
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .replace(/-+/g, "-") // Replace multiple hyphens with single
      .substring(0, 50); // Limit length

    const handle = `${baseHandle}-${Date.now()}`;

    // Create metaobject fields
    const fields = [
      { key: "title", value: input.title },
      { key: "description", value: input.description || "" },
      { key: "bundle_type", value: input.bundleType || "bundle-add-to-cart" },
      { key: "discount_type", value: input.discountType },
      { key: "discount_value", value: input.discountValue.toString() },
      {
        key: "products",
        value: JSON.stringify(input.products.map((p) => p.productId)),
      },
      { key: "status", value: input.status },
    ];

    // Add configuration field if provided (for volume_discount tiers, etc.)
    if (input.configuration) {
      fields.push({
        key: "configuration",
        value: JSON.stringify(input.configuration),
      });
    }

    const response = await adminGraphQL(this.request, CREATE_BUNDLE, {
      handle,
      fields,
    }, this.admin);

    const userErrors = response.metaobjectCreate?.userErrors;
    if (userErrors && userErrors.length > 0) {
      const errorMsg = userErrors.map((e: any) => `${e.field}: ${e.message}`).join("; ");
      throw new Error(`GraphQL error: ${errorMsg}`);
    }

    const data = response.metaobjectCreate?.metaobject;

    if (!data) {
      console.error("[Bundle Service] No metaobject in response. Response:", JSON.stringify(response, null, 2));
      throw new Error("Failed to create bundle in metaobjects");
    }


    return {
      id: data.id,
      title: input.title,
      description: input.description,
      bundleType: input.bundleType || "bundle-add-to-cart",
      discountType: input.discountType,
      discountValue: input.discountValue,
      status: input.status,
      products: input.products,
      publishedAt: new Date().toISOString(),
    };
  }

  /**
   * Update a bundle in metaobjects
   */
  async updateBundle(bundleId: string, input: Partial<BundleInput>) {

    const fields = [];
    if (input.title) fields.push({ key: "title", value: input.title });
    if (input.description !== undefined)
      fields.push({ key: "description", value: input.description || "" });
    if (input.bundleType)
      fields.push({ key: "bundle_type", value: input.bundleType });
    if (input.discountType)
      fields.push({ key: "discount_type", value: input.discountType });
    if (input.discountValue !== undefined)
      fields.push({ key: "discount_value", value: input.discountValue.toString() });
    if (input.status)
      fields.push({ key: "status", value: input.status });
    if (input.products)
      fields.push({
        key: "products",
        value: JSON.stringify(input.products.map((p) => p.productId)),
      });

    const response = await adminGraphQL(this.request, UPDATE_BUNDLE, {
      id: bundleId,
      fields,
    }, this.admin);

    const userErrors = response.metaobjectUpdate?.userErrors;
    if (userErrors && userErrors.length > 0) {
      const errorMsg = userErrors.map((e: any) => `${e.field}: ${e.message}`).join("; ");
      throw new Error(`GraphQL error: ${errorMsg}`);
    }

    if (!response.metaobjectUpdate?.metaobject) {
      throw new Error("Failed to update bundle");
    }

    return response.metaobjectUpdate.metaobject;
  }

  /**
   * Delete a bundle from metaobjects
   */
  async deleteBundle(bundleId: string) {

    const response = await adminGraphQL(this.request, DELETE_BUNDLE, {
      id: bundleId,
    }, this.admin);

    if (!response.metaobjectDelete?.deletedId) {
      throw new Error("Failed to delete bundle");
    }

  }

  /**
   * List all bundles from metaobjects
   */
  async listBundles(status?: BundleStatus): Promise<Bundle[]> {

    const response = await adminGraphQL(this.request, LIST_BUNDLES, {}, this.admin);

    const metaobjects = response.metaobjects?.edges?.map((edge: any) => edge.node) || [];

    const bundles = metaobjects
      .map((obj: any) => {
        const fields = obj.fields || [];
        const fieldMap = fields.reduce((acc: any, f: any) => {
          acc[f.key] = f.value;
          return acc;
        }, {});

        const bundleStatus = fieldMap.status || "draft";
        if (status && bundleStatus !== status) return null;

        return {
          id: obj.id,
          title: fieldMap.title || "",
          description: fieldMap.description,
          bundleType: fieldMap.bundle_type || "bundle-add-to-cart",
          discountType: fieldMap.discount_type || "none",
          discountValue: parseFloat(fieldMap.discount_value) || 0,
          status: bundleStatus,
          products: fieldMap.products ? JSON.parse(fieldMap.products) : [],
          configuration: fieldMap.configuration ? JSON.parse(fieldMap.configuration) : null,
        };
      })
      .filter(Boolean);

    return bundles;
  }
}
