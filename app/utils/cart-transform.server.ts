/**
 * Ensures the cart transform function is registered for this shop.
 *
 * Always attempts cartTransformCreate rather than checking first — checking
 * with read_all_cart_transforms would find transforms from OTHER apps and
 * falsely skip creating ours. Shopify returns a userError when it already
 * exists for our function, which we treat as success.
 */
export async function ensureCartTransformEnabled(admin: any): Promise<boolean> {
  try {
    console.log(`[Cart Transform] Registering cart transform function`);

    const createMutation = `
      mutation {
        cartTransformCreate(functionHandle: "cart-transform", blockOnFailure: false) {
          cartTransform {
            id
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

    const response = await admin.graphql(createMutation);
    const data = await response.json();

    if (data?.data?.cartTransformCreate?.cartTransform?.id) {
      console.log(
        `[Cart Transform] Created:`,
        data.data.cartTransformCreate.cartTransform.id
      );
      return true;
    }

    const userErrors: Array<{ field?: string; message?: string }> =
      data?.data?.cartTransformCreate?.userErrors ?? [];

    if (userErrors.length > 0) {
      const msg = userErrors.map((e) => e.message).join(", ");

      // Shopify returns this when our function's transform already exists
      if (
        msg.toLowerCase().includes("already") ||
        msg.toLowerCase().includes("exists")
      ) {
        console.log(`[Cart Transform] Already registered`);
        return true;
      }

      console.error(`[Cart Transform] Failed to register:`, userErrors);
      return false;
    }

    if (data?.errors) {
      console.error(`[Cart Transform] GraphQL errors:`, data.errors);
      return false;
    }

    console.warn(`[Cart Transform] Unexpected empty response`);
    return false;
  } catch (error) {
    console.error(`[Cart Transform] Exception:`, error);
    return false;
  }
}
