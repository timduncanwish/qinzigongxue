import { boolean, index, int, longtext, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }).unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const memberships = mysqlTable("memberships", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  plan: mysqlEnum("plan", ["annual", "lifetime"]).notNull(),
  status: mysqlEnum("status", ["active", "inactive", "expired", "canceled"]).default("inactive").notNull(),
  paymentProvider: mysqlEnum("paymentProvider", ["stripe", "wechat_pay", "alipay"]).default("stripe").notNull(),
  providerOrderId: varchar("providerOrderId", { length: 128 }),
  providerTransactionId: varchar("providerTransactionId", { length: 255 }),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }).unique(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }).unique(),
  stripeCheckoutSessionId: varchar("stripeCheckoutSessionId", { length: 255 }).unique(),
  activatedAt: timestamp("activatedAt"),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("membership_user_status_idx").on(table.userId, table.status), uniqueIndex("membership_provider_order_unique").on(table.paymentProvider, table.providerOrderId)]);

export const memberOrders = mysqlTable("memberOrders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  plan: mysqlEnum("plan", ["annual", "lifetime"]).notNull(),
  paymentProvider: mysqlEnum("paymentProvider", ["stripe", "wechat_pay", "alipay"]).default("stripe").notNull(),
  providerOrderId: varchar("providerOrderId", { length: 128 }),
  providerTransactionId: varchar("providerTransactionId", { length: 255 }),
  fulfillmentStatus: mysqlEnum("fulfillmentStatus", ["pending", "paid", "refunded", "void"]).default("paid").notNull(),
  stripeCheckoutSessionId: varchar("stripeCheckoutSessionId", { length: 255 }).unique(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }).unique(),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }).unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("member_order_user_status_idx").on(table.userId, table.fulfillmentStatus), uniqueIndex("member_order_provider_order_unique").on(table.paymentProvider, table.providerOrderId)]);

export const contentItems = mysqlTable("contentItems", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  excerpt: text("excerpt"),
  body: longtext("body"),
  contentType: mysqlEnum("contentType", ["article", "video"]).default("article").notNull(),
  videoUrl: text("videoUrl"),
  coverImageUrl: text("coverImageUrl"),
  category: varchar("category", { length: 80 }).notNull(),
  tags: varchar("tags", { length: 1024 }).default("").notNull(),
  isPublished: boolean("isPublished").default(false).notNull(),
  isMemberOnly: boolean("isMemberOnly").default(true).notNull(),
  authorId: int("authorId").notNull().references(() => users.id),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("content_published_category_idx").on(table.isPublished, table.category)]);

export const topics = mysqlTable("topics", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description"),
  coverImageUrl: text("coverImageUrl"),
  sortOrder: int("sortOrder").default(0).notNull(),
  isPublished: boolean("isPublished").default(false).notNull(),
  authorId: int("authorId").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("topic_publish_order_idx").on(table.isPublished, table.sortOrder)]);

export const topicLessons = mysqlTable("topicLessons", {
  id: int("id").autoincrement().primaryKey(),
  topicId: int("topicId").notNull().references(() => topics.id),
  contentId: int("contentId").notNull().references(() => contentItems.id),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [uniqueIndex("topic_content_unique").on(table.topicId, table.contentId)]);

export const learningProgress = mysqlTable("learningProgress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  contentId: int("contentId").notNull().references(() => contentItems.id),
  completedAt: timestamp("completedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [uniqueIndex("learning_progress_user_content_unique").on(table.userId, table.contentId), index("learning_progress_user_completed_idx").on(table.userId, table.completedAt)]);

export const questions = mysqlTable("questions", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  body: longtext("body").notNull(),
  authorId: int("authorId").notNull().references(() => users.id),
  isPinned: boolean("isPinned").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("question_pinned_created_idx").on(table.isPinned, table.createdAt)]);

export const answers = mysqlTable("answers", {
  id: int("id").autoincrement().primaryKey(),
  questionId: int("questionId").notNull().references(() => questions.id),
  body: longtext("body").notNull(),
  authorId: int("authorId").notNull().references(() => users.id),
  isFeatured: boolean("isFeatured").default(false).notNull(),
  likeCount: int("likeCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("answer_question_featured_idx").on(table.questionId, table.isFeatured)]);

export const answerLikes = mysqlTable("answerLikes", {
  id: int("id").autoincrement().primaryKey(),
  answerId: int("answerId").notNull().references(() => answers.id),
  userId: int("userId").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [uniqueIndex("answer_user_like_unique").on(table.answerId, table.userId)]);

export const checkinTasks = mysqlTable("checkinTasks", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description"),
  startsAt: timestamp("startsAt"),
  endsAt: timestamp("endsAt"),
  isPublished: boolean("isPublished").default(false).notNull(),
  authorId: int("authorId").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("checkin_task_published_idx").on(table.isPublished)]);

export const checkinRecords = mysqlTable("checkinRecords", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").notNull().references(() => checkinTasks.id),
  userId: int("userId").notNull().references(() => users.id),
  body: text("body"),
  imageUrl: text("imageUrl"),
  checkinDate: varchar("checkinDate", { length: 10 }).notNull(),
  streakAtSubmission: int("streakAtSubmission").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [uniqueIndex("task_user_date_unique").on(table.taskId, table.userId, table.checkinDate), index("checkin_task_date_idx").on(table.taskId, table.checkinDate)]);

export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  description: longtext("description"),
  eventType: mysqlEnum("eventType", ["online", "offline"]).notNull(),
  venue: varchar("venue", { length: 255 }),
  bannerUrl: text("bannerUrl"),
  capacity: int("capacity").default(0).notNull(),
  startsAt: timestamp("startsAt").notNull(),
  endsAt: timestamp("endsAt"),
  isPublished: boolean("isPublished").default(false).notNull(),
  authorId: int("authorId").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("event_publish_starts_idx").on(table.isPublished, table.startsAt)]);

export const eventRegistrations = mysqlTable("eventRegistrations", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("eventId").notNull().references(() => events.id),
  userId: int("userId").notNull().references(() => users.id),
  status: mysqlEnum("status", ["registered", "cancelled"]).default("registered").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [uniqueIndex("event_user_registration_unique").on(table.eventId, table.userId)]);

export const resources = mysqlTable("resources", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 80 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileKey: varchar("fileKey", { length: 1024 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  previewUrl: text("previewUrl"),
  isPublished: boolean("isPublished").default(false).notNull(),
  authorId: int("authorId").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("resource_publish_category_idx").on(table.isPublished, table.category)]);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
