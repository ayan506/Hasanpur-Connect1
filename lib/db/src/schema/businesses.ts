import { pgTable, text, serial, timestamp, boolean, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const businessesTable = pgTable("businesses", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id"),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  categoryId: integer("category_id").notNull(),
  description: text("description"),
  address: text("address"),
  landmark: text("landmark"),
  pinCode: text("pin_code"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  phone: text("phone"),
  alternatePhone: text("alternate_phone"),
  whatsapp: text("whatsapp"),
  email: text("email"),
  website: text("website"),
  mapEmbed: text("map_embed"),
  socialLinksJson: text("social_links_json"),
  businessHoursJson: text("business_hours_json"),
  logo: text("logo"),
  coverImage: text("cover_image"),
  galleryJson: text("gallery_json"),
  servicesJson: text("services_json"),
  faqsJson: text("faqs_json"),
  establishmentYear: text("establishment_year"),
  gstNumber: text("gst_number"),
  panNumber: text("pan_number"),
  ownerName: text("owner_name"),
  ownerPhone: text("owner_phone"),
  ownerEmail: text("owner_email"),
  status: text("status").notNull().default("pending"),
  isPremium: boolean("is_premium").notNull().default(false),
  isVerified: boolean("is_verified").notNull().default(false),
  isFeatured: boolean("is_featured").notNull().default(false),
  premiumExpiresAt: timestamp("premium_expires_at", { withTimezone: true }),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBusinessSchema = createInsertSchema(businessesTable).omit({ id: true, viewCount: true, createdAt: true, updatedAt: true });
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Business = typeof businessesTable.$inferSelect;
