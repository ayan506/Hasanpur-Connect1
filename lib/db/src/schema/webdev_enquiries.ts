import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const webdevEnquiriesTable = pgTable("webdev_enquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  businessName: text("business_name"),
  businessType: text("business_type"),
  budget: text("budget"),
  message: text("message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertWebdevEnquirySchema = createInsertSchema(webdevEnquiriesTable).omit({ id: true, createdAt: true });
export type InsertWebdevEnquiry = z.infer<typeof insertWebdevEnquirySchema>;
export type WebdevEnquiry = typeof webdevEnquiriesTable.$inferSelect;
