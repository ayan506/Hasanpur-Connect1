import { Router } from "express";
import { db } from "@workspace/db";
import { webdevEnquiriesTable } from "@workspace/db";
import { SubmitWebDevEnquiryBody } from "@workspace/api-zod";

const router = Router();

router.get("/", async (_req, res) => {
  const rows = await db.select().from(webdevEnquiriesTable).orderBy(webdevEnquiriesTable.createdAt);
  return res.json(rows.map((r) => ({ ...r, createdAt: r.createdAt?.toISOString() })));
});

router.post("/", async (req, res) => {
  const parsed = SubmitWebDevEnquiryBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });
  const [enquiry] = await db.insert(webdevEnquiriesTable).values(parsed.data).returning();
  return res.status(201).json({ ...enquiry, createdAt: enquiry.createdAt?.toISOString() });
});

export default router;
