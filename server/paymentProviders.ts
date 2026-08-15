export const PAYMENT_PROVIDERS = {
  stripe: {
    id: "stripe",
    label: "银行卡支付",
    shortLabel: "安全支付",
    status: "ready",
    description: "支持当前已启用的安全结账流程。",
  },
  wechat_pay: {
    id: "wechat_pay",
    label: "微信支付",
    shortLabel: "待商户开通",
    status: "setup_required",
    description: "待完成微信支付商户注册、H5 支付签约与域名配置后启用。",
  },
  alipay: {
    id: "alipay",
    label: "支付宝",
    shortLabel: "待商户开通",
    status: "setup_required",
    description: "待完成支付宝应用创建、网站支付签约与密钥配置后启用。",
  },
} as const;

export type PaymentProvider = keyof typeof PAYMENT_PROVIDERS;
export type PaymentProviderStatus = (typeof PAYMENT_PROVIDERS)[PaymentProvider]["status"];
export type PaymentFulfillmentStatus = "pending" | "paid" | "refunded" | "void";

export function isPaymentProviderReady(provider: PaymentProvider) {
  return PAYMENT_PROVIDERS[provider].status === "ready";
}

export function listPaymentProviders() {
  return Object.values(PAYMENT_PROVIDERS);
}

export type ProviderPaymentReference = {
  paymentProvider: PaymentProvider;
  providerOrderId: string;
  providerTransactionId?: string | null;
};

export function createProviderPaymentReference(reference: ProviderPaymentReference) {
  const providerOrderId = reference.providerOrderId.trim();
  if (!providerOrderId) throw new Error("支付渠道订单号不能为空。");
  return {
    paymentProvider: reference.paymentProvider,
    providerOrderId,
    providerTransactionId: reference.providerTransactionId?.trim() || null,
  };
}

export function providerPaymentIdempotencyKey(reference: ProviderPaymentReference) {
  const normalized = createProviderPaymentReference(reference);
  return `${normalized.paymentProvider}:${normalized.providerOrderId}`;
}
