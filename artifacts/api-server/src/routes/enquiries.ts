import { Router } from "express";
import { db } from "@workspace/db";
import { enquiriesTable, businessesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { SubmitEnquiryBody, ListEnquiriesQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListEnquiriesQueryParams.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: "Invalid query" });
  const where = parsed.data.businessId ? eq(enquiriesTable.businessId, parsed.data.businessId) : undefined;
  const rows = await db.select().from(enquiriesTable).where(where).orderBy(enquiriesTable.createdAt);
  const bizIds = [...new Set(rows.map((r) => r.businessId))];
  const businesses = bizIds.length > 0 ? await db.select({ id: businessesTable.id, name: businessesTable.name }).from(businessesTable) : [];
  const bizMap = new Map(businesses.map((b) => [b.id, b.name]));
  return res.json(rows.map((r) => ({ ...r, businessName: bizMap.get(r.businessId) ?? null, createdAt: r.createdAt?.toISOString() })));
});

router.post("/", async (req, res) => {
  const parsed = SubmitEnquiryBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });
  const [enquiry] = await db.insert(enquiriesTable).values(parsed.data).returning();
  return res.status(201).json({ ...enquiry, businessName: null, createdAt: enquiry.createdAt?.toISOString() });
});

export default router;
