import { prisma } from "../src/lib/db";
import { processSuccessfulPayment } from "../src/lib/payment-processor";

async function main() {
  console.log("=== CHECKING FOR LIVE LISTINGS MISSING BIDS/PAYMENTS ===");

  const liveListings = await prisma.listing.findMany({
    where: {
      status: "LIVE",
      currentAmount: { gt: 0 },
    },
    include: {
      bids: { where: { status: "CONFIRMED" } },
      profile: true,
    },
  });

  let syncedCount = 0;

  for (const listing of liveListings) {
    if (listing.bids.length === 0) {
      console.log(`Syncing listing: ${listing.title} (${listing.id}) - Amount: $${listing.currentAmount}`);
      const amount = Number(listing.currentAmount);

      const firstUser = await prisma.user.findFirst();

      await processSuccessfulPayment({
        userId: listing.profile?.userId || firstUser?.id,
        listingId: listing.id,
        amount: amount > 0 ? amount : 1,
        provider: "sync_script",
        razorpayOrderId: `sync_${listing.id}_${Date.now()}`,
        razorpayPaymentId: `sync_pay_${listing.id}_${Date.now()}`,
      });

      syncedCount++;
    }
  }

  console.log(`=== SYNC COMPLETE. Synchronized ${syncedCount} listing(s). ===`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
