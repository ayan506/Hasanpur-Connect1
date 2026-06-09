import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const businessEditHistoryTable = pgTable("business_edit_history", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").notNull(),
  changedBy: text("changed_by"),
  fieldsChanged: jsonb("fields_changed"),
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBusinessEditHistorySchema = createInsertSchema(businessEditHistoryTable).omit({ id: true, createdAt: true });
export type InsertBusinessEditHistory = z.infer<typeof insertBusinessEditHistorySchema>;
export type BusinessEditHistory = typeof businessEditHistoryTable.$inferSelect;
