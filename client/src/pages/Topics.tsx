import { MemberGate } from "@/components/MemberGate";
import { SiteShell } from "@/components/SiteShell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Layers3 } from "lucide-react";
import { Link } from "wouter";

export default function Topics() {
  const topics = trpc.topic.list.useQuery();
  return <SiteShell><main className="container py-12 sm:py-16"><div className="max-w-3xl"><Badge className="border-[#d2b582] bg-[#f7ecd8] text-[#75512e] hover:bg-[#f7ecd8]">CURATED TOPICS</Badge><h1 className="display-serif mt-5 text-4xl text-[#38261b] sm:text-5xl">按一条路径，<br />完成一次系统的探索。</h1><p className="mt-5 leading-8 text-[#6e5945]">专题把相关内容排成有序的学习序列。每个专题都为会员设计，帮助家庭从概念理解、共同实践到回顾整理，逐步建立属于自己的方法。</p></div><MemberGate title="专题学习，向会员开放" description="登录并加入会员后，即可进入所有已发布专题，按既定顺序完成系统学习。"><section className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{topics.isLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-[1.4rem] bg-[#eadfcb]" />) : topics.data?.length ? topics.data.map((topic, i) => <Link key={topic.id} href={`/topics/${topic.id}`} className={`group overflow-hidden rounded-[1.4rem] p-7 transition-all hover:-translate-y-1 ${i % 2 ? "bg-[#443126] text-[#fff8ea]" : "premium-card text-[#3d2a1e]"}`}><Layers3 className={`size-7 ${i % 2 ? "text-[#e7c685]" : "text-[#98693b]"}`} /><p className={`mt-10 text-xs font-bold tracking-[.16em] ${i % 2 ? "text-[#e7c685]" : "text-[#9c7143]"}`}>SERIES {String(i + 1).padStart(2, "0")}</p><h2 className="display-serif mt-3 text-2xl">{topic.title}</h2><p className={`mt-3 min-h-12 text-sm leading-6 ${i % 2 ? "text-[#dbcaaf]" : "text-[#725d48]"}`}>{topic.description || "系统化专题学习路径"}</p><span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold">开始学习 <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span></Link>) : <div className="col-span-full rounded-[1.4rem] border border-dashed border-[#cdbb9f] bg-[#fffaf1] px-7 py-16 text-center text-sm text-[#806955]">管理员发布专题后，会在这里呈现系统化学习路径。</div>}</section></MemberGate></main></SiteShell>;
}
