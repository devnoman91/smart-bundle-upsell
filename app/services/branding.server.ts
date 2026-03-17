import { adminGraphQL } from "../graphql/admin.server";
import { GET_BRANDING } from "../graphql/queries/bundle-metaobjects";

export type BrandingType = "classic" | "volume" | "pdp";

export class BrandingService {
  constructor(private request: Request, private admin?: any) {}

  async checkDefinitionExists(type: BrandingType): Promise<boolean> {
    const metaType = `shopify_app_bundlesales_branding_${type}`;
    try {
      const response = await adminGraphQL(this.request, `query { metaobjectDefinitionByType(type: "${metaType}") { id } }`, {}, this.admin);
      return !!response.metaobjectDefinitionByType?.id;
    } catch (error) {
      console.error(`Error checking definition for ${type}:`, error);
      return false;
    }
  }

  async getBranding(type: BrandingType) {
    const metaType = `shopify_app_bundlesales_branding_${type}`;
    const response = await adminGraphQL(this.request, GET_BRANDING, { type: metaType }, this.admin);
    const node = response.metaobjects?.edges?.[0]?.node;

    if (!node) return null;

    return {
      id: node.id,
      fields: node.fields.reduce((acc: any, f: any) => {
        acc[f.key] = f.value;
        return acc;
      }, {})
    };
  }

  async updateBranding(type: BrandingType, fields: Record<string, any>) {
    const metaType = `shopify_app_bundlesales_branding_${type}`;

    // Check if definition exists first
    const definitionExists = await this.checkDefinitionExists(type);
    if (!definitionExists) {
      throw new Error(`Metaobject definition for branding ${type} does not exist. Please wait for the app to initialize or contact support.`);
    }

    const existing = await this.getBranding(type);

    const fieldInputs = Object.entries(fields).map(([key, value]) => ({
      key,
      value: String(value) // Convert all values to strings for GraphQL
    }));

    try {
      if (existing) {
        const result = await adminGraphQL(this.request, `
          mutation UpdateBranding($id: ID!, $fields: [MetaobjectFieldInput!]!) {
            metaobjectUpdate(id: $id, metaobject: { fields: $fields }) {
              metaobject { id }
              userErrors { field message }
            }
          }
        `, { id: existing.id, fields: fieldInputs }, this.admin);

        console.log(`UpdateBranding response for ${type}:`, JSON.stringify(result, null, 2));

        if (result.metaobjectUpdate?.userErrors?.length > 0) {
          console.error("Branding update errors:", result.metaobjectUpdate.userErrors);
          throw new Error(`Failed to update branding: ${result.metaobjectUpdate.userErrors.map((e: any) => e.message).join(", ")}`);
        }

        return result;
      } else {
        const result = await adminGraphQL(this.request, `
          mutation CreateBranding($handle: String!, $type: String!, $fields: [MetaobjectFieldInput!]!) {
            metaobjectCreate(metaobject: { handle: $handle, type: $type, fields: $fields }) {
              metaobject { id }
              userErrors { field message }
            }
          }
        `, {
          handle: `branding-${type}-${Date.now()}`,
          type: metaType,
          fields: fieldInputs
        }, this.admin);

        console.log(`CreateBranding response for ${type}:`, JSON.stringify(result, null, 2));

        if (!result.metaobjectCreate) {
          console.error("No metaobjectCreate in response:", result);
          throw new Error("GraphQL mutation did not return expected response");
        }

        if (result.metaobjectCreate?.userErrors?.length > 0) {
          console.error("Branding create errors:", result.metaobjectCreate.userErrors);
          throw new Error(`Failed to create branding: ${result.metaobjectCreate.userErrors.map((e: any) => e.message).join(", ")}`);
        }

        if (!result.metaobjectCreate.metaobject?.id) {
          console.error("Metaobject created but no ID returned:", result.metaobjectCreate);
          throw new Error("Metaobject was created but no ID was returned");
        }

        return result;
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error(`Error updating/creating branding for ${type}:`, errorMsg);
      throw error;
    }
  }
}
