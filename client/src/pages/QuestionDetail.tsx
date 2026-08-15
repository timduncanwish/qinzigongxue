import { MemberGate } from "@/components/MemberGate";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Heart, Pin, Send, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link, useRoute } from "wouter";

export default function QuestionDetail() { const [, params] = useRoute("/community/:id"); const id = Number(params?.id); return <SiteShell><main className="container max-w-4xl py-10 sm:py-16"><Link href="/community" className="inline-flex items-center gap-2 text-sm text-[#80613e]"><ArrowLeft className="size-4" />返回会员问答</Link><MemberGate><QuestionBody id={id} /></MemberGate></main></SiteShell>; }
function QuestionBody({ id }: { id: number }) {
  const utils = trpc.useUtils(); const detail = trpc.qna.get.useQuery({ id }, { enabled: id > 0 }); const [body, setBody] = useState("");
  const answer = trpc.qna.createAnswer.useMutation({ onSuccess: () => { toast.success("回答已发布"); setBody(""); utils.qna.get.invalidate({ id }); }, onError: err => toast.error(err.message) });
  const toggleLike = trpc.qna.toggleLike.useMutation({ onSuccess: () => utils.qna.get.invalidate({ id }), onError: err => toast.error(err.message) });
  if (detail.isLoading) return <div className="mt-10 h-80 animate-pulse rounded-[1.5rem] bg-[#eadfcb]" />;
  if (!detail.data) return <p className="mt-10 text-[#765f49]">问题不存在。</p>;
  const { question, answers } = detail.data;
  return <section className="mt-8"><article className="rounded-[1.4rem] bg-[#3d2c20] p-7 text-[#fff9ec] sm:p-9"><div className="flex items-center gap-2 text-xs font-bold tracking-[.15em] text-[#e3bc77]">{question.question.isPinned && <Pin className="size-3.5 fill-current" />}MEMBER QUESTION</div><h1 className="display-serif mt-5 text-3xl leading-tight sm:text-4xl">{question.question.title}</h1><p className="mt-5 whitespace-pre-wrap leading-8 text-[#e3d2b8]">{question.question.body}</p><p className="mt-7 text-xs text-[#ceb899]">提问者：{question.authorName || "会员"} · {new Date(question.question.createdAt).toLocaleDateString()}</p></article>
    <div className="mt-10"><h2 className="display-serif text-3xl text-[#3d2a1e]">回应与讨论</h2><div className="mt-5 grid gap-4">{answers.map(({ answer: item, authorName, likedByViewer }) => <article key={item.id} className={`rounded-[1.2rem] border p-6 ${item.isFeatured ? "border-[#d0a765] bg-[#fff3d9]" : "border-[#e0d0b7] bg-[#fffaf1]"}`}><div className="flex items-center justify-between gap-3"><p className="flex items-center gap-2 text-xs font-semibold text-[#826443]">{item.isFeatured && <span className="inline-flex items-center gap-1 rounded-full bg-[#e2bf80] px-2 py-1 text-[#5d3c1d]"><Sparkles className="size-3" />精华回答</span>}{authorName || "会员"}</p><Button onClick={() => toggleLike.mutate({ answerId: item.id })} variant="ghost" size="sm" className={`rounded-full text-xs ${likedByViewer ? "bg-[#f2d9b3] text-[#804c2b]" : "text-[#846b54]"}`}><Heart className={`size-3.5 ${likedByViewer ? "fill-current" : ""}`} />{item.likeCount}</Button></div><p className="mt-4 whitespace-pre-wrap leading-8 text-[#5c4735]">{item.body}</p></article>)}{!answers.length && <p className="rounded-xl border border-dashed border-[#d0b999] p-8 text-center text-sm text-[#856d57]">还没有回答。也许你的经验，就是第一份有价值的回应。</p>}</div></div>
    <div className="mt-10 rounded-[1.2rem] border border-[#e0cfb4] bg-[#f8efdf] p-6"><h2 className="font-semibold text-[#493426]">留下你的回应</h2><Textarea value={body} onChange={e => setBody(e.target.value)} className="mt-4 min-h-32 bg-[#fffaf1]" placeholder="分享你的经验、做法或补充问题……" /><Button disabled={!body.trim() || answer.isPending} onClick={() => answer.mutate({ questionId: id, body })} className="mt-4 rounded-full bg-[#3a291e] text-[#fff9ee] hover:bg-[#503826]"><Send className="size-4" />发布回应</Button></div>
  </section>;
}
