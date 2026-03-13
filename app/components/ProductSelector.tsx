import { useState, useEffect } from "react";

/**
 * Selected product in bundle
 * Tracks which product is selected and how many to include
 */
interface SelectedProduct {
  productId: string;
  quantity: number;
  variantId?: string;
  title?: string;
}

/**
 * Product from search results
 */
interface SearchProduct {
  id: string;
  title: string;
  handle?: string;
}

/**
 * Component props for ProductSelector
 * Parent component controls the selected products list
 */
interface Props {
  selectedProducts: SelectedProduct[];
  onChange: (products: SelectedProduct[]) => void;
}

/**
 * ProductSelector Component
 *
 * Uses Shopify's Resource Picker intent for native product selection
 * Provides custom search and select experience with Shopify's UI
 *
 * Usage:
 * <ProductSelector
 *   selectedProducts={formData.products}
 *   onChange={(products) => setFormData({ ...formData, products })}
 * />
 */
export function ProductSelector({ selectedProducts, onChange }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchProduct[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  /**
   * Search for products via API
   */
  useEffect(() => {
    const debounceTimer = setTimeout(async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const response = await fetch(
          `/api/products/search?query=${encodeURIComponent(searchQuery)}`
        );
        const data = await response.json();
        setSearchResults(data.products || []);
        setShowResults(true);
      } catch (error) {
        console.error("Search error:", error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  /**
   * Add product from search results
   */
  const handleAddProduct = (product: SearchProduct) => {
    const existing = selectedProducts.find(
      (p) => p.productId === product.id
    );
    if (existing) return;

    const newProduct: SelectedProduct = {
      productId: product.id,
      variantId: product.id,
      quantity: 1,
      title: product.title,
    };

    onChange([...selectedProducts, newProduct]);
    setSearchQuery("");
    setShowResults(false);
  };

  /**
   * Opens Shopify's Resource Picker for product selection
   * Uses shopify.resourcePicker() from app bridge
   */
  const handleOpenResourcePicker = async () => {
    try {
      const shopify = (window as any).shopify;

      if (!shopify?.resourcePicker) {
        console.error("Shopify resource picker not available");
        return;
      }

      const selected = await shopify.resourcePicker({
        type: "product",
        multiple: true,
      });

      if (selected?.length > 0) {
        const newProducts = selected
          .map((product: any) => {
            // Check if product already selected
            const existing = selectedProducts.find(
              (p) => p.productId === product.id
            );
            if (existing) return null;

            return {
              productId: product.id,
              variantId: product.variants?.[0]?.id || product.id,
              quantity: 1,
              title: product.title,
            };
          })
          .filter(Boolean);

        if (newProducts.length > 0) {
          onChange([...selectedProducts, ...newProducts]);
        }
      }
    } catch (error) {
      console.error("Error opening resource picker:", error);
    }
  };

  /**
   * Remove product from bundle
   */
  const handleRemoveProduct = (productId: string) => {
    onChange(selectedProducts.filter((p) => p.productId !== productId));
  };

  /**
   * Update product quantity
   */
  const handleQuantityChange = (productId: string, quantity: number) => {
    onChange(
      selectedProducts.map((p) =>
        p.productId === productId ? { ...p, quantity: Math.max(1, quantity) } : p
      )
    );
  };

  return (
    <>
      <style>{`
        .search-row {
          display: flex;
          gap: 24px;
          margin-bottom: 16px;
          align-items: flex-start;
        }

        .search-container {
          position: relative;
          flex: 0 0 auto;
          width: 300px;
        }

        .search-input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          font-family: inherit;
          background: #ffffff;
          color: #111827;
        }

        .search-input:focus {
          outline: none;
          border-color: #111827;
          box-shadow: 0 0 0 2px rgba(17, 24, 39, 0.1);
        }

        .search-results {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: #ffffff;
          border: 1px solid #d1d5db;
          border-top: none;
          border-radius: 0 0 6px 6px;
          max-height: 300px;
          overflow-y: auto;
          z-index: 10;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .search-result-item {
          padding: 12px 16px;
          border-bottom: 1px solid #e5e7eb;
          cursor: pointer;
          transition: background 0.2s;
        }

        .search-result-item:last-child {
          border-bottom: none;
        }

        .search-result-item:hover {
          background: #f9fafb;
        }

        .search-result-title {
          font-size: 14px;
          color: #111827;
          font-weight: 500;
        }

        .search-loading {
          padding: 12px 16px;
          font-size: 13px;
          color: #6b7280;
          text-align: center;
        }

        .search-empty {
          padding: 12px 16px;
          font-size: 13px;
          color: #6b7280;
          text-align: center;
        }

        .selected-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: #f9fafb;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          margin-bottom: 10px;
          font-size: 13px;
        }

        .quantity-control {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .quantity-input {
          width: 50px;
          padding: 6px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          text-align: center;
          font-size: 13px;
          font-family: inherit;
          background: #ffffff;
          color: #111827;
        }

        .btn {
          padding: 6px 12px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 500;
          transition: all 0.2s;
        }

        .btn-primary {
          background: #111827;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background: #1f2937;
        }

        .btn-primary:disabled {
          background: #d1d5db;
          cursor: not-allowed;
        }

        .btn-remove {
          background: #7f1d1d;
          color: white;
        }

        .btn-remove:hover {
          background: #991b1b;
        }

        .btn-secondary {
          background: #ffffff;
          color: #111827;
          border: 1px solid #d1d5db;
        }

        .btn-secondary:hover {
          background: #f9fafb;
        }

        .section-label {
          font-weight: 600;
          color: #111827;
          margin-bottom: 12px;
          display: block;
          font-size: 13px;
        }
      `}</style>

      <div>
        {/* Search & Browse Row */}
        <div className="search-row">
          {/* Search Section */}
          <div className="search-container">
            <input
              type="text"
              className="search-input"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery && setShowResults(true)}
            />
            {showResults && (
              <div className="search-results">
                {isSearching && <div className="search-loading">Searching...</div>}
                {!isSearching && searchResults.length === 0 && (
                  <div className="search-empty">No products found</div>
                )}
                {!isSearching &&
                  searchResults.map((product) => {
                    const isSelected = selectedProducts.some(
                      (p) => p.productId === product.id
                    );
                    return (
                      <div
                        key={product.id}
                        className="search-result-item"
                        onClick={() => handleAddProduct(product)}
                        style={{
                          opacity: isSelected ? 0.5 : 1,
                          pointerEvents: isSelected ? "none" : "auto",
                        }}
                      >
                        <div className="search-result-title">
                          {product.title}
                          {isSelected && " ✓"}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Browse Products Button */}
          <button
            type="button"
            onClick={handleOpenResourcePicker}
            className="btn btn-secondary"
            style={{ padding: "10px 16px", whiteSpace: "nowrap", flexShrink: 0 }}
          >
            Browse Products
          </button>
        </div>

        {selectedProducts.length > 0 && (
          <div style={{ marginTop: "16px" }}>
            <label className="section-label">
              ✅ Selected ({selectedProducts.length})
            </label>
            {selectedProducts.map((item) => (
              <div key={item.productId} className="selected-item">
                <div>
                  <strong>{item.title || item.productId.substring(0, 25)}...</strong>
                </div>
                <div className="quantity-control">
                  <label style={{ fontSize: "12px" }}>Qty:</label>
                  <input
                    type="number"
                    className="quantity-input"
                    value={item.quantity}
                    onInput={(e: any) =>
                      handleQuantityChange(
                        item.productId,
                        parseInt(e.target.value) || 1
                      )
                    }
                    min={1}
                  />
                  <button
                    className="btn btn-remove"
                    onClick={() => handleRemoveProduct(item.productId)}
                  >
                    ✕ Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedProducts.length === 0 && (
          <div style={{ padding: "20px", textAlign: "center", color: "#6b7280", fontSize: "14px" }}>
            No products selected yet. Search or browse to add products.
          </div>
        )}
      </div>
    </>
  );
}
