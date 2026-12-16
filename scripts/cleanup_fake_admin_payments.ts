import { prisma } from "../src/lib/db";

async function main() {
  const args = process.argv.slice(2);
  const keepUrlArg = args.find((a) => a.startsWith("--keep-url="))?.split("=")[1];
  const deleteUrlArg = args.find((a) => a.startsWith("--delete-url="))?.split("=")[1];

  console.log("🧹 Running selective cleanup script for payment logs...");
  if (keepUrlArg) {
    console.log(`🛡️ Preserving payment entries linked to URL/domain: "${keepUrlArg}"`);
  }
  if (deleteUrlArg) {
    console.log(`🎯 Targeting payment entries linked to URL/domain: "${deleteUrlArg}"`);
  }

  // Fetch all payment records created via admin manual override with associated bids and listing details
  const payments = await prisma.payment.findMany({
    where: {
      OR: [
        { razorpayOrderId: { contains: "admin_manual_override" } },
        { razorpayOrderId: { contains: "admin_override" } },
        { razorpayPaymentId: { contains: "admin_manual_override" } },
        { razorpayPaymentId: { contains: "admin_override" } },
      ],
    },
    include: {
      user: { select: { email: true } },
      bids: {
        include: {
          listing: { select: { id: true, title: true, websiteUrl: true, createdAt: true } },
        },
      },
    },
  });

  console.log(`Found ${payments.length} manual override payment records in database.`);

  const toDeleteIds: string[] = [];

  for (const p of payments) {
    const listingUrl = p.bids?.[0]?.listing?.websiteUrl || "";
    const listingTitle = p.bids?.[0]?.listing?.title || "";
    const listingAdded = p.bids?.[0]?.listing?.createdAt
      ? new Date(p.bids[0].listing.createdAt).toISOString()
      : "N/A";
    const paymentPaid = new Date(p.createdAt).toISOString();
    const userEmail = p.user?.email || "";

    const matchesKeep =
      keepUrlArg &&
      (listingUrl.toLowerCase().includes(keepUrlArg.toLowerCase()) ||
        listingTitle.toLowerCase().includes(keepUrlArg.toLowerCase()) ||
        userEmail.toLowerCase().includes(keepUrlArg.toLowerCase()));

    const matchesDelete =
      deleteUrlArg &&
      (listingUrl.toLowerCase().includes(deleteUrlArg.toLowerCase()) ||
        listingTitle.toLowerCase().includes(deleteUrlArg.toLowerCase()) ||
        userEmail.toLowerCase().includes(deleteUrlArg.toLowerCase()));

    const logDetails = `Amount: $${p.amount} | URL: ${listingUrl || "N/A"} | URL Added: ${listingAdded} | Paid: ${paymentPaid}`;

    if (deleteUrlArg) {
      if (matchesDelete) {
        toDeleteIds.push(p.id);
        console.log(` ❌ MARKED FOR DELETE: Payment ${p.id} | ${logDetails}`);
      } else {
        console.log(` 🛡️ KEPT: Payment ${p.id} | ${logDetails}`);
      }
    } else if (keepUrlArg || !deleteUrlArg) {
      // Default / keepUrl mode: Keep specified URL, delete other manual override duplicates
      const effectiveKeep = keepUrlArg || "pixpassport.com";
      const isLegit =
        listingUrl.toLowerCase().includes(effectiveKeep.toLowerCase()) ||
        listingTitle.toLowerCase().includes(effectiveKeep.toLowerCase()) ||
        userEmail.toLowerCase().includes(effectiveKeep.toLowerCase());

      if (isLegit) {
        console.log(` 🛡️ PRESERVED LEGIT PAYMENT: Payment ${p.id} | ${logDetails}`);
      } else {
        toDeleteIds.push(p.id);
        console.log(` ❌ MARKED FOR DELETE: Payment ${p.id} | ${logDetails}`);
      }
    }
  }

  if (toDeleteIds.length > 0) {
    const deletedBids = await prisma.bid.deleteMany({
      where: { paymentId: { in: toDeleteIds } },
    });
    console.log(`✅ Deleted ${deletedBids.count} associated bid records.`);

    const deletedPayments = await prisma.payment.deleteMany({
      where: { id: { in: toDeleteIds } },
    });
    console.log(`✅ Deleted ${deletedPayments.count} fake payment records.`);
  } else {
    console.log("ℹ️ No payment records matched deletion criteria.");
  }

  const revenueResult = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: { status: "SUCCEEDED" },
  });

  console.log(`🎉 Final Verified Total Revenue: $${Number(revenueResult._sum.amount || 0)}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
