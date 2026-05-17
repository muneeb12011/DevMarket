import { Router, type IRouter } from "express";
import { eq, desc, sql, and, avg } from "drizzle-orm";
import { db, reviewsTable, productsTable, activityTable } from "@workspace/db";
import {
  CreateReviewBody,
  ListReviewsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/reviews", async (req, res): Promise<void> => {
  const parsed = ListReviewsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { productId, sellerId } = parsed.data;

  const conditions = [];
  if (productId) conditions.push(eq(reviewsTable.productId, productId));
  if (sellerId) conditions.push(eq(reviewsTable.sellerId, sellerId));

  const reviews = await db
    .select()
    .from(reviewsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(reviewsTable.createdAt));
  res.json(reviews);
});

router.post("/reviews", async (req, res): Promise<void> => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [review] = await db.insert(reviewsTable).values(parsed.data).returning();

  const [avgResult] = await db
    .select({ avg: avg(reviewsTable.rating) })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, parsed.data.productId));

  const newRating = parseFloat(avgResult?.avg ?? "0");
  const [countResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, parsed.data.productId));

  await db
    .update(productsTable)
    .set({
      rating: newRating,
      reviewCount: countResult?.count ?? 0,
    })
    .where(eq(productsTable.id, parsed.data.productId));

  await db.insert(activityTable).values({
    type: "review",
    description: `${parsed.data.reviewerName} left a ${parsed.data.rating}-star review`,
    meta: { productId: parsed.data.productId, rating: parsed.data.rating },
  });

  res.status(201).json(review);
});

export default router;
