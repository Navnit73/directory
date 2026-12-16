import { prisma } from "../src/lib/db";

async function main() {
  console.log("Clearing all test data from database...");

  // Delete dependent records first
  await prisma.bid.deleteMany({});
  await prisma.leaderboardEntry.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.listing.deleteMany({});
  await prisma.profile.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.pageView.deleteMany({});
  await prisma.visitorSession.deleteMany({});

  console.log("Database cleared successfully! Fresh state ready.");
}

main()
  .catch((e) => {
    console.error("Clear error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
