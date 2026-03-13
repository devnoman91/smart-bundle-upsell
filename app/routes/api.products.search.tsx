import type { LoaderFunctionArgs } from "react-router";
import { adminGraphQL } from "../graphql/admin.server";
import { SEARCH_PRODUCTS } from "../graphql/queries/products";

/**
 * API Route: /api/products/search
 *
 * Fetches products from Shopify based on search query
 * Used by ProductSelector component to populate dropdown
 *
 * Query Parameters:
 * - query: search string (optional, empty = list all)
 *
 * Returns: JSON { products: Product[] }
 */
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const query = url.searchParams.get("query") || "";


  try {
    // Step 1: Call Shopify GraphQL API to search products
    // adminGraphQL handles authentication internally
    const data = await adminGraphQL(request, SEARCH_PRODUCTS, {
      query,
      first: 50, // Fetch up to 50 products
    });

    // Step 2: Transform response - extract node from edges
    // GraphQL returns edges array, we need just the node objects
    const products = data.products.edges.map((e: any) => e.node);

    // Step 3: Return products as JSON response
    return new Response(JSON.stringify({ products }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    // Error handling: return empty array on failure
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("[API] Product search error:", errorMsg, error);
    return new Response(
      JSON.stringify({ error: "Failed to search products", products: [], details: errorMsg }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
