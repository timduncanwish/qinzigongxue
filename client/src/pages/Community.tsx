import { MemberGate } from "@/components/MemberGate";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { MessageCircleQuestion, Pin, Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function Community() { return <SiteShell><main className="container py-12 sm:py-16"><div className="max-w-3xl"><p className="text-xs font-bold tracking-[.16em] text-[#9a7040]">MEMBER QUESTIONS</p><h1 className="display-serif mt-4 text-4xl text-[#38261b] sm:text-5xl">带着具体的问题，<br />进入有温度的交流。</h1><p className="mt-5 leading-8 text-[#6e5945]">会员问答欢迎来自真实家庭生活的困惑。提出问题、分享方法、为有启发的回答点赞；管理员可将关键提问或优质答案沉淀下来。</p></div><MemberGate title="会员问答，向已加入的家庭开放"><QuestionList /></MemberGate></main></SiteShell>; }

function QuestionList() {
  const utils = trpc.useUtils(); const questions = trpc.qna.list.useQuery(); const [open, setOpen] = useState(false); const [title, setTitle] = useState(""); const [body, setBody] = useState("");
  const create = trpc.qna.createQuestion.useMutation({ onSuccess: () => { toast.success("问题已发布，等待社群回应"); setOpen(false); setTitle(""); setBody(""); utils.qna.list.invalidate(); }, onError: err => toast.error(err.message) });
  return <section className="mt-10"><div className="flex flex-wrap items-center justify-between gap-4"><p className="text-sm text-[#7b6652]">在这里，没有“问得不好”的问题，只有值得认真回应的经验。</p><Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="rounded-full bg-[#3a291e] text-[#fff9ee] hover:bg-[#503826]"><Plus className="size-4" />发起提问</Button></DialogTrigger><DialogContent className="border-[#ddc9aa] bg-[#fffaf1]"><DialogHeader><DialogTitle className="display-serif text-2xl text-[#3d2a1e]">说说你的问题</DialogTitle><DialogDescription>请尽量描述家庭所处阶段、已尝试的方法和具体困惑，便于成员回应。</DialogDescription></DialogHeader><div className="grid gap-4"><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="例如：如何和孩子一起建立 AI 使用边界？" /><Textarea value={body} onChange={e => setBody(e.target.value)} placeholder="补充你的情境与想法……" className="min-h-36" /><Button disabled={!title.trim() || !body.trim() || create.isPending} onClick={() => create.mutate({ title, body })} className="rounded-full bg-[#3a291e] text-[#fff9ee] hover:bg-[#503826]">发布问题</Button></div></DialogContent></Dialog></div>
    <div className="mt-6 grid gap-3">{questions.isLoading ? <div className="h-40 animate-pulse rounded-xl bg-[#eadfcb]" /> : questions.data?.length ? questions.data.map(({ question, authorName }) => <Link key={question.id} href={`/community/${question.id}`} className="group rounded-[1.1rem] border border-[#e1d1b8] bg-[#fffaf1] p-5 transition-all hover:-translate-y-0.5 hover:border-[#c5a270] hover:shadow-[0_12px_24px_rgba(68,44,22,.08)]"><div className="flex items-start gap-3"><span className="mt-0.5 text-[#a27743]">{question.isPinned ? <Pin className="size-4 fill-current" /> : <MessageCircleQuestion className="size-4" />}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-[#463226]">{question.title}</h2>{question.isPinned && <span className="rounded-full bg-[#f3dfb8] px-2 py-0.5 text-[10px] font-bold text-[#80582d]">置顶</span>}</div><p className="mt-2 line-clamp-2 text-sm leading-6 text-[#77604c]">{question.body}</p><div className="mt-3 flex items-center gap-2 text-xs text-[#9b8167]"><Sparkles className="size-3" />{authorName || "会员"} · {new Date(question.createdAt).toLocaleDateString()}</div></div></div></Link>) : <div className="rounded-[1.2rem] border border-dashed border-[#cfb998] p-12 text-center text-sm text-[#866f59]">第一条问题，会开启一段新的共学对话。</div>}</div>
  </section>;
}
