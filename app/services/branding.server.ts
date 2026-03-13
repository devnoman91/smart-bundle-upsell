import { adminGraphQL } from "../graphql/admin.server";
import { GET_BRANDING } from "../graphql/queries/bundle-metaobjects";

export type BrandingType = "classic" | "volume" | "pdp";

export class BrandingService {
  constructor(private request: Request, private admin?: any) {}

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

  async updateBranding(type: BrandingType, fields: Record<string, string>) {
    const metaType = `shopify_app_bundlesales_branding_${type}`;
    const existing = await this.getBranding(type);
    
    const fieldInputs = Object.entries(fields).map(([key, value]) => ({ key, value }));

    if (existing) {
      return await adminGraphQL(this.request, `
        mutation UpdateBranding($id: ID!, $fields: [MetaobjectFieldInput!]!) {
          metaobjectUpdate(id: $id, metaobject: { fields: $fields }) {
            metaobject { id }
            userErrors { field message }
          }
        }
      `, { id: existing.id, fields: fieldInputs }, this.admin);
    } else {
      return await adminGraphQL(this.request, `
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
    }
  }
}
