import { prisma } from "../src/lib/db";

async function main() {
  const listings = await prisma.listing.findMany({
    include: {
      category: true,
      profile: true,
      entries: true,
      bids: true,
    },
  });

  console.log("=== ALL LISTINGS IN DB ===");
  console.log(JSON.stringify(listings, null, 2));

  const payments = await prisma.payment.findMany();
  console.log("=== ALL PAYMENTS IN DB ===");
  console.log(JSON.stringify(payments, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
