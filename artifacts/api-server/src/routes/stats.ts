import { Router, type IRouter } from "express";
import { eq, desc, count, sum, avg, sql } from "drizzle-orm";
import { db, productsTable, sellersTable, ordersTable, creditsTable, reviewsTable } from "@workspace/db";
import { GetSellerStatsParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/marketplace", async (_req, res): Promise<void> => {
  const [productCount] = await db.select({ count: count() }).from(productsTable);
  const [sellerCount] = await db.select({ count: count() }).from(sellersTable);
  const [orderCount] = await db.select({ count: count() }).from(ordersTable);
  const [revenueResult] = await db.select({ total: sum(ordersTable.amount) }).from(ordersTable);
  const [avgPriceResult] = await db.select({ avg: avg(productsTable.price) }).from(productsTable);

  const buyers = await db
    .selectDistinct({ buyerName: ordersTable.buyerName })
    .from(ordersTable);

  res.json({
    totalProducts: productCount?.count ?? 0,
    totalSellers: sellerCount?.count ?? 0,
    totalOrders: orderCount?.count ?? 0,
    totalRevenue: parseFloat(revenueResult?.total ?? "0"),
    totalBuyers: buyers.length,
    avgProductPrice: parseFloat(avgPriceResult?.avg ?? "0"),
  });
});

router.get("/stats/seller/:sellerId", async (req, res): Promise<void> => {
  const params = GetSellerStatsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { sellerId } = params.data;

  const [seller] = await db
    .select()
    .from(sellersTable)
    .where(eq(sellersTable.id, sellerId));
  if (!seller) {
    res.status(404).json({ error: "Seller not found" });
    return;
  }

  const [avgRatingResult] = await db
    .select({ avg: avg(reviewsTable.rating) })
    .from(reviewsTable)
    .where(eq(reviewsTable.sellerId, sellerId));

  const recentOrders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.sellerId, sellerId))
    .orderBy(desc(ordersTable.createdAt))
    .limit(5);

  const revenueByMonthRaw = await db
    .select({
      month: sql<string>`to_char(${ordersTable.createdAt}, 'YYYY-MM')`,
      revenue: sum(ordersTable.amount),
      sales: count(),
    })
    .from(ordersTable)
    .where(eq(ordersTable.sellerId, sellerId))
    .groupBy(sql`to_char(${ordersTable.createdAt}, 'YYYY-MM')`)
    .orderBy(sql`to_char(${ordersTable.createdAt}, 'YYYY-MM')`);

  const revenueByMonth = revenueByMonthRaw.map((r) => ({
    month: r.month,
    revenue: parseFloat(r.revenue ?? "0"),
    sales: Number(r.sales),
  }));

  res.json({
    sellerId,
    totalRevenue: seller.totalRevenue,
    totalSales: seller.totalSales,
    productCount: seller.productCount,
    avgRating: parseFloat(avgRatingResult?.avg ?? "0") || seller.rating,
    recentOrders,
    revenueByMonth,
  });
});

export default router;
