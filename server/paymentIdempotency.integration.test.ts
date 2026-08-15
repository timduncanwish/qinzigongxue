import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { memberOrders } from "../drizzle/schema";
import { getDb, recordMemberOrder } from "./db";

describe.skipIf(!process.env.DATABASE_URL)("payment order database idempotency", () => {
  it("updates the existing Stripe order when the same external order is received again", async () => {
    const db = await getDb();
    if (!db) throw new Error("数据库连接不可用。");
    const existing = (await db.select().from(memberOrders).where(and(eq(memberOrders.paymentProvider, "stripe"), eq(memberOrders.fulfillmentStatus, "paid"))).limit(1))[0];
    if (!existing?.providerOrderId) throw new Error("缺少可用于幂等验证的已支付 Stripe 订单。");

    const before = await db.select().from(memberOrders).where(and(eq(memberOrders.paymentProvider, "stripe"), eq(memberOrders.providerOrderId, existing.providerOrderId)));
    const updatedId = await recordMemberOrder({
      userId: existing.userId,
      plan: existing.plan,
      paymentProvider: "stripe",
      providerOrderId: existing.providerOrderId,
      providerTransactionId: existing.providerTransactionId,
      fulfillmentStatus: "paid",
      stripeCheckoutSessionId: existing.stripeCheckoutSessionId,
      stripePaymentIntentId: existing.stripePaymentIntentId,
      stripeSubscriptionId: existing.stripeSubscriptionId,
    });
    const after = await db.select().from(memberOrders).where(and(eq(memberOrders.paymentProvider, "stripe"), eq(memberOrders.providerOrderId, existing.providerOrderId)));

    expect(before).toHaveLength(1);
    expect(after).toHaveLength(1);
    expect(updatedId).toBe(existing.id);
  });
});
