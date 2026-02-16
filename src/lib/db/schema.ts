import { 
  pgTable, 
  serial, 
  varchar, 
  text, 
  timestamp, 
  integer, 
  boolean,
  jsonb,
  pgEnum
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Enums
export const agreementStatusEnum = pgEnum("agreement_status", ["pending", "signed", "expired"]);
export const signatureTypeEnum = pgEnum("signature_type", ["drawn", "typed", "uploaded"]);

// Clients table
export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 50 }),
  company: varchar("company", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

// Templates table
export const templates = pgTable("templates", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

// Agreements table
export const agreements = pgTable("agreements", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  templateId: integer("template_id").notNull().references(() => templates.id, { onDelete: "cascade" }),
  agreementContent: text("agreement_content").notNull(),
  status: agreementStatusEnum("status").default("pending").notNull(),
  uniqueToken: varchar("unique_token", { length: 255 }).notNull().unique(),
  sentDate: timestamp("sent_date", { mode: "date" }).defaultNow().notNull(),
  signedDate: timestamp("signed_date", { mode: "date" }),
  signatureData: text("signature_data"),
  signatureType: signatureTypeEnum("signature_type"),
  signatureFont: varchar("signature_font", { length: 100 }),
  signedPdfUrl: varchar("signed_pdf_url", { length: 500 }),
  expiresAt: timestamp("expires_at", { mode: "date" }),
  emailSubject: varchar("email_subject", { length: 500 }),
  emailBody: text("email_body"),
  additionalNotes: text("additional_notes"),
  signedIp: varchar("signed_ip", { length: 100 }),
  signedUserAgent: text("signed_user_agent"),
});

// Admin users table
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  name: varchar("name", { length: 255 }),
  avatar: varchar("avatar", { length: 500 }),
  companyName: varchar("company_name", { length: 255 }),
  companyLogo: varchar("company_logo", { length: 500 }),
  emailSignature: text("email_signature"),
  defaultEmailSubject: varchar("default_email_subject", { length: 500 }),
  defaultEmailBody: text("default_email_body"),
  notificationPreferences: jsonb("notification_preferences"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

// Activity logs table
export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entity_type", { length: 50 }).notNull(),
  entityId: integer("entity_id"),
  details: jsonb("details"),
  ipAddress: varchar("ip_address", { length: 100 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

// Relations
export const clientsRelations = relations(clients, ({ many }) => ({
  agreements: many(agreements),
}));

export const templatesRelations = relations(templates, ({ many }) => ({
  agreements: many(agreements),
}));

export const agreementsRelations = relations(agreements, ({ one }) => ({
  client: one(clients, {
    fields: [agreements.clientId],
    references: [clients.id],
  }),
  template: one(templates, {
    fields: [agreements.templateId],
    references: [templates.id],
  }),
}));

// Types
export type Client = typeof clients.$inferSelect;
export type NewClient = typeof clients.$inferInsert;

export type Template = typeof templates.$inferSelect;
export type NewTemplate = typeof templates.$inferInsert;

export type Agreement = typeof agreements.$inferSelect;
export type NewAgreement = typeof agreements.$inferInsert;

export type AdminUser = typeof adminUsers.$inferSelect;
export type NewAdminUser = typeof adminUsers.$inferInsert;

export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;
