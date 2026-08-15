export type MembershipAccessSnapshot = {
  status: "active" | "inactive" | "expired" | "canceled";
  plan: "annual" | "lifetime";
  expiresAt: Date | null;
};

export function hasMemberAccess(membership: MembershipAccessSnapshot | undefined, now = new Date()) {
  if (!membership || membership.status !== "active") return false;
  return membership.plan === "lifetime" || !membership.expiresAt || membership.expiresAt > now;
}

export function calculateNextStreak(previousDate: string | undefined, previousStreak: number | undefined, today: string) {
  if (!previousDate || !previousStreak) return 1;
  const previous = new Date(`${previousDate}T00:00:00.000Z`).getTime();
  const current = new Date(`${today}T00:00:00.000Z`).getTime();
  return current - previous === 86_400_000 ? previousStreak + 1 : 1;
}

export function canAcceptEventRegistration(input: { capacity: number; registeredCount: number; alreadyRegistered: boolean }) {
  if (input.alreadyRegistered) return false;
  return input.capacity === 0 || input.registeredCount < input.capacity;
}
