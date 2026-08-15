import { SiteShell } from "@/components/SiteShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { ArrowRight, BookOpen, LockKeyhole, PlayCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";

export default function Library() {
  const [activeCategory, setActiveCategory] = useState("全部");
  const [activeTag, setActiveTag] = useState("全部");
  const filters = useMemo(() => ({ category: activeCategory === "全部" ? undefined : activeCategory, tag: activeTag === "全部" ? undefined : activeTag }), [activeCategory, activeTag]);
  const { data, isLoading } = trpc.content.list.useQuery(filters);
  const categories = useMemo(() => ["全部", ...Array.from(new Set((data ?? []).map(item => item.category)))], [data]);
  const tags = useMemo(() => ["全部", ...Array.from(new Set((data ?? []).flatMap(item => item.tags.split(",").map(tag => tag.trim()).filter(Boolean))))], [data]);
  const visibleItems = data;
  return <SiteShell><main className="container py-12 sm:py-16">
    <div className="max-w-3xl"><Badge className="border-[#d2b582] bg-[#f7ecd8] text-[#75512e] hover:bg-[#f7ecd8]">CONTENT LIBRARY</Badge><h1 className="display-serif mt-5 text-4xl text-[#38261b] sm:text-5xl">把每一次探索，<br />整理为可以回到的知识。</h1><p className="mt-5 max-w-2xl leading-8 text-[#6e5945]">内容库收纳图文与视频学习内容。访客可以浏览标题与方向；会员可阅读全文、观看视频，并将碎片思考连接进自己的共学实践。</p></div>
    <div className="mt-10 border-y border-[#e2d3bd] py-4"><div className="flex flex-wrap gap-2">{categories.map(category => <Button key={category} onClick={() => { setActiveCategory(category); setActiveTag("全部"); }} variant="ghost" className={`rounded-full px-4 text-sm ${activeCategory === category ? "bg-[#3a291e] text-[#fff7e8] hover:bg-[#4e3625] hover:text-white" : "text-[#67513d] hover:bg-[#f1e4ce]"}`}>{category}</Button>)}</div>{tags.length > 1 && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="mr-1 text-xs font-semibold tracking-[.12em] text-[#96734f]">标签</span>{tags.map(tag => <Button key={tag} onClick={() => setActiveTag(tag)} variant="ghost" size="sm" className={`h-7 rounded-full px-3 text-xs ${activeTag === tag ? "bg-[#eee0c4] text-[#573b23]" : "text-[#866d55] hover:bg-[#f4e9d7]"}`}>{tag}</Button>)}</div>}</div>
    <section className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{isLoading ? Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-[290px] rounded-[1.2rem] bg-[#eadfcb]" />) : visibleItems?.length ? visibleItems.map((item, index) => <Link key={item.id} href={`/library/${item.id}`} className={`group relative flex min-h-[270px] flex-col justify-between overflow-hidden rounded-[1.35rem] p-6 transition-all duration-200 hover:-translate-y-1 ${index % 3 === 1 ? "bg-[#443126] text-[#fff7e7]" : "premium-card text-[#3e2c20]"}`}>
      <div><div className="flex items-center justify-between"><span className={`text-[11px] font-bold tracking-[.14em] ${index % 3 === 1 ? "text-[#e5bd79]" : "text-[#9b7042]"}`}>{item.category.toUpperCase()}</span>{item.isMemberOnly && <LockKeyhole className={`size-4 ${index % 3 === 1 ? "text-[#e3c287]" : "text-[#a27441]"}`} />}</div><h2 className="display-serif mt-7 text-2xl leading-snug">{item.title}</h2><p className={`mt-4 line-clamp-2 text-sm leading-6 ${index % 3 === 1 ? "text-[#dcc9ad]" : "text-[#735d48]"}`}>{item.excerpt || "会员内容将围绕该主题展开系统讲解与实践引导。"}</p></div>
      <div className="flex items-center justify-between"><div className={`flex items-center gap-1.5 text-xs ${index % 3 === 1 ? "text-[#d9bf98]" : "text-[#927756]"}`}>{item.contentType === "video" ? <PlayCircle className="size-3.5" /> : <BookOpen className="size-3.5" />}{item.contentType === "video" ? "视频内容" : "图文内容"}</div><ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></div>
    </Link>) : <div className="col-span-full rounded-[1.4rem] border border-dashed border-[#cdbb9f] bg-[#fffaf1] px-7 py-16 text-center"><Search className="mx-auto size-6 text-[#9d7548]" /><p className="mt-4 font-medium text-[#584230]">内容库正在等待第一篇发布内容</p><p className="mt-2 text-sm text-[#8a735e]">管理员可在后台发布图文或视频文章，并配置分类与标签。</p></div>}</section>
  </main></SiteShell>;
}
