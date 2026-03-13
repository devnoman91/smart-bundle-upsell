import { shopifyApp } from "../shopify.server";

/**
 * Ensures the cart transform is created for the store.
 * This function checks if a cart transform exists, and creates one if it doesn't.
 */
export async function ensureCartTransformEnabled(
  session: { shop: string; accessToken: string }
) {
  try {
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

    const response = await shopifyApp.admin(session).graphql(query);
    const data = await response.json();

    // If cart transform already exists, return early
    if (data?.data?.cartTransforms?.nodes?.length > 0) {
      console.log(
        `[Cart Transform] Already exists for shop: ${session.shop}`
      );
      return;
    }

    // Create the cart transform if it doesn't exist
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

    const createResponse = await shopifyApp.admin(session).graphql(
      createMutation
    );
    const createData = await createResponse.json();

    if (createData?.data?.cartTransformCreate?.cartTransform?.id) {
      console.log(
        `[Cart Transform] Successfully created for shop: ${session.shop}`
      );
      return true;
    } else if (createData?.data?.cartTransformCreate?.userErrors?.length > 0) {
      console.error(
        `[Cart Transform] Error creating cart transform:`,
        createData.data.cartTransformCreate.userErrors
      );
      return false;
    }
  } catch (error) {
    console.error(`[Cart Transform] Error ensuring cart transform:`, error);
  }
}
