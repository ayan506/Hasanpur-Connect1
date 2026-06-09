import { Router } from "express";
import { db } from "@workspace/db";
import { businessesTable, categoriesTable, reviewsTable, productsTable } from "@workspace/db";
import { eq, sql, and, ilike, or, desc } from "drizzle-orm";
import { sendEmail } from "../email/send-email";
import { checkApprovalMilestone } from "../email/milestones";
import {
  CreateBusinessBody,
  UpdateBusinessBody,
  UpdateBusinessParams,
  UpdateBusinessStatusBody,
  UpdateBusinessStatusParams,
  DeleteBusinessParams,
  GetBusinessParams,
  ListBusinessesQueryParams,
} from "@workspace/api-zod";

const router = Router();

function buildBusinessSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function enrichBusiness(b: typeof businessesTable.$inferSelect, catName?: string) {
  const cat = catName ?? (await db.select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.id, b.categoryId)))[0]?.name ?? "";
  const reviews = await db.select({ rating: reviewsTable.rating }).from(reviewsTable).where(and(eq(reviewsTable.businessId, b.id), eq(reviewsTable.status, "approved")));
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
  return {
    id: b.id, name: b.name, slug: b.slug, categoryId: b.categoryId, categoryName: cat,
    description: b.description, address: b.address, landmark: b.landmark, pinCode: b.pinCode,
    phone: b.phone, alternatePhone: b.alternatePhone, whatsapp: b.whatsapp,
    email: b.email, website: b.website, logo: b.logo, coverImage: b.coverImage,
    status: b.status, isPremium: b.isPremium, isVerified: b.isVerified, isFeatured: b.isFeatured,
    establishmentYear: b.establishmentYear,
    averageRating: avgRating, reviewCount: reviews.length, viewCount: b.viewCount,
    createdAt: b.createdAt?.toISOString(),
  };
}

router.get("/featured", async (_req, res) => {
  const approved = eq(businessesTable.status, "approved");
  const featured = await db.select().from(businessesTable).where(and(approved, eq(businessesTable.isFeatured, true))).limit(8);
  const premium = await db.select().from(businessesTable).where(and(approved, eq(businessesTable.isPremium, true))).limit(8);
  const verified = await db.select().from(businessesTable).where(and(approved, eq(businessesTable.isVerified, true))).limit(8);
  const recent = await db.select().from(businessesTable).where(approved).orderBy(desc(businessesTable.createdAt)).limit(8);
  const popular = await db.select().from(businessesTable).where(approved).orderBy(desc(businessesTable.viewCount)).limit(8);
  const cats = await db.select().from(categoriesTable);
  const catMap = new Map(cats.map((c) => [c.id, c.name]));
  const enrich = (list: typeof businessesTable.$inferSelect[]) =>
    Promise.all(list.map((b) => enrichBusiness(b, catMap.get(b.categoryId))));
  return res.json({
    featured: await enrich(featured.length > 0 ? featured : premium.slice(0, 4)),
    premium: await enrich(premium),
    verified: await enrich(verified),
    recent: await enrich(recent),
    popular: await enrich(popular),
  });
});

router.get("/", async (req, res) => {
  const parsed = ListBusinessesQueryParams.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: "Invalid query" });
  const { category, status, premium, verified, q, page = 1, limit = 20, ownerEmail } = parsed.data as any;
  const conditions = [];
  if (status === "all") { /* no status filter */ }
  else if (status) conditions.push(eq(businessesTable.status, status));
  else conditions.push(eq(businessesTable.status, "approved"));
  if (ownerEmail) conditions.push(eq(businessesTable.ownerEmail, ownerEmail));
  if (premium === "true") conditions.push(eq(businessesTable.isPremium, true));
  if (verified === "true") conditions.push(eq(businessesTable.isVerified, true));
  if (q) conditions.push(or(ilike(businessesTable.name, `%${q}%`), ilike(businessesTable.description, `%${q}%`))!);
  if (category) {
    const cat = await db.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, category)).limit(1);
    if (cat[0]) conditions.push(eq(businessesTable.categoryId, cat[0].id));
  }
  const where = conditions.length > 0 ? and(...conditions as any) : undefined;
  const offset = ((page ?? 1) - 1) * (limit ?? 20);
  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(businessesTable).where(where);
  const rows = await db.select().from(businessesTable).where(where)
    .orderBy(desc(businessesTable.isFeatured), desc(businessesTable.isPremium), desc(businessesTable.isVerified), desc(businessesTable.createdAt))
    .limit(limit ?? 20).offset(offset);
  const cats = await db.select().from(categoriesTable);
  const catMap = new Map(cats.map((c) => [c.id, c.name]));
  const businesses = await Promise.all(rows.map((b) => enrichBusiness(b, catMap.get(b.categoryId))));
  return res.json({ businesses, total, page: page ?? 1, limit: limit ?? 20 });
});

router.get("/:slug", async (req, res) => {
  const p = GetBusinessParams.safeParse(req.params);
  if (!p.success) return res.status(400).json({ error: "Invalid" });
  const [b] = await db.select().from(businessesTable).where(eq(businessesTable.slug, p.data.slug));
  if (!b) return res.status(404).json({ error: "Not found" });
  await db.update(businessesTable).set({ viewCount: sql`${businessesTable.viewCount} + 1` }).where(eq(businessesTable.id, b.id));
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, b.categoryId));
  const reviews = await db.select().from(reviewsTable).where(and(eq(reviewsTable.businessId, b.id), eq(reviewsTable.status, "approved"))).orderBy(desc(reviewsTable.createdAt));
  const products = await db.select().from(productsTable).where(and(eq(productsTable.businessId, b.id), eq(productsTable.isActive, true)));
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
  return res.json({
    id: b.id, name: b.name, slug: b.slug, categoryId: b.categoryId, categoryName: cat?.name ?? "",
    description: b.description, address: b.address, landmark: b.landmark, pinCode: b.pinCode,
    latitude: b.latitude, longitude: b.longitude,
    phone: b.phone, alternatePhone: b.alternatePhone, whatsapp: b.whatsapp,
    email: b.email, website: b.website, mapEmbed: b.mapEmbed,
    socialLinks: b.socialLinksJson ? JSON.parse(b.socialLinksJson) : null,
    businessHours: b.businessHoursJson ? JSON.parse(b.businessHoursJson) : null,
    logo: b.logo, coverImage: b.coverImage,
    ownerName: b.ownerName, ownerPhone: b.ownerPhone, ownerEmail: b.ownerEmail,
    gallery: b.galleryJson ? JSON.parse(b.galleryJson) : [],
    services: b.servicesJson ? JSON.parse(b.servicesJson) : [],
    faqs: b.faqsJson ? JSON.parse(b.faqsJson) : [],
    status: b.status, isPremium: b.isPremium, isVerified: b.isVerified, isFeatured: b.isFeatured,
    establishmentYear: b.establishmentYear, gstNumber: b.gstNumber, panNumber: b.panNumber,
    averageRating: avgRating, reviewCount: reviews.length, viewCount: b.viewCount + 1,
    products: products.map((p) => ({ ...p, createdAt: p.createdAt?.toISOString() })),
    reviews: reviews.map((r) => ({ ...r, businessName: b.name, createdAt: r.createdAt?.toISOString() })),
    createdAt: b.createdAt?.toISOString(),
  });
});

router.post("/", async (req, res) => {
  const parsed = CreateBusinessBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error });
  const d = parsed.data;
  let slug = buildBusinessSlug(d.name);
  const existing = await db.select({ slug: businessesTable.slug }).from(businessesTable).where(ilike(businessesTable.slug, `${slug}%`));
  if (existing.length > 0) slug = `${slug}-${Date.now()}`;
  const [biz] = await db.insert(businessesTable).values({
    name: d.name, slug, categoryId: d.categoryId, description: d.description,
    address: d.address, landmark: d.landmark, pinCode: d.pinCode,
    latitude: d.latitude, longitude: d.longitude,
    phone: d.phone, alternatePhone: d.alternatePhone, whatsapp: d.whatsapp,
    email: d.email, website: d.website, mapEmbed: d.mapEmbed,
    logo: d.logo, coverImage: d.coverImage,
    ownerName: d.ownerName, ownerPhone: d.ownerPhone, ownerEmail: d.ownerEmail,
    ownerId: d.ownerEmail ?? null,
    establishmentYear: d.establishmentYear, gstNumber: d.gstNumber, panNumber: d.panNumber,
    socialLinksJson: d.socialLinks ? JSON.stringify(d.socialLinks) : null,
    businessHoursJson: d.businessHours ? JSON.stringify(d.businessHours) : null,
    galleryJson: d.gallery ? JSON.stringify(d.gallery) : null,
    servicesJson: d.services ? JSON.stringify(d.services) : null,
    faqsJson: d.faqs ? JSON.stringify(d.faqs) : null,
    status: "pending",
  }).returning();

  // Email #2 — New listing submitted → admin
  if (process.env.ADMIN_EMAIL) {
    const siteUrl = process.env.SITE_URL ?? "";
    sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: `New listing pending: ${biz.name}`,
      html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
        <h2 style="color:#ea5c29">New Listing Pending Review</h2>
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:8px;font-weight:600;border:1px solid #e5e7eb">Business Name</td><td style="padding:8px;border:1px solid #e5e7eb">${biz.name}</td></tr>
          <tr><td style="padding:8px;font-weight:600;border:1px solid #e5e7eb">Owner Email</td><td style="padding:8px;border:1px solid #e5e7eb">${biz.ownerEmail ?? "N/A"}</td></tr>
          <tr><td style="padding:8px;font-weight:600;border:1px solid #e5e7eb">Phone</td><td style="padding:8px;border:1px solid #e5e7eb">${biz.phone ?? "N/A"}</td></tr>
          <tr><td style="padding:8px;font-weight:600;border:1px solid #e5e7eb">Status</td><td style="padding:8px;border:1px solid #e5e7eb">Pending</td></tr>
        </table>
        <p style="margin-top:16px"><a href="${siteUrl}/admin" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">Review in Admin Panel →</a></p>
      </div>`,
    }).catch(() => {});
  }

  return res.status(201).json(await enrichBusiness(biz));
});

router.put("/:id", async (req, res) => {
  const p = UpdateBusinessParams.safeParse(req.params);
  const body = UpdateBusinessBody.safeParse(req.body);
  if (!p.success || !body.success) return res.status(400).json({ error: "Invalid input" });
  const d = body.data;
  const updates: Partial<typeof businessesTable.$inferInsert> = {};
  if (d.name) { updates.name = d.name; updates.slug = buildBusinessSlug(d.name); }
  if (d.categoryId) updates.categoryId = d.categoryId;
  if (d.description !== undefined) updates.description = d.description;
  if (d.address !== undefined) updates.address = d.address;
  if (d.landmark !== undefined) updates.landmark = d.landmark;
  if (d.pinCode !== undefined) updates.pinCode = d.pinCode;
  if (d.latitude !== undefined) updates.latitude = d.latitude;
  if (d.longitude !== undefined) updates.longitude = d.longitude;
  if (d.phone !== undefined) updates.phone = d.phone;
  if (d.alternatePhone !== undefined) updates.alternatePhone = d.alternatePhone;
  if (d.whatsapp !== undefined) updates.whatsapp = d.whatsapp;
  if (d.email !== undefined) updates.email = d.email;
  if (d.website !== undefined) updates.website = d.website;
  if (d.mapEmbed !== undefined) updates.mapEmbed = d.mapEmbed;
  if (d.logo !== undefined) updates.logo = d.logo;
  if (d.coverImage !== undefined) updates.coverImage = d.coverImage;
  if (d.ownerName !== undefined) updates.ownerName = d.ownerName;
  if (d.ownerPhone !== undefined) updates.ownerPhone = d.ownerPhone;
  if (d.ownerEmail !== undefined) updates.ownerEmail = d.ownerEmail;
  if (d.establishmentYear !== undefined) updates.establishmentYear = d.establishmentYear;
  if (d.gstNumber !== undefined) updates.gstNumber = d.gstNumber;
  if (d.panNumber !== undefined) updates.panNumber = d.panNumber;
  if (d.socialLinks !== undefined) updates.socialLinksJson = JSON.stringify(d.socialLinks);
  if (d.businessHours !== undefined) updates.businessHoursJson = JSON.stringify(d.businessHours);
  if (d.gallery !== undefined) updates.galleryJson = JSON.stringify(d.gallery);
  if (d.services !== undefined) updates.servicesJson = JSON.stringify(d.services);
  if (d.faqs !== undefined) updates.faqsJson = JSON.stringify(d.faqs);
  const [biz] = await db.update(businessesTable).set(updates).where(eq(businessesTable.id, p.data.id)).returning();
  if (!biz) return res.status(404).json({ error: "Not found" });
  return res.json(await enrichBusiness(biz));
});

router.patch("/:id/status", async (req, res) => {
  const p = UpdateBusinessStatusParams.safeParse(req.params);
  const body = UpdateBusinessStatusBody.safeParse(req.body);
  if (!p.success || !body.success) return res.status(400).json({ error: "Invalid input" });
  const updates: Partial<typeof businessesTable.$inferInsert> = { status: body.data.status };
  if (body.data.isPremium !== undefined) updates.isPremium = body.data.isPremium;
  if (body.data.isVerified !== undefined) updates.isVerified = body.data.isVerified;
  if (body.data.isFeatured !== undefined) updates.isFeatured = body.data.isFeatured;
  if (body.data.premiumExpiresAt !== undefined) updates.premiumExpiresAt = body.data.premiumExpiresAt ? new Date(body.data.premiumExpiresAt) : null;
  const [biz] = await db.update(businessesTable).set(updates).where(eq(businessesTable.id, p.data.id)).returning();
  if (!biz) return res.status(404).json({ error: "Not found" });

  const siteUrl = process.env.SITE_URL ?? "";
  const listingUrl = `${siteUrl}/business/${biz.slug}`;
  const dashboardUrl = `${siteUrl}/dashboard`;
  const ownerEmail = biz.ownerEmail;

  if (ownerEmail) {
    if (body.data.status === "approved") {
      // Email #3 — Listing approved → owner
      sendEmail({
        to: ownerEmail,
        subject: `🎉 Your listing is live on Hasanpur Connect!`,
        html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <h2 style="color:#ea5c29">🎉 Congratulations! Your listing is now live!</h2>
          <p>Your business <strong>${biz.name}</strong> has been approved and is now visible to everyone on Hasanpur Connect.</p>
          <p><a href="${listingUrl}" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">View Your Listing →</a></p>
          <p style="margin-top:12px"><a href="${dashboardUrl}" style="color:#ea5c29">Go to Dashboard</a></p>
          <p style="color:#6b7280;font-size:13px;margin-top:20px">Share this with your customers and ask them to leave a review!</p>
        </div>`,
      }).catch(() => {});
      // Milestone #1 — first_approved
      checkApprovalMilestone(biz.id).catch(() => {});

    } else if (body.data.status === "rejected") {
      // Email #4 — Listing rejected → owner
      const reason = (body.data as any).reason ?? "Please review our listing guidelines and resubmit.";
      sendEmail({
        to: ownerEmail,
        subject: `Your listing needs changes`,
        html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <h2 style="color:#dc2626">Your Listing Needs Changes</h2>
          <p>We reviewed <strong>${biz.name}</strong> and could not approve it at this time.</p>
          <p><strong>Reason:</strong> ${reason}</p>
          <p>Please update your listing and resubmit for review.</p>
          <p><a href="${dashboardUrl}" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">Go to Dashboard →</a></p>
          <p style="color:#6b7280;font-size:13px;margin-top:20px">Need help? Contact us at ${siteUrl}/contact</p>
        </div>`,
      }).catch(() => {});

    } else if (body.data.status === "suspended") {
      // Email #5 — Listing suspended → owner
      const reason = (body.data as any).reason ?? "Your listing has been suspended for violating our terms.";
      sendEmail({
        to: ownerEmail,
        subject: `⚠️ Your listing has been suspended`,
        html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <h2 style="color:#d97706">⚠️ Your Listing Has Been Suspended</h2>
          <p>Your business <strong>${biz.name}</strong> has been suspended on Hasanpur Connect.</p>
          <p><strong>Reason:</strong> ${reason}</p>
          <p>If you believe this is a mistake, please contact our admin team.</p>
          <p><a href="${siteUrl}/contact" style="background:#ea5c29;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600">Contact Admin →</a></p>
        </div>`,
      }).catch(() => {});
    }
  }

  return res.json(await enrichBusiness(biz));
});

router.delete("/:id", async (req, res) => {
  const p = DeleteBusinessParams.safeParse(req.params);
  if (!p.success) return res.status(400).json({ error: "Invalid" });
  await db.delete(businessesTable).where(eq(businessesTable.id, p.data.id));
  return res.status(204).send();
});

export default router;
