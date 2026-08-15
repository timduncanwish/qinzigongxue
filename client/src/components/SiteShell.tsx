import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { BookOpen, LogOut, Menu, ShieldCheck, Sparkles } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "wouter";

const navigation = [
  { href: "/library", label: "内容库" },
  { href: "/topics", label: "专题学习" },
  { href: "/community", label: "会员问答" },
  { href: "/checkin", label: "每日打卡" },
  { href: "/events", label: "活动" },
  { href: "/resources", label: "资源下载" },
];

export function SiteShell({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="page-shell">
      <header className="sticky top-0 z-40 border-b border-[#ddcfb8]/80 bg-[#fffcf5]/88 backdrop-blur-xl">
        <div className="container flex h-[74px] items-center justify-between gap-5">
          <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="知行 AI 亲子共学首页">
            <span className="grid size-10 place-items-center rounded-full border border-[#b7925b]/50 bg-[#33251b] text-[#f8e4b5] shadow-[0_7px_20px_rgba(71,48,25,.18)] transition-transform duration-200 group-hover:-rotate-6">
              <Sparkles className="size-[18px]" />
            </span>
            <span className="leading-tight">
              <span className="display-serif block text-[19px] font-semibold tracking-[0.13em] text-[#34251b]">知行</span>
              <span className="block text-[9px] font-medium tracking-[0.18em] text-[#99734a]">AI FAMILY LEARNING</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 lg:flex" aria-label="主导航">
            {navigation.slice(0, 4).map(item => (
              <Link key={item.href} href={item.href} className="text-sm text-[#695a4c] transition-colors hover:text-[#3b2a1e]">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            {loading ? null : isAuthenticated ? (
              <>
                {user?.role === "admin" && (
                  <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#88643d] hover:text-[#4d3422]">
                    <ShieldCheck className="size-3.5" /> 管理后台
                  </Link>
                )}
                <Link href="/membership" className="rounded-full border border-[#c7ae87] px-3.5 py-2 text-xs font-semibold text-[#5a402a] transition-colors hover:bg-[#f4ead8]">
                  我的会员
                </Link>
                <Link href="/learn" className="rounded-full bg-[#3a291e] px-3.5 py-2 text-xs font-semibold text-[#fff9ee] transition-colors hover:bg-[#503826]">
                  学习中心
                </Link>
                <Button onClick={() => void logout()} variant="ghost" size="icon" className="size-9 rounded-full text-[#806b59] hover:bg-[#f4ead8] hover:text-[#3b2a1e]" aria-label="退出登录">
                  <LogOut className="size-4" />
                </Button>
              </>
            ) : (
              <>
                <Button onClick={startLogin} variant="ghost" className="text-sm text-[#5a4736] hover:bg-[#f4ead8] hover:text-[#35271d]">登录</Button>
                <Link href="/membership" className="rounded-full bg-[#3a291e] px-4 py-2 text-sm font-semibold text-[#fff9ee] shadow-[0_8px_18px_rgba(58,41,30,.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4c3424] active:scale-[.97]">
                  了解会员
                </Link>
              </>
            )}
          </div>

          <Button onClick={() => setMenuOpen(open => !open)} variant="ghost" size="icon" className="sm:hidden" aria-label="展开导航">
            <Menu className="size-5" />
          </Button>
        </div>
        {menuOpen && (
          <div className="border-t border-[#e5d9c6] bg-[#fffcf5] px-5 py-4 sm:hidden">
            <nav className="grid gap-1">
              {navigation.map(item => <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-[#5e4b3a] hover:bg-[#f3e8d7]">{item.label}</Link>)}
              <Link href="/membership" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#6f4d2e] hover:bg-[#f3e8d7]">会员权益</Link>
              {isAuthenticated && <Link href="/learn" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#6f4d2e] hover:bg-[#f3e8d7]">学习中心</Link>}
            </nav>
          </div>
        )}
      </header>
      {children}
      <footer className="border-t border-[#ddcfb8] bg-[#f8f0e3]">
        <div className="container flex flex-col justify-between gap-3 py-8 text-xs text-[#7a6755] sm:flex-row sm:items-center">
          <p>知行 AI 亲子共学 · 面向小学与中学生家庭的会员制学习社群</p>
          <p className="flex items-center gap-1.5"><BookOpen className="size-3.5" /> 从工具到方法，与孩子共同成长。</p>
        </div>
      </footer>
    </div>
  );
}
