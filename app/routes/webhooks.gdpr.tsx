import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic } = await authenticate.webhook(request);

  switch (topic) {
    case "CUSTOMERS_DATA_REQUEST":
      // This app does not store any customer personal data.
      // Bundle and branding data is stored as Shopify metaobjects only.
      return new Response(null, { status: 200 });

    case "CUSTOMERS_REDACT":
      // This app does not store any customer personal data, nothing to delete.
      return new Response(null, { status: 200 });

    case "SHOP_REDACT":
      // Delete all merchant data stored for this shop.
      await prisma.session.deleteMany({ where: { shop } });
      await prisma.subscription.deleteMany({ where: { shop } });
      return new Response(null, { status: 200 });

    default:
      return new Response("Unhandled webhook topic", { status: 404 });
  }
};
