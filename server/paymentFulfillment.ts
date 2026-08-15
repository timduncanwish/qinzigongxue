import { activateMembership, recordMemberOrder } from "./db";
import type { MembershipPlan } from "./products";
import { createProviderPaymentReference, type PaymentFulfillmentStatus, type PaymentProvider } from "./paymentProviders";

const providerStatusMappings: Record<PaymentProvider, Record<string, PaymentFulfillmentStatus>> = {
  stripe: {
    SUCCEEDED: "paid",
    PAID: "paid",
    PROCESSING: "pending",
    REFUNDED: "refunded",
    CANCELED: "void",
    CANCELLED: "void",
    EXPIRED: "void",
    FAILED: "void",
  },
  wechat_pay: {
    SUCCESS: "paid",
    REFUND: "refunded",
    NOTPAY: "pending",
    USERPAYING: "pending",
    CLOSED: "void",
    REVOKED: "void",
    PAYERROR: "void",
  },
  alipay: {
    TRADE_SUCCESS: "paid",
    TRADE_FINISHED: "paid",
    WAIT_BUYER_PAY: "pending",
    TRADE_CLOSED: "void",
    REFUND_SUCCESS: "refunded",
  },
};

export function mapProviderPaymentStatus(provider: PaymentProvider, sourceStatus: string): PaymentFulfillmentStatus {
  return providerStatusMappings[provider][sourceStatus.trim().toUpperCase()] ?? "pending";
}

export function shouldActivateMembership(status: PaymentFulfillmentStatus) {
  return status === "paid";
}

export type ProviderPaymentNotification = {
  paymentProvider: PaymentProvider;
  sourceStatus: string;
  providerOrderId: string;
  providerTransactionId?: string | null;
  userId: number;
  plan: MembershipPlan;
  expiresAt?: Date | null;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  stripePaymentIntentId?: string | null;
  stripeCheckoutSessionId?: string | null;
};

export async function fulfillProviderPayment(notification: ProviderPaymentNotification) {
  const paymentReference = createProviderPaymentReference(notification);
  const fulfillmentStatus = mapProviderPaymentStatus(notification.paymentProvider, notification.sourceStatus);
  const orderId = await recordMemberOrder({
    userId: notification.userId,
    plan: notification.plan,
    ...paymentReference,
    fulfillmentStatus,
    stripeCheckoutSessionId: notification.stripeCheckoutSessionId,
    stripePaymentIntentId: notification.stripePaymentIntentId,
    stripeSubscriptionId: notification.stripeSubscriptionId,
  });
  if (!shouldActivateMembership(fulfillmentStatus)) return { orderId, fulfillmentStatus, membershipId: undefined };
  const membershipId = await activateMembership({
    userId: notification.userId,
    plan: notification.plan,
    ...paymentReference,
    stripeCustomerId: notification.stripeCustomerId,
    stripeSubscriptionId: notification.stripeSubscriptionId,
    stripePaymentIntentId: notification.stripePaymentIntentId,
    stripeCheckoutSessionId: notification.stripeCheckoutSessionId,
    expiresAt: notification.expiresAt,
  });
  return { orderId, fulfillmentStatus, membershipId };
}
