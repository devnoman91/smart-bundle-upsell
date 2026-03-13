

import { authenticate } from "../shopify.server";

/**
 * GraphQL API Helper Function
 *
 * Handles authenticated GraphQL requests to Shopify Admin API
 *
 * Usage:
 * const data = await adminGraphQL(request, QUERY, { variables: { ... } });
 *
 * @param request - React Router request object (contains session)
 * @param query - GraphQL query/mutation string
 * @param variables - GraphQL variables object
 * @returns GraphQL response data or throws error
 */
export async function adminGraphQL(
  request: Request,
  query: string,
  variables?: Record<string, unknown>,
  existingAdmin?: any
) {
  try {
    let adminInstance = existingAdmin;
    
    if (!adminInstance) {
      const auth = await authenticate.admin(request);
      adminInstance = auth.admin;
    }

    // Step 2: Execute GraphQL query
    const response = await adminInstance.graphql(query, { variables });
    const json: any = await response.json();

    // Step 3: Check for errors
    if (json.errors) {
      console.error("[GraphQL] API errors:", json.errors);
      throw new Error(json.errors[0]?.message || "GraphQL request failed");
    }

    // Step 4: Return data
    return json.data;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("[GraphQL] Error:", errorMsg);
    throw error;
  }
}
