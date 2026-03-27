import { adminGraphQL } from "../graphql/admin.server";
import { ensureCartTransformEnabled } from "../utils/cart-transform.server";
import {
  CHECK_BUNDLE_DEFINITION,
  CREATE_BUNDLE_DEFINITION,
  UPDATE_BUNDLE_DEFINITION,
  DELETE_BUNDLE_DEFINITION,
  CREATE_BRANDING_CLASSIC_DEFINITION,
  CREATE_BRANDING_VOLUME_DEFINITION,
  CREATE_BRANDING_PDP_DEFINITION,
} from "../graphql/queries/bundle-metaobjects";

export async function ensureBundleMetaobjectDefinition(
  request: Request,
  admin?: any
): Promise<boolean> {
  try {
    // Check if definition exists
    const checkData = await adminGraphQL(request, CHECK_BUNDLE_DEFINITION, {}, admin);

    if (checkData.metaobjectDefinitionByType) {
      const definition = checkData.metaobjectDefinitionByType;

      // Update to ensure Storefront API access is enabled
      const updateData = await adminGraphQL(
        request,
        UPDATE_BUNDLE_DEFINITION,
        { id: definition.id },
        admin
      );

      if (updateData.metaobjectDefinitionUpdate.userErrors.length > 0) {
        console.warn(
          "Warning: Could not update definition access:",
          updateData.metaobjectDefinitionUpdate.userErrors
        );
        // Don't fail here - definition exists, just access might not be configured
      } else {
      }

      return true;
    }

    // Create definition if it doesn't exist

    const createData = await adminGraphQL(
      request,
      CREATE_BUNDLE_DEFINITION,
      {},
      admin
    );


    if (!createData.metaobjectDefinitionCreate) {
      console.error("No metaobjectDefinitionCreate in response:", createData);
      return false;
    }

    if (createData.metaobjectDefinitionCreate.userErrors.length > 0) {
      console.error(
        "Failed to create bundle definition:",
        createData.metaobjectDefinitionCreate.userErrors
      );
      return false;
    }

    return true;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(
      "Error ensuring bundle metaobject definition:",
      errorMsg,
      error
    );
    return false;
  }
}

/**
 * Migrate bundle metaobject definition (delete + recreate with new fields)
 * Call this if bundle_type field is missing from existing definition
 */
export async function migrateBundleMetaobjectDefinition(
  request: Request
): Promise<boolean> {
  try {

    // Check if definition exists
    const checkData = await adminGraphQL(request, CHECK_BUNDLE_DEFINITION);

    if (!checkData.metaobjectDefinitionByType) {
      return ensureBundleMetaobjectDefinition(request);
    }

    const definition = checkData.metaobjectDefinitionByType;

    // Delete existing definition
    const deleteData = await adminGraphQL(request, DELETE_BUNDLE_DEFINITION, {
      id: definition.id,
    });

    if (!deleteData.metaobjectDefinitionDelete) {
      console.error("No response from delete mutation");
      return false;
    }

    if (deleteData.metaobjectDefinitionDelete.userErrors.length > 0) {
      console.error(
        "Failed to delete definition:",
        deleteData.metaobjectDefinitionDelete.userErrors
      );
      return false;
    }


    // Recreate with new fields
    return ensureBundleMetaobjectDefinition(request);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("Error migrating bundle definition:", errorMsg);
    return false;
  }
}

export async function ensureBrandingDefinitions(request: Request, admin?: any): Promise<void> {
  const types = [
    { type: "shopify_app_bundlesales_branding_classic", mutation: CREATE_BRANDING_CLASSIC_DEFINITION },
    { type: "shopify_app_bundlesales_branding_volume", mutation: CREATE_BRANDING_VOLUME_DEFINITION },
    { type: "shopify_app_bundlesales_branding_pdp", mutation: CREATE_BRANDING_PDP_DEFINITION }
  ];

  for (const item of types) {
    try {
      const check = await adminGraphQL(request, `query { metaobjectDefinitionByType(type: "${item.type}") { id } }`, {}, admin);
      if (!check.metaobjectDefinitionByType) {
        await adminGraphQL(request, item.mutation, {}, admin);
      }
    } catch (e) {
      console.error(`Error ensuring branding for ${item.type}:`, e);
    }
  }
}

export async function migrateBrandingDefinitions(request: Request, admin?: any): Promise<void> {
  const types = [
    { 
      type: "shopify_app_bundlesales_branding_classic", 
      mutation: CREATE_BRANDING_CLASSIC_DEFINITION,
      expectedFields: 11
    },
    {
      type: "shopify_app_bundlesales_branding_volume",
      mutation: CREATE_BRANDING_VOLUME_DEFINITION,
      expectedFields: 22
    },
    {
      type: "shopify_app_bundlesales_branding_pdp",
      mutation: CREATE_BRANDING_PDP_DEFINITION,
      expectedFields: 3
    }
  ];

  for (const item of types) {
    try {
      const check = await adminGraphQL(request, `query {
        metaobjectDefinitionByType(type: "${item.type}") {
          id
          fieldDefinitions { key }
        }
      }`, {}, admin);

      const definition = check.metaobjectDefinitionByType;

      if (definition) {
        const currentFields = definition.fieldDefinitions.length;
        console.log(`Branding ${item.type}: found with ${currentFields} fields (expected ${item.expectedFields})`);
        if (currentFields !== item.expectedFields) {
          console.log(`Branding ${item.type}: migrating from ${currentFields} to ${item.expectedFields} fields`);

          // Delete old
          await adminGraphQL(request, `mutation {
            metaobjectDefinitionDelete(id: "${definition.id}") {
              deletedId
              userErrors { message }
            }
          }`, {}, admin);

          // Create new
          const createResult = await adminGraphQL(request, item.mutation, {}, admin);
          if (createResult.metaobjectDefinitionCreate?.userErrors?.length > 0) {
            console.error(`Failed to create branding definition for ${item.type}:`, createResult.metaobjectDefinitionCreate.userErrors);
          } else {
            console.log(`Successfully created branding definition for ${item.type}`);
          }
        }
      } else {
        // Create if missing
        console.log(`Branding ${item.type}: not found, creating...`);
        const createResult = await adminGraphQL(request, item.mutation, {}, admin);
        if (createResult.metaobjectDefinitionCreate?.userErrors?.length > 0) {
          console.error(`Failed to create branding definition for ${item.type}:`, createResult.metaobjectDefinitionCreate.userErrors);
        } else {
          console.log(`Successfully created branding definition for ${item.type}`);
        }
      }
    } catch (e) {
      console.error(`Error migrating branding for ${item.type}:`, e);
    }
  }
}

/**
 * Ensure cart transform is enabled for the store.
 * Automatically called on first app run.
 */
export async function ensureAppSetup(admin: any): Promise<void> {
  try {
    await ensureCartTransformEnabled(admin);
  } catch (error) {
    console.error("[Setup] Error ensuring cart transform:", error);
  }
}
