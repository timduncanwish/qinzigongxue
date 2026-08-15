import type { Express, Request, Response } from "express";
import express from "express";
import Stripe from "stripe";
import { deactivateSubscription } from "./db";
import { ENV } from "./_core/env";
import { MEMBERSHIP_PRODUCTS, type MembershipPlan } from "./products";
import { fulfillProviderPayment } from "./paymentFulfillment";

const stripe = ENV.stripeSecretKey ? new Stripe(ENV.stripeSecretKey) : null;

function requireStripe() {
  if (!stripe) throw new Error("支付服务尚未配置，请在项目支付设置中完成 Stripe 配置。");
  return stripe;
}

function stripeId(value: string | Stripe.Response<Stripe.Customer> | Stripe.Response<Stripe.Subscription> | Stripe.Response<Stripe.PaymentIntent> | null | undefined) {
  return typeof value === "string" ? value : value?.id ?? null;
}

export async function createMembershipCheckout(input: { plan: MembershipPlan; user: { id: number; name: string | null; email: string | null }; origin: string }) {
  const client = requireStripe();
  const product = MEMBERSHIP_PRODUCTS[input.plan];
  const metadata = {
    user_id: String(input.user.id),
    customer_email: input.user.email ?? "",
    customer_name: input.user.name ?? "",
    membership_plan: input.plan,
  };
  const priceData = { currency: product.currency, product_data: { name: product.name, description: product.description }, unit_amount: product.unitAmount };
  const session = await client.checkout.sessions.create({
    mode: "payment",
    customer_email: input.user.email ?? undefined,
    client_reference_id: String(input.user.id),
    allow_promotion_codes: true,
    metadata,
    line_items: [
      {
        price_data: priceData,
        quantity: 1,
      },
    ],
    payment_intent_data: { metadata },
    success_url: `${input.origin}/membership?checkout=success`,
    cancel_url: `${input.origin}/membership?checkout=cancelled`,
  });
  if (!session.url) throw new Error("支付链接生成失败，请稍后重试。");
  return session.url;
}

async function activateFromCheckout(session: Stripe.Checkout.Session) {
  const client = requireStripe();
  const rawUserId = session.metadata?.user_id ?? session.client_reference_id;
  const plan = session.metadata?.membership_plan as MembershipPlan | undefined;
  if (!rawUserId || !plan || !["annual", "lifetime"].includes(plan)) return;
  let expiresAt: Date | null = null;
  const subscriptionId = stripeId(session.subscription as string | null);
  if (plan === "annual" && subscriptionId) {
    const subscription = await client.subscriptions.retrieve(subscriptionId);
    const currentPeriodEnd = (subscription as unknown as { current_period_end?: number }).current_period_end;
    expiresAt = currentPeriodEnd ? new Date(currentPeriodEnd * 1000) : new Date(Date.now() + 365 * 86_400_000);
  } else if (plan === "annual") expiresAt = new Date(Date.now() + 365 * 86_400_000);
  await fulfillProviderPayment({
    userId: Number(rawUserId),
    plan,
    paymentProvider: "stripe",
    sourceStatus: "succeeded",
    providerOrderId: session.id,
    providerTransactionId: stripeId(session.payment_intent as string | null),
    stripeCustomerId: stripeId(session.customer as string | null),
    stripeSubscriptionId: subscriptionId,
    stripePaymentIntentId: stripeId(session.payment_intent as string | null),
    stripeCheckoutSessionId: session.id,
    expiresAt,
  });
}

export function registerStripeWebhook(app: Express) {
  app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req: Request, res: Response) => {
    try {
      const client = requireStripe();
      const signature = req.headers["stripe-signature"];
      if (!signature || Array.isArray(signature) || !ENV.stripeWebhookSecret) return res.status(400).json({ error: "缺少支付签名。" });
      const event = client.webhooks.constructEvent(req.body, signature, ENV.stripeWebhookSecret);
      if (event.id.startsWith("evt_test_")) {
        console.log("[Webhook] Test event detected, returning verification response");
        return res.json({ verified: true });
      }
      console.log("[Webhook]", event.type, event.id, event.created);
      if (event.type === "checkout.session.completed") await activateFromCheckout(event.data.object as Stripe.Checkout.Session);
      if (event.type === "customer.subscription.deleted") await deactivateSubscription((event.data.object as Stripe.Subscription).id);
      return res.json({ received: true });
    } catch (error) {
      console.error("[Webhook] signature or handling failure", error);
      return res.status(400).json({ error: "支付回调验证失败。" });
    }
  });
}
