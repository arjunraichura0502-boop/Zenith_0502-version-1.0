import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    uid: text("uid").notNull().unique(),
    email: text("email").notNull().default(""),
    emailVerified: boolean("email_verified").notNull().default(false),
    role: text("role").notNull().default("user"), // 'user' | 'developer' | 'owner'
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("users_email_idx").on(table.email)]
);

export const userProfiles = pgTable("user_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  displayName: text("display_name").notNull().default(""),
  headline: text("headline").notNull().default(""),
  bio: text("bio").notNull().default(""),
  location: text("location").notNull().default(""),
  website: text("website").notNull().default(""),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  learningGoals: text("learning_goals").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  themePreference: text("theme_preference").notNull().default("ivory"),
  motionPreference: text("motion_preference").notNull().default("full"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const authPreferences = pgTable("auth_preferences", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  lastProvider: text("last_provider").notNull().default("google"),
  preferredProvider: text("preferred_provider").notNull().default("google"),
  linkedProviders: jsonb("linked_providers").$type<string[]>().notNull().default(["google"]),
  lastSignInAt: timestamp("last_sign_in_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const notificationPreferences = pgTable("notification_preferences", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  websiteUpdates: boolean("website_updates").notNull().default(false),
  newFeatures: boolean("new_features").notNull().default(false),
  productReleases: boolean("product_releases").notNull().default(false),
  events: boolean("events").notNull().default(false),
  academyUpdates: boolean("academy_updates").notNull().default(false),
  communityAnnouncements: boolean("community_announcements").notNull().default(false),
  feedbackResponses: boolean("feedback_responses").notNull().default(true),
  securityAlerts: boolean("security_alerts").notNull().default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const feedbackSubmissions = pgTable(
  "feedback_submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    sentiment: text("sentiment").notNull(), // 'positive' | 'negative' | 'neutral' | 'mixed'
    userSelectedSentiment: text("user_selected_sentiment").notNull(),
    category: text("category").notNull(), // 'positive' | 'negative' | 'suggestion' | 'feature_request' | 'bug_report' | 'general'
    title: text("title").notNull(),
    description: text("description").notNull(),
    relatedFeature: text("related_feature").notNull().default("general"),
    rating: integer("rating"),
    status: text("status").notNull().default("new"), // 'new' | 'under_review' | 'in_progress' | 'resolved' | 'closed'
    priority: text("priority").notNull().default("medium"), // 'critical' | 'high' | 'medium' | 'low'
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    reviewedAt: timestamp("reviewed_at"),
    resolvedAt: timestamp("resolved_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("feedback_sentiment_idx").on(table.sentiment),
    index("feedback_status_idx").on(table.status),
    index("feedback_created_idx").on(table.createdAt),
  ]
);

export const feedbackResponses = pgTable(
  "feedback_responses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    feedbackId: uuid("feedback_id")
      .notNull()
      .references(() => feedbackSubmissions.id, { onDelete: "cascade" }),
    responderId: uuid("responder_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    visibility: text("visibility").notNull().default("public"), // 'public' | 'internal'
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("feedback_responses_feedback_idx").on(table.feedbackId)]
);

export const issueRecords = pgTable(
  "issue_records",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    feedbackId: uuid("feedback_id").references(() => feedbackSubmissions.id, {
      onDelete: "set null",
    }),
    category: text("category").notNull().default("user_bug"),
    severity: text("severity").notNull().default("medium"), // 'critical' | 'high' | 'medium' | 'low' | 'informational'
    status: text("status").notNull().default("new"), // 'new' | 'reported' | 'under_review' | 'assigned' | 'in_progress' | 'awaiting_user' | 'resolved' | 'closed' | 'reopened'
    title: text("title").notNull(),
    message: text("message").notNull(),
    errorCode: text("error_code").notNull().default("ZENITH_ERR"),
    affectedFeature: text("affected_feature").notNull().default("platform"),
    appVersion: text("app_version").notNull().default("2.0.0"),
    environment: text("environment").notNull().default("production"),
    route: text("route").notNull().default("/"),
    browserCategory: text("browser_category").notNull().default("web"),
    sanitizedStack: text("sanitized_stack").notNull().default(""),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    resolvedAt: timestamp("resolved_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("issues_status_idx").on(table.status),
    index("issues_severity_idx").on(table.severity),
  ]
);

export const issueHistory = pgTable(
  "issue_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    issueId: uuid("issue_id")
      .notNull()
      .references(() => issueRecords.id, { onDelete: "cascade" }),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    previousStatus: text("previous_status").notNull(),
    newStatus: text("new_status").notNull(),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("issue_history_issue_idx").on(table.issueId)]
);

export const announcements = pgTable(
  "announcements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    body: text("body").notNull(),
    category: text("category").notNull().default("release"), // 'release' | 'feature' | 'maintenance' | 'event' | 'academy' | 'community'
    status: text("status").notNull().default("published"), // 'draft' | 'scheduled' | 'published'
    targetPreferenceKey: text("target_preference_key").notNull().default("websiteUpdates"),
    publishedAt: timestamp("published_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("announcements_status_idx").on(table.status)]
);

export const notificationDeliveries = pgTable(
  "notification_deliveries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    announcementId: uuid("announcement_id").references(() => announcements.id, {
      onDelete: "cascade",
    }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    channel: text("channel").notNull().default("email"), // 'email' | 'in_app'
    status: text("status").notNull().default("queued"), // 'queued' | 'sent' | 'skipped_unverified' | 'skipped_preference' | 'failed'
    reason: text("reason").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("deliveries_announcement_idx").on(table.announcementId)]
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    targetType: text("target_type").notNull(),
    targetId: text("target_id").notNull().default(""),
    details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("audit_logs_created_idx").on(table.createdAt)]
);

export const authEvents = pgTable(
  "auth_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    provider: text("provider").notNull(),
    outcome: text("outcome").notNull(), // 'success' | 'failed'
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("auth_events_created_idx").on(table.createdAt)]
);

export const contactSubmissions = pgTable("contact_submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const companionMessages = pgTable(
  "companion_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: text("session_id").notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    characterId: text("character_id").notNull().default("volt"),
    sender: text("sender").notNull(), // 'user' | 'character' | 'system'
    intent: text("intent").notNull().default("conversation"),
    content: text("content").notNull(),
    matchedItems: jsonb("matched_items")
      .$type<
        {
          id: string;
          title: string;
          category: string;
          summary: string;
          href: string;
          actionType: "scroll" | "modal_brand" | "modal_profile" | "modal_updates" | "document";
        }[]
      >()
      .notNull()
      .default([]),
    transferStatus: text("transfer_status").notNull().default("delivered"), // 'delivered' | 'delayed' | 'error' | 'busy'
    latencyMs: integer("latency_ms").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("companion_session_created_idx").on(table.sessionId, table.createdAt),
    index("companion_user_idx").on(table.userId),
  ]
);

export const companionDocuments = pgTable(
  "companion_documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: text("session_id").notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    fileName: text("file_name").notNull(),
    mimeType: text("mime_type").notNull().default("text/plain"),
    sizeBytes: integer("size_bytes").notNull().default(0),
    summary: text("summary").notNull().default(""),
    extractedText: text("extracted_text").notNull().default(""),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("companion_docs_session_idx").on(table.sessionId, table.createdAt),
    index("companion_docs_user_idx").on(table.userId),
  ]
);

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles, {
    fields: [users.id],
    references: [userProfiles.userId],
  }),
  authPreference: one(authPreferences, {
    fields: [users.id],
    references: [authPreferences.userId],
  }),
  notificationPreference: one(notificationPreferences, {
    fields: [users.id],
    references: [notificationPreferences.userId],
  }),
  feedbackSubmissions: many(feedbackSubmissions),
}));

export const feedbackRelations = relations(feedbackSubmissions, ({ one, many }) => ({
  author: one(users, {
    fields: [feedbackSubmissions.userId],
    references: [users.id],
  }),
  responses: many(feedbackResponses),
}));

export const feedbackResponsesRelations = relations(feedbackResponses, ({ one }) => ({
  feedback: one(feedbackSubmissions, {
    fields: [feedbackResponses.feedbackId],
    references: [feedbackSubmissions.id],
  }),
  responder: one(users, {
    fields: [feedbackResponses.responderId],
    references: [users.id],
  }),
}));

export const issueRelations = relations(issueRecords, ({ many }) => ({
  history: many(issueHistory),
}));

export const issueHistoryRelations = relations(issueHistory, ({ one }) => ({
  issue: one(issueRecords, {
    fields: [issueHistory.issueId],
    references: [issueRecords.id],
  }),
}));
