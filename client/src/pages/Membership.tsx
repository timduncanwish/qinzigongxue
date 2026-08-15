import { startLogin } from "@/const";
import { SiteShell } from "@/components/SiteShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Check, Crown, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const plans = [
  { key: "annual" as const, name: "年度会员", price: "¥699", unit: "/ 年", intro: "为一个学习周期，建立清晰的方法与节律。", featured: false, features: ["完整内容库与专题课程", "会员问答、每日打卡与活动报名", "学习资料在线预览与下载", "会员有效期内持续更新"] },
  { key: "lifetime" as const, name: "终身会员", price: "¥1,999", unit: "一次性", intro: "为长期共学家庭，留下一份可持续的学习资产。", featured: true, features: ["包含年度会员全部权益", "终身访问已购会员内容", "后续系统化专题持续解锁", "长期社群共学与资源沉淀"] },
];

export default function Membership() {
  const { isAuthenticated } = useAuth();
  const [provider, setProvider] = useState<"stripe" | "wechat_pay" | "alipay">("stripe");
  const status = trpc.membership.status.useQuery(undefined, { enabled: isAuthenticated });
  const orders = trpc.membership.orders.useQuery(undefined, { enabled: isAuthenticated });
  const paymentOptions = trpc.membership.paymentOptions.useQuery();
  const checkout = trpc.membership.checkout.useMutation({
    onSuccess: ({ checkoutUrl }) => {
      toast.success("正在为您打开安全支付页面");
      window.open(checkoutUrl, "_blank", "noopener,noreferrer");
    },
    onError: error => toast.error(error.message),
  });
  const membership = status.data?.membership;

  const purchase = (plan: "annual" | "lifetime") => {
    if (!isAuthenticated) return startLogin();
    checkout.mutate({ plan, provider });
  };

  return <SiteShell>
    <main className="container py-12 sm:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <Badge className="border-[#d0b078] bg-[#f7ead3] px-3 py-1 text-[#76522f] hover:bg-[#f7ead3]">MEMBERSHIP</Badge>
        <h1 className="display-serif mt-5 text-4xl font-semibold tracking-tight text-[#38261b] sm:text-5xl">把一次加入，变成长期的共学关系</h1>
        <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#6d5947]">会员权益覆盖内容、专题、问答、打卡、活动与资源下载。未付费访客可以了解社群；完成入会后，所有会员内容将为您解锁。</p>
        {membership && <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#bfa275] bg-[#fff9ed] px-4 py-2 text-sm text-[#5d432e]"><Crown className="size-4 text-[#a56d2f]" />您当前拥有{membership.plan === "annual" ? "年度" : "终身"}会员权益</div>}
      </div>

      <section className="mx-auto mt-10 max-w-5xl rounded-[1.5rem] border border-[#e0ceb3] bg-[#fffaf1] p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-semibold tracking-[.16em] text-[#9b7041]">PAYMENT METHOD</p><h2 className="display-serif mt-1 text-2xl text-[#3e2b1d]">选择支付方式</h2></div><p className="max-w-md text-sm leading-6 text-[#7d6651]">微信支付与支付宝将在商户签约完成后启用。当前可使用安全支付完成购买。</p></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {paymentOptions.data?.map(option => { const ready = option.status === "ready"; const selected = provider === option.id; return <button key={option.id} type="button" onClick={() => ready && setProvider(option.id)} disabled={!ready} className={`rounded-xl border p-4 text-left transition ${selected ? "border-[#9c6b36] bg-[#f7ead4] shadow-sm" : "border-[#e3d2bb] bg-white"} ${ready ? "hover:border-[#a77a42]" : "cursor-not-allowed opacity-70"}`}><div className="flex items-center justify-between gap-2"><span className="font-semibold text-[#453225]">{option.label}</span><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ready ? "bg-[#e8d5ae] text-[#69451f]" : "bg-[#efe8de] text-[#826d57]"}`}>{option.shortLabel}</span></div><p className="mt-2 text-xs leading-5 text-[#806a55]">{option.description}</p></button>; })}
        </div>
      </section>

      <section className="mx-auto mt-6 grid max-w-5xl gap-6 lg:grid-cols-2">
        {plans.map(plan => <article key={plan.key} className={`relative overflow-hidden rounded-[1.5rem] border p-7 sm:p-9 ${plan.featured ? "border-[#a77a42] bg-[#3a291e] text-[#fff8e9] shadow-[0_24px_65px_rgba(67,43,21,.25)]" : "premium-card text-[#3a291e]"}`}>
          {plan.featured && <div className="absolute right-6 top-6 flex items-center gap-1 rounded-full bg-[#e6c17c] px-3 py-1 text-xs font-bold text-[#543817]"><Sparkles className="size-3.5" />推荐长期共学</div>}
          <p className={`text-sm font-semibold tracking-[.16em] ${plan.featured ? "text-[#e6c17c]" : "text-[#9b7041]"}`}>{plan.name.toUpperCase()}</p>
          <div className="mt-4 flex items-end gap-2"><span className="display-serif text-5xl font-semibold">{plan.price}</span><span className={`pb-1 text-sm ${plan.featured ? "text-[#ddc7a6]" : "text-[#83674c]"}`}>{plan.unit}</span></div>
          <p className={`mt-4 min-h-12 leading-7 ${plan.featured ? "text-[#e8d9c0]" : "text-[#6d5947]"}`}>{plan.intro}</p>
          <div className={`my-7 h-px ${plan.featured ? "bg-[#806044]" : "bg-[#e4d4bc]"}`} />
          <ul className="grid gap-3.5">
            {plan.features.map(feature => <li key={feature} className={`flex items-start gap-2.5 text-sm ${plan.featured ? "text-[#f2e9d7]" : "text-[#554334]"}`}><span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full ${plan.featured ? "bg-[#e4bc71] text-[#5c3d1a]" : "bg-[#e8d5ae] text-[#6d4824]"}`}><Check className="size-3" /></span>{feature}</li>)}
          </ul>
          <Button onClick={() => purchase(plan.key)} disabled={checkout.isPending || (membership?.status === "active" && membership.plan === plan.key)} className={`mt-8 h-12 w-full rounded-full font-semibold ${plan.featured ? "bg-[#f3d48b] text-[#4b3118] hover:bg-[#ffe5a8]" : "bg-[#3a291e] text-[#fff9ee] hover:bg-[#503826]"}`}>
            {checkout.isPending ? <Loader2 className="size-4 animate-spin" /> : membership?.status === "active" && membership.plan === plan.key ? "当前已拥有" : isAuthenticated ? `选择${plan.name}` : "登录后加入"}
          </Button>
        </article>)}
      </section>
      <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-6 text-[#887462]">年度会员为一次性购买，有效期 365 天，到期前将提醒您续费；终身会员为一次性购买。支付完成后，会员资格仅会在服务端安全回调验证成功后激活。</p>
      {isAuthenticated && <section className="mx-auto mt-12 max-w-5xl border-t border-[#e1d0b8] pt-9"><h2 className="display-serif text-2xl text-[#3e2b1d]">购买记录</h2><p className="mt-2 text-sm text-[#7d6651]">支付完成并通过安全回调后，购买记录会显示在这里。</p><div className="mt-4 overflow-hidden rounded-xl border border-[#dfcfb7] bg-[#fffaf1]">{orders.data?.length ? orders.data.map(order => <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eadcc7] px-5 py-4 last:border-0"><div><p className="font-semibold text-[#493426]">{order.plan === "annual" ? "年度会员" : "终身会员"}</p><p className="mt-1 text-xs text-[#87705a]">{new Date(order.createdAt).toLocaleString()}</p></div><span className="rounded-full bg-[#f0dfbb] px-2.5 py-1 text-xs font-semibold text-[#755331]">{order.fulfillmentStatus}</span></div>) : <p className="px-5 py-8 text-sm text-[#846d57]">尚无购买记录。</p>}</div></section>}
    </main>
  </SiteShell>;
}
