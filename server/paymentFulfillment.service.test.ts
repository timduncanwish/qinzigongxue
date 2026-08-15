import { beforeEach, describe, expect, it, vi } from "vitest";

const { recordMemberOrder, activateMembership } = vi.hoisted(() => ({
  recordMemberOrder: vi.fn(),
  activateMembership: vi.fn(),
}));

vi.mock("./db", () => ({ recordMemberOrder, activateMembership }));

import { fulfillProviderPayment } from "./paymentFulfillment";

describe("provider payment fulfillment service", () => {
  beforeEach(() => {
    recordMemberOrder.mockReset().mockResolvedValue(101);
    activateMembership.mockReset().mockResolvedValue(202);
  });

  it("persists and activates a successful WeChat Pay payment without Stripe identifiers", async () => {
    const result = await fulfillProviderPayment({ paymentProvider: "wechat_pay", sourceStatus: "SUCCESS", providerOrderId: "wx-annual-001", providerTransactionId: "wx-tx-001", userId: 7, plan: "annual", expiresAt: new Date("2027-01-01T00:00:00.000Z") });

    expect(recordMemberOrder).toHaveBeenCalledWith(expect.objectContaining({ paymentProvider: "wechat_pay", providerOrderId: "wx-annual-001", providerTransactionId: "wx-tx-001", fulfillmentStatus: "paid", stripeCheckoutSessionId: undefined }));
    expect(activateMembership).toHaveBeenCalledWith(expect.objectContaining({ paymentProvider: "wechat_pay", providerOrderId: "wx-annual-001", providerTransactionId: "wx-tx-001", plan: "annual" }));
    expect(result).toEqual({ orderId: 101, fulfillmentStatus: "paid", membershipId: 202 });
  });

  it("persists an awaiting Alipay payment but never activates membership", async () => {
    const result = await fulfillProviderPayment({ paymentProvider: "alipay", sourceStatus: "WAIT_BUYER_PAY", providerOrderId: "ali-lifetime-001", userId: 8, plan: "lifetime" });

    expect(recordMemberOrder).toHaveBeenCalledWith(expect.objectContaining({ paymentProvider: "alipay", providerOrderId: "ali-lifetime-001", fulfillmentStatus: "pending" }));
    expect(activateMembership).not.toHaveBeenCalled();
    expect(result).toEqual({ orderId: 101, fulfillmentStatus: "pending", membershipId: undefined });
  });

  it("uses the same provider order reference across repeated successful notifications", async () => {
    const notification = { paymentProvider: "alipay" as const, sourceStatus: "TRADE_SUCCESS", providerOrderId: "ali-repeat-001", providerTransactionId: "ali-tx-001", userId: 9, plan: "lifetime" as const };
    await fulfillProviderPayment(notification);
    await fulfillProviderPayment(notification);

    expect(recordMemberOrder).toHaveBeenCalledTimes(2);
    expect(activateMembership).toHaveBeenCalledTimes(2);
    expect(recordMemberOrder.mock.calls[0]?.[0]).toMatchObject({ paymentProvider: "alipay", providerOrderId: "ali-repeat-001" });
    expect(recordMemberOrder.mock.calls[1]?.[0]).toMatchObject({ paymentProvider: "alipay", providerOrderId: "ali-repeat-001" });
  });

  it("preserves Stripe payment references across repeated successful checkout notifications", async () => {
    const notification = { paymentProvider: "stripe" as const, sourceStatus: "succeeded", providerOrderId: "cs_repeat_001", providerTransactionId: "pi_repeat_001", stripeCheckoutSessionId: "cs_repeat_001", stripePaymentIntentId: "pi_repeat_001", userId: 10, plan: "annual" as const };
    await fulfillProviderPayment(notification);
    await fulfillProviderPayment(notification);

    expect(recordMemberOrder).toHaveBeenCalledTimes(2);
    expect(activateMembership).toHaveBeenCalledTimes(2);
    expect(recordMemberOrder.mock.calls.every(([input]) => input.paymentProvider === "stripe" && input.providerOrderId === "cs_repeat_001" && input.stripeCheckoutSessionId === "cs_repeat_001")).toBe(true);
    expect(activateMembership.mock.calls.every(([input]) => input.paymentProvider === "stripe" && input.providerOrderId === "cs_repeat_001")).toBe(true);
  });
});
