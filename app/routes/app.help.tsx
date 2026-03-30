export default function Help() {
  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 20px", fontFamily: "system-ui, -apple-system, sans-serif", lineHeight: "1.6", color: "#333" }}>
      <h1 style={{ fontSize: "32px", marginBottom: "10px" }}>Help & Support</h1>
      <p style={{ color: "#666", marginBottom: "30px" }}>Get answers and support for Smart Bundle Upsell</p>

      <section style={{ marginBottom: "40px" }}>
        <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "15px" }}>Getting Started</h2>

        <div style={{ background: "#f9fafb", padding: "24px", borderRadius: "8px", marginBottom: "20px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: "600", margin: "0 0 12px 0" }}>1. Installation</h3>
          <p style={{ margin: "0" }}>The Smart Bundle Upsell app is installed directly from the Shopify App Store. Once installed on your store, you'll see a "Bundle" menu in your Shopify admin.</p>
        </div>

        <div style={{ background: "#f9fafb", padding: "24px", borderRadius: "8px", marginBottom: "20px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: "600", margin: "0 0 12px 0" }}>2. Creating Your First Bundle</h3>
          <p style={{ margin: "0 0 12px 0" }}>To create a bundle:</p>
          <ol style={{ margin: "0", paddingLeft: "20px" }}>
            <li style={{ marginBottom: "8px" }}>Go to <strong>Bundles</strong> in your admin</li>
            <li style={{ marginBottom: "8px" }}>Click <strong>Create Bundle</strong></li>
            <li style={{ marginBottom: "8px" }}>Add a title and select products to include</li>
            <li style={{ marginBottom: "8px" }}>Set the discount type (fixed amount or percentage)</li>
            <li style={{ marginBottom: "8px" }}>Choose your bundle type (classic or volume-based)</li>
            <li style={{ marginBottom: "8px" }}>Save and publish</li>
          </ol>
        </div>

        <div style={{ background: "#f9fafb", padding: "24px", borderRadius: "8px", marginBottom: "20px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: "600", margin: "0 0 12px 0" }}>3. Customizing Branding</h3>
          <p style={{ margin: "0 0 12px 0" }}>Make bundles match your store's branding:</p>
          <ul style={{ margin: "0", paddingLeft: "20px" }}>
            <li style={{ marginBottom: "8px" }}>Go to <strong>Settings</strong></li>
            <li style={{ marginBottom: "8px" }}>Choose your bundle style (Classic, Volume, or PDP)</li>
            <li style={{ marginBottom: "8px" }}>Customize colors, heading text, and appearance</li>
            <li style={{ marginBottom: "8px" }}>See live preview on the right</li>
            <li style={{ marginBottom: "8px" }}>Click <strong>Save</strong> to apply changes</li>
          </ul>
        </div>
      </section>

      <section style={{ marginBottom: "40px" }}>
        <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "20px" }}>Frequently Asked Questions</h2>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>How do bundles appear on my storefront?</h3>
          <p style={{ margin: "0", color: "#666" }}>Bundles can appear in two ways: as an "Add to Cart" button on product detail pages (PDP style) or as a dedicated bundle page showing the complete bundle with savings.</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>Can I use different discount types?</h3>
          <p style={{ margin: "0", color: "#666" }}>Yes! You can set discounts as either a fixed dollar amount or a percentage off the bundle total. Each bundle can have its own discount type.</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>What's the difference between Classic and Volume bundles?</h3>
          <p style={{ margin: "0", color: "#666" }}><strong>Classic:</strong> A fixed bundle with specific products and a single discount. <strong>Volume:</strong> Tiered pricing where customers save more as they buy larger quantities.</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>Can I edit a bundle after creating it?</h3>
          <p style={{ margin: "0", color: "#666" }}>Yes! Click on any bundle in the Bundles list to edit the title, products, discount, or any other settings. Changes take effect immediately on your storefront.</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>Will bundle discounts apply in my checkout?</h3>
          <p style={{ margin: "0", color: "#666" }}>Yes! The app uses Shopify's cart transformation technology to automatically apply discounts when customers add bundled items to their cart. The savings are shown before checkout.</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>How do I customize the bundle appearance?</h3>
          <p style={{ margin: "0", color: "#666" }}>Go to Settings and select your bundle style. You can customize colors (primary, accent, button text), heading text, alignment, border radius, and other appearance options. The preview updates in real-time.</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>Can I have different branding for different bundle styles?</h3>
          <p style={{ margin: "0", color: "#666" }}>Yes! Each bundle style (Classic, Volume, PDP) has its own branding settings, so you can customize them independently.</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>What happens to my bundles if I uninstall the app?</h3>
          <p style={{ margin: "0", color: "#666" }}>Bundle data is automatically deleted within 30 days of app uninstallation. Bundles will no longer appear on your storefront once the app is removed.</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>Is my data secure?</h3>
          <p style={{ margin: "0", color: "#666" }}>Yes! All bundle data is stored securely within Shopify's infrastructure with TLS/SSL encryption. We don't collect customer personal data or payment information.</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", marginBottom: "8px" }}>Can I preview bundles before publishing?</h3>
          <p style={{ margin: "0", color: "#666" }}>Yes! The branding settings page includes a live preview panel that shows exactly how your bundles will appear with the current color and text settings.</p>
        </div>
      </section>

      <section style={{ marginBottom: "40px" }}>
        <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "15px" }}>Features</h2>
        <ul style={{ margin: "0", paddingLeft: "20px" }}>
          <li style={{ marginBottom: "12px" }}><strong>Easy Bundle Creation:</strong> Create and manage product bundles in minutes with an intuitive interface</li>
          <li style={{ marginBottom: "12px" }}><strong>Flexible Discounts:</strong> Support for both fixed and percentage-based discounts on bundles</li>
          <li style={{ marginBottom: "12px" }}><strong>Multiple Bundle Types:</strong> Classic, Volume-based, and Product Detail Page bundles</li>
          <li style={{ marginBottom: "12px" }}><strong>Full Customization:</strong> Customize colors, text, alignment, and appearance to match your brand</li>
          <li style={{ marginBottom: "12px" }}><strong>Automatic Cart Transforms:</strong> Discounts are automatically applied in the cart using Shopify's native technology</li>
          <li style={{ marginBottom: "12px" }}><strong>Real-time Preview:</strong> See exactly how your bundles will look before publishing</li>
          <li style={{ marginBottom: "12px" }}><strong>GDPR & CCPA Compliant:</strong> Fully compliant with data protection regulations</li>
          <li style={{ marginBottom: "12px" }}><strong>No Customer Data Collection:</strong> We don't collect or store customer personal or payment information</li>
        </ul>
      </section>

      <section style={{ marginBottom: "40px" }}>
        <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "15px" }}>Contact & Support</h2>

        <div style={{ background: "#f9fafb", padding: "28px", borderRadius: "8px", marginBottom: "20px" }}>
          <h3 style={{ fontSize: "18px", fontWeight: "600", margin: "0 0 16px 0" }}>Get Help</h3>

          <div style={{ marginBottom: "16px" }}>
            <p style={{ margin: "0 0 6px 0", fontWeight: "600", color: "#111827" }}>Email</p>
            <p style={{ margin: "0", color: "#666" }}>
              <a href="mailto:hrjobs@nodeagency.co" style={{ color: "#2563eb", textDecoration: "none" }}>hrjobs@nodeagency.co</a>
            </p>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <p style={{ margin: "0 0 6px 0", fontWeight: "600", color: "#111827" }}>Phone</p>
            <p style={{ margin: "0", color: "#666" }}>
              <a href="tel:727-362-3617" style={{ color: "#2563eb", textDecoration: "none" }}>727-362-3617</a>
            </p>
          </div>

          <div>
            <p style={{ margin: "0 0 6px 0", fontWeight: "600", color: "#111827" }}>Response Time</p>
            <p style={{ margin: "0", color: "#666" }}>We typically respond to support requests within 24 business hours.</p>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: "40px" }}>
        <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "15px" }}>Legal</h2>
        <p style={{ marginBottom: "12px" }}>
          <a href="/app/privacy" style={{ color: "#2563eb", textDecoration: "none" }}>Privacy Policy</a> — Learn how we protect your data
        </p>
        <p style={{ marginBottom: "0" }}>
          <a href="/app/terms" style={{ color: "#2563eb", textDecoration: "none" }}>Terms of Service</a> — Read our terms and conditions
        </p>
      </section>

      <hr style={{ margin: "40px 0", border: "none", borderTop: "1px solid #ddd" }} />
      <p style={{ color: "#999", fontSize: "14px" }}>Smart Bundle Upsell — Making product bundling simple and effective</p>
    </div>
  );
}
