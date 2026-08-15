export const MEMBERSHIP_PRODUCTS = {
  annual: {
    plan: "annual" as const,
    name: "亲子 AI 共学年度会员",
    description: "一次性购买，解锁连续 365 天的系统化共学与社群互动权益",
    unitAmount: 69900,
    currency: "cny",
  },
  lifetime: {
    plan: "lifetime" as const,
    name: "亲子 AI 共学终身会员",
    description: "长期使用完整内容库、专题与会员社群能力",
    unitAmount: 199900,
    currency: "cny",
  },
} as const;

export type MembershipPlan = keyof typeof MEMBERSHIP_PRODUCTS;

export function formatMembershipPrice(plan: MembershipPlan) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: MEMBERSHIP_PRODUCTS[plan].currency.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(MEMBERSHIP_PRODUCTS[plan].unitAmount / 100);
}
