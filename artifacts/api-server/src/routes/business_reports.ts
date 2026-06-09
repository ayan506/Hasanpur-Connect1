import { Router } from "express";
import { db } from "@workspace/db";
import { businessReportsTable, businessesTable } from "@workspace/db";
import { eq, sql, desc } from "drizzle-orm";
import { requireAdminAuth } from "../middlewares/adminAuth";

const router = Router();

router.post("/", async (req, res) => {
  const { businessId, reason, description, reporterName } = req.body;
  if (!businessId || !reason) return res.status(400).json({ error: "businessId and reason required" });
  const [report] = await db.insert(businessReportsTable).values({
    businessId: Number(businessId),
    reason,
    description: description || null,
    reporterName: reporterName || null,
  }).returning();
  return res.status(201).json({ ...report, createdAt: report.createdAt?.toISOString() });
});

router.get("/", requireAdminAuth, async (_req, res) => {
  const reports = await db.select().from(businessReportsTable)
    .orderBy(desc(businessReportsTable.createdAt));
  const bizIds = [...new Set(reports.map((r) => r.businessId))];
  const businesses = bizIds.length > 0
    ? await db.select({ id: businessesTable.id, name: businessesTable.name, slug: businessesTable.slug }).from(businessesTable)
    : [];
  const bizMap = new Map(businesses.map((b) => [b.id, { name: b.name, slug: b.slug }]));

  const countsByBiz = await db
    .select({ businessId: businessReportsTable.businessId, count: sql<number>`count(*)::int` })
    .from(businessReportsTable)
    .groupBy(businessReportsTable.businessId);
  const countMap = new Map(countsByBiz.map((c) => [c.businessId, c.count]));

  return res.json(reports.map((r) => ({
    ...r,
    businessName: bizMap.get(r.businessId)?.name ?? null,
    businessSlug: bizMap.get(r.businessId)?.slug ?? null,
    totalReportsForBusiness: countMap.get(r.businessId) ?? 0,
    createdAt: r.createdAt?.toISOString(),
  })));
});

router.patch("/:id/status", requireAdminAuth, async (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: "status required" });
  const [report] = await db.update(businessReportsTable)
    .set({ status })
    .where(eq(businessReportsTable.id, Number(req.params.id)))
    .returning();
  if (!report) return res.status(404).json({ error: "Not found" });
  return res.json({ ...report, createdAt: report.createdAt?.toISOString() });
});

export default router;
