import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres@127.0.0.1:5432/takemyspot?schema=public";
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🧹 Clearing database records...");

  await prisma.notification.deleteMany();
  await prisma.bid.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.leaderboardEntry.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.category.deleteMany();
  await prisma.leaderboard.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  // Re-create default Category & Leaderboard required for new entries
  await prisma.category.create({
    data: {
      slug: "indie-projects",
      name: "Top Indie Projects",
      description: "The most competitive leaderboard for indie hackers, side projects, and tools.",
    },
  });

  await prisma.leaderboard.create({
    data: {
      slug: "flagship",
      name: "Top Indie Projects Flagship",
      minIncrementFlat: 1, // $1
      minIncrementPct: 0.05, // 5%
    },
  });

  console.log("✨ Database successfully cleared! Default Category & Leaderboard initialized.");
}

main()
  .catch((e) => {
    console.error("Error clearing database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
