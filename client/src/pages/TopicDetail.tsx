import { MemberGate } from "@/components/MemberGate";
import { SiteShell } from "@/components/SiteShell";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useRoute } from "wouter";

export default function TopicDetail() {
  const [, params] = useRoute("/topics/:id"); const id = Number(params?.id);
  return <SiteShell><main className="container max-w-4xl py-10 sm:py-16"><Link href="/topics" className="inline-flex items-center gap-2 text-sm text-[#80613e]"><ArrowLeft className="size-4" />返回专题</Link><MemberGate><TopicBody id={id} /></MemberGate></main></SiteShell>;
}
function TopicBody({ id }: { id: number }) {
  const topic = trpc.topic.get.useQuery({ id }, { enabled: Number.isInteger(id) && id > 0 });
  const utils = trpc.useUtils();
  const progress = trpc.learning.setContentCompletion.useMutation({ onSuccess: () => { void topic.refetch(); void utils.learning.center.invalidate(); } });
  if (topic.isLoading) return <div className="mt-10 h-80 animate-pulse rounded-[1.5rem] bg-[#eadfcb]" />;
  if (!topic.data) return <p className="mt-10 text-[#755e48]">专题不存在或尚未发布。</p>;
  return <section className="mt-8"><p className="text-xs font-bold tracking-[.16em] text-[#9c7143]">LEARNING SERIES</p><h1 className="display-serif mt-4 text-4xl text-[#38261b] sm:text-5xl">{topic.data.topic.title}</h1><p className="mt-5 max-w-2xl leading-8 text-[#6e5945]">{topic.data.topic.description || "沿着既定次序，完成这一次系统的学习。"}</p><div className="mt-7 rounded-xl border border-[#e2d3bd] bg-[#fffaf1] p-4"><div className="flex items-center justify-between gap-4"><div><p className="font-semibold text-[#4c3524]">学习进度</p><p className="mt-1 text-sm text-[#806955]">已完成 {topic.data.progress.completed} / {topic.data.progress.total} 节</p></div><span className="display-serif text-2xl text-[#885f32]">{topic.data.progress.percentage}%</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eee0cb]"><div className="h-full rounded-full bg-[#a8753e] transition-all" style={{ width: `${topic.data.progress.percentage}%` }} /></div></div><div className="mt-6 grid gap-3">{topic.data.lessons.map(({ lesson, content, completed }, index) => <div key={lesson.id} className="flex items-center gap-4 rounded-xl border border-[#e2d3bd] bg-[#fffaf1] p-4"><span className="display-serif grid size-9 shrink-0 place-items-center rounded-full border border-[#c9a777] text-sm text-[#80603d]">{String(index + 1).padStart(2, "0")}</span><Link href={`/library/${content.id}`} className="min-w-0 flex-1"><p className="truncate font-semibold text-[#453124]">{content.title}</p><p className="mt-1 text-xs text-[#8b735c]">{content.contentType === "video" ? "视频学习" : "图文学习"}</p></Link><Button variant="ghost" size="sm" onClick={() => progress.mutate({ contentId: content.id, completed: !completed })} disabled={progress.isPending} className={`shrink-0 rounded-full ${completed ? "text-[#7d5530] hover:bg-[#f0dfba]" : "text-[#87705a] hover:bg-[#f5ead8]"}`}>{completed ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />}{completed ? "已完成" : "完成"}</Button></div>)}{!topic.data.lessons.length && <div className="rounded-xl border border-dashed border-[#d3bea0] p-8 text-center text-sm text-[#806955]">管理员正在编排本专题的学习内容。</div>}</div></section>;
}
