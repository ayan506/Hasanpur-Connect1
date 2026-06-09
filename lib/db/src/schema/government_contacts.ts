import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const governmentContactsTable = pgTable("government_contacts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  designation: text("designation").notNull(),
  phone: text("phone").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGovernmentContactSchema = createInsertSchema(governmentContactsTable).omit({ id: true, createdAt: true });
export type InsertGovernmentContact = z.infer<typeof insertGovernmentContactSchema>;
export type GovernmentContact = typeof governmentContactsTable.$inferSelect;
