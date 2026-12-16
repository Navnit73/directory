import { prisma } from "../src/lib/db";

async function main() {
  console.log("🧹 Clearing all records for pixpassport...");

  const listings = await prisma.listing.findMany({
    where: {
      OR: [
        { title: { contains: "pixpassport", mode: "insensitive" } },
        { websiteUrl: { contains: "pixpassport", mode: "insensitive" } },
      ],
    },
    include: { bids: true },
  });

  for (const listing of listings) {
    const paymentIds = listing.bids.map((b) => b.paymentId).filter(Boolean) as string[];
    
    await prisma.bid.deleteMany({ where: { listingId: listing.id } });
    if (paymentIds.length > 0) {
      await prisma.payment.deleteMany({ where: { id: { in: paymentIds } } });
    }
    await prisma.leaderboardEntry.deleteMany({ where: { listingId: listing.id } });
    await prisma.listing.delete({ where: { id: listing.id } });
    console.log(`✅ Deleted listing: ${listing.title} (${listing.id})`);
  }

  // Clear all payments linked to guest or admin override tests
  const adminPayments = await prisma.payment.deleteMany({
    where: {
      OR: [
        { razorpayOrderId: { contains: "admin_override" } },
        { razorpayPaymentId: { contains: "polar_manual" } },
        { razorpayPaymentId: { contains: "polar_paid" } },
        { razorpayPaymentId: { contains: "polar_navnit" } },
      ],
    },
  });
  console.log(`✅ Deleted ${adminPayments.count} test payment records.`);

  console.log("🎉 Database cleared for pixpassport cleanly!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
