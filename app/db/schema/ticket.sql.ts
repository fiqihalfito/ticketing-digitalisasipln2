import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgSequence,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { timestamps } from "../utils/column-helper";
import { authUsersTable } from "./auth.sql";
import { catalogHelpTopicsTable } from "./catalog.sql";
import { orgSubTeamsTable, orgTeamMembersTable, orgTeamsTable } from "./org.sql";

export const ticketNumberSeq = pgSequence("ticket_number_seq", {
  startWith: 1,
  increment: 1,
});

export const ticketStatusEnum = pgEnum("ticket_status", [
  "pending_approval",
  "open",
  "in_progress",
  "resolved",
  "closed",
  "rejected",
]);

export const ticketPriorityEnum = pgEnum("ticket_priority", [
  "low",
  "medium",
  "high",
]);

export const ticketsTable = pgTable(
  "tickets",
  {
    ticketId: uuid("ticket_id")
      .primaryKey()
      .default(sql`uuidv7()`),
    seqNumber: integer("seq_number").notNull().unique(),
    ticketNumber: text("ticket_number").notNull().unique(),
    orgTeamMemberId: uuid("org_team_member_id").references(
      () => orgTeamMembersTable.orgTeamMemberId
    ),
    requesterUserId: uuid("requester_user_id")
      .notNull()
      .references(() => authUsersTable.id),
    catalogHelpTopicId: uuid("catalog_help_topic_id")
      .notNull()
      .references(() => catalogHelpTopicsTable.catalogHelpTopicId),
    assignedTeamId: uuid("assigned_team_id")
      .notNull()
      .references(() => orgTeamsTable.orgTeamId),
    assignedSubTeamId: uuid("assigned_sub_team_id").references(
      () => orgSubTeamsTable.orgSubTeamId
    ),
    status: ticketStatusEnum("status").notNull().default("open"),
    priority: ticketPriorityEnum("priority").notNull().default("medium"),
    title: text("title").notNull(),
    description: jsonb("description").notNull(),
    approvedByUserId: uuid("approved_by_user_id").references(
      () => authUsersTable.id
    ),
    approvedAt: timestamp("approved_at", { precision: 6, withTimezone: true }),
    rejectionReason: text("rejection_reason"),
    resolvedAt: timestamp("resolved_at", { precision: 6, withTimezone: true }),
    closedAt: timestamp("closed_at", { precision: 6, withTimezone: true }),
    ...timestamps(),
  },
  (table) => [
    index("tickets_requesterUserId_idx").on(table.requesterUserId),
    index("tickets_assignedTeam_status_idx").on(
      table.assignedTeamId,
      table.assignedSubTeamId,
      table.status
    ),
    index("tickets_status_createdAt_idx").on(table.status, table.createdAt),
  ]
);

export const ticketAssignmentsTable = pgTable(
  "ticket_assignments",
  {
    ticketAssignmentId: uuid("ticket_assignment_id")
      .primaryKey()
      .default(sql`uuidv7()`),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => ticketsTable.ticketId, { onDelete: "cascade" }),
    assigneeMemberId: uuid("assignee_member_id")
      .notNull()
      .references(() => orgTeamMembersTable.orgTeamMemberId),
    assignedByUserId: uuid("assigned_by_user_id").references(
      () => authUsersTable.id
    ),
    ...timestamps(),
  },
  (table) => [
    uniqueIndex("ticketAssignments_ticket_member_uidx").on(
      table.ticketId,
      table.assigneeMemberId
    ),
    index("ticketAssignments_member_idx").on(table.assigneeMemberId),
  ]
);

export const ticketChatsTable = pgTable(
  "ticket_chats",
  {
    ticketChatId: uuid("ticket_chat_id")
      .primaryKey()
      .default(sql`uuidv7()`),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => ticketsTable.ticketId, { onDelete: "cascade" }),
    senderUserId: uuid("sender_user_id")
      .notNull()
      .references(() => authUsersTable.id),
    orgTeamMemberId: uuid("org_team_member_id").references(
      () => orgTeamMembersTable.orgTeamMemberId
    ),
    bodyChat: jsonb("body_chat").notNull(),
    isInternal: boolean("is_internal").default(false).notNull(),
    ...timestamps(),
  },
  (table) => [
    index("ticketChats_ticket_createdAt_idx").on(table.ticketId, table.createdAt),
  ]
);

export const ticketChatAttachmentsTable = pgTable(
  "ticket_chat_attachments",
  {
    ticketChatAttachmentId: uuid("ticket_chat_attachment_id")
      .primaryKey()
      .default(sql`uuidv7()`),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => ticketsTable.ticketId, { onDelete: "cascade" }),
    ticketChatId: uuid("ticket_chat_id").references(
      () => ticketChatsTable.ticketChatId,
      { onDelete: "cascade" }
    ),
    title: text("title").notNull(),
    urlFile: text("url_file").notNull(),
    mimeType: text("mime_type").notNull(),
    fileSize: integer("file_size").notNull(),
    uploadedByUserId: uuid("uploaded_by_user_id")
      .notNull()
      .references(() => authUsersTable.id),
    ...timestamps(),
  },
  (table) => [
    index("ticketChatAttachments_ticketId_idx").on(table.ticketId),
    index("ticketChatAttachments_chatId_idx").on(table.ticketChatId),
  ]
);

export const ticketActivitiesTable = pgTable(
  "ticket_activities",
  {
    ticketActivityId: uuid("ticket_activity_id")
      .primaryKey()
      .default(sql`uuidv7()`),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => ticketsTable.ticketId, { onDelete: "cascade" }),
    actorUserId: uuid("actor_user_id")
      .notNull()
      .references(() => authUsersTable.id),
    action: text("action").notNull(),
    detail: jsonb("detail").notNull(),
    createdAt: timestamp("created_at", { precision: 6, withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("ticketActivities_ticket_createdAt_idx").on(
      table.ticketId,
      table.createdAt
    ),
  ]
);

export const notificationsTable = pgTable(
  "notifications",
  {
    notificationId: uuid("notification_id")
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsersTable.id, { onDelete: "cascade" }),
    ticketId: uuid("ticket_id").references(() => ticketsTable.ticketId, {
      onDelete: "cascade",
    }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    message: text("message").notNull(),
    linkUrl: text("link_url").notNull(),
    isRead: boolean("is_read").default(false).notNull(),
    createdAt: timestamp("created_at", { precision: 6, withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("notifications_user_read_createdAt_idx").on(
      table.userId,
      table.isRead,
      table.createdAt
    ),
  ]
);
