import type { LoaderFunctionArgs } from "react-router";
import prisma from "../db.server";
import { BrandingService } from "../services/branding.server";
import { unauthenticated } from "../shopify.server";

/**
 * API Route: /api/branding.json
 *
 * Serves branding configuration for volume discount widget on storefront
 * Queries Shopify Metaobjects directly to get saved branding settings
 * No authentication needed from client - public storefront data
 */
export const loader = async ({ request }: LoaderFunctionArgs) => {
  try {
    const url = new URL(request.url);
    const shop = url.searchParams.get("shop") || "";
    const type = url.searchParams.get("type") || "volume";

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
      console.warn("[API BRANDING] No session found");
      return new Response(
        JSON.stringify({
          error: "App not installed or session expired",
          branding: null,
        }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const { admin } = await unauthenticated.admin(session.shop);

    const brandingService = new BrandingService(request, admin);

    // Map type parameter to branding type
    const brandingType = type === "volume" ? "volume" : type;
    const branding = await brandingService.getBranding(brandingType as "classic" | "volume" | "pdp");

    return new Response(
      JSON.stringify({
        success: true,
        branding: branding?.fields || null,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=60", // Cache for 1 minute
        },
      }
    );
  } catch (error) {
    console.error("[API BRANDING] Error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
        branding: null,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
