import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const businessMilestonesTable = pgTable("business_milestones", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").notNull(),
  milestoneKey: text("milestone_key").notNull(),
  achievedAt: timestamp("achieved_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBusinessMilestoneSchema = createInsertSchema(businessMilestonesTable).omit({ id: true, achievedAt: true });
export type InsertBusinessMilestone = z.infer<typeof insertBusinessMilestoneSchema>;
export type BusinessMilestone = typeof businessMilestonesTable.$inferSelect;
