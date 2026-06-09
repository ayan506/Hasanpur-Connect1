import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const communityPartnersTable = pgTable("community_partners", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  about: text("about"),
  photoUrl: text("photo_url"),
  badge: text("badge"),
  socialLinksJson: text("social_links_json"),
  totalReferrals: integer("total_referrals").notNull().default(0),
  totalVisitorsSent: integer("total_visitors_sent").notNull().default(0),
  joinedSince: timestamp("joined_since", { withTimezone: true }),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCommunityPartnerSchema = createInsertSchema(communityPartnersTable).omit({ id: true, createdAt: true });
export type InsertCommunityPartner = z.infer<typeof insertCommunityPartnerSchema>;
export type CommunityPartner = typeof communityPartnersTable.$inferSelect;
