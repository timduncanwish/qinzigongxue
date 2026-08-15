import { describe, expect, it } from "vitest";
import { mapProviderPaymentStatus, shouldActivateMembership } from "./paymentFulfillment";

describe("provider payment status mapping", () => {
  it("maps Stripe payment outcomes to the common fulfillment states", () => {
    expect(mapProviderPaymentStatus("stripe", "succeeded")).toBe("paid");
    expect(mapProviderPaymentStatus("stripe", "processing")).toBe("pending");
    expect(mapProviderPaymentStatus("stripe", "refunded")).toBe("refunded");
    expect(mapProviderPaymentStatus("stripe", "canceled")).toBe("void");
  });

  it("maps WeChat Pay trade states without requiring Stripe session ids", () => {
    expect(mapProviderPaymentStatus("wechat_pay", "SUCCESS")).toBe("paid");
    expect(mapProviderPaymentStatus("wechat_pay", "NOTPAY")).toBe("pending");
    expect(mapProviderPaymentStatus("wechat_pay", "REFUND")).toBe("refunded");
    expect(mapProviderPaymentStatus("wechat_pay", "CLOSED")).toBe("void");
  });

  it("maps Alipay trade states and activates membership only after paid", () => {
    expect(mapProviderPaymentStatus("alipay", "TRADE_SUCCESS")).toBe("paid");
    expect(mapProviderPaymentStatus("alipay", "REFUND_SUCCESS")).toBe("refunded");
    expect(mapProviderPaymentStatus("alipay", "TRADE_CLOSED")).toBe("void");
    expect(shouldActivateMembership(mapProviderPaymentStatus("alipay", "TRADE_SUCCESS"))).toBe(true);
    expect(shouldActivateMembership(mapProviderPaymentStatus("alipay", "WAIT_BUYER_PAY"))).toBe(false);
  });

  it("fails closed for unrecognized provider statuses", () => {
    expect(mapProviderPaymentStatus("wechat_pay", "UNKNOWN_STATE")).toBe("pending");
  });
});
