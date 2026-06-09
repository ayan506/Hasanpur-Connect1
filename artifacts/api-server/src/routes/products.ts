import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateProductBody, UpdateProductBody, UpdateProductParams, DeleteProductParams, ListProductsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: "Invalid query" });
  const where = parsed.data.businessId ? eq(productsTable.businessId, parsed.data.businessId) : undefined;
  const rows = await db.select().from(productsTable).where(where);
  return res.json(rows.map((p) => ({ ...p, createdAt: p.createdAt?.toISOString() })));
});

router.post("/", async (req, res) => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });
  const [product] = await db.insert(productsTable).values(parsed.data).returning();
  return res.status(201).json({ ...product, createdAt: product.createdAt?.toISOString() });
});

router.put("/:id", async (req, res) => {
  const p = UpdateProductParams.safeParse(req.params);
  const body = UpdateProductBody.safeParse(req.body);
  if (!p.success || !body.success) return res.status(400).json({ error: "Invalid input" });
  const [product] = await db.update(productsTable).set(body.data).where(eq(productsTable.id, p.data.id)).returning();
  if (!product) return res.status(404).json({ error: "Not found" });
  return res.json({ ...product, createdAt: product.createdAt?.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const p = DeleteProductParams.safeParse(req.params);
  if (!p.success) return res.status(400).json({ error: "Invalid" });
  await db.delete(productsTable).where(eq(productsTable.id, p.data.id));
  return res.status(204).send();
});

export default router;
