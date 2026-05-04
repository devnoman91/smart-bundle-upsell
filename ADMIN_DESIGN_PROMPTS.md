# SafeCart Admin UI/UX Design Prompts
**For Shopify App Admin Dashboard**

---

## 1. ORDER RISK ASSESSMENT CARD (In Order Details)

### Context
Appears in Shopify order details page when merchant views an order.

### Design Prompt

```
Design a risk assessment card for Shopify Admin order details page.

**Card Layout:**
- Header: Risk level badge (HIGH | MEDIUM | LOW | CRITICAL)
- Color coding: RED (Critical) | ORANGE (High) | YELLOW (Medium) | GREEN (Low)
- Card width: Full width of details panel (~400px)
- Padding: 16px

**Content Sections:**
1. Risk Score Display
   - Large numeric score (0-100) on left
   - Visual risk meter (horizontal bar) showing score position
   - Percentage label: "Risk Level: 75%"

2. Key Risk Factors (Max 3 shown)
   - Icon + description + sentiment badge
   - Example: "⚠️ High-value order ($850) from new customer | NEGATIVE"
   - Scrollable if >3 factors
   - Sentiment indicators: NEGATIVE (red), NEUTRAL (gray), POSITIVE (green)

3. Action Buttons
   - Primary: "Review Order"
   - Secondary: "More Details" (expands details)
   - Tertiary: "Dismiss Alert"

4. Footer Info
   - "Assessed 2 minutes ago"
   - "Provider: SafeCart"
   - Small help icon linking to docs

**Design System:**
- Use Shopify Polaris design tokens
- Typography: Use Shopify's Graphik font
- Spacing: 8px grid
- Icons: Shopify icon library + custom fraud icons
- Shadows: Subtle elevation (polaris-shadow-md)
```

---

## 2. ORDERS LIST VIEW - RISK COLUMN

### Context
Appears in Shopify orders list page as a sortable column.

### Design Prompt

```
Design a risk indicator column for Shopify orders list.

**Column Header:**
- "Risk Level" (sortable by risk score)
- Small info icon: "Orders flagged by SafeCart fraud detection"

**Row Items (each order):**
- Risk badge: Compact circular indicator
  - Size: 32px diameter
  - Background color by risk level (RED, ORANGE, YELLOW, GREEN)
  - Center text: Risk score or letter (H, M, L, C)
  - Hover state: Shows tooltip "HIGH RISK - 78/100"

- Risk label text below badge:
  - "High Risk"
  - "Medium Risk"
  - "Low Risk"
  - "Reviewed ✓" (if merchant already actioned)

**Interactions:**
- Click badge → Opens order details with risk card expanded
- Hover badge → Tooltip shows quick summary
- Filter menu: Can filter by "High Risk Orders", "Medium Risk", etc.

**Color Scheme:**
- CRITICAL: #DC3545 (Red)
- HIGH: #FF6B35 (Orange)
- MEDIUM: #FFC107 (Yellow)
- LOW: #28A745 (Green)
- REVIEWED: #6C757D (Gray)
```

---

## 3. ADMIN DASHBOARD - HOME VIEW

### Context
Dedicated SafeCart app dashboard (accessed from Shopify admin).

### Design Prompt

```
Design a fraud detection admin dashboard homepage.

**Header:**
- App logo + title: "SafeCart Fraud Detection"
- Date range selector: "Last 7 days" dropdown
- Refresh button (updates data from backend)
- Settings icon (top right)

**Section 1: Key Metrics (Card Row)**
- 4 metric cards in a row:
  1. "Total Orders Reviewed"
     - Large number (e.g., 1,248)
     - Subtext: "Last 7 days"
     - Icon: 📊
  
  2. "High Risk Orders"
     - Large number (e.g., 47)
     - Trend indicator: +12% (up arrow, red)
     - Icon: ⚠️
  
  3. "Fraud Prevention Rate"
     - Percentage (e.g., 87%)
     - Subtext: "Estimated savings: $12,400"
     - Icon: ✓
  
  4. "False Positive Rate"
     - Percentage (e.g., 3.2%)
     - Subtext: "Lower is better"
     - Icon: 📈

**Section 2: Risk Distribution Chart**
- Title: "Orders by Risk Level"
- Horizontal bar chart:
  - GREEN bar: Low Risk (65%)
  - YELLOW bar: Medium Risk (25%)
  - ORANGE bar: High Risk (8%)
  - RED bar: Critical (2%)
- Each bar shows count + percentage
- Clickable: Click bar to filter orders list

**Section 3: Recent High Risk Orders (Table)**
- Title: "Recent Orders Flagged"
- Columns: Order ID | Customer | Amount | Risk Level | Action | Time
- Rows: Show last 5 high-risk orders
- Risk level shown as badge (colored)
- Action: "Review", "Approve", "Block"
- Time: "2 hours ago"
- Full link: "View all high-risk orders"

**Section 4: Risk Trend (Line Chart)**
- Title: "Risk Score Trend (7 days)"
- Y-axis: Average risk score (0-100)
- X-axis: Days (Mon, Tue, Wed, etc.)
- Line chart showing trend
- Highlight peak days
- Tooltip on hover shows exact data

**Color & Layout:**
- Use Shopify Polaris color palette
- White background with subtle gray section dividers
- Max width: 1200px, centered
- Responsive: Stack on mobile
```

---

## 4. HIGH RISK ORDERS - DETAILED VIEW

### Context
Table/list view of all high-risk orders requiring review.

### Design Prompt

```
Design a high-risk orders management table.

**Header:**
- Title: "High Risk Orders Pending Review"
- Filter bar: Risk Level | Date Range | Status
- Sort options: Risk Score (high to low) | Amount | Time
- View toggle: Table | Card view

**Table Columns:**
1. Order ID (bold, clickable)
   - Example: "#1048576"
   - Hover: Tooltip "View order details"

2. Customer Name
   - First + Last name
   - Gray text: Customer email below

3. Order Amount
   - Currency formatted ($2,500.00)
   - Bold text

4. Risk Level
   - Colored badge (HIGH | CRITICAL)
   - Numeric score in parentheses (78/100)

5. Top Risk Factors
   - Show top 2 as pills/tags
   - Example: "Bot-like behavior", "New customer"
   - Truncate long text

6. Assessment Time
   - Relative time: "2 hours ago"
   - Hover: Shows exact timestamp

7. Status
   - Dropdown: "Pending" | "Approved" | "Blocked" | "Flagged"
   - Color coded

8. Actions
   - Primary button: "Review" (opens detail modal)
   - Icon menu: "..." (More options)
     - Option: "View order in Shopify"
     - Option: "Mark as reviewed"
     - Option: "Block customer"

**Row Styling:**
- Alternate row background: White / Very light gray
- Hover state: Light blue background
- Critical orders: Subtle left border (red)
- High risk: Subtle left border (orange)

**Pagination:**
- "Showing 1-10 of 47 orders"
- Next/Previous buttons
- Jump to page: Input field

**Empty State:**
- If no high-risk orders: 
  - Icon: ✓
  - Message: "No high-risk orders detected. Your store is safe!"
  - Subtext: "We'll alert you if suspicious activity is detected."
```

---

## 5. RISK DETAILS MODAL

### Context
Detailed breakdown when merchant clicks "Review" on a high-risk order.

### Design Prompt

```
Design a detailed risk assessment modal.

**Modal Size:** 600px width | 80% viewport height | Center aligned

**Header:**
- Order ID: "#1048576"
- Close button (X) top right
- Divider line

**Section 1: Risk Overview**
- Large risk score circle (60px): "78"
- Risk level label: "HIGH RISK"
- Date assessed: "April 10, 2026 at 2:34 PM"
- Divider

**Section 2: Order Information**
- Grid layout (2 columns):
  - Customer: John Smith
  - Email: john@example.com
  - Amount: $2,500.00
  - Order Date: April 10, 2026
  - Shipping: 123 Main St, NY
  - Billing: Different address

**Section 3: Risk Factors (Detailed List)**
- Title: "Why This Order Was Flagged (7 factors)"
- Accordion style (expandable):

  **BEHAVIORAL FACTORS** (weight: 50%)
  ├─ ⚠️ Spent < 5 seconds on product page
  │  └─ "Bots don't read content" [Read more]
  ├─ ⚠️ Zero scroll depth
  │  └─ "No engagement with page" [Read more]
  └─ ⚠️ High click velocity (5 clicks/sec)
     └─ "Human pace is 0.5-1/sec" [Read more]

  **ORDER FACTORS** (weight: 30%)
  ├─ ⚠️ High-value order from new customer
  │  └─ "$2,500 purchase from account < 1 day old" [Read more]
  └─ ⚠️ Shipping ≠ Billing address
     └─ "Reseller/drop-ship pattern detected" [Read more]

  **CUSTOMER FACTORS** (weight: 20%)
  ├─ ⚠️ Brand new account (< 1 hour old)
  │  └─ "Fresh accounts have higher fraud risk" [Read more]
  └─ ⚠️ No previous purchase history
     └─ "No track record with store" [Read more]

**Section 4: Recommendation**
- Card: "Recommended Action: REVIEW"
- Text: "This order shows multiple fraud signals. Consider reaching out to customer for verification."

**Section 5: Action Buttons**
- Two-button layout:
  - Primary (left): "✓ Approve & Process Order"
  - Danger (right): "✗ Block & Refund Customer"
- Below: "Mark as reviewed" link (lighter)

**Footer:**
- "Need help? Check our fraud detection guide"
- Link: "Learn more about our algorithm"
```

---

## 6. SETTINGS & CONFIGURATION

### Context
App settings page for merchant customization.

### Design Prompt

```
Design app settings & configuration page.

**Header:**
- Title: "SafeCart Settings"
- Breadcrumb: "Home > Settings"

**Section 1: Risk Thresholds**
- Title: "Risk Thresholds"
- Subtext: "Configure which orders need your attention"

- Setting 1: "Review Threshold"
  - Slider: 0 — [●]——— 100
  - Current value: 50
  - Label: "Flag orders with risk score > 50"
  - Preview: "Example: MEDIUM and above"

- Setting 2: "Auto-Block Threshold"
  - Slider: 0 ———————— [●] 100
  - Current value: 85
  - Label: "Automatically block orders > 85"
  - Toggle: "Enable auto-blocking" (OFF by default)
  - Warning: "⚠️ Auto-blocked orders will be refunded"

- Setting 3: "Alert Frequency"
  - Radio options:
    ○ Real-time (every high-risk order)
    ○ Daily digest
    ○ Weekly summary
    ○ Disabled
  - Selected: "Real-time"

**Section 2: Notification Preferences**
- Checkboxes:
  ☑ Email alerts for HIGH RISK orders
  ☐ Email alerts for MEDIUM RISK orders
  ☑ Weekly fraud summary
  ☐ SMS alerts (premium)

**Section 3: Integration & API**
- Title: "API & Webhooks"
- Status badge: "✓ Connected"
- API Key: [Hidden] [Show] [Copy]
- Webhook URL: [example.com/webhook] [Test] [Regenerate]
- Event subscriptions: Checkboxes for order_created, payment_captured, etc.

**Section 4: Billing & Plan**
- Title: "Current Plan"
- Plan card:
  - Plan name: "Professional"
  - Price: "$99/month"
  - Features: 500 alerts/month, Custom rules, Priority support
  - Renewal: "Renews April 30, 2026"
  - Button: "Upgrade to Enterprise"

**Section 5: Danger Zone**
- Title: "Danger Zone" (red accent)
- Button: "Pause Risk Assessment" (secondary)
- Button: "Delete All Data" (danger, red)
- Confirmation: "This action cannot be undone"

**Layout:**
- Use collapsible sections for each setting group
- Save button at bottom: "Save Changes"
- Toast notification: "Settings updated successfully"
```

---

## 7. ANALYTICS & INSIGHTS

### Context
Deeper analytics page for merchants to understand fraud patterns.

### Design Prompt

```
Design an analytics & insights page.

**Header:**
- Title: "Fraud Analytics & Insights"
- Date range picker: "Last 30 days" dropdown
- Export button: "Export Report"

**Section 1: Summary Stats**
- 4 metric cards:
  1. "Total Orders": 1,248 | Trend: +5%
  2. "High Risk Orders": 47 | Trend: -2%
  3. "Chargeback Savings (Est.)": $12,400 | ROI: 125x
  4. "Accuracy Score": 87% | Improvement: +3%

**Section 2: Risk Distribution (Pie/Donut Chart)**
- Center: "Risk Levels"
- Segments:
  - Green (Low): 65% - 810 orders
  - Yellow (Medium): 25% - 312 orders
  - Orange (High): 8% - 100 orders
  - Red (Critical): 2% - 26 orders
- Click segments to see order details

**Section 3: Risk Trends (Line Chart)**
- Y-axis: "Avg Risk Score"
- X-axis: "Days"
- Dual line:
  - Blue line: Average risk score
  - Orange line: High-risk order count
- Highlight: Peak days with annotations
- Hover: Tooltip with exact values

**Section 4: Top Risk Factors (Bar Chart)**
- Horizontal bars showing most common fraud signals:
  1. "New customer account" - 156 occurrences
  2. "Bot-like behavior" - 89 occurrences
  3. "High-value order" - 73 occurrences
  4. "Device change" - 42 occurrences
  5. "Shipping ≠ Billing" - 38 occurrences
- Click bars to filter orders by factor

**Section 5: Customer Segments**
- Cards showing customer behavior:
  - "High-Risk Customers": 12 (with previous fraud flagged)
  - "Blocked Customers": 8 (after multiple flags)
  - "Trusted Customers": 456 (no flags)
  - "New Customers": 234 (under 7 days)

**Section 6: Product Risk Analysis**
- Table: Product | Fraud Rate | Count | Avg Order Value
  - High-risk products highlighted
  - Example: "Gaming consoles" - 12% fraud rate
  - Clickable to see orders of that product

**Export:**
- Button at bottom: "Generate PDF Report"
- Options: Summary | Detailed | Raw Data
```

---

## Design System Guidelines

### Colors (Shopify Polaris Aligned)

```
Risk Levels:
- CRITICAL: #DC3545 (Red) - text-danger
- HIGH: #FF6B35 (Orange) - text-warning  
- MEDIUM: #FFC107 (Amber) - text-caution
- LOW: #28A745 (Green) - text-success
- REVIEWED: #6C757D (Gray) - text-subdued

Sentiments:
- NEGATIVE: #DC3545 (Red)
- NEUTRAL: #9499A3 (Gray)
- POSITIVE: #28A745 (Green)

UI Basics:
- Primary Action: #0073E6 (Shopify Blue)
- Background: #FFFFFF (White)
- Section Divider: #E5E7EB (Light Gray)
- Text Primary: #202223 (Dark Gray)
- Text Secondary: #626A6F (Medium Gray)
```

### Typography

```
- Headlines: Shopify's Graphik font, Bold, 24px (H1), 20px (H2), 16px (H3)
- Body Text: Graphik, Regular, 14px
- Labels: Graphik, Medium, 12px
- Monospace (for IDs/codes): Monaco/Courier, 12px
```

### Spacing & Grid

```
- Grid unit: 8px
- Card padding: 16px (2 units)
- Section margins: 24px (3 units)
- Icon size: 16px (inline), 24px (standalone), 32px (buttons)
```

### Interactions

```
- Hover state: Subtle background color change (opacity +5%)
- Click/Active: Darker background + border accent
- Loading: Skeleton loaders for tables/charts
- Disabled: 50% opacity + not-allowed cursor
- Success: Toast notification (top right, 4 second auto-dismiss)
- Error: Toast notification (red, stays until dismissed)
```

---

## Accessibility Notes

- All color indicators must include text labels (not color-only)
- Use semantic HTML: `<button>`, `<table>`, `<nav>`
- ARIA labels for icons
- Keyboard navigation: Tab through all interactive elements
- Contrast ratio: WCAG AA (4.5:1 for text, 3:1 for UI components)
- Focus indicators: Always visible (blue outline)

---

## Mobile Responsiveness

```
Breakpoints:
- Mobile: < 640px (single column, stacked cards)
- Tablet: 640px - 1024px (2-column grid)
- Desktop: > 1024px (3-4 column grid)

Mobile Changes:
- Compact badges instead of full text labels
- Horizontal scroll for tables
- Simplified charts (fewer data points)
- Bottom sheet for actions instead of modals
```

