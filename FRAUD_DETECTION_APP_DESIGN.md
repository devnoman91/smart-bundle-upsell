# Fraud Detection & Risk Scoring App - Design Document

**Status:** Research & Design Phase  
**Created:** 2026-04-10  
**Target:** Shopify Merchants (SMB to Enterprise)

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Problem Statement](#problem-statement)
3. [Market Analysis](#market-analysis)
4. [Solution Overview](#solution-overview)
5. [Architecture Design](#architecture-design)
6. [Core Features](#core-features)
7. [Technology Stack](#technology-stack)
8. [Fraud Detection Algorithm](#fraud-detection-algorithm)
9. [API Integration](#api-integration)
10. [Implementation Roadmap](#implementation-roadmap)

---

## Executive Summary

**App Name:** SafeCart or ShieldFraud (TBD)

A real-time fraud detection and order risk scoring system for Shopify stores that uses behavioral analytics (web pixels) combined with order data intelligence to identify and prevent fraudulent transactions before they process.

**Key Value Proposition:**
- Real-time risk assessment at checkout
- Behavioral fraud signals (bot detection, unusual patterns)
- Seamless Shopify Admin integration with order risk flags
- Reduce chargeback losses by 30-50%
- False positive rate < 5%

---

## Problem Statement

### The Fraud Crisis in E-Commerce

**Market Reality:**
- Shopify merchants lose **$8.5B annually** to fraud (2024 data)
- Average chargeback cost: **$100-300 per transaction** (processing + investigation)
- SMB stores lose 1-3% of annual revenue to fraud/chargebacks
- 40% of fraud goes undetected until chargebacks occur (too late)

**Existing Solutions Gap:**
1. **Stripe Radar / Shopify's built-in fraud detection:** Generic, not customizable, high false positives
2. **Enterprise solutions (Kount, Riskified):** $500+/month, designed for mega-stores (not SMBs)
3. **Manual review:** Labor-intensive, not scalable, too slow

**Specific Fraud Patterns Merchants Face:**
- **Stolen card fraud:** Quick purchases, high-value items, new customers
- **Bot attacks:** Rapid clicks, no scrolling, instant checkouts (detectable via web pixels)
- **Account takeover:** Existing customer but unusual location/device/payment method
- **Friendly fraud (refund abuse):** Customer buys, receives, claims "item not received"
- **Return fraud:** Buying high-value items with stolen cards, returning for cash

### Why Behavioral Data Changes Everything

**Traditional fraud checks miss:**
- ❌ Velocity attacks (multiple failed cards in seconds)
- ❌ Synthetic identity fraud (new account with stolen data)
- ❌ Bot-like behavior patterns
- ❌ Device fingerprinting anomalies

**Web pixels reveal:**
- ✅ How long customer spent on product page (humans browse, bots don't)
- ✅ Mouse movement patterns (real mice move naturally, bots don't)
- ✅ Scroll depth and engagement (bots skip content, humans read)
- ✅ Click-to-checkout speed (bots instant, humans deliberate)
- ✅ Device/browser consistency (jumps between devices = suspicious)

---

## Market Analysis

### Target Customer Profile

**Primary: Shopify SMB Merchants** ($500K-$10M ARR)
- High vulnerability to fraud (limited fraud teams)
- Price-sensitive (Riskified too expensive)
- Current solution: Stripe Radar (inadequate)
- Pain point: Losing 1-2% revenue to fraud

**Secondary: Shopify Plus Merchants** ($10M+ ARR)
- Sophisticated fraud needs
- Already use Riskified/Kount
- Value-add: Better behavioral signals → reduce false positives
- Reduce review workload (manual review is expensive)

**Tertiary: Niche Stores** (High-risk categories)
- Luxury goods, electronics, cosmetics
- Fashion (high return/fraud rate)
- Gaming (account sales = fraud magnet)

### Market Size
- **TAM:** 2.2M active Shopify stores
- **SAM:** ~500K stores with fraud concern (>$500K ARR)
- **SOM (Year 1):** 500-1000 stores

### Pricing Model

| Plan | Price | Target | Features |
|------|-------|--------|----------|
| **Starter** | $29/mo | <$500K ARR | Basic risk scoring, 10 alerts/month |
| **Professional** | $99/mo | $500K-$5M | Real-time scoring, custom rules, 500 alerts |
| **Enterprise** | $299/mo | $5M+ | API access, webhooks, priority support |
| **Revenue Share** | 0.5% of fraud saved | All | Alternative: Share in losses prevented |

**Revenue Split Example:** 
- Store saves $10K from fraud detection → app gets $50 revenue share

---

## Solution Overview

### How It Works (Customer Journey)

```
Customer visits store
    ↓
Web Pixel tracks: clicks, scrolls, time-on-page, mouse movement
    ↓
Customer adds to cart + proceeds to checkout
    ↓
Order created → App triggers risk assessment
    ↓
Risk Engine analyzes:
  • Behavioral signals (web pixel data)
  • Order data (price, items, customer history)
  • Customer data (account age, previous orders)
  • Payment signals (card issuer, billing/shipping match)
    ↓
Risk Score calculated (0-100)
    ↓
Order Risk Assessment created in Shopify Admin
    ↓
Merchant sees: ⚠️ HIGH RISK flag on order
    ↓
Merchant can: approve, review, block, or hold for manual verification
```

### Core Components

1. **Web Pixel Extension** (Client-side)
   - Tracks behavioral metrics (clicks, time, scrolls, mouse patterns)
   - Sends anonymized data to app backend
   - Privacy-compliant (no PII captured)

2. **Server Pixel / Webhook** (Server-side)
   - Receives Shopify customer events in real-time
   - Streams events to fraud detection engine
   - Integrates with Order Risk Assessment API

3. **Risk Scoring Engine** (Backend)
   - ML-based or rule-based risk calculator
   - Combines behavioral + order data
   - Outputs risk level (LOW, MEDIUM, HIGH, CRITICAL)

4. **Admin Dashboard** (Optional v1.1)
   - Risk history per customer
   - Fraud metrics & trends
   - Custom rule builder
   - Alerts & notifications

---

## Architecture Design

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     SHOPIFY STORE                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────┐         ┌──────────────────┐         │
│  │  Web Pixel Ext   │         │  Server Pixel    │         │
│  │  (Client-side)   │         │  (Webhook recv)  │         │
│  └────────┬─────────┘         └────────┬─────────┘         │
│           │ Behavioral data            │ Order events      │
│           └────────────┬────────────────┘                  │
│                        │                                    │
└────────────────────────┼────────────────────────────────────┘
                         │
                         ↓
         ┌───────────────────────────────┐
         │   APP BACKEND (Your Server)   │
         ├───────────────────────────────┤
         │                               │
         │  ┌──────────────────────┐    │
         │  │ Webhook Receiver     │    │
         │  │ (Server Pixel input) │    │
         │  └──────────┬───────────┘    │
         │             │                │
         │  ┌──────────▼───────────┐    │
         │  │ Event Queue / Buffer │    │
         │  └──────────┬───────────┘    │
         │             │                │
         │  ┌──────────▼──────────────┐ │
         │  │ Risk Scoring Engine     │ │
         │  │ • ML model or rules     │ │
         │  │ • Behavioral analysis   │ │
         │  │ • Order intelligence    │ │
         │  └──────────┬──────────────┘ │
         │             │                │
         │  ┌──────────▼─────────┐      │
         │  │ Shopify GraphQL    │      │
         │  │ orderRiskCreate    │      │
         │  │ (Write risk to ord)│      │
         │  └────────────────────┘      │
         │                               │
         │  ┌──────────────────────┐    │
         │  │ Database             │    │
         │  │ • Risk assessments   │    │
         │  │ • Behavioral data    │    │
         │  │ • Models/rules       │    │
         │  └──────────────────────┘    │
         │                               │
         └───────────────────────────────┘
                    │
                    └─→ Shopify Admin → Merchant sees risk flag
```

### Data Flow

```
1. BEHAVIORAL DATA COLLECTION
   Customer interaction → Web Pixel captures → Batches & sends to backend
   Data: time_on_page, scroll_depth, click_count, mouse_velocity, referer

2. ORDER EVENT STREAMING  
   Order created → Server Pixel receives → Webhook to app
   Data: order_id, customer, items, price, shipping, payment info

3. RISK ASSESSMENT
   Merge behavioral + order data → Risk engine processes
   Output: Risk level (0-100 score) + reasoning facts

4. SHOPIFY INTEGRATION
   Risk assessment → orderRiskAssessmentCreate mutation
   Merchant sees: ⚠️ flag in Shopify Admin orders list

5. FEEDBACK LOOP
   Merchant approves/blocks order → App learns for future
   Optional: Chargeback feedback → Retrain risk model
```

---

## Core Features

### MVP (Phase 1)

**1. Real-Time Risk Scoring**
- Score orders 0-100 based on:
  - Behavioral signals (50% weight)
  - Order data (30% weight)
  - Customer history (20% weight)
- Risk levels: LOW (0-25), MEDIUM (25-50), HIGH (50-75), CRITICAL (75-100)

**2. Web Pixel Behavioral Tracking**
- Track & measure:
  - Time spent on product pages (< 5 sec = suspicious)
  - Scroll depth (0% = bot)
  - Click velocity (clicks/sec > 3 = bot)
  - Mouse movement patterns (entropy analysis)
  - Device/browser consistency
  - Page referrer source

**3. Shopify Admin Integration**
- Display risk level on order details page
- Show risk facts ("High velocity from new card", "Bot-like behavior detected")
- Sentiment indicators (POSITIVE, NEUTRAL, NEGATIVE)
- Order filtering by risk level (HIGH RISK view)

**4. Webhook Streaming**
- Real-time order/customer event processing
- < 5 second risk assessment latency
- Retry logic for failed assessments

### Phase 2 (Month 3-4)

- ✅ Custom rule builder (if X then HIGH RISK)
- ✅ Risk dashboard (trends, fraud metrics)
- ✅ Email alerts on HIGH RISK orders
- ✅ Chargeback feedback integration
- ✅ ML model training on store's own fraud history

### Phase 3 (Month 6+)

- ✅ API for custom integrations
- ✅ Fraud prevention (auto-block orders)
- ✅ Shipping address intelligence
- ✅ Payment method analysis (BIN checking)
- ✅ Multi-store risk pooling (industry benchmarks)

---

## Fraud Detection Algorithm

### Risk Scoring Logic (MVP)

```javascript
function calculateRiskScore(behavioralData, orderData, customerData) {
  let score = 0;
  let facts = [];

  // BEHAVIORAL SIGNALS (50 points max)
  const behavioral = analyzeBehavior(behavioralData);
  score += behavioral.riskScore * 0.50;
  facts = facts.concat(behavioral.facts);

  // ORDER SIGNALS (30 points max)
  const order = analyzeOrder(orderData, customerData);
  score += order.riskScore * 0.30;
  facts = facts.concat(order.facts);

  // CUSTOMER HISTORY (20 points max)
  const customer = analyzeCustomer(customerData);
  score += customer.riskScore * 0.20;
  facts = facts.concat(customer.facts);

  return {
    score: Math.min(100, Math.round(score)),
    level: scoreToLevel(score),
    facts: facts
  };
}

// SUB-ALGORITHMS

function analyzeBehavior(data) {
  let score = 0;
  let facts = [];

  // Time on page indicator
  if (data.timeOnProductPage < 5) {
    score += 25;
    facts.push({
      description: "Spent < 5 seconds on product page (bot behavior)",
      sentiment: "NEGATIVE"
    });
  }

  // Scroll depth
  if (data.scrollDepth === 0) {
    score += 20;
    facts.push({
      description: "Zero scroll depth (no page engagement)",
      sentiment: "NEGATIVE"
    });
  }

  // Click velocity (clicks per second)
  if (data.clickVelocity > 3) {
    score += 30;
    facts.push({
      description: `High click velocity (${data.clickVelocity} clicks/sec)`,
      sentiment: "NEGATIVE"
    });
  }

  // Mouse entropy (randomness of movement)
  if (data.mouseEntropy < 0.3) {
    score += 15;
    facts.push({
      description: "Unnatural mouse movement pattern (scripted)",
      sentiment: "NEGATIVE"
    });
  }

  // Device fingerprint consistency
  if (data.deviceChange === true) {
    score += 10;
    facts.push({
      description: "Device changed between visits",
      sentiment: "NEUTRAL"
    });
  }

  return { riskScore: Math.min(100, score), facts };
}

function analyzeOrder(orderData, customerData) {
  let score = 0;
  let facts = [];

  // High value + new customer
  if (orderData.totalPrice > 500 && customerData.accountAge < 1) {
    score += 30;
    facts.push({
      description: "High-value order ($" + orderData.totalPrice + ") from new customer",
      sentiment: "NEGATIVE"
    });
  }

  // Shipping != Billing
  if (orderData.shippingAddress !== orderData.billingAddress) {
    score += 15;
    facts.push({
      description: "Shipping address differs from billing address",
      sentiment: "NEUTRAL"
    });
  }

  // Multiple items (gift), risky
  if (orderData.itemCount > 5) {
    score += 10;
    facts.push({
      description: "Large order with multiple items",
      sentiment: "NEUTRAL"
    });
  }

  // Quantity > 3 of same item
  if (orderData.maxItemQuantity > 3) {
    score += 20;
    facts.push({
      description: "Bulk order of single item (reseller pattern)",
      sentiment: "NEGATIVE"
    });
  }

  return { riskScore: Math.min(100, score), facts };
}

function analyzeCustomer(customerData) {
  let score = 0;
  let facts = [];

  // Brand new account
  if (customerData.accountAge < 1) {
    score += 10;
    facts.push({
      description: "Account age < 1 day",
      sentiment: "NEUTRAL"
    });
  }

  // No purchase history
  if (customerData.totalOrders === 0) {
    score += 15;
    facts.push({
      description: "No previous purchase history",
      sentiment: "NEUTRAL"
    });
  }

  // Geo velocity (impossible travel)
  if (customerData.geoVelocity > 600) { // mph
    score += 40;
    facts.push({
      description: `Impossible travel velocity (${customerData.geoVelocity} mph)`,
      sentiment: "NEGATIVE"
    });
  }

  // Email domain suspicious
  if (isSuspiciousEmailDomain(customerData.email)) {
    score += 20;
    facts.push({
      description: "Email from high-risk domain (disposable/temporary)",
      sentiment: "NEGATIVE"
    });
  }

  return { riskScore: Math.min(100, score), facts };
}

function scoreToLevel(score) {
  if (score < 25) return "LOW";
  if (score < 50) return "MEDIUM";
  if (score < 75) return "HIGH";
  return "CRITICAL";
}
```

### Key Fraud Signals

| Signal | Risk Points | Explanation |
|--------|-------------|-------------|
| **Behavioral** | | |
| Time on page < 5 sec | +25 | Bots don't read content |
| Zero scroll depth | +20 | No engagement with page |
| Click velocity > 3/sec | +30 | Human pace is 0.5-1/sec |
| Unnatural mouse movement | +15 | Scripted/bot behavior |
| Device changed | +10 | Suspicious pattern |
| **Order** | | |
| High value + new customer | +30 | Classic stolen card pattern |
| Shipping ≠ Billing | +15 | Reseller/drop-ship pattern |
| Bulk quantity (>3 items) | +20 | Reseller abuse |
| Multiple items | +10 | Hedging risk |
| **Customer** | | |
| Account < 1 day old | +10 | Fresh accounts higher risk |
| Zero order history | +15 | No track record |
| Geo velocity > 600 mph | +40 | Physically impossible |
| Suspicious email domain | +20 | Throwaway accounts |

---

## Technology Stack

### Frontend (Web Pixel Extension)

**Framework:** JavaScript (Vanilla or lightweight)
- Shopify Web Pixel API
- No external dependencies (keep payload small)
- Event tracking & batching logic

**Data Collected:**
```javascript
{
  sessionId: string,
  timestamp: number,
  pageUrl: string,
  referrer: string,
  timeOnPage: number,          // seconds
  scrollDepth: number,         // 0-100 %
  clickCount: number,
  clickVelocity: number,       // clicks/sec
  mouseMovements: [{x, y, t}], // sampled
  mouseEntropy: number,        // randomness score
  deviceFingerprint: string,
  browserUserAgent: string,
  ipAddress: string,           // from server
  customerId: string           // (if logged in)
}
```

### Backend (Node.js / Express)

**Tech Stack:**
- **Runtime:** Node.js 18+
- **Framework:** Express.js or Remix
- **Database:** PostgreSQL (behavioral data, assessments)
- **Queue:** Redis (event queue, caching)
- **ML:** TensorFlow.js or simple rule engine (MVP)
- **Authentication:** Shopify OAuth
- **Webhooks:** Shopify Server Pixels

**Services:**
```
├── api/
│   ├── webhooks/          (Server Pixel events)
│   ├── pixels/            (Web Pixel data receiver)
│   ├── orders/            (Order risk assessment)
│   └── admin/             (Admin dashboard API)
├── services/
│   ├── riskEngine.js      (Scoring algorithm)
│   ├── shopifyAPI.js      (GraphQL client)
│   ├── eventProcessor.js  (Queue consumer)
│   └── ml/                (Model training/inference)
├── models/
│   ├── Order.js
│   ├── Customer.js
│   ├── RiskAssessment.js
│   └── BehavioralData.js
└── config/
    └── shopify.js
```

### Shopify APIs Used

1. **Admin GraphQL API**
   - `orderRiskAssessmentCreate` - Write risk to order
   - `order` query - Fetch order details
   - `customer` query - Customer history

2. **Web Pixel Extension API**
   - `analytics.subscribe()` - Track events
   - Custom pixel JavaScript injection

3. **Server Pixel / Webhooks**
   - Stream customer events (checkout, order created, etc.)
   - EventBridge or PubSub integration

### Database Schema (PostgreSQL)

```sql
-- Store behavioral data
CREATE TABLE behavioral_data (
  id SERIAL PRIMARY KEY,
  session_id UUID UNIQUE,
  shop_id TEXT,
  customer_id TEXT,
  time_on_page INTEGER,
  scroll_depth FLOAT,
  click_count INTEGER,
  click_velocity FLOAT,
  mouse_entropy FLOAT,
  device_fingerprint TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Risk assessments
CREATE TABLE risk_assessments (
  id SERIAL PRIMARY KEY,
  order_id TEXT UNIQUE,
  shop_id TEXT,
  risk_score INTEGER,
  risk_level TEXT,
  facts JSONB,
  behavioral_data_id INTEGER,
  merchant_action TEXT DEFAULT NULL, -- 'approved', 'blocked', 'reviewed'
  chargeback BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Customer fraud profiles
CREATE TABLE customer_profiles (
  id SERIAL PRIMARY KEY,
  shop_id TEXT,
  customer_id TEXT,
  total_orders INTEGER DEFAULT 0,
  account_age INTEGER, -- days
  fraud_count INTEGER DEFAULT 0,
  total_spent FLOAT DEFAULT 0,
  last_order_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- App settings per shop
CREATE TABLE shop_settings (
  id SERIAL PRIMARY KEY,
  shop_id TEXT UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  risk_threshold_block INTEGER DEFAULT 75,
  risk_threshold_review INTEGER DEFAULT 50,
  auto_block_critical BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## API Integration

### Shopify Admin GraphQL - Order Risk Assessment

**Mutation:** `orderRiskAssessmentCreate`

```graphql
mutation CreateOrderRisk($input: OrderRiskAssessmentCreateInput!) {
  orderRiskAssessmentCreate(orderRiskAssessmentInput: $input) {
    userErrors {
      field
      message
    }
    orderRiskAssessment {
      id
      riskLevel
      facts {
        description
        sentiment
      }
      provider {
        title
      }
    }
  }
}
```

**Variables:**
```json
{
  "input": {
    "orderId": "gid://shopify/Order/123456789",
    "riskLevel": "HIGH",
    "facts": [
      {
        "description": "High-value order ($850) from new customer account",
        "sentiment": "NEGATIVE"
      },
      {
        "description": "Device changed from initial browse",
        "sentiment": "NEUTRAL"
      },
      {
        "description": "Behavioral engagement low (bot-like patterns)",
        "sentiment": "NEGATIVE"
      }
    ]
  }
}
```

**Implementation (Node.js):**
```javascript
async function createOrderRisk(orderId, riskScore, facts) {
  const mutation = `
    mutation CreateOrderRisk($input: OrderRiskAssessmentCreateInput!) {
      orderRiskAssessmentCreate(orderRiskAssessmentInput: $input) {
        userErrors { field message }
        orderRiskAssessment {
          id
          riskLevel
          facts { description sentiment }
        }
      }
    }
  `;

  const riskLevel = scoreToRiskLevel(riskScore);
  
  const response = await shopifyClient.query({
    data: mutation,
    variables: {
      input: {
        orderId: orderId,
        riskLevel: riskLevel,
        facts: facts
      }
    }
  });

  return response.data.orderRiskAssessmentCreate;
}
```

### Server Pixel / Webhook Setup

**Create Server Pixel:**
```graphql
mutation CreateServerPixel {
  serverPixelCreate {
    userErrors { field message }
    serverPixel { id status }
  }
}
```

**Configure EventBridge Endpoint:**
```graphql
mutation ConfigureEventBridge($arn: String!) {
  eventBridgeServerPixelUpdate(arn: $arn) {
    userErrors { field message }
    serverPixel {
      id
      status
      webhookEndpointAddress
    }
  }
}
```

**Webhook Events Received:**
- `checkout_created`
- `checkout_updated`
- `order_created` (main event)
- `order_updated`
- `payment_captured`
- `payment_failed`

---

## Implementation Roadmap

### Phase 1: MVP (4 weeks)

**Week 1-2: Foundation**
- [ ] Set up Node.js app structure
- [ ] Shopify OAuth & authentication
- [ ] PostgreSQL schema & migrations
- [ ] Web Pixel extension scaffold

**Week 3: Core Features**
- [ ] Behavioral data collection (web pixel)
- [ ] Risk scoring algorithm (rule-based MVP)
- [ ] Server Pixel webhook receiver
- [ ] `orderRiskAssessmentCreate` integration

**Week 4: Polish & Testing**
- [ ] End-to-end testing
- [ ] Admin UI (basic)
- [ ] App submission to Shopify App Store
- [ ] Documentation

### Phase 2: Enhancement (3 weeks)

**Week 5: Dashboard**
- [ ] Admin dashboard scaffold
- [ ] Risk history visualization
- [ ] Merchant alerts (email)

**Week 6: Improvements**
- [ ] Custom rule builder
- [ ] Chargeback feedback integration
- [ ] Model retraining pipeline

**Week 7: Launch**
- [ ] Beta merchant onboarding
- [ ] Feedback incorporation
- [ ] GA launch

### Phase 3: Growth (Ongoing)

- ML model improvements (if demand warrants)
- Additional integrations (payment processors)
- International fraud patterns
- API tier launch

---

## Success Metrics

### For the App
- **Adoption:** 50+ stores by month 3, 500+ by month 12
- **Retention:** > 85% monthly retention after month 2
- **Revenue:** $2K MRR by month 6

### For Merchants (to measure effectiveness)
- **False Positive Rate:** < 5% (approve legitimate orders)
- **Fraud Catch Rate:** > 60% (catch actual fraud)
- **ROI:** Store saves 2-3x app cost in prevented chargebacks

---

## Competitive Differentiation

| Feature | SafeCart | Stripe Radar | Riskified |
|---------|----------|--------------|-----------|
| **Price** | $29-299/mo | Built-in | $500+/mo |
| **Behavioral Analysis** | ✅ Yes | ❌ No | ⚠️ Limited |
| **Setup Time** | 5 min | Auto | Days/weeks |
| **SMB Friendly** | ✅ Yes | ✅ Yes | ❌ Enterprise |
| **Customizable Rules** | ✅ v2 | ❌ No | ✅ Yes |
| **Chargebacks API** | ✅ v2 | ❌ No | ✅ Yes |

---

## Risk & Mitigation

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| **False positives scare merchants** | Medium | High | Extensive testing, conservative scoring |
| **Web pixel privacy concerns** | Low | Medium | Clear privacy policy, no PII collection |
| **Integration complexity** | Medium | Medium | Strong docs, video tutorial, support |
| **Competition from Stripe** | High | Medium | Focus on behavioral signals they lack |
| **Chargeback feedback loop needed** | High | Medium | Plan for v2, start with rule-based |

---

## Next Steps

1. **Validate with merchants** (Week 1)
   - Survey 10-20 Shopify merchants on fraud pain
   - Validate pricing
   - Confirm web pixel approach is understood

2. **Build MVP** (Weeks 2-4)
   - Follow tech stack & architecture
   - Start with rule-based scoring (no ML)
   - Shopify Store setup for testing

3. **Beta Testing** (Week 5-6)
   - 5-10 beta merchants
   - Gather feedback on accuracy
   - Iterate on scoring algorithm

4. **Launch** (Week 7+)
   - Shopify App Store submission
   - Content marketing (fraud prevention blog)
   - Product Hunt launch

---

## Resources & References

### Shopify Docs
- [Web Pixels API](https://shopify.dev/docs/apps/build/marketing-analytics/build-web-pixels)
- [Server Pixels & Webhooks](https://shopify.dev/docs/api/admin-graphql/latest/objects/ServerPixel)
- [Order Risk Assessment API](https://shopify.dev/docs/api/admin-graphql/latest/mutations/orderRiskAssessmentCreate)

### Industry Resources
- Fraud losses: [2024 Fraud Report](https://www.stripe.com/en-ie/fraud)
- Behavioral analytics: [SANS Fraud Detection](https://www.sans.org/white-papers/)
- E-commerce fraud: [Javelin Fraud Study](https://www.javelinstrategy.com/)

### Technical References
- [MouseEntropyAnalysis](https://github.com/google/human-vs-bot)
- [Device Fingerprinting](https://fingerprintjs.com/)
- [Geo-velocity calculation](https://en.wikipedia.org/wiki/Haversine_formula)

---

## Glossary

- **Risk Score:** Numerical 0-100 rating of order fraud likelihood
- **Risk Level:** Categorical (LOW, MEDIUM, HIGH, CRITICAL)
- **Web Pixel:** Client-side JavaScript tracking behavioral metrics
- **Server Pixel:** Server-to-server webhook receiving Shopify events
- **False Positive:** Legitimate order flagged as fraudulent
- **False Negative:** Fraudulent order not flagged
- **Chargeback:** Customer disputes transaction, bank reverses payment
- **Friendly Fraud:** Customer buys item, receives it, falsely claims fraud
- **Bot Detection:** Identifying automated/scripted behavior vs. human
- **Geo-velocity:** Speed of customer movement across geographies (should be < 600 mph)

---

**Document Owner:** Dev Team  
**Last Updated:** 2026-04-10  
**Status:** Ready for Development  
