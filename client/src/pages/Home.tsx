import { startLogin } from "@/const";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { ArrowRight, BookMarked, CalendarDays, CheckCircle2, CircleHelp, Download, Flame, GraduationCap, Layers3, LockKeyhole, Sparkles } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const join = () => isAuthenticated ? (window.location.href = "/membership") : startLogin();
  const capabilities = [
    { icon: BookMarked, title: "内容库", text: "图文与视频内容，按主题、年级和标签建立可检索的学习地图。" },
    { icon: Layers3, title: "专题学习", text: "将分散的知识组织成系列课程，让家庭按自己的节奏系统前进。" },
    { icon: CircleHelp, title: "会员问答", text: "把真实的家庭学习难题带入社群，获得同行与管理员的经验回应。" },
    { icon: Flame, title: "每日打卡", text: "用小而稳定的行动记录共同成长，让坚持可以被看见。" },
    { icon: CalendarDays, title: "活动报名", text: "线上共学与线下交流，在有准备的相遇里拓展视野。" },
    { icon: Download, title: "资源下载", text: "沉淀可复用的学习资料，让每一次实践都有可回看的工具。" },
  ];

  return <SiteShell>
    <main>
      <section className="relative overflow-hidden">
        <div className="container grid min-h-[650px] items-center gap-10 py-14 lg:grid-cols-[1.02fr_.98fr] lg:py-20">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d7bb8b] bg-[#fff8e9] px-3 py-1.5 text-xs font-semibold tracking-[.12em] text-[#8d6336]"><Sparkles className="size-3.5" />AI PARENTING · LEARNING COMMUNITY</div>
            <h1 className="display-serif mt-7 text-[46px] font-semibold leading-[1.13] tracking-[-.03em] text-[#37251a] sm:text-6xl lg:text-[68px]">让 AI 成为<br /><em className="font-normal text-[#9b6c3a]">亲子共学的伙伴</em></h1>
            <p className="mt-7 max-w-xl text-[16px] leading-8 text-[#6b5643] sm:text-[17px]">知行是一个面向小学与中学生家庭的付费共学社群。我们不只讨论工具，更关注如何把技术、好奇心与可持续的学习习惯，带回真实的家庭生活。</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button onClick={join} className="h-12 rounded-full bg-[#39291e] px-6 text-base text-[#fff9ed] shadow-[0_12px_24px_rgba(57,41,30,.18)] hover:-translate-y-0.5 hover:bg-[#503826]"><span>{isAuthenticated ? "查看会员方案" : "登录并了解会员"}</span><ArrowRight className="ml-1 size-4" /></Button>
              <Link href="/library" className="inline-flex h-12 items-center justify-center rounded-full border border-[#c9ae83] px-6 text-sm font-semibold text-[#5b412a] transition-colors hover:bg-[#f6ead5]">先浏览内容方向</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#725d49]"><span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#9a7040]" />小学至中学家庭</span><span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#9a7040]" />年费与终身会员</span><span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#9a7040]" />系统化共学体验</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-[550px] lg:mx-0">
            <div className="absolute -inset-8 rounded-[3rem] bg-[#e6c88e]/30 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border-[7px] border-[#fff9ed] shadow-[0_28px_60px_rgba(70,45,24,.22)]">
              <img src="/manus-storage/family-learning-hero_813d3163.jpg" alt="亲子共同学习" className="aspect-[1.08] w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#271910]/85 via-[#271910]/25 to-transparent px-7 pb-7 pt-20 text-[#fff7e8]"><p className="text-xs font-semibold tracking-[.18em] text-[#e9c98f]">A SMALL RITUAL</p><p className="display-serif mt-2 text-2xl">每一天，都留出一起探索的时间。</p></div>
            </div>
            <div className="absolute -bottom-5 -left-6 rounded-2xl border border-[#e4cfab] bg-[#fffbf2] p-4 shadow-[0_14px_28px_rgba(61,39,19,.13)] sm:-left-10"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-[#efe0bf] text-[#845d32]"><GraduationCap className="size-5" /></span><div><p className="text-[11px] tracking-wider text-[#9a7957]">LEARN TOGETHER</p><p className="text-sm font-semibold text-[#503826]">从“会用”到“会学”</p></div></div></div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#e2d5c1] bg-[#f7efe2] py-7"><div className="container grid gap-5 text-center text-xs font-semibold tracking-[.13em] text-[#806749] sm:grid-cols-3"><p>为真实家庭场景而设计</p><p>内容 · 行动 · 交流彼此联结</p><p>会员权益集中且清晰</p></div></section>

      <section className="container py-20 sm:py-28">
        <div className="grid gap-8 lg:grid-cols-[.75fr_1.25fr] lg:gap-16"><div><p className="text-xs font-bold tracking-[.16em] text-[#9a7040]">A COMPLETE LEARNING LOOP</p><h2 className="display-serif mt-4 text-4xl leading-tight text-[#38261b]">不止收集内容，<br />更帮助家庭形成自己的方法。</h2></div><p className="self-end text-[16px] leading-8 text-[#6e5945]">一套好的共学系统，需要输入、实践与交流形成闭环。我们将内容、专题、提问、打卡、活动和资源放在一个连续的体验中，减少家庭在不同工具与信息流之间的消耗。</p></div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-[1.5rem] border border-[#dfcfb7] bg-[#dfcfb7] sm:grid-cols-2 lg:grid-cols-3">{capabilities.map(item => <article key={item.title} className="bg-[#fffaf1] p-7 transition-colors hover:bg-[#f9efdc]"><span className="grid size-10 place-items-center rounded-xl bg-[#f0e0bd] text-[#79552f]"><item.icon className="size-5" /></span><h3 className="mt-5 text-lg font-semibold text-[#422f21]">{item.title}</h3><p className="mt-3 text-sm leading-7 text-[#735d49]">{item.text}</p></article>)}</div>
      </section>

      <section className="bg-[#38291e] py-20 text-[#fff8ea] sm:py-28"><div className="container grid gap-12 lg:grid-cols-[1fr_.95fr] lg:items-center"><div><p className="text-xs font-bold tracking-[.16em] text-[#e2bd78]">MEMBERSHIP FIRST</p><h2 className="display-serif mt-4 text-4xl leading-tight sm:text-5xl">为愿意长期投入的家庭，<br />保留一处安静、可靠的学习场。</h2><p className="mt-6 max-w-xl leading-8 text-[#ddccb3]">公开页面用于了解社群方向；会员则获得完整内容、专题学习、互动工具与资源权限。清晰的访问边界，让内容与交流更聚焦于真实共学。</p><Link href="/membership" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#f1cd89] px-6 py-3 text-sm font-bold text-[#4c3118] transition-colors hover:bg-[#ffe3aa]">查看会员权益 <ArrowRight className="size-4" /></Link></div><div className="grid gap-3 rounded-[1.5rem] border border-[#806044] bg-[#443124] p-5 sm:grid-cols-2"><div className="rounded-xl bg-[#523a2a] p-5"><LockKeyhole className="size-5 text-[#e8bd74]" /><p className="mt-8 text-xs tracking-[.12em] text-[#d7b076]">访客</p><p className="mt-2 text-sm leading-7 text-[#ddcab2]">浏览社群介绍、功能结构与内容方向。</p></div><div className="rounded-xl bg-[#f4d496] p-5 text-[#4c331d]"><Sparkles className="size-5" /><p className="mt-8 text-xs font-bold tracking-[.12em]">会员</p><p className="mt-2 text-sm leading-7">解锁内容、专题、问答、打卡、活动报名和资源下载。</p></div></div></div></section>
    </main>
  </SiteShell>;
}
