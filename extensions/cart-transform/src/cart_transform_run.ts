import type {
  RunInput,
  CartTransformRunResult,
  Operation,
  LinesMergeOperation,
} from "../generated/api";

const NO_CHANGES: CartTransformRunResult = {
  operations: [],
};

export function run(input: RunInput): CartTransformRunResult {
  const operations: Operation[] = [];

  console.log("[Cart Transform] Input cart lines:", input.cart.lines.length);

  // Group cart lines by bundle ID
  const bundleGroups = new Map<string, typeof input.cart.lines>();

  for (const line of input.cart.lines) {
    const bundleId = line.bundleId?.value ?? null;
    if (!bundleId) continue;

    console.log(
      "[Cart Transform] Found bundle line:",
      line.id,
      "Bundle ID:",
      bundleId
    );

    if (!bundleGroups.has(bundleId)) {
      bundleGroups.set(bundleId, []);
    }
    bundleGroups.get(bundleId)!.push(line);
  }

  console.log("[Cart Transform] Found", bundleGroups.size, "bundle groups");

  for (const [bundleId, bundleLines] of bundleGroups) {
    console.log(
      "[Cart Transform] Processing bundle:",
      bundleId,
      "with",
      bundleLines.length,
      "items"
    );

    const firstLine = bundleLines[0];
    const bundleType = firstLine.bundleType?.value ?? "classic";
    const discountType = firstLine.bundleDiscountType?.value ?? null;
    const discountPercentageStr =
      firstLine.bundleDiscountPercentage?.value ?? null;
    const discountAmountStr = firstLine.bundleDiscountAmount?.value ?? null;
    let parentVariantId = firstLine.bundleParentVariantId?.value ?? null;

    // Convert numeric variant ID to full GID format if needed
    if (parentVariantId && !parentVariantId.includes("gid://")) {
      parentVariantId = `gid://shopify/ProductVariant/${parentVariantId}`;
      console.log("[Cart Transform] Converted variant ID to GID:", parentVariantId);
    }

    const bundleTitle = firstLine.bundleTitle?.value ?? null;

    console.log(
      "[Cart Transform] Bundle type:",
      bundleType,
      "Discount type:",
      discountType,
      "Percentage:",
      discountPercentageStr
    );

    // Handle different bundle types
    switch (bundleType) {
      case "classic":
      case "bundle_pdp":
        // Main bundle type - uses linesMerge with discount
        if (bundleLines.length < 2) {
          console.log(
            "[Cart Transform] Skipping",
            bundleType,
            "bundle - need at least 2 lines to merge"
          );
          continue;
        }

        if (!parentVariantId) {
          console.log(
            "[Cart Transform] Skipping",
            bundleType,
            "bundle - no parent bundle variant id"
          );
          continue;
        }

        // Support both percentage and fixed discounts
        if (discountType === "percentage" && discountPercentageStr) {
          const discountPercent = parseFloat(discountPercentageStr);
          if (!isFinite(discountPercent) || discountPercent <= 0) {
            continue;
          }

          const cartLines = bundleLines.map((line) => ({
            cartLineId: line.id,
            quantity: line.quantity,
          }));

          const mergeOperation: LinesMergeOperation = {
            cartLines,
            parentVariantId: parentVariantId as string,
            ...(bundleTitle ? { title: bundleTitle } : {}),
            price: {
              percentageDecrease: {
                value: discountPercent,
              },
            },
          };

          operations.push({ linesMerge: mergeOperation });

          console.log(
            "[Cart Transform] Created linesMerge (percentage) for",
            bundleType,
            "bundle"
          );
        } else if (discountType === "fixed" && discountAmountStr) {
          const discountAmount = parseFloat(discountAmountStr);
          if (!isFinite(discountAmount) || discountAmount <= 0) {
            continue;
          }

          // linesMerge only supports percentageDecrease — convert fixed to %
          const totalPrice = bundleLines.reduce((sum, line) => {
            const price = parseFloat(line.cost?.amountPerQuantity?.amount || "0");
            return sum + price * line.quantity;
          }, 0);

          if (totalPrice <= 0) continue;

          const discountPercent = Math.min((discountAmount / totalPrice) * 100, 100);

          const cartLines = bundleLines.map((line) => ({
            cartLineId: line.id,
            quantity: line.quantity,
          }));

          const mergeOperation: LinesMergeOperation = {
            cartLines,
            parentVariantId: parentVariantId as string,
            ...(bundleTitle ? { title: bundleTitle } : {}),
            price: {
              percentageDecrease: {
                value: discountPercent,
              },
            },
          };

          operations.push({ linesMerge: mergeOperation });

          console.log(
            "[Cart Transform] Created linesMerge (fixed→pct) for",
            bundleType,
            "bundle, discount%:",
            discountPercent
          );
        }
        break;

      case "volume_discount":
        // Volume discount: Apply tiered discount using linesMerge
        // Even with 1 item, linesMerge works and supports percentageDecrease
        if (discountType === "percentage" && bundleLines.length > 0) {
          const firstLine = bundleLines[0];
          const tiersStr = firstLine.bundleTiers?.value ?? null;
          let appliedDiscount = 0;

          // If tiers configuration available, calculate based on quantity
          if (tiersStr) {
            try {
              const tiers = JSON.parse(tiersStr);
              const quantity = firstLine.quantity;
              console.log(
                "[Cart Transform] Volume discount - checking tiers for quantity:",
                quantity
              );

              // Find the best matching tier (highest qty <= actual quantity)
              let bestTier = tiers[0];
              for (const tier of tiers) {
                if (tier.qty <= quantity) {
                  bestTier = tier;
                }
              }

              appliedDiscount = bestTier.discountPct;
              console.log(
                "[Cart Transform] Quantity",
                quantity,
                "matches tier with",
                appliedDiscount,
                "% discount"
              );
            } catch (e) {
              // Fallback to specified discount if tiers parsing fails
              appliedDiscount = parseFloat(discountPercentageStr || "0");
            }
          } else {
            // No tiers, use specified discount
            appliedDiscount = parseFloat(discountPercentageStr || "0");
          }

          if (isFinite(appliedDiscount) && appliedDiscount > 0) {
            console.log(
              "[Cart Transform] Applying",
              appliedDiscount,
              "% discount to volume_discount line using linesMerge"
            );

            const cartLines = bundleLines.map((line) => ({
              cartLineId: line.id,
              quantity: line.quantity,
            }));

            const mergeOperation: LinesMergeOperation = {
              cartLines,
              parentVariantId: parentVariantId as string,
              ...(bundleTitle ? { title: bundleTitle } : {}),
              price: {
                percentageDecrease: {
                  value: appliedDiscount,
                },
              },
            };

            operations.push({ linesMerge: mergeOperation });
          }
        }
        break;

      case "standalone":
        // Standalone: Apply percentage discount using linesMerge (works with single items)
        if (discountType === "percentage" && discountPercentageStr && bundleLines.length > 0) {
          const discountPercent = parseFloat(discountPercentageStr);
          if (isFinite(discountPercent) && discountPercent > 0) {
            console.log(
              "[Cart Transform] Applying",
              discountPercent,
              "% discount to standalone bundle using linesMerge"
            );

            const cartLines = bundleLines.map((line) => ({
              cartLineId: line.id,
              quantity: line.quantity,
            }));

            const mergeOperation: LinesMergeOperation = {
              cartLines,
              parentVariantId: parentVariantId as string,
              ...(bundleTitle ? { title: bundleTitle } : {}),
              price: {
                percentageDecrease: {
                  value: discountPercent,
                },
              },
            };

            operations.push({ linesMerge: mergeOperation });
          }
        }
        break;

      default:
        console.log("[Cart Transform] Unknown bundle type:", bundleType);
    }
  }

  console.log("[Cart Transform] Total operations:", operations.length);
  return operations.length > 0 ? { operations } : NO_CHANGES;
}