import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import {
  categoriesTable,
  sellersTable,
  productsTable,
  reviewsTable,
  ordersTable,
} from "./src/schema/index.js";

const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function seed() {
  console.log("🌱 Seeding database...");

  // ---- Categories ----
  console.log("Inserting categories...");
  const categories = await db
    .insert(categoriesTable)
    .values([
      {
        name: "SaaS Boilerplates",
        slug: "saas-boilerplates",
        productCount: 0,
        iconName: "layout-dashboard",
      },
      {
        name: "UI Kits",
        slug: "ui-kits",
        productCount: 0,
        iconName: "palette",
      },
      {
        name: "Scripts & Tools",
        slug: "scripts-tools",
        productCount: 0,
        iconName: "terminal",
      },
      {
        name: "APIs & Integrations",
        slug: "apis-integrations",
        productCount: 0,
        iconName: "plug",
      },
      {
        name: "Mobile Templates",
        slug: "mobile-templates",
        productCount: 0,
        iconName: "smartphone",
      },
      {
        name: "Landing Pages",
        slug: "landing-pages",
        productCount: 0,
        iconName: "globe",
      },
      {
        name: "Admin Dashboards",
        slug: "admin-dashboards",
        productCount: 0,
        iconName: "bar-chart",
      },
      {
        name: "E-commerce",
        slug: "e-commerce",
        productCount: 0,
        iconName: "shopping-cart",
      },
    ])
    .returning();
  console.log(`✅ ${categories.length} categories inserted`);

  // ---- Sellers ----
  console.log("Inserting sellers...");
  const sellers = await db
    .insert(sellersTable)
    .values([
      {
        name: "CodeCraft Studios",
        bio: "Building premium developer tools and SaaS boilerplates since 2019. Trusted by 5,000+ developers worldwide.",
        avatarUrl:
          "https://api.dicebear.com/7.x/initials/svg?seed=CodeCraft&backgroundColor=7c3aed&textColor=ffffff",
        totalRevenue: 48200,
        totalSales: 312,
        productCount: 8,
        rating: 4.9,
        isPro: true,
      },
      {
        name: "UIForge",
        bio: "Crafting beautiful, accessible UI kits and design systems for modern web apps. Figma + code delivered.",
        avatarUrl:
          "https://api.dicebear.com/7.x/initials/svg?seed=UIForge&backgroundColor=0ea5e9&textColor=ffffff",
        totalRevenue: 31500,
        totalSales: 228,
        productCount: 6,
        rating: 4.8,
        isPro: true,
      },
      {
        name: "DevToolsHQ",
        bio: "Scripts, automation tools, and CLI utilities for developers who value their time.",
        avatarUrl:
          "https://api.dicebear.com/7.x/initials/svg?seed=DevToolsHQ&backgroundColor=10b981&textColor=ffffff",
        totalRevenue: 19800,
        totalSales: 445,
        productCount: 12,
        rating: 4.7,
        isPro: false,
      },
      {
        name: "SaaSify",
        bio: "Full-stack SaaS starter kits with auth, billing, and everything you need to launch fast.",
        avatarUrl:
          "https://api.dicebear.com/7.x/initials/svg?seed=SaaSify&backgroundColor=f59e0b&textColor=ffffff",
        totalRevenue: 62100,
        totalSales: 189,
        productCount: 5,
        rating: 4.9,
        isPro: true,
      },
      {
        name: "PixelPusher",
        bio: "Landing pages and marketing templates that convert. Clean code, beautiful design.",
        avatarUrl:
          "https://api.dicebear.com/7.x/initials/svg?seed=PixelPusher&backgroundColor=ef4444&textColor=ffffff",
        totalRevenue: 14200,
        totalSales: 167,
        productCount: 9,
        rating: 4.6,
        isPro: false,
      },
    ])
    .returning();
  console.log(`✅ ${sellers.length} sellers inserted`);

  const [codecraft, uiforge, devtools, saasify, pixel] = sellers;

  // ---- Products ----
  console.log("Inserting products...");
  const products = await db
    .insert(productsTable)
    .values([
      // SaaS Boilerplates
      {
        title: "NextSaaS Pro — Full-Stack SaaS Boilerplate",
        description:
          "Production-ready SaaS boilerplate with Next.js 14, Clerk auth, Stripe billing, Prisma ORM, and Tailwind CSS. Ships with a complete dashboard, subscription management, and team support.",
        price: 149,
        category: "saas-boilerplates",
        sellerId: saasify.id,
        sellerName: saasify.name,
        downloads: 312,
        rating: 4.9,
        reviewCount: 87,
        tags: ["nextjs", "saas", "stripe", "clerk", "prisma", "tailwind"],
        previewImageUrl:
          "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&q=80",
        productType: "boilerplate",
        isGeneratingRevenue: true,
        monthlyRevenue: 4200,
        featured: true,
      },
      {
        title: "MERN Stack SaaS Starter",
        description:
          "Complete MERN stack boilerplate with JWT auth, subscription billing, admin panel, and REST API. Perfect for launching your next SaaS product in days, not months.",
        price: 99,
        category: "saas-boilerplates",
        sellerId: codecraft.id,
        sellerName: codecraft.name,
        downloads: 198,
        rating: 4.8,
        reviewCount: 54,
        tags: ["mongodb", "express", "react", "nodejs", "mern", "saas"],
        previewImageUrl:
          "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
        productType: "boilerplate",
        isGeneratingRevenue: true,
        monthlyRevenue: 2800,
        featured: true,
      },
      {
        title: "T3 SaaS Boilerplate",
        description:
          "Type-safe SaaS starter using the T3 stack — Next.js, tRPC, Prisma, NextAuth, and Tailwind. Includes Stripe subscriptions, team workspaces, and a polished onboarding flow.",
        price: 129,
        category: "saas-boilerplates",
        sellerId: saasify.id,
        sellerName: saasify.name,
        downloads: 145,
        rating: 4.9,
        reviewCount: 41,
        tags: ["t3", "trpc", "nextjs", "prisma", "typescript", "saas"],
        previewImageUrl:
          "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
        productType: "boilerplate",
        isGeneratingRevenue: false,
        featured: false,
      },

      // UI Kits
      {
        title: "Obsidian UI Kit — Dark Design System",
        description:
          "Premium dark-themed UI kit with 200+ components built on Radix UI and Tailwind CSS. Includes Figma source files, full accessibility support, and dark/light mode out of the box.",
        price: 79,
        category: "ui-kits",
        sellerId: uiforge.id,
        sellerName: uiforge.name,
        downloads: 421,
        rating: 4.8,
        reviewCount: 112,
        tags: [
          "ui-kit",
          "tailwind",
          "radix",
          "figma",
          "dark-mode",
          "components",
        ],
        previewImageUrl:
          "https://images.unsplash.com/photo-1545235617-9465d2a55698?w=800&q=80",
        productType: "ui-kit",
        isGeneratingRevenue: false,
        featured: true,
      },
      {
        title: "Dashboard Pro — Admin UI Components",
        description:
          "50+ production-ready admin dashboard components with charts, tables, forms, and KPI widgets. Built with React, Recharts, and shadcn/ui. Copy-paste ready.",
        price: 59,
        category: "admin-dashboards",
        sellerId: uiforge.id,
        sellerName: uiforge.name,
        downloads: 287,
        rating: 4.7,
        reviewCount: 73,
        tags: [
          "dashboard",
          "admin",
          "recharts",
          "shadcn",
          "react",
          "components",
        ],
        previewImageUrl:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
        productType: "ui-kit",
        isGeneratingRevenue: false,
        featured: false,
      },

      // Scripts & Tools
      {
        title: "DeployBot — Zero-Downtime Deploy Scripts",
        description:
          "Shell scripts and GitHub Actions workflows for zero-downtime deployments to any VPS. Supports Docker, PM2, and Nginx. Works with any Node.js or Python app.",
        price: 29,
        category: "scripts-tools",
        sellerId: devtools.id,
        sellerName: devtools.name,
        downloads: 634,
        rating: 4.7,
        reviewCount: 98,
        tags: [
          "devops",
          "github-actions",
          "docker",
          "nginx",
          "deployment",
          "scripts",
        ],
        previewImageUrl:
          "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=800&q=80",
        productType: "script",
        isGeneratingRevenue: false,
        featured: false,
      },
      {
        title: "DBBackup Pro — Automated Database Backups",
        description:
          "Automated PostgreSQL and MongoDB backup scripts with S3 upload, encryption, retention policies, and Slack alerts. Set it up once and never worry about backups again.",
        price: 39,
        category: "scripts-tools",
        sellerId: devtools.id,
        sellerName: devtools.name,
        downloads: 389,
        rating: 4.8,
        reviewCount: 67,
        tags: ["backup", "postgresql", "mongodb", "s3", "automation", "devops"],
        previewImageUrl:
          "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
        productType: "script",
        isGeneratingRevenue: false,
        featured: false,
      },

      // APIs & Integrations
      {
        title: "EmailFlow — Transactional Email API Wrapper",
        description:
          "Unified TypeScript SDK wrapping SendGrid, Resend, and Postmark. Switch providers without changing code. Includes templates, webhooks, and delivery tracking.",
        price: 49,
        category: "apis-integrations",
        sellerId: codecraft.id,
        sellerName: codecraft.name,
        downloads: 256,
        rating: 4.6,
        reviewCount: 45,
        tags: ["email", "sendgrid", "resend", "typescript", "sdk", "api"],
        previewImageUrl:
          "https://images.unsplash.com/photo-1596526131083-e8c633c948d2?w=800&q=80",
        productType: "api",
        isGeneratingRevenue: false,
        featured: false,
      },

      // Landing Pages
      {
        title: "LaunchPad — SaaS Landing Page Template",
        description:
          "High-converting SaaS landing page with hero, features, pricing, testimonials, and FAQ sections. Built with Next.js and Tailwind. Includes 3 color schemes and dark mode.",
        price: 49,
        category: "landing-pages",
        sellerId: pixel.id,
        sellerName: pixel.name,
        downloads: 312,
        rating: 4.6,
        reviewCount: 58,
        tags: [
          "landing-page",
          "nextjs",
          "tailwind",
          "saas",
          "marketing",
          "conversion",
        ],
        previewImageUrl:
          "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=800&q=80",
        productType: "template",
        isGeneratingRevenue: false,
        featured: true,
      },
      {
        title: "AgencyFlow — Creative Agency Website Template",
        description:
          "Modern agency website template with smooth animations, portfolio grid, team section, and contact form. Built with React and Framer Motion. Fully responsive.",
        price: 39,
        category: "landing-pages",
        sellerId: pixel.id,
        sellerName: pixel.name,
        downloads: 198,
        rating: 4.5,
        reviewCount: 34,
        tags: [
          "agency",
          "portfolio",
          "framer-motion",
          "react",
          "template",
          "animation",
        ],
        previewImageUrl:
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
        productType: "template",
        isGeneratingRevenue: false,
        featured: false,
      },

      // Mobile Templates
      {
        title: "ReactNative Starter Kit",
        description:
          "Production-ready React Native boilerplate with Expo, authentication, push notifications, in-app purchases, and a beautiful UI. Ships for iOS and Android simultaneously.",
        price: 89,
        category: "mobile-templates",
        sellerId: codecraft.id,
        sellerName: codecraft.name,
        downloads: 167,
        rating: 4.8,
        reviewCount: 39,
        tags: [
          "react-native",
          "expo",
          "mobile",
          "ios",
          "android",
          "boilerplate",
        ],
        previewImageUrl:
          "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80",
        productType: "boilerplate",
        isGeneratingRevenue: false,
        featured: false,
      },

      // E-commerce
      {
        title: "ShopStack — Next.js E-commerce Boilerplate",
        description:
          "Full-featured e-commerce starter with Stripe payments, product management, cart, wishlist, order tracking, and a gorgeous storefront. Powered by Next.js and Sanity CMS.",
        price: 119,
        category: "e-commerce",
        sellerId: saasify.id,
        sellerName: saasify.name,
        downloads: 134,
        rating: 4.9,
        reviewCount: 28,
        tags: [
          "ecommerce",
          "nextjs",
          "stripe",
          "sanity",
          "shopping-cart",
          "store",
        ],
        previewImageUrl:
          "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80",
        productType: "boilerplate",
        isGeneratingRevenue: true,
        monthlyRevenue: 1800,
        featured: false,
      },
    ])
    .returning();
  console.log(`✅ ${products.length} products inserted`);

  // ---- Reviews ----
  console.log("Inserting reviews...");
  const reviewData = [
    {
      productId: products[0].id,
      sellerId: saasify.id,
      reviewerName: "Alex Chen",
      rating: 5,
      comment:
        "Saved me weeks of setup. The Stripe integration alone was worth the price. Highly recommended!",
    },
    {
      productId: products[0].id,
      sellerId: saasify.id,
      reviewerName: "Sarah M.",
      rating: 5,
      comment:
        "Best boilerplate I've ever bought. Code quality is exceptional and the docs are thorough.",
    },
    {
      productId: products[0].id,
      sellerId: saasify.id,
      reviewerName: "DevDave",
      rating: 4,
      comment:
        "Solid foundation. Had a few issues with the team feature but support was responsive.",
    },
    {
      productId: products[1].id,
      sellerId: codecraft.id,
      reviewerName: "Muneeb K.",
      rating: 5,
      comment:
        "Perfect for my MERN stack projects. Clean architecture and easy to extend.",
    },
    {
      productId: products[1].id,
      sellerId: codecraft.id,
      reviewerName: "Julia R.",
      rating: 5,
      comment:
        "Launched my SaaS in 2 weeks using this. The auth and billing are flawlessly integrated.",
    },
    {
      productId: products[3].id,
      sellerId: uiforge.id,
      reviewerName: "DesignDev",
      rating: 5,
      comment:
        "The Figma files are incredibly detailed. The components are accessible and look stunning.",
    },
    {
      productId: products[3].id,
      sellerId: uiforge.id,
      reviewerName: "Tom W.",
      rating: 4,
      comment:
        "Great components, very well organized. Would love more chart variants.",
    },
    {
      productId: products[5].id,
      sellerId: devtools.id,
      reviewerName: "OpsGuy42",
      rating: 5,
      comment:
        "These scripts are gold. Set up zero-downtime deploys in under an hour.",
    },
    {
      productId: products[8].id,
      sellerId: pixel.id,
      reviewerName: "StartupFred",
      rating: 5,
      comment:
        "Launched my landing page in a day. Beautiful design and great conversion rate.",
    },
    {
      productId: products[11].id,
      sellerId: saasify.id,
      reviewerName: "EcommerceEd",
      rating: 5,
      comment:
        "The most complete e-commerce starter I've found. Sanity CMS integration is smooth.",
    },
  ];

  const reviews = await db.insert(reviewsTable).values(reviewData).returning();
  console.log(`✅ ${reviews.length} reviews inserted`);

  // ---- Orders ----
  console.log("Inserting demo orders...");
  const orders = await db
    .insert(ordersTable)
    .values([
      {
        productId: products[0].id,
        productTitle: products[0].title,
        sellerId: saasify.id,
        sellerName: saasify.name,
        buyerName: "Alex Chen",
        amount: 149,
        creditsUsed: 149,
        status: "completed",
        escrowStatus: "released",
        deliveredAt: new Date(),
        confirmedAt: new Date(),
      },
      {
        productId: products[3].id,
        productTitle: products[3].title,
        sellerId: uiforge.id,
        sellerName: uiforge.name,
        buyerName: "Sarah M.",
        amount: 79,
        creditsUsed: 79,
        status: "completed",
        escrowStatus: "released",
        deliveredAt: new Date(),
        confirmedAt: new Date(),
      },
      {
        productId: products[5].id,
        productTitle: products[5].title,
        sellerId: devtools.id,
        sellerName: devtools.name,
        buyerName: "OpsGuy42",
        amount: 29,
        creditsUsed: 29,
        status: "completed",
        escrowStatus: "released",
        deliveredAt: new Date(),
        confirmedAt: new Date(),
      },
    ])
    .returning();
  console.log(`✅ ${orders.length} orders inserted`);

  // ---- Update category product counts ----
  console.log("Updating category product counts...");
  const categoryCounts: Record<string, number> = {};
  for (const product of products) {
    categoryCounts[product.category] =
      (categoryCounts[product.category] || 0) + 1;
  }
  for (const category of categories) {
    const count = categoryCounts[category.slug] || 0;
    if (count > 0) {
      await db
        .update(categoriesTable)
        .set({ productCount: count })
        .where(eq(categoriesTable.id, category.id));
    }
  }

  console.log("\n✅ Seed complete!");
  console.log(`   ${categories.length} categories`);
  console.log(`   ${sellers.length} sellers`);
  console.log(`   ${products.length} products`);
  console.log(`   ${reviews.length} reviews`);
  console.log(`   ${orders.length} orders`);

  await pool.end();
}

import { eq } from "drizzle-orm";

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
