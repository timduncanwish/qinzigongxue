import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { LockKeyhole, Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "wouter";

export function MemberGate({ children, title = "这是一处会员专属空间", description = "完成入会后，即可进入完整的学习与互动体验。" }: { children: ReactNode; title?: string; description?: string }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="grid min-h-[380px] place-items-center"><Loader2 className="size-6 animate-spin text-[#9b7142]" /></div>;
  if (!isAuthenticated) return <section className="premium-card mx-auto grid max-w-2xl place-items-center rounded-[1.5rem] px-6 py-16 text-center"><span className="grid size-12 place-items-center rounded-full bg-[#f0e0bd] text-[#8a6033]"><LockKeyhole className="size-5" /></span><h2 className="display-serif mt-5 text-3xl text-[#3b291d]">{title}</h2><p className="mt-3 max-w-md leading-7 text-[#735e49]">{description}</p><div className="mt-7 flex flex-wrap justify-center gap-3"><Button onClick={startLogin} className="rounded-full bg-[#3a291e] px-5 text-[#fff8e9] hover:bg-[#503826]">登录后继续</Button><Link href="/membership" className="inline-flex items-center rounded-full border border-[#c5a77a] px-5 text-sm font-semibold text-[#5d422a] hover:bg-[#f3e7d3]">查看会员权益</Link></div></section>;
  return <>{children}</>;
}
