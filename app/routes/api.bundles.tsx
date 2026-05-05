import type { LoaderFunctionArgs } from "react-router";
import prisma from "../db.server";
import { BrandingService } from "../services/branding.server";
import { unauthenticated } from "../shopify.server";
import { adminGraphQL } from "../graphql/admin.server";

/**
 * API Route: /api/bundles.json
 *
 * Serves all active bundles from Shopify Metaobjects to storefront for the "Add Bundle" block
 * Queries Shopify metaobjects directly (source of truth)
 * No authentication needed from client - public storefront data
 */
export const loader = async ({ request }: LoaderFunctionArgs) => {
  try {
    const url = new URL(request.url);
    const shop = url.searchParams.get("shop") || "";
    const productId = url.searchParams.get("productId") || null;
    const bundleType = url.searchParams.get("bundleType") || null;


    // Get the shop's session from database to authenticate with Shopify
    let session = null;
    if (shop) {
      session = await prisma.session.findFirst({
        where: { shop },
      });
      if (!session) {
        session = await prisma.session.findFirst();
      }
    } else {
      session = await prisma.session.findFirst();
    }

    if (!session) {
      console.warn("[API BUNDLES] No session found at all. Database might be empty.");
      console.warn("[API BUNDLES] Searched for shop:", shop);
      return new Response(
        JSON.stringify({
          error: "App not installed or session expired. Please reinstall the app.",
          bundles: [],
          count: 0,
        }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }
      );
    }


    // Get unauthenticated admin object for storefront access
    const { admin } = await unauthenticated.admin(session.shop);

    // Fetch branding data
    const brandingService = new BrandingService(request, admin);
    const [classicBranding, volumeBranding, pdpBranding] = await Promise.all([
      brandingService.getBranding("classic"),
      brandingService.getBranding("volume"),
      brandingService.getBranding("pdp")
    ]);

    // Query metaobjects directly from Shopify Admin API using GraphQL
    const LIST_BUNDLES = `
      query {
        metaobjects(type: "shopify_app_bundlesales_bundle", first: 50) {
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

    // Use the admin object to query metaobjects
    const data = await adminGraphQL(request, LIST_BUNDLES, {}, admin);

    const metaobjects = data?.metaobjects?.edges || [];


    // Parse and format bundles from metaobjects
    const formattedBundles = metaobjects
      .map(({ node }: any) => {
        const fields: Record<string, any> = {};
        node.fields.forEach((f: any) => {
          fields[f.key] = f.value;
        });

        // Parse products from JSON string
        let products = [];
        try {
          products = JSON.parse(fields.products || "[]");
        } catch (e) {
          console.error("[API BUNDLES] Error parsing products:", e);
        }

        // Parse configuration if it's a JSON string
        let configuration = null;
        try {
          const configStr = fields.configuration;
          if (configStr) {
            configuration = typeof configStr === "string" ? JSON.parse(configStr) : configStr;
          }
        } catch (e) {
          console.error("[API BUNDLES] Error parsing configuration:", e);
        }

        return {
          id: node.id,
          title: fields.title || "Bundle",
          description: fields.description || "",
          bundleType: fields.bundle_type || "classic",
          discountType: fields.discount_type || "none",
          discountValue: parseFloat(fields.discount_value) || 0,
          status: fields.status || "draft",
          configuration: configuration,
          products: products,
        };
      }).filter((b: any) => b.status === "active");

    // Fetch product details (images, titles, prices) for all products in bundles
    const allProductIds = new Set<string>();
    formattedBundles.forEach((bundle: any) => {
      bundle.products.forEach((p: any) => {
        // Products might be stored as strings (just IDs) or as objects with productId property
        const productId = typeof p === 'string' ? p : p.productId;
        if (productId) {
          allProductIds.add(productId);
        }
      });
    });


    const productDetails: Record<string, any> = {};
    if (allProductIds.size > 0) {
      const FETCH_PRODUCTS = `
        query($ids: [ID!]!) {
          nodes(ids: $ids) {
            ... on Product {
              id
              title
              description
              featuredImage {
                url
                altText
              }
              variants(first: 250) {
                edges {
                  node {
                    id
                    title
                    price
                    image {
                      url
                      altText
                    }
                  }
                }
              }
            }
          }
        }
      `;

      const productsData = await adminGraphQL(request, FETCH_PRODUCTS, { ids: Array.from(allProductIds) }, admin);

      // DEBUG: Log the raw response

      if (productsData?.nodes) {
        productsData.nodes.forEach((product: any) => {
          if (product) {
            const firstVariant = product.variants.edges[0]?.node;

            // Try multiple price field options
            const price =
              firstVariant?.priceV2?.amount ||
              firstVariant?.price ||
              firstVariant?.presentmentPrices?.edges[0]?.node?.price?.amount ||
              "0.00";

            console.log(`[API BUNDLES] Product ${product.id}:`, {
              title: product.title,
              hasImage: !!product.featuredImage,
              imageUrl: product.featuredImage?.url,
            });

            productDetails[product.id] = {
              title: product.title,
              description: product.description || "",
              image: product.featuredImage,
              price: String(price),
              variantId: firstVariant?.id || null,  // ← Add variantId (crucial for add-to-cart)
              variants: product.variants.edges.map((e: any) => {
                const variantPrice =
                  e.node?.priceV2?.amount ||
                  e.node?.price ||
                  "0.00";
                return {
                  id: e.node.id,
                  title: e.node.title,
                  price: String(variantPrice),
                  image: e.node.image,
                };
              }),
            };
          }
        });
      }
    }

    // Enrich bundles with product details
    formattedBundles.forEach((bundle: any) => {
      bundle.products = bundle.products.map((p: any) => {
        // Products might be stored as strings (just IDs) or as objects
        const productId = typeof p === 'string' ? p : p.productId;
        const details = productDetails[productId] || {};

        // If p is a string (just ID), create object with details
        // If p is an object, merge with details
        if (typeof p === 'string') {
          return {
            productId: p,
            ...details,
          };
        } else {
          return {
            ...p,
            ...details,
          };
        }
      });
    });

    // Filter by product if productId is provided
    let filteredBundles = formattedBundles;
    if (productId) {
      filteredBundles = formattedBundles.filter((bundle: any) => {
        return bundle.products.some((p: any) => {
          const pId = typeof p === 'string' ? p : p.productId;
          return pId === productId || pId?.includes(productId);
        });
      });
    }

    // Filter by bundle type if bundleType is provided (normalize dashes to underscores)
    if (bundleType) {
      const normalizedType = bundleType.replace(/-/g, "_");
      filteredBundles = filteredBundles.filter((bundle: any) => {
        const normalizedBundleType = (bundle.bundleType || "").replace(/-/g, "_");
        return normalizedBundleType === normalizedType;
      });
    }

    return new Response(
      JSON.stringify({
        bundles: filteredBundles,
        count: filteredBundles.length,
        branding: {
          classic: classicBranding?.fields || null,
          volume: volumeBranding?.fields || null,
          pdp: pdpBranding?.fields || null,
        }
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=60", // Cache for 1 minute
        },
      }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[API BUNDLES] Error:", msg);

    return new Response(
      JSON.stringify({
        error: "Failed to load bundles",
        bundles: [],
        count: 0,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
