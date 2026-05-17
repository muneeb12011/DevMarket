import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, creditsTable } from "@workspace/db";
import {
  GetCreditBalanceQueryParams,
  PurchaseCreditsBody,
} from "@workspace/api-zod";

const BUNDLE_AMOUNTS: Record<string, number> = {
  starter: 100,
  pro: 300,
  elite: 1000,
};

const router: IRouter = Router();

router.get("/credits/balance", async (req, res): Promise<void> => {
  const parsed = GetCreditBalanceQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { buyerName } = parsed.data;
  const [row] = await db.select().from(creditsTable).where(eq(creditsTable.buyerName, buyerName));
  if (!row) {
    const [created] = await db
      .insert(creditsTable)
      .values({ buyerName, balance: 0, totalPurchased: 0, totalSpent: 0 })
      .returning();
    res.json(created);
    return;
  }
  res.json(row);
});

router.post("/credits/purchase", async (req, res): Promise<void> => {
  const parsed = PurchaseCreditsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { buyerName, bundle } = parsed.data;
  const amount = BUNDLE_AMOUNTS[bundle] ?? 100;

  const [existing] = await db
    .select()
    .from(creditsTable)
    .where(eq(creditsTable.buyerName, buyerName));

  if (!existing) {
    const [created] = await db
      .insert(creditsTable)
      .values({
        buyerName,
        balance: amount,
        totalPurchased: amount,
        totalSpent: 0,
      })
      .returning();
    res.status(201).json(created);
    return;
  }

  const [updated] = await db
    .update(creditsTable)
    .set({
      balance: existing.balance + amount,
      totalPurchased: existing.totalPurchased + amount,
    })
    .where(eq(creditsTable.buyerName, buyerName))
    .returning();
  res.status(201).json(updated);
});

export default router;
