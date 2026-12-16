import fs from "fs";
import path from "path";

// Auto-load .env files when running script directly via tsx
function loadEnv() {
  const envFiles = [".env", ".env.local", ".env.production"];
  for (const file of envFiles) {
    const filePath = path.resolve(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      content.split("\n").forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
          const [key, ...vals] = trimmed.split("=");
          const value = vals.join("=").trim().replace(/^["']|["']$/g, "");
          if (key && !process.env[key.trim()]) {
            process.env[key.trim()] = value;
          }
        }
      });
    }
  }
}
loadEnv();

import { prisma } from "../src/lib/db";
import bcrypt from "bcryptjs";

async function main() {
  console.log("1. Clearing all records from database...");

  // Delete all records in safe dependency order
  await prisma.bid.deleteMany({});
  await prisma.leaderboardEntry.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.listing.deleteMany({});
  await prisma.profile.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.pageView.deleteMany({});
  await prisma.visitorSession.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.leaderboard.deleteMany({});

  console.log("Database cleared completely.");

  console.log("2. Seeding Flagship Leaderboard & Categories...");

  const leaderboard = await prisma.leaderboard.create({
    data: {
      name: "Flagship Leaderboard",
      slug: "flagship",
    },
  });

  const categories = [
    { slug: "indie-projects", name: "Indie Projects" },
    { slug: "seo-ai-visibility", name: "SEO & AI Visibility" },
    { slug: "ai-agents-infrastructure", name: "AI Agents & Infrastructure" },
    { slug: "ai-media-generation", name: "AI Media Generation" },
    { slug: "marketing-advertising", name: "Marketing & Advertising" },
    { slug: "developer-tools", name: "Developer Tools" },
    { slug: "productivity-personal-tools", name: "Productivity & Personal Tools" },
    { slug: "people-profiles", name: "People & Profiles" },
    { slug: "design-creative", name: "Design & Creative" },
    { slug: "social-media-creator-tools", name: "Social Media & Creator Tools" },
    { slug: "writing-content", name: "Writing & Content" },
    { slug: "sales-lead-generation", name: "Sales & Lead Generation" },
    { slug: "business-finance-legal", name: "Business, Finance & Legal" },
    { slug: "other", name: "Other" },
  ];

  for (const cat of categories) {
    await prisma.category.create({
      data: cat,
    });
  }

  console.log("3. Seeding Admin user securely...");

  const adminEmail = "admin@takemyspot.lol";
  const adminPassword = "Sandeep@7985";
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const adminUser = await prisma.user.create({
    data: {
      email: adminEmail,
      name: "Super Admin",
      role: "ADMIN",
      password: hashedPassword,
      profile: {
        create: {
          username: "admin",
          displayName: "Super Admin",
          bio: "Platform Administrator",
        },
      },
    },
    include: { profile: true },
  });

  console.log("Database reset and seeded successfully:", {
    adminId: adminUser.id,
    adminEmail: adminUser.email,
    leaderboardId: leaderboard.id,
    categoriesCount: categories.length,
  });
}

main()
  .catch((e) => {
    console.error("Reset & seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
