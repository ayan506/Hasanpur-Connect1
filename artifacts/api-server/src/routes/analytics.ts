import { Router } from "express";
import { db } from "@workspace/db";
import {
  analyticsEventsTable, businessesTable, reviewsTable, enquiriesTable,
  productsTable, blogPostsTable, categoriesTable,
} from "@workspace/db";
import { eq, and, sql, desc } from "drizzle-orm";
import { TrackEventBody, GetBusinessAnalyticsParams } from "@workspace/api-zod";
import { checkViewMilestones } from "../email/milestones";

const router = Router();

router.post("/track", async (req, res) => {
  const parsed = TrackEventBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });
  await db.insert(analyticsEventsTable).values({
    eventType: parsed.data.eventType,
    entityId: parsed.data.entityId ?? null,
    entityType: parsed.data.entityType ?? null,
    metadataJson: parsed.data.metadata ? JSON.stringify(parsed.data.metadata) : null,
  });
  // increment counters on business
  if (parsed.data.entityType === "business" && parsed.data.entityId) {
    if (parsed.data.eventType === "view") {
      await db.update(businessesTable)
        .set({ viewCount: sql`${businessesTable.viewCount} + 1` })
        .where(eq(businessesTable.id, parsed.data.entityId));
      // Milestone — 100 views, 500 views
      checkViewMilestones(Number(parsed.data.entityId)).catch(() => {});
    }
  }
  return res.status(201).json({ ok: true });
});

router.get("/summary", async (_req, res) => {
  const [{ total: totalBusinesses }] = await db.select({ total: sql<number>`count(*)::int` }).from(businessesTable);
  const [{ total: premiumBusinesses }] = await db.select({ total: sql<number>`count(*)::int` }).from(businessesTable).where(eq(businessesTable.isPremium, true));
  const [{ total: verifiedBusinesses }] = await db.select({ total: sql<number>`count(*)::int` }).from(businessesTable).where(eq(businessesTable.isVerified, true));
  const [{ total: pendingBusinesses }] = await db.select({ total: sql<number>`count(*)::int` }).from(businessesTable).where(eq(businessesTable.status, "pending"));
  const [{ total: totalReviews }] = await db.select({ total: sql<number>`count(*)::int` }).from(reviewsTable);
  const [{ total: totalEnquiries }] = await db.select({ total: sql<number>`count(*)::int` }).from(enquiriesTable);
  const [{ total: totalProducts }] = await db.select({ total: sql<number>`count(*)::int` }).from(productsTable);
  const [{ total: totalBlogPosts }] = await db.select({ total: sql<number>`count(*)::int` }).from(blogPostsTable);

  const catStats = await db.select({
    categoryId: businessesTable.categoryId,
    count: sql<number>`count(*)::int`,
  }).from(businessesTable).where(eq(businessesTable.status, "approved")).groupBy(businessesTable.categoryId).orderBy(sql`count(*) desc`).limit(5);
  const cats = await db.select().from(categoriesTable);
  const catMap = new Map(cats.map((c) => [c.id, c.name]));
  const topCategories = catStats.map((s) => ({ categoryId: s.categoryId, categoryName: catMap.get(s.categoryId) ?? "", count: s.count }));

  const mostViewed = await db.select().from(businessesTable).where(eq(businessesTable.status, "approved")).orderBy(desc(businessesTable.viewCount)).limit(5);

  const recentEvents = await db.select().from(analyticsEventsTable).orderBy(desc(analyticsEventsTable.createdAt)).limit(10);

  // daily visits for last 7 days
  const dailyVisits = await db.execute(sql`
    SELECT DATE(created_at) as date, count(*)::int as count
    FROM analytics_events
    WHERE event_type = 'page_view' AND created_at >= NOW() - INTERVAL '7 days'
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `);

  const [{ total: totalViews }] = await db.select({ total: sql<number>`coalesce(sum(view_count),0)::int` }).from(businessesTable);
  const [{ total: totalViewEvents }] = await db.select({ total: sql<number>`count(*)::int` }).from(analyticsEventsTable);

  return res.json({
    totalBusinesses, premiumBusinesses, verifiedBusinesses, pendingBusinesses,
    totalViews, totalViewEvents,
    totalReviews, totalEnquiries, totalProducts, totalBlogPosts,
    topCategories,
    mostViewedBusinesses: mostViewed.map((b) => ({
      id: b.id, name: b.name, slug: b.slug, categoryId: b.categoryId, categoryName: catMap.get(b.categoryId) ?? "",
      status: b.status, isPremium: b.isPremium, isVerified: b.isVerified,
      viewCount: b.viewCount, reviewCount: 0, averageRating: null,
      createdAt: b.createdAt?.toISOString(),
    })),
    recentActivity: recentEvents.map((e) => ({
      type: e.eventType,
      message: `${e.eventType} on ${e.entityType ?? "platform"}`,
      createdAt: e.createdAt?.toISOString(),
    })),
    dailyVisits: (dailyVisits.rows as any[]).map((r) => ({ date: r.date, count: r.count })),
  });
});

router.get("/business/:id", async (req, res) => {
  const p = GetBusinessAnalyticsParams.safeParse(req.params);
  if (!p.success) return res.status(400).json({ error: "Invalid" });
  const id = p.data.id;
  const [b] = await db.select().from(businessesTable).where(eq(businessesTable.id, id));
  if (!b) return res.status(404).json({ error: "Not found" });
  const reviews = await db.select({ rating: reviewsTable.rating }).from(reviewsTable).where(and(eq(reviewsTable.businessId, id), eq(reviewsTable.status, "approved")));
  const [{ total: enquiryCount }] = await db.select({ total: sql<number>`count(*)::int` }).from(enquiriesTable).where(eq(enquiriesTable.businessId, id));
  const [{ total: productViews }] = await db.select({ total: sql<number>`coalesce(sum(view_count),0)::int` }).from(productsTable).where(eq(productsTable.businessId, id));

  const events = await db.select({ eventType: analyticsEventsTable.eventType, total: sql<number>`count(*)::int` })
    .from(analyticsEventsTable)
    .where(and(eq(analyticsEventsTable.entityId, id), eq(analyticsEventsTable.entityType, "business")))
    .groupBy(analyticsEventsTable.eventType);
  const eventMap = new Map(events.map((e) => [e.eventType, e.total]));
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;

  return res.json({
    businessId: id,
    profileViews: b.viewCount,
    whatsappClicks: eventMap.get("whatsapp_click") ?? 0,
    callClicks: eventMap.get("call_click") ?? 0,
    websiteClicks: eventMap.get("website_click") ?? 0,
    enquiryCount,
    reviewCount: reviews.length,
    productViews,
    averageRating: avgRating,
  });
});

export default router;
