import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, userProfilesTable, sellersTable } from "@workspace/db";
import { getAuth } from "@clerk/express";
import {
  UpdateMyProfileBody,
  SetUserRoleBody,
  AttachPaymentMethodBody,
  SetupSellerProfileBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

async function getOrCreateProfile(
  clerkUserId: string,
  email?: string | null,
  displayName?: string | null,
  avatarUrl?: string | null,
) {
  const [existing] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkUserId, clerkUserId));

  if (existing) return existing;

  const [created] = await db
    .insert(userProfilesTable)
    .values({
      clerkUserId,
      email: email ?? null,
      displayName: displayName ?? null,
      avatarUrl: avatarUrl ?? null,
      role: null,
      theme: "dark",
      hasPaymentMethod: false,
      isVerified: false,
      verificationStatus: "unverified",
    })
    .returning();

  return created;
}

router.get("/users/me", requireAuth, async (req: any, res): Promise<void> => {
  const auth = getAuth(req);
  const profile = await getOrCreateProfile(
    req.clerkUserId,
    auth?.sessionClaims?.email as string | undefined,
  );
  res.json(profile);
});

router.patch("/users/me", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = UpdateMyProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.clerkUserId, req.clerkUserId));

  if (!existing) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  const [updated] = await db
    .update(userProfilesTable)
    .set(parsed.data)
    .where(eq(userProfilesTable.clerkUserId, req.clerkUserId))
    .returning();

  res.json(updated);
});

// Initial role selection (first-time setup)
router.post("/users/me/role", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = SetUserRoleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { role, sellerName, sellerBio } = parsed.data;

  const profile = await getOrCreateProfile(req.clerkUserId);

  // Allow re-role if they switch between buyer/seller on initial setup
  let sellerId = profile.sellerId;

  if (role === "seller" && !sellerId) {
    const name = sellerName || profile.displayName || "New Seller";
    const bio = sellerBio || "Developer on DevMarket";
    const [seller] = await db
      .insert(sellersTable)
      .values({
        name,
        bio,
        avatarUrl: profile.avatarUrl,
        totalRevenue: 0,
        totalSales: 0,
        productCount: 0,
        rating: 0,
        isPro: false,
      })
      .returning();
    sellerId = String(seller.id);
  }

  const [updated] = await db
    .update(userProfilesTable)
    .set({ role, sellerId })
    .where(eq(userProfilesTable.clerkUserId, req.clerkUserId))
    .returning();

  res.json(updated);
});

// Setup seller sub-profile (any user can become a seller regardless of role)
router.post("/users/me/seller-setup", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = SetupSellerProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const profile = await getOrCreateProfile(req.clerkUserId);

  if (profile.sellerId) {
    // Update existing seller record instead
    const [updatedSeller] = await db
      .update(sellersTable)
      .set({
        name: parsed.data.sellerName,
        bio: parsed.data.sellerBio || undefined,
      })
      .where(eq(sellersTable.id, parseInt(profile.sellerId, 10)))
      .returning();

    const [updatedProfile] = await db
      .update(userProfilesTable)
      .set({ role: profile.role ?? "seller" })
      .where(eq(userProfilesTable.clerkUserId, req.clerkUserId))
      .returning();

    res.json(updatedProfile);
    return;
  }

  const [seller] = await db
    .insert(sellersTable)
    .values({
      name: parsed.data.sellerName,
      bio: parsed.data.sellerBio || "Developer on DevMarket",
      avatarUrl: profile.avatarUrl,
      totalRevenue: 0,
      totalSales: 0,
      productCount: 0,
      rating: 0,
      isPro: false,
    })
    .returning();

  const [updated] = await db
    .update(userProfilesTable)
    .set({
      sellerId: String(seller.id),
      role: profile.role ?? "seller",
    })
    .where(eq(userProfilesTable.clerkUserId, req.clerkUserId))
    .returning();

  logger.info({ sellerId: seller.id, clerkUserId: req.clerkUserId }, "Seller profile created");
  res.json(updated);
});

// Request account verification
router.post("/users/me/verify", requireAuth, async (req: any, res): Promise<void> => {
  const profile = await getOrCreateProfile(req.clerkUserId);

  if (profile.isVerified) {
    res.status(400).json({ error: "Account already verified" });
    return;
  }

  if (profile.verificationStatus === "pending") {
    res.status(400).json({ error: "Verification already pending" });
    return;
  }

  const [updated] = await db
    .update(userProfilesTable)
    .set({ verificationStatus: "pending" })
    .where(eq(userProfilesTable.clerkUserId, req.clerkUserId))
    .returning();

  logger.info({ clerkUserId: req.clerkUserId }, "Verification requested");
  res.json(updated);
});

router.post("/users/me/setup-intent", requireAuth, async (req: any, res): Promise<void> => {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    res.status(503).json({ error: "Billing not configured" });
    return;
  }

  try {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(stripeKey);

    const profile = await getOrCreateProfile(req.clerkUserId);

    let customerId = profile.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile.email ?? undefined,
        name: profile.displayName ?? undefined,
        metadata: { clerkUserId: req.clerkUserId },
      });
      customerId = customer.id;
      await db
        .update(userProfilesTable)
        .set({ stripeCustomerId: customerId })
        .where(eq(userProfilesTable.clerkUserId, req.clerkUserId));
    }

    const setupIntent = await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ["card"],
    });

    res.json({ clientSecret: setupIntent.client_secret });
  } catch (err) {
    logger.error({ err }, "Stripe setup intent error");
    res.status(500).json({ error: "Failed to create setup intent" });
  }
});

router.post("/users/me/payment-method", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = AttachPaymentMethodBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    res.status(503).json({ error: "Billing not configured" });
    return;
  }

  try {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(stripeKey);

    const profile = await getOrCreateProfile(req.clerkUserId);
    if (!profile.stripeCustomerId) {
      res.status(400).json({ error: "No Stripe customer found. Create a setup intent first." });
      return;
    }

    await stripe.paymentMethods.attach(parsed.data.paymentMethodId, {
      customer: profile.stripeCustomerId,
    });

    await stripe.customers.update(profile.stripeCustomerId, {
      invoice_settings: { default_payment_method: parsed.data.paymentMethodId },
    });

    const [updated] = await db
      .update(userProfilesTable)
      .set({ hasPaymentMethod: true })
      .where(eq(userProfilesTable.clerkUserId, req.clerkUserId))
      .returning();

    res.json(updated);
  } catch (err) {
    logger.error({ err }, "Stripe attach payment method error");
    res.status(500).json({ error: "Failed to attach payment method" });
  }
});

export default router;
