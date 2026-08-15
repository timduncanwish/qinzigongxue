import { SiteShell } from "@/components/SiteShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, CheckCircle2, LockKeyhole, PlayCircle } from "lucide-react";
import { toast } from "sonner";
import { Link, useRoute } from "wouter";

export default function ContentDetail() {
  const [, params] = useRoute("/library/:id");
  const id = Number(params?.id);
  const query = trpc.content.get.useQuery({ id }, { enabled: Number.isInteger(id) && id > 0 });
  const utils = trpc.useUtils();
  const progress = trpc.learning.setContentCompletion.useMutation({ onSuccess: () => { void query.refetch(); void utils.learning.center.invalidate(); }, onError: error => toast.error(error.message) });
  if (query.isLoading) return <SiteShell><main className="container py-20"><div className="h-8 w-2/3 animate-pulse rounded bg-[#eadfcb]" /></main></SiteShell>;
  if (!query.data) return <SiteShell><main className="container py-20 text-center text-[#745d48]">内容不存在或已下线。</main></SiteShell>;
  const item = query.data;
  return <SiteShell><main className="container max-w-4xl py-10 sm:py-16"><Link href="/library" className="inline-flex items-center gap-2 text-sm font-medium text-[#80613e] hover:text-[#4a321f]"><ArrowLeft className="size-4" />返回内容库</Link><article className="mt-8"><Badge className="border-[#d5ba8b] bg-[#f8ecd7] text-[#7d5932] hover:bg-[#f8ecd7]">{item.category}</Badge><h1 className="display-serif mt-5 text-4xl leading-tight text-[#362419] sm:text-5xl">{item.title}</h1>{item.excerpt && <p className="mt-6 border-l-2 border-[#b68a50] pl-5 text-lg leading-8 text-[#745d47]">{item.excerpt}</p>}
    <div className="my-9 editorial-rule" />
    {item.locked ? <section className="premium-card grid place-items-center rounded-[1.5rem] px-6 py-16 text-center"><span className="grid size-12 place-items-center rounded-full bg-[#efe0bf] text-[#835e34]"><LockKeyhole className="size-5" /></span><h2 className="display-serif mt-5 text-3xl text-[#3b291d]">全文为会员专属内容</h2><p className="mt-3 max-w-md leading-7 text-[#755f49]">加入后即可解锁这篇内容，并进入所有专题、问答、打卡与资源下载空间。</p><Link href="/membership" className="mt-7 rounded-full bg-[#3a291e] px-5 py-2.5 text-sm font-semibold text-[#fff8ea] hover:bg-[#503826]">查看会员方案</Link></section> : <><div className="prose prose-stone max-w-none prose-headings:display-serif prose-headings:text-[#3c2a1d] prose-p:leading-8 prose-p:text-[#594735]">{item.contentType === "video" && item.videoUrl && <div className="mb-8 overflow-hidden rounded-[1.2rem] bg-[#251a14] p-6 text-[#f6e6ca]"><div className="flex items-center gap-2 text-sm"><PlayCircle className="size-5" />视频链接已配置</div><a href={item.videoUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block underline underline-offset-4">在新窗口观看视频</a></div>}<div className="whitespace-pre-wrap">{item.body || "管理员尚未填写正文。"}</div></div>{item.canTrackProgress && <div className="mt-10 rounded-xl border border-[#e0cfb6] bg-[#fffaf1] p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-[#4b3524]">完成这一节学习了吗？</p><p className="mt-1 text-sm text-[#7b654e]">学习记录会同步到个人学习中心与专题进度。</p></div><Button onClick={() => progress.mutate({ contentId: item.id, completed: !item.completed })} disabled={progress.isPending} className={item.completed ? "rounded-full bg-[#e6d4ad] text-[#604421] hover:bg-[#dfc796]" : "rounded-full bg-[#3a291e] text-[#fff9ed] hover:bg-[#513827]"}>{<CheckCircle2 className="size-4" />}{item.completed ? "已学完 · 取消标记" : "标记已学完"}</Button></div></div>}</>}
  </article></main></SiteShell>;
}
