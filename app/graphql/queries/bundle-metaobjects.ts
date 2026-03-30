export const CHECK_BUNDLE_DEFINITION = `
  query CheckBundleDefinition {
    metaobjectDefinitionByType(type: "shopify_app_bundlesales_bundle") {
      id
      name
      type
      fieldDefinitions {
        key
        name
        type {
          name
        }
      }
    }
  }
`;

export const CREATE_BUNDLE_DEFINITION = `
  mutation CreateBundleDefinition {
    metaobjectDefinitionCreate(
      definition: {
        name: "Bundle"
        type: "shopify_app_bundlesales_bundle"
        fieldDefinitions: [
          { key: "title", name: "Title", type: "single_line_text_field", required: true }
          { key: "description", name: "Description", type: "multi_line_text_field" }
          { key: "bundle_type", name: "Bundle Type", type: "single_line_text_field" }
          { key: "products", name: "Products", type: "multi_line_text_field" }
          { key: "discount_type", name: "Discount Type", type: "single_line_text_field" }
          { key: "discount_value", name: "Discount Value", type: "number_decimal" }
          { key: "configuration", name: "Configuration", type: "json" }
          { key: "status", name: "Status", type: "single_line_text_field" }
        ]
        access: {
          storefront: PUBLIC_READ
        }
      }
    ) {
      metaobjectDefinition {
        id
        type
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export const LIST_BUNDLES = `
  query ListBundles($first: Int = 50, $after: String) {
    metaobjects(type: "shopify_app_bundlesales_bundle", first: $first, after: $after) {
      edges {
        node {
          id
          handle
          fields {
            key
            value
          }
          updatedAt
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

export const GET_BUNDLE = `
  query GetBundle($id: ID!) {
    metaobject(id: $id) {
      id
      handle
      fields {
        key
        value
      }
      updatedAt
    }
  }
`;

export const CREATE_BUNDLE = `
  mutation CreateBundle($handle: String!, $fields: [MetaobjectFieldInput!]!) {
    metaobjectCreate(
      metaobject: {
        type: "shopify_app_bundlesales_bundle"
        handle: $handle
        fields: $fields
      }
    ) {
      metaobject {
        id
        handle
        fields {
          key
          value
        }
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export const UPDATE_BUNDLE = `
  mutation UpdateBundle($id: ID!, $fields: [MetaobjectFieldInput!]!) {
    metaobjectUpdate(
      id: $id
      metaobject: {
        fields: $fields
      }
    ) {
      metaobject {
        id
        handle
        fields {
          key
          value
        }
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export const DELETE_BUNDLE = `
  mutation DeleteBundle($id: ID!) {
    metaobjectDelete(id: $id) {
      deletedId
      userErrors {
        field
        message
      }
    }
  }
`;

export const UPDATE_BUNDLE_DEFINITION = `
  mutation UpdateBundleDefinition($id: ID!) {
    metaobjectDefinitionUpdate(
      id: $id
      definition: {
        access: {
          storefront: PUBLIC_READ
        }
      }
    ) {
      metaobjectDefinition {
        id
        type
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export const DELETE_BUNDLE_DEFINITION = `
  mutation DeleteBundleDefinition($id: ID!) {
    metaobjectDefinitionDelete(id: $id) {
      deletedId
      userErrors {
        field
        message
      }
    }
  }
`;

export const CREATE_BRANDING_CLASSIC_DEFINITION = `
  mutation CreateBrandingClassicDefinition {
    metaobjectDefinitionCreate(
      definition: {
        name: "Branding - Classic"
        type: "shopify_app_bundlesales_branding_classic"
        fieldDefinitions: [
          { key: "primary_color", name: "Primary Color", type: "single_line_text_field" }
          { key: "secondary_color", name: "Secondary Color", type: "single_line_text_field" }
          { key: "accent_color", name: "Accent Color", type: "single_line_text_field" }
          { key: "button_text_color", name: "Button Text Color", type: "single_line_text_field" }
          { key: "savings_color", name: "Savings Color", type: "single_line_text_field" }
          { key: "border_radius", name: "Border Radius", type: "single_line_text_field" }
          { key: "heading_alignment", name: "Heading Alignment", type: "single_line_text_field" }
          { key: "heading_text", name: "Heading Text", type: "single_line_text_field" }
          { key: "heading_description", name: "Heading Description", type: "multi_line_text_field" }
          { key: "font_family", name: "Font Family", type: "single_line_text_field" }
          { key: "title_font_size", name: "Title Font Size", type: "single_line_text_field" }
          { key: "price_font_size", name: "Price Font Size", type: "single_line_text_field" }
          { key: "shadow_style", name: "Shadow Style", type: "single_line_text_field" }
          { key: "container_padding", name: "Container Padding", type: "single_line_text_field" }
        ]
        access: { storefront: PUBLIC_READ }
      }
    ) {
      metaobjectDefinition { id type }
      userErrors { field message }
    }
  }
`;

export const CREATE_BRANDING_VOLUME_DEFINITION = `
  mutation CreateBrandingVolumeDefinition {
    metaobjectDefinitionCreate(
      definition: {
        name: "Branding - Volume"
        type: "shopify_app_bundlesales_branding_volume"
        fieldDefinitions: [
          { key: "bundle_name", name: "Bundle Name", type: "single_line_text_field" }
          { key: "title", name: "Title", type: "single_line_text_field" }
          { key: "tier1_label", name: "Tier 1 Label", type: "single_line_text_field" }
          { key: "tier1_discount", name: "Tier 1 Discount", type: "single_line_text_field" }
          { key: "tier1_price", name: "Tier 1 Price", type: "single_line_text_field" }
          { key: "tier2_label", name: "Tier 2 Label", type: "single_line_text_field" }
          { key: "tier2_discount", name: "Tier 2 Discount", type: "single_line_text_field" }
          { key: "tier2_price", name: "Tier 2 Price", type: "single_line_text_field" }
          { key: "tier3_label", name: "Tier 3 Label", type: "single_line_text_field" }
          { key: "tier3_discount", name: "Tier 3 Discount", type: "single_line_text_field" }
          { key: "tier3_price", name: "Tier 3 Price", type: "single_line_text_field" }
          { key: "main_bg_color", name: "Main Background Color", type: "single_line_text_field" }
          { key: "title_text_color", name: "Title Text Color", type: "single_line_text_field" }
          { key: "tier_active_color", name: "Tier Active Color", type: "single_line_text_field" }
          { key: "tier_border_color", name: "Tier Border Color", type: "single_line_text_field" }
          { key: "badge_color", name: "Badge Color", type: "single_line_text_field" }
          { key: "popular_highlight_color", name: "Popular Highlight", type: "single_line_text_field" }
          { key: "border_radius", name: "Border Radius", type: "single_line_text_field" }
          { key: "font_family", name: "Font Family", type: "single_line_text_field" }
          { key: "title_font_size", name: "Title Font Size", type: "single_line_text_field" }
          { key: "discount_font_size", name: "Discount Font Size", type: "single_line_text_field" }
          { key: "selected_tier", name: "Selected Tier", type: "single_line_text_field" }
        ]
        access: { storefront: PUBLIC_READ }
      }
    ) {
      metaobjectDefinition { id type }
      userErrors { field message }
    }
  }
`;

export const CREATE_BRANDING_PDP_DEFINITION = `
  mutation CreateBrandingPdpDefinition {
    metaobjectDefinitionCreate(
      definition: {
        name: "Branding - PDP"
        type: "shopify_app_bundlesales_branding_pdp"
        fieldDefinitions: [
          { key: "accent_color", name: "Accent Color", type: "single_line_text_field" }
          { key: "button_text_color", name: "Button Text Color", type: "single_line_text_field" }
          { key: "button_label", name: "Button Label", type: "single_line_text_field" }
        ]
        access: { storefront: PUBLIC_READ }
      }
    ) {
      metaobjectDefinition { id type }
      userErrors { field message }
    }
  }
`;

export const GET_BRANDING = `
  query GetBranding($type: String!) {
    metaobjects(type: $type, first: 1) {
      edges {
        node {
          id
          fields {
            key
            value
          }
        }
      }
    }
  }
`;

export const UPDATE_BRANDING = `
  mutation UpdateBranding($id: ID!, $fields: [MetaobjectFieldInput!]!) {
    metaobjectUpdate(
      id: $id
      metaobject: {
        fields: $fields
      }
    ) {
      metaobject {
        id
        fields {
          key
          value
        }
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export const CREATE_BRANDING = `
  mutation CreateBranding($handle: String!, $type: String!, $fields: [MetaobjectFieldInput!]!) {
    metaobjectCreate(
      metaobject: {
        type: $type
        handle: $handle
        fields: $fields
      }
    ) {
      metaobject {
        id
        fields {
          key
          value
        }
      }
      userErrors {
        field
        message
      }
    }
  }
`;
