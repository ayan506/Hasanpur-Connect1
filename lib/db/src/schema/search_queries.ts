import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const searchQueriesTable = pgTable("search_queries", {
  id: serial("id").primaryKey(),
  query: text("query").notNull(),
  resultsCount: integer("results_count").notNull().default(0),
  sessionId: text("session_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
