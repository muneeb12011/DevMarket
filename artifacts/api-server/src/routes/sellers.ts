import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, sellersTable } from "@workspace/db";
import {
  CreateSellerBody,
  UpdateSellerBody,
  UpdateSellerParams,
  GetSellerParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/sellers", async (req, res): Promise<void> => {
  const sellers = await db.select().from(sellersTable).orderBy(desc(sellersTable.totalSales));
  res.json(sellers);
});

router.post("/sellers", async (req, res): Promise<void> => {
  const parsed = CreateSellerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [seller] = await db.insert(sellersTable).values(parsed.data).returning();
  res.status(201).json(seller);
});

router.get("/sellers/top", async (req, res): Promise<void> => {
  const sellers = await db
    .select()
    .from(sellersTable)
    .orderBy(desc(sellersTable.totalRevenue))
    .limit(10);
  res.json(sellers);
});

router.get("/sellers/:id", async (req, res): Promise<void> => {
  const params = GetSellerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [seller] = await db.select().from(sellersTable).where(eq(sellersTable.id, params.data.id));
  if (!seller) {
    res.status(404).json({ error: "Seller not found" });
    return;
  }
  res.json(seller);
});

router.patch("/sellers/:id", async (req, res): Promise<void> => {
  const params = UpdateSellerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSellerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [seller] = await db
    .update(sellersTable)
    .set(parsed.data)
    .where(eq(sellersTable.id, params.data.id))
    .returning();
  if (!seller) {
    res.status(404).json({ error: "Seller not found" });
    return;
  }
  res.json(seller);
});

export default router;
