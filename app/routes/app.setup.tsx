import type { LoaderFunctionArgs, HeadersFunction } from "react-router";
import { redirect } from "react-router";
import { authenticate } from "../shopify.server";
import { ensureBundleMetaobjectDefinition } from "../services/setup.server";
import { boundary } from "@shopify/shopify-app-react-router/server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  const success = await ensureBundleMetaobjectDefinition(request);

  if (!success) {
    throw new Error(
      "Failed to set up bundle metaobject definition. Please try again."
    );
  }

  return redirect("/app?setup=complete");
};

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
