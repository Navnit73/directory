import { prisma } from "../src/lib/db.js";

async function main() {
  console.log("=== INSPECTING PIXPASSPORT RECORDS ===");
  const listings = await prisma.listing.findMany({
    where: {
      OR: [
        { title: { contains: "pixpassport", mode: "insensitive" } },
        { websiteUrl: { contains: "pixpassport", mode: "insensitive" } },
      ],
    },
    include: {
      entries: true,
      bids: true,
    },
  });

  console.log("Found listings:", JSON.stringify(listings, null, 2));

  console.log("\n=== CLEARING PIXPASSPORT RECORDS ===");

  for (const listing of listings) {
    // Delete payments associated with bids
    const bidIds = listing.bids.map((b) => b.id);
    const paymentIds = listing.bids.map((b) => b.paymentId).filter(Boolean) as string[];

    await prisma.bid.deleteMany({ where: { listingId: listing.id } });
    if (paymentIds.length > 0) {
      await prisma.payment.deleteMany({ where: { id: { in: paymentIds } } });
    }
    await prisma.leaderboardEntry.deleteMany({ where: { listingId: listing.id } });
    await prisma.listing.delete({ where: { id: listing.id } });

    console.log(`Deleted listing ${listing.id} (${listing.title}) and all its associated records!`);
  }

  // Also clean up any test payments created during manual override tests
  const adminOverridePayments = await prisma.payment.deleteMany({
    where: { razorpayOrderId: { contains: "admin_override" } },
  });
  console.log(`Cleaned up ${adminOverridePayments.count} admin test payments.`);

  console.log("=== CLEANUP COMPLETED ===");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
