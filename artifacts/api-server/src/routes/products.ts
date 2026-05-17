import { Router, type IRouter } from "express";
import { eq, desc, ilike, and, sql } from "drizzle-orm";
import { db, productsTable, sellersTable } from "@workspace/db";
import {
  CreateProductBody,
  UpdateProductBody,
  UpdateProductParams,
  GetProductParams,
  DeleteProductParams,
  ListProductsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products/trending", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .orderBy(desc(productsTable.downloads))
    .limit(8);
  res.json(products);
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.featured, true))
    .orderBy(desc(productsTable.rating))
    .limit(6);
  res.json(products);
});

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { category, search, sort, sellerId, productType } = parsed.data;

  const conditions = [];
  if (category) conditions.push(eq(productsTable.category, category));
  if (sellerId) conditions.push(eq(productsTable.sellerId, sellerId));
  if (search) conditions.push(ilike(productsTable.title, `%${search}%`));
  if (productType) conditions.push(eq(productsTable.productType, productType));

  let query = db
    .select()
    .from(productsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  let products;
  if (sort === "price_asc") {
    products = await (query as any).orderBy(productsTable.price);
  } else if (sort === "price_desc") {
    products = await (query as any).orderBy(desc(productsTable.price));
  } else if (sort === "popular") {
    products = await (query as any).orderBy(desc(productsTable.downloads));
  } else {
    products = await (query as any).orderBy(desc(productsTable.createdAt));
  }
  res.json(products);
});

router.post("/products", async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [seller] = await db
    .select()
    .from(sellersTable)
    .where(eq(sellersTable.id, parsed.data.sellerId));
  if (!seller) {
    res.status(400).json({ error: "Seller not found" });
    return;
  }

  const [product] = await db
    .insert(productsTable)
    .values({
      ...parsed.data,
      sellerName: seller.name,
      lastUpdatedAt: new Date(),
    })
    .returning();

  await db
    .update(sellersTable)
    .set({ productCount: seller.productCount + 1 })
    .where(eq(sellersTable.id, seller.id));

  res.status(201).json(product);
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(product);
});

router.patch("/products/:id", async (req, res): Promise<void> => {
  const params = UpdateProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [product] = await db
    .update(productsTable)
    .set({ ...parsed.data, lastUpdatedAt: new Date() })
    .where(eq(productsTable.id, params.data.id))
    .returning();
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(product);
});

router.delete("/products/:id", async (req, res): Promise<void> => {
  const params = DeleteProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [product] = await db
    .delete(productsTable)
    .where(eq(productsTable.id, params.data.id))
    .returning();
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  await db
    .update(sellersTable)
    .set({ productCount: sql`${sellersTable.productCount} - 1` })
    .where(eq(sellersTable.id, product.sellerId));

  res.sendStatus(204);
});

export default router;
