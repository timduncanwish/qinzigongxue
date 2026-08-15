import { describe, expect, it } from "vitest";
import { createProviderPaymentReference, isPaymentProviderReady, listPaymentProviders, providerPaymentIdempotencyKey } from "./paymentProviders";

describe("payment provider readiness", () => {
  it("keeps unconfigured local payment channels unavailable", () => {
    expect(isPaymentProviderReady("wechat_pay")).toBe(false);
    expect(isPaymentProviderReady("alipay")).toBe(false);
  });

  it("keeps the existing Stripe checkout available", () => {
    expect(isPaymentProviderReady("stripe")).toBe(true);
    expect(listPaymentProviders().map(provider => provider.id)).toEqual(["stripe", "wechat_pay", "alipay"]);
  });

  it("builds provider-agnostic payment references for future notifications", () => {
    expect(createProviderPaymentReference({ paymentProvider: "wechat_pay", providerOrderId: " wx-order-100 ", providerTransactionId: " tx-100 " })).toEqual({ paymentProvider: "wechat_pay", providerOrderId: "wx-order-100", providerTransactionId: "tx-100" });
    expect(createProviderPaymentReference({ paymentProvider: "alipay", providerOrderId: "ali-order-200" })).toEqual({ paymentProvider: "alipay", providerOrderId: "ali-order-200", providerTransactionId: null });
    expect(() => createProviderPaymentReference({ paymentProvider: "stripe", providerOrderId: " " })).toThrow("支付渠道订单号不能为空。");
  });

  it("keeps idempotency keys distinct across payment providers", () => {
    expect(providerPaymentIdempotencyKey({ paymentProvider: "stripe", providerOrderId: "shared-order" })).toBe("stripe:shared-order");
    expect(providerPaymentIdempotencyKey({ paymentProvider: "wechat_pay", providerOrderId: "shared-order" })).toBe("wechat_pay:shared-order");
    expect(providerPaymentIdempotencyKey({ paymentProvider: "alipay", providerOrderId: "shared-order" })).toBe("alipay:shared-order");
  });
});
