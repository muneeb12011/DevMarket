import { Router, type IRouter } from "express";
import { eq, desc, sql, and } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db, ordersTable, productsTable, sellersTable, creditsTable, activityTable } from "@workspace/db";
import {
  CreateOrderBody,
  UpdateOrderBody,
  UpdateOrderParams,
  GetOrderParams,
  ListOrdersQueryParams,
  DeliverOrderBody,
  DeliverOrderParams,
  ConfirmDeliveryParams,
  DisputeOrderBody,
  DisputeOrderParams,
  GetDownloadUrlParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/orders", async (req, res): Promise<void> => {
  const parsed = ListOrdersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { sellerId, buyerName, buyerClerkId } = parsed.data;

  const conditions = [];
  if (sellerId) conditions.push(eq(ordersTable.sellerId, sellerId));
  if (buyerName) conditions.push(eq(ordersTable.buyerName, buyerName));
  if (buyerClerkId) conditions.push(eq(ordersTable.buyerClerkId, buyerClerkId));

  // Auto-release escrow for orders delivered >14 days ago
  await db.execute(sql`
    UPDATE orders
    SET escrow_status = 'released', confirmed_at = NOW()
    WHERE escrow_status = 'delivered'
      AND delivered_at < NOW() - INTERVAL '14 days'
  `);

  const orders = await db
    .select()
    .from(ordersTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(ordersTable.createdAt));
  res.json(orders);
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { productId, buyerName, buyerClerkId, creditsUsed } = parsed.data;

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [creditRow] = await db
    .select()
    .from(creditsTable)
    .where(eq(creditsTable.buyerName, buyerName));
  if (!creditRow || creditRow.balance < creditsUsed) {
    res.status(400).json({ error: "Insufficient credits" });
    return;
  }

  // Create order with escrow held
  const [order] = await db
    .insert(ordersTable)
    .values({
      productId,
      productTitle: product.title,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      buyerName,
      buyerClerkId: buyerClerkId ?? null,
      amount: product.price,
      creditsUsed,
      status: "completed",
      escrowStatus: "held",
      downloadToken: randomUUID(),
    })
    .returning();

  // Deduct credits immediately (held in escrow)
  await db
    .update(creditsTable)
    .set({
      balance: creditRow.balance - creditsUsed,
      totalSpent: creditRow.totalSpent + creditsUsed,
    })
    .where(eq(creditsTable.buyerName, buyerName));

  await db
    .update(productsTable)
    .set({ downloads: sql`${productsTable.downloads} + 1` })
    .where(eq(productsTable.id, productId));

  await db.insert(activityTable).values({
    type: "purchase",
    description: `${buyerName} purchased "${product.title}" for ${creditsUsed} credits`,
    meta: { productId, buyerName, amount: product.price },
  });

  res.status(201).json(order);
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(order);
});

router.patch("/orders/:id", async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [order] = await db
    .update(ordersTable)
    .set(parsed.data)
    .where(eq(ordersTable.id, params.data.id))
    .returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(order);
});

// POST /orders/:id/deliver — seller delivers source code
router.post("/orders/:id/deliver", requireAuth, async (req: any, res): Promise<void> => {
  const params = DeliverOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = DeliverOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  // Verify the caller is the seller (check via sellerId in their user profile)
  const { db: dbModule, userProfilesTable } = await import("@workspace/db");
  const [profile] = await dbModule.select().from(userProfilesTable).where(
    eq(userProfilesTable.clerkUserId, req.clerkUserId)
  );
  if (!profile?.sellerId || parseInt(profile.sellerId, 10) !== order.sellerId) {
    res.status(403).json({ error: "Only the seller of this order can deliver" });
    return;
  }

  if (order.escrowStatus === "released" || order.escrowStatus === "refunded") {
    res.status(400).json({ error: "Cannot deliver an already resolved order" });
    return;
  }

  const [updated] = await db
    .update(ordersTable)
    .set({
      downloadUrl: parsed.data.downloadUrl,
      escrowStatus: "delivered",
      deliveredAt: new Date(),
    })
    .where(eq(ordersTable.id, order.id))
    .returning();

  await db.insert(activityTable).values({
    type: "delivery",
    description: `Seller delivered "${order.productTitle}" — awaiting buyer confirmation`,
    meta: { orderId: order.id, sellerId: order.sellerId },
  });

  logger.info({ orderId: order.id }, "Order delivered by seller");
  res.json(updated);
});

// POST /orders/:id/confirm — buyer confirms receipt, releases escrow
router.post("/orders/:id/confirm", requireAuth, async (req: any, res): Promise<void> => {
  const params = ConfirmDeliveryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  // Only buyer can confirm
  if (order.buyerClerkId && order.buyerClerkId !== req.clerkUserId) {
    res.status(403).json({ error: "Only the buyer of this order can confirm delivery" });
    return;
  }

  if (order.escrowStatus !== "delivered") {
    res.status(400).json({ error: "Order must be in delivered state to confirm" });
    return;
  }

  const [updated] = await db
    .update(ordersTable)
    .set({
      escrowStatus: "released",
      confirmedAt: new Date(),
    })
    .where(eq(ordersTable.id, order.id))
    .returning();

  // Credit the seller's balance (find their credit record or create)
  const seller = await db
    .select()
    .from(sellersTable)
    .where(eq(sellersTable.id, order.sellerId));

  if (seller[0]) {
    await db
      .update(sellersTable)
      .set({
        totalSales: sql`${sellersTable.totalSales} + 1`,
        totalRevenue: sql`${sellersTable.totalRevenue} + ${order.amount}`,
      })
      .where(eq(sellersTable.id, order.sellerId));
  }

  await db.insert(activityTable).values({
    type: "confirmed",
    description: `Buyer confirmed delivery of "${order.productTitle}" — payment released to seller`,
    meta: { orderId: order.id, sellerId: order.sellerId, amount: order.amount },
  });

  logger.info({ orderId: order.id }, "Delivery confirmed, escrow released");
  res.json(updated);
});

// POST /orders/:id/dispute — buyer raises a dispute
router.post("/orders/:id/dispute", requireAuth, async (req: any, res): Promise<void> => {
  const params = DisputeOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = DisputeOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (order.buyerClerkId && order.buyerClerkId !== req.clerkUserId) {
    res.status(403).json({ error: "Only the buyer of this order can raise a dispute" });
    return;
  }

  if (order.escrowStatus === "released" || order.escrowStatus === "refunded") {
    res.status(400).json({ error: "Cannot dispute a resolved order" });
    return;
  }

  const [updated] = await db
    .update(ordersTable)
    .set({ escrowStatus: "disputed" })
    .where(eq(ordersTable.id, order.id))
    .returning();

  await db.insert(activityTable).values({
    type: "dispute",
    description: `Buyer disputed order for "${order.productTitle}": ${parsed.data.reason}`,
    meta: { orderId: order.id, reason: parsed.data.reason },
  });

  logger.warn({ orderId: order.id, reason: parsed.data.reason }, "Order disputed");
  res.json(updated);
});

// GET /orders/:id/download — secure download URL (buyer only, after delivery)
router.get("/orders/:id/download", requireAuth, async (req: any, res): Promise<void> => {
  const params = GetDownloadUrlParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (order.buyerClerkId && order.buyerClerkId !== req.clerkUserId) {
    res.status(403).json({ error: "Only the buyer can download this order" });
    return;
  }

  if (order.escrowStatus !== "delivered" && order.escrowStatus !== "released") {
    res.status(403).json({ error: "Product not yet delivered" });
    return;
  }

  if (!order.downloadUrl) {
    res.status(404).json({ error: "No download URL available" });
    return;
  }

  res.json({
    orderId: order.id,
    downloadUrl: order.downloadUrl,
    productTitle: order.productTitle,
    deliveredAt: order.deliveredAt?.toISOString(),
  });
});

export default router;
