import { and, asc, desc, eq, gte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { answerLikes, answers, checkinRecords, checkinTasks, contentItems, eventRegistrations, events, learningProgress, memberships, memberOrders, questions, resources, topicLessons, topics, users, type InsertUser } from "../drizzle/schema";
import { ENV } from "./_core/env";
import { calculateNextStreak, canAcceptEventRegistration, hasMemberAccess } from "./communityRules";
import { createProviderPaymentReference, type PaymentFulfillmentStatus, type PaymentProvider } from "./paymentProviders";
import { calculateTopicProgress } from "./learningRules";

let _db: ReturnType<typeof drizzle> | null = null;
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) _db = drizzle(process.env.DATABASE_URL);
  return _db;
}
async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("数据库暂不可用，请稍后重试。");
  return db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await requireDb();
  const values: InsertUser = { openId: user.openId, lastSignedIn: user.lastSignedIn ?? new Date() };
  const updateSet: Record<string, unknown> = { lastSignedIn: values.lastSignedIn };
  for (const field of ["name", "email", "loginMethod", "stripeCustomerId"] as const) {
    if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; }
  }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}
export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  return (await db.select().from(users).where(eq(users.openId, openId)).limit(1))[0];
}
export async function getCurrentMembership(userId: number) {
  const db = await requireDb();
  const membership = (await db.select().from(memberships).where(and(eq(memberships.userId, userId), eq(memberships.status, "active"))).orderBy(desc(memberships.activatedAt)).limit(1))[0];
  if (!membership) return undefined;
  if (!hasMemberAccess(membership)) { if (membership.status === "active") await db.update(memberships).set({ status: "expired" }).where(eq(memberships.id, membership.id)); return undefined; }
  return membership;
}
export async function listMemberships() { const db = await requireDb(); return db.select({ membership: memberships, user: users }).from(memberships).innerJoin(users, eq(memberships.userId, users.id)).orderBy(desc(memberships.createdAt)); }
export async function listUserMemberships(userId: number) { const db = await requireDb(); return db.select().from(memberships).where(eq(memberships.userId, userId)).orderBy(desc(memberships.createdAt)); }
export async function listUserOrders(userId: number) { const db = await requireDb(); return db.select().from(memberOrders).where(eq(memberOrders.userId, userId)).orderBy(desc(memberOrders.createdAt)); }
export async function listMemberOrders() { const db = await requireDb(); return db.select({ order: memberOrders, user: users }).from(memberOrders).innerJoin(users, eq(memberOrders.userId, users.id)).orderBy(desc(memberOrders.createdAt)); }
export async function setMembershipStatus(id: number, status: "active" | "inactive" | "expired" | "canceled") { const db = await requireDb(); await db.update(memberships).set({ status }).where(eq(memberships.id, id)); }
export async function activateMembership(input: { userId: number; plan: "annual" | "lifetime"; paymentProvider: PaymentProvider; providerOrderId: string; providerTransactionId?: string | null; stripeCustomerId?: string | null; stripeSubscriptionId?: string | null; stripePaymentIntentId?: string | null; stripeCheckoutSessionId?: string | null; expiresAt?: Date | null; }) {
  const db = await requireDb();
  const paymentReference = createProviderPaymentReference(input);
  if (input.stripeCustomerId) await db.update(users).set({ stripeCustomerId: input.stripeCustomerId }).where(eq(users.id, input.userId));
  const values = { userId: input.userId, plan: input.plan, status: "active" as const, ...paymentReference, stripeSubscriptionId: input.stripeSubscriptionId ?? null, stripePaymentIntentId: input.stripePaymentIntentId ?? null, stripeCheckoutSessionId: input.stripeCheckoutSessionId ?? null, activatedAt: new Date(), expiresAt: input.plan === "lifetime" ? null : input.expiresAt ?? null };
  await db.insert(memberships).values(values).onDuplicateKeyUpdate({ set: values });
  const stored = (await db.select().from(memberships).where(and(eq(memberships.paymentProvider, paymentReference.paymentProvider), eq(memberships.providerOrderId, paymentReference.providerOrderId))).limit(1))[0];
  if (!stored) throw new Error("会员资格写入后未找到对应支付订单。");
  return stored.id;
}
export async function recordMemberOrder(input: { userId: number; plan: "annual" | "lifetime"; paymentProvider: PaymentProvider; providerOrderId: string; providerTransactionId?: string | null; fulfillmentStatus?: PaymentFulfillmentStatus; stripeCheckoutSessionId?: string | null; stripePaymentIntentId?: string | null; stripeSubscriptionId?: string | null; }) {
  const db = await requireDb();
  const paymentReference = createProviderPaymentReference(input);
  const values = { ...input, ...paymentReference, stripeCheckoutSessionId: input.stripeCheckoutSessionId ?? null, stripePaymentIntentId: input.stripePaymentIntentId ?? null, stripeSubscriptionId: input.stripeSubscriptionId ?? null, fulfillmentStatus: input.fulfillmentStatus ?? "paid" };
  await db.insert(memberOrders).values(values).onDuplicateKeyUpdate({ set: values });
  const stored = (await db.select().from(memberOrders).where(and(eq(memberOrders.paymentProvider, paymentReference.paymentProvider), eq(memberOrders.providerOrderId, paymentReference.providerOrderId))).limit(1))[0];
  if (!stored) throw new Error("订单写入后未找到对应支付订单。");
  return stored.id;
}
export async function deactivateSubscription(stripeSubscriptionId: string) { const db = await requireDb(); await db.update(memberships).set({ status: "canceled" }).where(eq(memberships.stripeSubscriptionId, stripeSubscriptionId)); }

export async function listPublishedContent(filters: { category?: string; tag?: string } = {}) { const db = await requireDb(); const rows = await db.select().from(contentItems).where(eq(contentItems.isPublished, true)).orderBy(desc(contentItems.publishedAt)); return rows.filter(item => (!filters.category || item.category === filters.category) && (!filters.tag || item.tags.split(",").includes(filters.tag!))); }
export async function listAdminContent() { const db = await requireDb(); return db.select().from(contentItems).orderBy(desc(contentItems.updatedAt)); }
export async function getContentById(id: number) { const db = await requireDb(); return (await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1))[0]; }
export async function saveContent(input: { id?: number; title: string; excerpt?: string; body?: string; contentType: "article" | "video"; videoUrl?: string; coverImageUrl?: string; category: string; tags?: string; isPublished: boolean; isMemberOnly: boolean; authorId: number; }) { const db = await requireDb(); const values = { ...input, excerpt: input.excerpt ?? null, body: input.body ?? null, videoUrl: input.videoUrl ?? null, coverImageUrl: input.coverImageUrl ?? null, tags: input.tags ?? "", publishedAt: input.isPublished ? new Date() : null }; const id = input.id; if (id === undefined) return Number((await db.insert(contentItems).values(values))[0].insertId); const { id: _ignoredId, authorId: _ignoredAuthor, ...update } = values; await db.update(contentItems).set(update).where(eq(contentItems.id, id)); return id; }

export async function listTopics(includeUnpublished = false) { const db = await requireDb(); return db.select().from(topics).where(includeUnpublished ? undefined : eq(topics.isPublished, true)).orderBy(asc(topics.sortOrder)); }
export async function getTopicDetail(id: number, userId?: number) { const db = await requireDb(); const topic = (await db.select().from(topics).where(eq(topics.id, id)).limit(1))[0]; if (!topic) return undefined; const lessons = await db.select({ lesson: topicLessons, content: contentItems }).from(topicLessons).innerJoin(contentItems, eq(topicLessons.contentId, contentItems.id)).where(eq(topicLessons.topicId, id)).orderBy(asc(topicLessons.sortOrder)); const completedRows = userId ? await db.select({ contentId: learningProgress.contentId }).from(learningProgress).where(eq(learningProgress.userId, userId)) : []; const completedContentIds = new Set(completedRows.map(row => row.contentId)); const decoratedLessons = lessons.map(row => ({ ...row, completed: completedContentIds.has(row.content.id) })); return { topic, lessons: decoratedLessons, progress: calculateTopicProgress(decoratedLessons.length, decoratedLessons.filter(lesson => lesson.completed).length) }; }
export async function saveTopic(input: { id?: number; title: string; description?: string; coverImageUrl?: string; sortOrder: number; isPublished: boolean; authorId: number; }) { const db = await requireDb(); const values = { ...input, description: input.description ?? null, coverImageUrl: input.coverImageUrl ?? null }; const id = input.id; if (id === undefined) return Number((await db.insert(topics).values(values))[0].insertId); const { id: _ignoredId, authorId: _ignoredAuthor, ...update } = values; await db.update(topics).set(update).where(eq(topics.id, id)); return id; }
export async function addTopicLesson(topicId: number, contentId: number, sortOrder: number) { const db = await requireDb(); await db.insert(topicLessons).values({ topicId, contentId, sortOrder }).onDuplicateKeyUpdate({ set: { sortOrder } }); }

export async function isContentCompleted(userId: number, contentId: number) { const db = await requireDb(); return Boolean((await db.select({ id: learningProgress.id }).from(learningProgress).where(and(eq(learningProgress.userId, userId), eq(learningProgress.contentId, contentId))).limit(1))[0]); }
export async function setContentCompletion(userId: number, contentId: number, completed: boolean) { const db = await requireDb(); const content = (await db.select({ id: contentItems.id, isPublished: contentItems.isPublished }).from(contentItems).where(eq(contentItems.id, contentId)).limit(1))[0]; if (!content?.isPublished) throw new Error("内容不存在或尚未发布。"); if (!completed) { await db.delete(learningProgress).where(and(eq(learningProgress.userId, userId), eq(learningProgress.contentId, contentId))); return false; } await db.insert(learningProgress).values({ userId, contentId, completedAt: new Date() }).onDuplicateKeyUpdate({ set: { completedAt: new Date() } }); return true; }
export async function getLearningCenter(userId: number) { const db = await requireDb(); const [membership, progressRows, checkins, registrations] = await Promise.all([
  getCurrentMembership(userId),
  db.select({ progress: learningProgress, content: contentItems }).from(learningProgress).innerJoin(contentItems, eq(learningProgress.contentId, contentItems.id)).where(eq(learningProgress.userId, userId)).orderBy(desc(learningProgress.completedAt)),
  db.select({ record: checkinRecords, taskTitle: checkinTasks.title }).from(checkinRecords).innerJoin(checkinTasks, eq(checkinRecords.taskId, checkinTasks.id)).where(eq(checkinRecords.userId, userId)).orderBy(desc(checkinRecords.createdAt)).limit(5),
  db.select({ registration: eventRegistrations, eventItem: events }).from(eventRegistrations).innerJoin(events, eq(eventRegistrations.eventId, events.id)).where(and(eq(eventRegistrations.userId, userId), eq(eventRegistrations.status, "registered"), gte(events.startsAt, new Date()))).orderBy(asc(events.startsAt)).limit(5),
]);
  const topicRows = await db.select({ topic: topics, lesson: topicLessons }).from(topics).leftJoin(topicLessons, eq(topics.id, topicLessons.topicId)).where(eq(topics.isPublished, true)).orderBy(asc(topics.sortOrder));
  const completedIds = new Set(progressRows.map(row => row.progress.contentId));
  const grouped = new Map<number, { id: number; title: string; total: number; completed: number }>();
  for (const row of topicRows) { const current = grouped.get(row.topic.id) ?? { id: row.topic.id, title: row.topic.title, total: 0, completed: 0 }; if (row.lesson) { current.total += 1; if (completedIds.has(row.lesson.contentId)) current.completed += 1; } grouped.set(row.topic.id, current); }
  const topicProgress = Array.from(grouped.values()).map(item => ({ ...item, ...calculateTopicProgress(item.total, item.completed) })).filter(item => item.total > 0);
  return { membership, completedCount: progressRows.length, bestStreak: Math.max(0, ...checkins.map(row => row.record.streakAtSubmission)), recentCompletions: progressRows.slice(0, 5), recentCheckins: checkins, upcomingEvents: registrations, topicProgress };
}

export async function listQuestions() { const db = await requireDb(); return db.select({ question: questions, authorName: users.name }).from(questions).innerJoin(users, eq(questions.authorId, users.id)).orderBy(desc(questions.isPinned), desc(questions.createdAt)); }
export async function getQuestionDetail(id: number, viewerId?: number) { const db = await requireDb(); const question = (await db.select({ question: questions, authorName: users.name }).from(questions).innerJoin(users, eq(questions.authorId, users.id)).where(eq(questions.id, id)).limit(1))[0]; if (!question) return undefined; const answerRows = await db.select({ answer: answers, authorName: users.name }).from(answers).innerJoin(users, eq(answers.authorId, users.id)).where(eq(answers.questionId, id)).orderBy(desc(answers.isFeatured), desc(answers.likeCount), asc(answers.createdAt)); const likes = viewerId ? await db.select().from(answerLikes).where(eq(answerLikes.userId, viewerId)) : []; const liked = new Set(likes.map(row => row.answerId)); return { question, answers: answerRows.map(row => ({ ...row, likedByViewer: liked.has(row.answer.id) })) }; }
export async function createQuestion(authorId: number, title: string, body: string) { const db = await requireDb(); return Number((await db.insert(questions).values({ authorId, title, body }))[0].insertId); }
export async function createAnswer(authorId: number, questionId: number, body: string) { const db = await requireDb(); return Number((await db.insert(answers).values({ authorId, questionId, body }))[0].insertId); }
export async function toggleAnswerLike(userId: number, answerId: number) { const db = await requireDb(); const existing = (await db.select().from(answerLikes).where(and(eq(answerLikes.answerId, answerId), eq(answerLikes.userId, userId))).limit(1))[0]; if (existing) { await db.delete(answerLikes).where(eq(answerLikes.id, existing.id)); await db.update(answers).set({ likeCount: sql`GREATEST(${answers.likeCount} - 1, 0)` }).where(eq(answers.id, answerId)); return false; } await db.insert(answerLikes).values({ answerId, userId }); await db.update(answers).set({ likeCount: sql`${answers.likeCount} + 1` }).where(eq(answers.id, answerId)); return true; }
export async function setFeaturedAnswer(answerId: number, isFeatured: boolean) { const db = await requireDb(); await db.update(answers).set({ isFeatured }).where(eq(answers.id, answerId)); }
export async function setPinnedQuestion(questionId: number, isPinned: boolean) { const db = await requireDb(); await db.update(questions).set({ isPinned }).where(eq(questions.id, questionId)); }

export async function listCheckinTasks(includeUnpublished = false) { const db = await requireDb(); return db.select().from(checkinTasks).where(includeUnpublished ? undefined : eq(checkinTasks.isPublished, true)).orderBy(desc(checkinTasks.createdAt)); }
export async function getCheckinDashboard(taskId: number) { const db = await requireDb(); const task = (await db.select().from(checkinTasks).where(eq(checkinTasks.id, taskId)).limit(1))[0]; if (!task) return undefined; const records = await db.select({ record: checkinRecords, userName: users.name }).from(checkinRecords).innerJoin(users, eq(checkinRecords.userId, users.id)).where(eq(checkinRecords.taskId, taskId)).orderBy(desc(checkinRecords.createdAt)); return { task, records }; }
export async function saveCheckinTask(input: { id?: number; title: string; description?: string; startsAt?: Date; endsAt?: Date; isPublished: boolean; authorId: number; }) { const db = await requireDb(); const values = { ...input, description: input.description ?? null, startsAt: input.startsAt ?? null, endsAt: input.endsAt ?? null }; const id = input.id; if (id === undefined) return Number((await db.insert(checkinTasks).values(values))[0].insertId); const { id: _ignoredId, authorId: _ignoredAuthor, ...update } = values; await db.update(checkinTasks).set(update).where(eq(checkinTasks.id, id)); return id; }
export async function createCheckin(input: { taskId: number; userId: number; body?: string; imageUrl?: string }) { const db = await requireDb(); const checkinDate = new Date().toISOString().slice(0, 10); const prior = (await db.select().from(checkinRecords).where(and(eq(checkinRecords.taskId, input.taskId), eq(checkinRecords.userId, input.userId))).orderBy(desc(checkinRecords.checkinDate)).limit(1))[0]; const exists = prior?.checkinDate === checkinDate; if (exists) throw new Error("今天已完成该任务的打卡。"); const streakAtSubmission = calculateNextStreak(prior?.checkinDate, prior?.streakAtSubmission, checkinDate); return { id: Number((await db.insert(checkinRecords).values({ ...input, body: input.body ?? null, imageUrl: input.imageUrl ?? null, checkinDate, streakAtSubmission }))[0].insertId), streakAtSubmission }; }

export async function listEvents(includeUnpublished = false) { const db = await requireDb(); return db.select().from(events).where(includeUnpublished ? undefined : eq(events.isPublished, true)).orderBy(asc(events.startsAt)); }
export async function getEventDetail(eventId: number, userId?: number) { const db = await requireDb(); const event = (await db.select().from(events).where(eq(events.id, eventId)).limit(1))[0]; if (!event) return undefined; const registrations = await db.select({ registration: eventRegistrations, userName: users.name, email: users.email }).from(eventRegistrations).innerJoin(users, eq(eventRegistrations.userId, users.id)).where(eq(eventRegistrations.eventId, eventId)); return { event, registrations, viewerRegistration: userId ? registrations.find(row => row.registration.userId === userId) : undefined }; }
export async function saveEvent(input: { id?: number; title: string; description?: string; eventType: "online" | "offline"; venue?: string; bannerUrl?: string; capacity: number; startsAt: Date; endsAt?: Date; isPublished: boolean; authorId: number; }) { const db = await requireDb(); const values = { ...input, description: input.description ?? null, venue: input.venue ?? null, bannerUrl: input.bannerUrl ?? null, endsAt: input.endsAt ?? null }; const id = input.id; if (id === undefined) return Number((await db.insert(events).values(values))[0].insertId); const { id: _ignoredId, authorId: _ignoredAuthor, ...update } = values; await db.update(events).set(update).where(eq(events.id, id)); return id; }
export async function registerForEvent(eventId: number, userId: number) { const db = await requireDb(); const detail = await getEventDetail(eventId, userId); if (!detail) throw new Error("活动不存在。"); const canRegister = canAcceptEventRegistration({ capacity: detail.event.capacity, registeredCount: detail.registrations.filter(row => row.registration.status === "registered").length, alreadyRegistered: detail.viewerRegistration?.registration.status === "registered" }); if (!canRegister) throw new Error(detail.viewerRegistration?.registration.status === "registered" ? "您已报名该活动。" : "该活动报名人数已满。"); await db.insert(eventRegistrations).values({ eventId, userId }).onDuplicateKeyUpdate({ set: { status: "registered" } }); }

export async function listResources(includeUnpublished = false) { const db = await requireDb(); return db.select().from(resources).where(includeUnpublished ? undefined : eq(resources.isPublished, true)).orderBy(desc(resources.createdAt)); }
export async function saveResource(input: { id?: number; title: string; description?: string; category: string; fileName: string; fileKey: string; fileUrl: string; previewUrl?: string; isPublished: boolean; authorId: number; }) { const db = await requireDb(); const values = { ...input, description: input.description ?? null, previewUrl: input.previewUrl ?? null }; const id = input.id; if (id === undefined) return Number((await db.insert(resources).values(values))[0].insertId); const { id: _ignoredId, authorId: _ignoredAuthor, ...update } = values; await db.update(resources).set(update).where(eq(resources.id, id)); return id; }
