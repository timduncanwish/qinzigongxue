import { describe, expect, it } from "vitest";
import { formatMembershipPrice, MEMBERSHIP_PRODUCTS } from "./products";

describe("membership products", () => {
  it("defines the annual membership as a one-time 365-day product", () => {
    expect(MEMBERSHIP_PRODUCTS.annual.plan).toBe("annual");
    expect("recurring" in MEMBERSHIP_PRODUCTS.annual).toBe(false);
    expect(MEMBERSHIP_PRODUCTS.annual.unitAmount).toBe(69900);
  });

  it("defines lifetime membership as a one-time product", () => {
    expect(MEMBERSHIP_PRODUCTS.lifetime.plan).toBe("lifetime");
    expect("recurring" in MEMBERSHIP_PRODUCTS.lifetime).toBe(false);
    expect(MEMBERSHIP_PRODUCTS.lifetime.unitAmount).toBe(199900);
  });

  it("formats membership prices for the Chinese storefront", () => {
    expect(formatMembershipPrice("annual")).toContain("699");
    expect(formatMembershipPrice("lifetime")).toContain("1,999");
  });
});
