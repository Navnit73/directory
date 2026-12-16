import { prisma } from "../src/lib/db";

async function main() {
  console.log("🧹 Clearing all payments and resetting revenue stats...");

  // 1. Delete all bids
  const deletedBids = await prisma.bid.deleteMany();
  console.log(`✅ Deleted ${deletedBids.count} bid records.`);

  // 2. Delete all payments
  const deletedPayments = await prisma.payment.deleteMany();
  console.log(`✅ Deleted ${deletedPayments.count} payment records.`);

  // 3. Reset all listings to 0 amount & PENDING status
  const updatedListings = await prisma.listing.updateMany({
    data: {
      currentAmount: 0,
      status: "PENDING",
    },
  });
  console.log(`✅ Reset ${updatedListings.count} listings to $0 & PENDING.`);

  // 4. Clear all leaderboard entries
  const deletedEntries = await prisma.leaderboardEntry.deleteMany();
  console.log(`✅ Cleared ${deletedEntries.count} leaderboard entries.`);

  console.log("🎉 All payment records cleared! Listings preserved at $0.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
