import { Router } from "express";
import { db } from "@workspace/db";
import { leadsTable, leadAssignmentsTable, businessesTable, categoriesTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import { requireAdminAuth } from "../middlewares/adminAuth";

const router = Router();

router.post("/", async (req, res) => {
  const { serviceRequest, categoryId, customerName, customerPhone } = req.body;
  if (!serviceRequest || !customerName || !customerPhone) {
    return res.status(400).json({ error: "serviceRequest, customerName, customerPhone required" });
  }
  const [lead] = await db.insert(leadsTable).values({
    serviceRequest, categoryId: categoryId ? Number(categoryId) : null, customerName, customerPhone,
  }).returning();

  // Auto-assign to all approved businesses in that category
  if (categoryId) {
    const businesses = await db.select({ id: businessesTable.id })
      .from(businessesTable)
      .where(and(eq(businessesTable.status, "approved"), eq(businessesTable.categoryId, Number(categoryId))));
    if (businesses.length > 0) {
      await db.insert(leadAssignmentsTable).values(
        businesses.map((b) => ({ leadId: lead.id, businessId: b.id }))
      );
    }
  }

  return res.status(201).json({ ...lead, createdAt: lead.createdAt?.toISOString() });
});

router.get("/", requireAdminAuth, async (_req, res) => {
  const leads = await db.select().from(leadsTable).orderBy(desc(leadsTable.createdAt));
  const cats = await db.select().from(categoriesTable);
  const catMap = new Map(cats.map((c) => [c.id, c.name]));
  return res.json(leads.map((l) => ({
    ...l, categoryName: l.categoryId ? catMap.get(l.categoryId) ?? null : null,
    createdAt: l.createdAt?.toISOString(),
  })));
});

router.get("/for-business/:businessId", async (req, res) => {
  const assignments = await db.select().from(leadAssignmentsTable)
    .where(eq(leadAssignmentsTable.businessId, Number(req.params.businessId)))
    .orderBy(desc(leadAssignmentsTable.createdAt));
  const leadIds = assignments.map((a) => a.leadId);
  if (leadIds.length === 0) return res.json([]);
  const leads = await db.select().from(leadsTable);
  const leadMap = new Map(leads.map((l) => [l.id, l]));
  const cats = await db.select().from(categoriesTable);
  const catMap = new Map(cats.map((c) => [c.id, c.name]));
  return res.json(assignments.map((a) => {
    const lead = leadMap.get(a.leadId);
    return {
      ...a, lead: lead ? {
        ...lead, categoryName: lead?.categoryId ? catMap.get(lead.categoryId) ?? null : null,
        createdAt: lead?.createdAt?.toISOString(),
      } : null,
      createdAt: a.createdAt?.toISOString(), respondedAt: a.respondedAt?.toISOString(),
    };
  }));
});

router.patch("/assignments/:id/respond", async (req, res) => {
  const { status } = req.body;
  if (!["accepted", "rejected"].includes(status)) return res.status(400).json({ error: "status must be accepted or rejected" });
  const [assignment] = await db.update(leadAssignmentsTable)
    .set({ status, respondedAt: new Date() })
    .where(eq(leadAssignmentsTable.id, Number(req.params.id)))
    .returning();
  if (!assignment) return res.status(404).json({ error: "Not found" });
  return res.json({ ...assignment, createdAt: assignment.createdAt?.toISOString(), respondedAt: assignment.respondedAt?.toISOString() });
});

export default router;
