import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, payload, topic } = await authenticate.webhook(request);


  switch (topic) {
    case "CUSTOMERS_DATA_REQUEST":
      // Handle customer data request
      // Payload contains: shop_domain, customer_identifier, etc.
      break;
    case "CUSTOMERS_REDACT":
      // Handle customer data redaction
      // Payload contains: shop_domain, customer_identifier, etc.
      break;
    case "SHOP_REDACT":
      // Handle shop data redaction
      // Payload contains: shop_domain, etc.
      break;
    default:
      return new Response("Unhandled webhook topic", { status: 404 });
  }

  return new Response();
};
