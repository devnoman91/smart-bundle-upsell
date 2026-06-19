import React from "react";
import type { HeadersFunction, LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { Form, useLoaderData, useActionData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { getCurrentPlan, requestPlan, cancelPlan } from "../services/billing.server";
import { useToast } from "../hooks/useToast";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const justSubscribed = url.searchParams.get("subscribed") === "1";

  try {
    const subscription = await getCurrentPlan(request);
    return { subscription, justSubscribed };
  } catch (error) {
    console.error("[BILLING LOADER] Error loading subscription:", error);
    return { subscription: null, justSubscribed: false };
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  console.log("[action] Received request method:", request.method);

  if (request.method !== "POST") {
    return null;
  }

  const formData = await request.formData();
  const intent = formData.get("intent");
  const planName = formData.get("planName") as string;

  console.log("[action] Intent:", intent, "Plan:", planName);

  if (intent === "subscribe" && planName) {
    console.log("[action] Calling requestPlan...");
    try {
      return await requestPlan(request, planName as any);
    } catch (err: any) {
      if (err instanceof Response) throw err;
      if (err?.message === "BILLING_UNAVAILABLE") {
        return { error: "Billing is not available yet. Set your app to Public distribution in the Shopify Partner Dashboard first." };
      }
      return { error: err?.message || "Failed to start subscription." };
    }
  }

  if (intent === "cancel") {
    console.log("[action] Cancelling plan...");
    try {
      await cancelPlan(request);
      return { success: "Plan cancelled" };
    } catch (error) {
      console.error("Error cancelling plan:", error);
      return { error: "Failed to cancel plan" };
    }
  }

  return null;
};

export default function Billing() {
  const { subscription, justSubscribed } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { showSuccess, showError } = useToast();
  const [expandedFaq, setExpandedFaq] = React.useState<number | null>(null);

  // Calculate trial days remaining
  const getTrialDaysRemaining = () => {
    if (!subscription?.trialEndsAt) return null;
    const today = new Date();
    const trialEnd = new Date(subscription.trialEndsAt);
    const daysRemaining = Math.ceil((trialEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, daysRemaining);
  };

  // Format date for display
  const formatDate = (date: Date | string | null) => {
    if (!date) return null;
    return new Date(date).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const trialDaysLeft = getTrialDaysRemaining();
  const trialProgress = trialDaysLeft === null ? 0 : Math.min((14 - trialDaysLeft) / 14 * 100, 100);
  const billingUnavailable = subscription?.billingUnavailable === true;

  React.useEffect(() => {
    if (justSubscribed) {
      showSuccess("Subscription activated! Your 14-day trial has started.");
    }
    if (actionData?.success) {
      showSuccess(actionData.success);
    }
    if (actionData?.error) {
      showError(actionData.error);
    }
  }, [justSubscribed, actionData?.success, actionData?.error, showSuccess, showError]);

  const plans = [
    {
      id: "kickstart",
      name: "Starter",
      description: "Ideal for stores just starting with bundles.",
      price: 5,
      features: [
        "Up to $1,000 bundle revenue/mo",
        "Classic Pick & Mix Bundles",
        "Volume Discounts",
        "Standard Customization",
        "Live Chat Support",
      ],
    },
    {
      id: "scale",
      name: "Growth",
      description: "Perfect for growing stores scaling their sales.",
      price: 10,
      features: [
        "Up to $50,000 bundle revenue/mo",
        "Everything in Starter",
        "Premium Buy All (PDP) Bundles",
        "Advanced Branding",
        "Priority Support",
      ],
    },
    {
      id: "unlimited",
      name: "Pro",
      description: "Unleash the full power for high-volume stores.",
      price: 15,
      features: [
        "Unlimited bundle revenue",
        "Everything in Growth",
        "Early access to new features",
        "Dedicated account manager",
        "Full design assistance",
      ],
    },
  ];

  const faqs = [
    {
      q: "Will I be charged during the 14-day trial?",
      a: "Absolutely not. You can explore all features of your chosen plan risk-free. If you cancel before the trial ends, no charges will be applied."
    },
    {
      q: "Can I switch plans as my store grows?",
      a: "Yes! You can upgrade or downgrade at any time. Shopify will automatically handle the prorated amount, ensuring you only pay for what you use."
    },
    {
      q: "What if I hit my revenue limit on the Starter or Growth plans?",
      a: "We never want to block your sales. If you consistently exceed your limit, we'll suggest an upgrade to a plan that better fits your success."
    }
  ];

  const cardStyle: React.CSSProperties = {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    transition: "transform 0.2s, box-shadow 0.2s",
  };

  const buttonStyle: React.CSSProperties = {
    width: "100%",
    padding: "14px",
    backgroundColor: "#111827",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "auto",
  };

  return (
    <div style={{ padding: "48px 24px", background: "#F9FAFB", minHeight: "100vh", fontFamily: "'Jost', sans-serif" }}>
      <div style={{ maxWidth: "1040px", margin: "0 auto" }}>
        
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "64px" }}>
          <h1 style={{ fontSize: "42px", fontWeight: "700", color: "#111827", marginBottom: "16px" }}>
            Simple, Transparent Pricing
          </h1>
          <p style={{ fontSize: "18px", color: "#6B7280", maxWidth: "600px", margin: "0 auto" }}>
            Boost your Average Order Value with premium bundles. Every plan starts with a 14-day risk-free trial.
          </p>
        </div>

        {/* Partner Dashboard distribution notice */}
        {billingUnavailable && (
          <div style={{ background: "#fff8e1", border: "1px solid #f59e0b", borderRadius: "8px", padding: "16px 20px", marginBottom: "32px", display: "flex", gap: "12px", alignItems: "flex-start" }}>
            <span style={{ fontSize: "20px", flexShrink: 0 }}>⚠️</span>
            <div>
              <p style={{ margin: "0 0 4px 0", fontWeight: 700, fontSize: "14px", color: "#92400e" }}>
                Billing API not available
              </p>
              <p style={{ margin: 0, fontSize: "13px", color: "#78350f", lineHeight: "1.6" }}>
                Your app must be set to <strong>Public distribution</strong> in the{" "}
                <a href="https://partners.shopify.com" target="_blank" rel="noopener noreferrer" style={{ color: "#92400e" }}>
                  Shopify Partner Dashboard
                </a>{" "}
                before the Billing API is available. Go to your app → <strong>Distribution</strong> → choose <strong>Shopify App Store</strong> or <strong>Custom</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Trial Countdown Banner */}
        {subscription?.status === "active" || subscription?.status === "pending" ? (
          <div style={{ background: "#F3F4F6", border: "2px solid #E5E7EB", borderRadius: "12px", padding: "24px", marginBottom: "48px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <div>
                {trialDaysLeft !== null && trialDaysLeft > 0 ? (
                  <div>
                    <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#111827", margin: "0 0 4px 0" }}>
                      Trial Active: {trialDaysLeft} day{trialDaysLeft !== 1 ? 's' : ''} remaining
                    </h3>
                    <p style={{ fontSize: "14px", color: "#6B7280", margin: "0" }}>
                      Trial expires: {formatDate(subscription.trialEndsAt)}
                    </p>
                  </div>
                ) : (
                  <div>
                    <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#111827", margin: "0 0 4px 0" }}>
                      Subscription Active
                    </h3>
                    <p style={{ fontSize: "14px", color: "#6B7280", margin: "0" }}>
                      Next billing: ${subscription?.planName === "kickstart" ? "5" :
                        subscription?.planName === "scale" ? "10" :
                        subscription?.planName === "unlimited" ? "15" : "0"} on {formatDate(subscription?.billingOn ?? null)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {trialDaysLeft !== null && trialDaysLeft > 0 && (
              <div style={{ background: "#E5E7EB", borderRadius: "8px", height: "8px", overflow: "hidden" }}>
                <div style={{
                  background: "#111827",
                  height: "100%",
                  width: `${trialProgress}%`,
                  transition: "width 0.3s ease"
                }} />
              </div>
            )}
          </div>
        ) : null}

        {/* Pricing Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", marginBottom: "80px" }}>
          {plans.map((plan) => {
            const isCurrent = subscription?.planName === plan.id;
            return (
              <div 
                key={plan.id} 
                style={{
                  ...cardStyle,
                  borderColor: isCurrent ? "#111827" : "#E5E7EB",
                  boxShadow: isCurrent ? "0 10px 15px -3px rgba(17, 24, 39, 0.15)" : "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
                  borderWidth: isCurrent ? "2px" : "1px",
                }}
              >
                {isCurrent && (
                  <div style={{ alignSelf: "flex-start", padding: "4px 12px", background: "#111827", borderRadius: "9999px", color: "#fff", fontSize: "12px", fontWeight: "700", marginBottom: "16px" }}>
                    CURRENT PLAN
                  </div>
                )}
                <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#111827", marginBottom: "8px" }}>{plan.name}</h3>
                <p style={{ fontSize: "14px", color: "#6B7280", marginBottom: "24px", minHeight: "40px" }}>{plan.description}</p>
                
                <div style={{ marginBottom: "32px" }}>
                  <span style={{ fontSize: "36px", fontWeight: "800", color: "#111827" }}>${plan.price}</span>
                  <span style={{ fontSize: "14px", color: "#9CA3AF" }}> / month</span>
                </div>

                <div style={{ marginBottom: "32px", display: "flex", flexDirection: "column", gap: "12px" }}>
                  {plan.features.map((f, i) => (
                    <div key={i} style={{ fontSize: "14px", color: "#4B5563" }}>
                      {f}
                    </div>
                  ))}
                </div>

                {isCurrent ? (
                  <Form method="post">
                    <input type="hidden" name="intent" value="cancel" />
                    <button type="submit" style={{ ...buttonStyle, backgroundColor: "#374151" }}>
                      Cancel Subscription
                    </button>
                  </Form>
                ) : (
                  <Form method="post">
                    <input type="hidden" name="intent" value="subscribe" />
                    <input type="hidden" name="planName" value={plan.id} />
                    <button
                      type="submit"
                      disabled={billingUnavailable}
                      style={{ ...buttonStyle, opacity: billingUnavailable ? 0.4 : 1, cursor: billingUnavailable ? "not-allowed" : "pointer" }}
                    >
                      Start 14-Day Free Trial
                    </button>
                    {billingUnavailable && (
                      <p style={{ textAlign: "center", fontSize: "12px", color: "#888", margin: "8px 0 0 0" }}>
                        Set app to public distribution first
                      </p>
                    )}
                  </Form>
                )}
              </div>
            );
          })}
        </div>

        {/* Tail: FAQ */}
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <div>
            <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#111827", marginBottom: "24px", textAlign: "center" }}>Frequently Asked Questions</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {faqs.map((faq, i) => (
                <div key={i} style={{ borderBottom: "1px solid #E5E7EB", paddingBottom: "16px" }}>
                  <button 
                    onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                    style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: "8px 0" }}
                  >
                    <span style={{ fontSize: "16px", fontWeight: "600", color: "#111827" }}>{faq.q}</span>
                    <span>{expandedFaq === i ? "−" : "+"}</span>
                  </button>
                  {expandedFaq === i && (
                    <p style={{ marginTop: "12px", fontSize: "14px", color: "#6B7280", lineHeight: "1.6" }}>{faq.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p style={{ textAlign: "center", marginTop: "80px", color: "#9CA3AF", fontSize: "12px" }}>
          All charges are billed in USD. Prices shown are monthly. Terms and conditions apply.
        </p>

      </div>
    </div>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
