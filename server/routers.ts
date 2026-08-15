import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { adminProcedure, memberProcedure } from "./permissions";
import { type MembershipPlan } from "./products";
import { isPaymentProviderReady, listPaymentProviders, type PaymentProvider } from "./paymentProviders";
import { createMembershipCheckout } from "./stripe";
import { storagePut } from "./storage";

const paginationInput = z.object({ category: z.string().optional(), tag: z.string().optional() }).optional();
const fileInput = z.object({ fileName: z.string().min(1).max(255), contentType: z.string().min(1).max(120), base64: z.string().min(1), purpose: z.enum(["checkin", "resource"]) });
const contentInput = z.object({ id: z.number().int().positive().optional(), title: z.string().min(2).max(240), excerpt: z.string().max(2000).optional(), body: z.string().max(100000).optional(), contentType: z.enum(["article", "video"]), videoUrl: z.string().url().optional().or(z.literal("")), coverImageUrl: z.string().url().optional().or(z.literal("")), category: z.string().min(1).max(80), tags: z.string().max(1024).optional(), isPublished: z.boolean(), isMemberOnly: z.boolean() });
const topicInput = z.object({ id: z.number().int().positive().optional(), title: z.string().min(2).max(240), description: z.string().max(4000).optional(), coverImageUrl: z.string().url().optional().or(z.literal("")), sortOrder: z.number().int().min(0), isPublished: z.boolean() });
const taskInput = z.object({ id: z.number().int().positive().optional(), title: z.string().min(2).max(240), description: z.string().max(4000).optional(), startsAt: z.coerce.date().optional(), endsAt: z.coerce.date().optional(), isPublished: z.boolean() });
const eventInput = z.object({ id: z.number().int().positive().optional(), title: z.string().min(2).max(240), description: z.string().max(10000).optional(), eventType: z.enum(["online", "offline"]), venue: z.string().max(255).optional(), bannerUrl: z.string().url().optional().or(z.literal("")), capacity: z.number().int().min(0).max(100000), startsAt: z.coerce.date(), endsAt: z.coerce.date().optional(), isPublished: z.boolean() });
const resourceInput = z.object({ id: z.number().int().positive().optional(), title: z.string().min(2).max(240), description: z.string().max(2000).optional(), category: z.string().min(1).max(80), fileName: z.string().min(1).max(255), fileKey: z.string().min(1).max(1024), fileUrl: z.string().min(1), previewUrl: z.string().url().optional().or(z.literal("")), isPublished: z.boolean() });

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  membership: router({
    status: protectedProcedure.query(async ({ ctx }) => ({ membership: await db.getCurrentMembership(ctx.user.id) })),
    history: protectedProcedure.query(async ({ ctx }) => db.listUserMemberships(ctx.user.id)),
    orders: protectedProcedure.query(async ({ ctx }) => db.listUserOrders(ctx.user.id)),
    paymentOptions: publicProcedure.query(() => listPaymentProviders()),
    checkout: protectedProcedure.input(z.object({ plan: z.enum(["annual", "lifetime"]), provider: z.enum(["stripe", "wechat_pay", "alipay"]).default("stripe") })).mutation(async ({ ctx, input }) => {
      const origin = ctx.req.headers.origin;
      if (!origin || Array.isArray(origin)) throw new TRPCError({ code: "BAD_REQUEST", message: "无法识别支付来源，请从站内入会页面发起购买。" });
      if (!isPaymentProviderReady(input.provider as PaymentProvider)) throw new TRPCError({ code: "PRECONDITION_FAILED", message: input.provider === "wechat_pay" ? "微信支付正在等待商户签约与域名配置完成。" : "支付宝正在等待应用签约与安全密钥配置完成。" });
      const checkoutUrl = await createMembershipCheckout({ plan: input.plan as MembershipPlan, user: ctx.user, origin });
      return { checkoutUrl };
    }),
  }),

  content: router({
    list: publicProcedure.input(paginationInput).query(async ({ input }) => db.listPublishedContent(input)),
    get: publicProcedure.input(z.object({ id: z.number().int().positive() })).query(async ({ ctx, input }) => {
      const item = await db.getContentById(input.id);
      if (!item || !item.isPublished) throw new TRPCError({ code: "NOT_FOUND", message: "内容不存在或尚未发布。" });
      const membership = ctx.user ? await db.getCurrentMembership(ctx.user.id) : undefined;
      const locked = item.isMemberOnly && !membership && ctx.user?.role !== "admin";
      const completed = membership ? await db.isContentCompleted(ctx.user!.id, item.id) : false;
      return { ...item, body: locked ? null : item.body, videoUrl: locked ? null : item.videoUrl, locked, completed, canTrackProgress: Boolean(membership) };
    }),
  }),

  topic: router({
    list: publicProcedure.query(() => db.listTopics()),
    get: memberProcedure.input(z.object({ id: z.number().int().positive() })).query(async ({ ctx, input }) => {
      const detail = await db.getTopicDetail(input.id, ctx.user.id);
      if (!detail || !detail.topic.isPublished) throw new TRPCError({ code: "NOT_FOUND", message: "专题不存在或尚未发布。" });
      return detail;
    }),
  }),

  learning: router({
    center: memberProcedure.query(({ ctx }) => db.getLearningCenter(ctx.user.id)),
    setContentCompletion: memberProcedure.input(z.object({ contentId: z.number().int().positive(), completed: z.boolean() })).mutation(({ ctx, input }) => db.setContentCompletion(ctx.user.id, input.contentId, input.completed)),
  }),

  qna: router({
    list: memberProcedure.query(() => db.listQuestions()),
    get: memberProcedure.input(z.object({ id: z.number().int().positive() })).query(async ({ ctx, input }) => {
      const detail = await db.getQuestionDetail(input.id, ctx.user.id);
      if (!detail) throw new TRPCError({ code: "NOT_FOUND", message: "提问不存在。" });
      return detail;
    }),
    createQuestion: memberProcedure.input(z.object({ title: z.string().min(4).max(240), body: z.string().min(4).max(10000) })).mutation(({ ctx, input }) => db.createQuestion(ctx.user.id, input.title, input.body)),
    createAnswer: memberProcedure.input(z.object({ questionId: z.number().int().positive(), body: z.string().min(2).max(10000) })).mutation(({ ctx, input }) => db.createAnswer(ctx.user.id, input.questionId, input.body)),
    toggleLike: memberProcedure.input(z.object({ answerId: z.number().int().positive() })).mutation(({ ctx, input }) => db.toggleAnswerLike(ctx.user.id, input.answerId)),
  }),

  checkin: router({
    listTasks: memberProcedure.query(() => db.listCheckinTasks()),
    dashboard: memberProcedure.input(z.object({ taskId: z.number().int().positive() })).query(async ({ input }) => {
      const dashboard = await db.getCheckinDashboard(input.taskId);
      if (!dashboard || !dashboard.task.isPublished) throw new TRPCError({ code: "NOT_FOUND", message: "打卡任务不存在。" });
      return dashboard;
    }),
    submit: memberProcedure.input(z.object({ taskId: z.number().int().positive(), body: z.string().max(3000).optional(), imageUrl: z.string().max(2048).optional() })).mutation(({ ctx, input }) => db.createCheckin({ ...input, userId: ctx.user.id })),
  }),

  event: router({
    list: publicProcedure.query(() => db.listEvents()),
    get: publicProcedure.input(z.object({ id: z.number().int().positive() })).query(async ({ ctx, input }) => {
      const detail = await db.getEventDetail(input.id, ctx.user?.id);
      if (!detail || !detail.event.isPublished) throw new TRPCError({ code: "NOT_FOUND", message: "活动不存在或尚未发布。" });
      return { event: detail.event, registrationCount: detail.registrations.filter(row => row.registration.status === "registered").length, viewerRegistration: detail.viewerRegistration };
    }),
    register: memberProcedure.input(z.object({ eventId: z.number().int().positive() })).mutation(({ ctx, input }) => db.registerForEvent(input.eventId, ctx.user.id)),
  }),

  resource: router({
    list: memberProcedure.query(() => db.listResources()),
  }),

  upload: router({
    file: protectedProcedure.input(fileInput).mutation(async ({ ctx, input }) => {
      if (input.purpose === "resource" && ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "只有管理员可上传学习资源。" });
      if (input.base64.length > 15_000_000) throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "单个文件请控制在 10MB 以内。" });
      const raw = input.base64.includes(",") ? input.base64.split(",")[1] : input.base64;
      const safeFileName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
      const { key, url } = await storagePut(`${input.purpose}/${ctx.user.id}/${safeFileName}`, Buffer.from(raw, "base64"), input.contentType);
      return { key, url, fileName: input.fileName };
    }),
  }),

  admin: router({
    overview: adminProcedure.query(async () => {
      const [content, topic, task, event, resource, membership] = await Promise.all([db.listAdminContent(), db.listTopics(true), db.listCheckinTasks(true), db.listEvents(true), db.listResources(true), db.listMemberships()]);
      return { counts: { content: content.length, topics: topic.length, tasks: task.length, events: event.length, resources: resource.length, memberships: membership.length } };
    }),
    contentList: adminProcedure.query(() => db.listAdminContent()),
    saveContent: adminProcedure.input(contentInput).mutation(({ ctx, input }) => db.saveContent({ ...input, videoUrl: input.videoUrl || undefined, coverImageUrl: input.coverImageUrl || undefined, authorId: ctx.user.id })),
    topicList: adminProcedure.query(() => db.listTopics(true)),
    saveTopic: adminProcedure.input(topicInput).mutation(({ ctx, input }) => db.saveTopic({ ...input, coverImageUrl: input.coverImageUrl || undefined, authorId: ctx.user.id })),
    addTopicLesson: adminProcedure.input(z.object({ topicId: z.number().int().positive(), contentId: z.number().int().positive(), sortOrder: z.number().int().min(0) })).mutation(({ input }) => db.addTopicLesson(input.topicId, input.contentId, input.sortOrder)),
    taskList: adminProcedure.query(() => db.listCheckinTasks(true)),
    saveTask: adminProcedure.input(taskInput).mutation(({ ctx, input }) => db.saveCheckinTask({ ...input, authorId: ctx.user.id })),
    eventList: adminProcedure.query(() => db.listEvents(true)),
    getEventRegistrations: adminProcedure.input(z.object({ eventId: z.number().int().positive() })).query(async ({ input }) => {
      const detail = await db.getEventDetail(input.eventId);
      if (!detail) throw new TRPCError({ code: "NOT_FOUND", message: "活动不存在。" });
      return detail;
    }),
    saveEvent: adminProcedure.input(eventInput).mutation(({ ctx, input }) => db.saveEvent({ ...input, bannerUrl: input.bannerUrl || undefined, venue: input.venue || undefined, authorId: ctx.user.id })),
    resourceList: adminProcedure.query(() => db.listResources(true)),
    saveResource: adminProcedure.input(resourceInput).mutation(({ ctx, input }) => db.saveResource({ ...input, previewUrl: input.previewUrl || undefined, authorId: ctx.user.id })),
    membershipList: adminProcedure.query(() => db.listMemberships()),
    orderList: adminProcedure.query(() => db.listMemberOrders()),
    setMembershipStatus: adminProcedure.input(z.object({ id: z.number().int().positive(), status: z.enum(["active", "inactive", "expired", "canceled"]) })).mutation(({ input }) => db.setMembershipStatus(input.id, input.status)),
    setFeaturedAnswer: adminProcedure.input(z.object({ answerId: z.number().int().positive(), isFeatured: z.boolean() })).mutation(({ input }) => db.setFeaturedAnswer(input.answerId, input.isFeatured)),
    setPinnedQuestion: adminProcedure.input(z.object({ questionId: z.number().int().positive(), isPinned: z.boolean() })).mutation(({ input }) => db.setPinnedQuestion(input.questionId, input.isPinned)),
    questionList: adminProcedure.query(() => db.listQuestions()),
    questionDetail: adminProcedure.input(z.object({ questionId: z.number().int().positive() })).query(async ({ input }) => {
      const detail = await db.getQuestionDetail(input.questionId);
      if (!detail) throw new TRPCError({ code: "NOT_FOUND", message: "提问不存在。" });
      return detail;
    }),
  }),
});

export type AppRouter = typeof appRouter;
