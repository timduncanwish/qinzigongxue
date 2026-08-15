import { describe, expect, it } from "vitest";
import { calculateNextStreak, canAcceptEventRegistration, hasMemberAccess } from "./communityRules";

describe("member access rules", () => {
  it("allows lifetime membership and unexpired annual membership only", () => {
    const now = new Date("2026-08-13T00:00:00.000Z");
    expect(hasMemberAccess({ status: "active", plan: "lifetime", expiresAt: null }, now)).toBe(true);
    expect(hasMemberAccess({ status: "active", plan: "annual", expiresAt: new Date("2026-09-01T00:00:00.000Z") }, now)).toBe(true);
    expect(hasMemberAccess({ status: "active", plan: "annual", expiresAt: new Date("2026-08-01T00:00:00.000Z") }, now)).toBe(false);
    expect(hasMemberAccess({ status: "canceled", plan: "lifetime", expiresAt: null }, now)).toBe(false);
  });
});

describe("community interaction rules", () => {
  it("increments a streak only for consecutive calendar dates", () => {
    expect(calculateNextStreak("2026-08-12", 4, "2026-08-13")).toBe(5);
    expect(calculateNextStreak("2026-08-10", 4, "2026-08-13")).toBe(1);
    expect(calculateNextStreak(undefined, undefined, "2026-08-13")).toBe(1);
  });

  it("prevents duplicate and over-capacity event registrations", () => {
    expect(canAcceptEventRegistration({ capacity: 10, registeredCount: 9, alreadyRegistered: false })).toBe(true);
    expect(canAcceptEventRegistration({ capacity: 10, registeredCount: 10, alreadyRegistered: false })).toBe(false);
    expect(canAcceptEventRegistration({ capacity: 0, registeredCount: 200, alreadyRegistered: false })).toBe(true);
    expect(canAcceptEventRegistration({ capacity: 0, registeredCount: 1, alreadyRegistered: true })).toBe(false);
  });
});
