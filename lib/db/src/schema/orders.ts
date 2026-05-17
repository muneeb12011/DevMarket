import { pgTable, text, serial, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  productTitle: text("product_title").notNull(),
  sellerId: integer("seller_id").notNull(),
  sellerName: text("seller_name").notNull(),
  buyerName: text("buyer_name").notNull(),
  buyerClerkId: text("buyer_clerk_id"),
  amount: real("amount").notNull(),
  creditsUsed: integer("credits_used").notNull(),
  status: text("status").notNull().default("completed"),
  escrowStatus: text("escrow_status").notNull().default("held"),
  downloadUrl: text("download_url"),
  downloadToken: text("download_token"),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
