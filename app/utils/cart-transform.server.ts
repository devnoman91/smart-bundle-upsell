/**
 * Ensures the cart transform is created for the store.
 * This function checks if a cart transform exists, and creates one if it doesn't.
 */
export async function ensureCartTransformEnabled(admin: any) {
  try {
    console.log(`[Cart Transform] Checking for existing cart transforms`);

    // Query to get existing cart transforms
    const query = `
      query {
        cartTransforms(first: 1) {
          nodes {
            id
          }
        }
      }
    `;

    const response = await admin.graphql(query);
    const data = await response.json();

    // If cart transform already exists, return early
    if (data?.data?.cartTransforms?.nodes?.length > 0) {
      console.log(`[Cart Transform] Already exists`);
      return;
    }

    // Create the cart transform if it doesn't exist
    console.log(`[Cart Transform] Creating...`);

    const createMutation = `
      mutation {
        cartTransformCreate(functionHandle: "cart-transform", blockOnFailure: false) {
          cartTransform {
            id
            functionId
          }
          userErrors {
            message
          }
        }
      }
    `;

    const createResponse = await admin.graphql(createMutation);
    const createData = await createResponse.json();

    if (createData?.data?.cartTransformCreate?.cartTransform?.id) {
      console.log(`[Cart Transform] Successfully created`);
      return true;
    }

    if (createData?.data?.cartTransformCreate?.userErrors?.length > 0) {
      console.error(
        `[Cart Transform] Error creating:`,
        createData.data.cartTransformCreate.userErrors
      );
      return false;
    }

    if (createData?.errors) {
      console.error(`[Cart Transform] GraphQL errors:`, createData.errors);
      return false;
    }
  } catch (error) {
    console.error(`[Cart Transform] Error:`, error);
  }
}
