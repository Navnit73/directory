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
          const k = key.trim();
          const rawVal = vals.join("=").trim();
          const cleanVal = rawVal.replace(/^["']|["']$/g, "");
          if (k && (!process.env[k] || process.env[k] === "")) {
            process.env[k] = cleanVal;
          }
        }
      });
    }
  }
}
loadEnv();

console.log(
  "[Seed Script] Connecting with DATABASE_URL:",
  process.env.DATABASE_URL
    ? process.env.DATABASE_URL.replace(/:[^:@]+@/, ":****@")
    : "NOT_FOUND_USING_DEFAULT"
);

import { prisma } from "../src/lib/db";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Seeding Admin user securely...");

  const adminEmail = "admin@takemyspot.lol";
  const adminPassword = "Sandeep@7985";
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: "ADMIN",
      password: hashedPassword,
    },
    create: {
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

  console.log("Seeding Flagship Leaderboard...");
  const leaderboard = await prisma.leaderboard.upsert({
    where: { slug: "flagship" },
    update: {},
    create: {
      name: "Flagship Leaderboard",
      slug: "flagship",
    },
  });

  console.log("Seeding Categories...");
  const categories = [
    { slug: "indie-projects", name: "Indie Projects", iconName: "Sparkles" },
    { slug: "seo-ai-visibility", name: "SEO & AI Visibility", iconName: "Search" },
    { slug: "ai-agents-infrastructure", name: "AI Agents & Infrastructure", iconName: "Bot" },
    { slug: "ai-media-generation", name: "AI Media Generation", iconName: "Sparkles" },
    { slug: "marketing-advertising", name: "Marketing & Advertising", iconName: "Megaphone" },
    { slug: "developer-tools", name: "Developer Tools", iconName: "Code2" },
    { slug: "productivity-personal-tools", name: "Productivity & Personal Tools", iconName: "SlidersHorizontal" },
    { slug: "people-profiles", name: "People & Profiles", iconName: "User" },
    { slug: "design-creative", name: "Design & Creative", iconName: "Palette" },
    { slug: "social-media-creator-tools", name: "Social Media & Creator Tools", iconName: "Share2" },
    { slug: "writing-content", name: "Writing & Content", iconName: "FileText" },
    { slug: "sales-lead-generation", name: "Sales & Lead Generation", iconName: "Target" },
    { slug: "business-finance-legal", name: "Business, Finance & Legal", iconName: "Scale" },
    { slug: "other", name: "Other", iconName: "LayoutGrid" },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: { slug: cat.slug, name: cat.name },
    });
  }

  console.log("Admin user, Flagship leaderboard, and Categories seeded securely:", {
    id: adminUser.id,
    email: adminUser.email,
    role: adminUser.role,
    leaderboardId: leaderboard.id,
  });
}

main()
  .catch((e) => {
    console.error("Admin seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
