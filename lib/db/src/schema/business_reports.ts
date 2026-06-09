import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { businessesTable } from "./businesses";

export const businessReportsTable = pgTable("business_reports", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => businessesTable.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
  description: text("description"),
  reporterName: text("reporter_name"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
