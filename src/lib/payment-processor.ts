import { prisma } from "@/lib/db";
import { sendOutbidEmail } from "@/lib/resend";

export interface ProcessPaymentParams {
  userId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  listingId: string;
  amount: number;
  currency?: string;
  provider?: string;
}

export async function processSuccessfulPayment({
  userId,
  razorpayOrderId,
  razorpayPaymentId,
  listingId,
  amount,
  currency = "USD",
  provider = "polar",
}: ProcessPaymentParams) {
  const paymentId = razorpayPaymentId || `pay_${provider}_${Date.now()}`;
  const orderId = razorpayOrderId || `order_${provider}_${Date.now()}`;

  // Idempotency check: Ensure payment has not already been processed by webhook or client
  const existingPayment = await prisma.payment.findFirst({
    where: {
      OR: [
        { razorpayPaymentId: paymentId },
        { razorpayOrderId: orderId, status: "SUCCEEDED" },
      ],
    },
  });

  if (existingPayment) {
    console.log(`[PAYMENT ALREADY PROCESSED] PaymentId: ${razorpayPaymentId}, OrderId: ${razorpayOrderId}`);
    const targetListing = await prisma.listing.findUnique({ where: { id: listingId } });
    const entry = await prisma.leaderboardEntry.findFirst({
      where: { listingId },
      select: { rankCache: true },
    });
    return {
      success: true,
      alreadyProcessed: true,
      newRank: entry?.rankCache || 1,
      listingTitle: targetListing?.title || "",
    };
  }

  // Fetch listing & profile before update for outbid notification targeting
  const targetListing = await prisma.listing.findUnique({
    where: { id: listingId },
    include: {
      profile: {
        include: { user: true },
      },
    },
  });

  if (!targetListing) {
    throw new Error(`Listing with ID ${listingId} not found.`);
  }

  const leaderboard = await prisma.leaderboard.findFirst({
    where: { slug: "flagship" },
  });

  if (!leaderboard) {
    throw new Error("Leaderboard not found.");
  }

  // Get current top rank holder before processing this bid
  const topHolderBefore = await prisma.leaderboardEntry.findFirst({
    where: { leaderboardId: leaderboard.id },
    orderBy: { currentAmount: "desc" },
    include: {
      listing: {
        include: {
          profile: {
            include: { user: true },
          },
        },
      },
    },
  });

  const numericAmount = Number(amount);

  let payerUserId = userId;

  if (payerUserId) {
    const userExists = await prisma.user.findUnique({ where: { id: payerUserId } });
    if (!userExists) payerUserId = undefined;
  }

  if (!payerUserId && targetListing?.profile?.userId) {
    const profileUserExists = await prisma.user.findUnique({ where: { id: targetListing.profile.userId } });
    if (profileUserExists) payerUserId = targetListing.profile.userId;
  }

  if (!payerUserId) {
    const firstUser = await prisma.user.findFirst();
    if (firstUser) {
      payerUserId = firstUser.id;
    } else {
      // System fallback user if database has no users
      const systemUser = await prisma.user.create({
        data: {
          email: `system_${Date.now()}@takemyspot.lol`,
          name: "Takemyspot System Payer",
          role: "ADMIN",
        },
      });
      payerUserId = systemUser.id;
    }
  }

  // ATOMIC TRANSACTION: Only create Payment, Bid, and update Listing/Leaderboard on SUCCESS
  const result = await prisma.$transaction(async (tx) => {
    // 1. Create Payment record (Status: SUCCEEDED)
    const payment = await tx.payment.create({
      data: {
        userId: payerUserId!,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        amount: numericAmount,
        currency,
        status: "SUCCEEDED",
      },
    });

    // 2. Create Confirmed Bid record
    const bid = await tx.bid.create({
      data: {
        listingId,
        amount: numericAmount,
        status: "CONFIRMED",
        paymentId: payment.id,
      },
    });

    // 3. Update Listing total & activate status to LIVE
    const updatedListing = await tx.listing.update({
      where: { id: listingId },
      data: {
        status: "LIVE",
        currentAmount: numericAmount,
      },
    });

    // 4. Upsert Leaderboard Entry amount to ensure it is guaranteed to exist on leaderboard
    await tx.leaderboardEntry.upsert({
      where: {
        leaderboardId_listingId: {
          leaderboardId: leaderboard.id,
          listingId: listingId,
        },
      },
      update: { currentAmount: numericAmount },
      create: {
        leaderboardId: leaderboard.id,
        listingId: listingId,
        currentAmount: numericAmount,
      },
    });

    // 5. High-performance PostgreSQL batch rank calculation (O(1) window query)
    await tx.$executeRaw`
      UPDATE "LeaderboardEntry" le
      SET "rankCache" = sub.rn
      FROM (
        SELECT id, ROW_NUMBER() OVER (ORDER BY "currentAmount" DESC, "updatedAt" ASC) AS rn
        FROM "LeaderboardEntry"
        WHERE "leaderboardId" = ${leaderboard.id}
      ) sub
      WHERE le.id = sub.id;
    `;

    const targetEntry = await tx.leaderboardEntry.findFirst({
      where: { leaderboardId: leaderboard.id, listingId },
      select: { rankCache: true },
    });

    const newRank = targetEntry?.rankCache || 1;

    return { payment, bid, updatedListing, newRank };
  });

  // Trigger Outbid Notification if someone was dethroned
  if (topHolderBefore && topHolderBefore.listingId !== listingId) {
    const victimListing = topHolderBefore.listing;
    const victimUser = victimListing?.profile?.user;

    if (victimUser && victimUser.email) {
      const payerUser = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      });

      sendOutbidEmail({
        toEmail: victimUser.email,
        userName: victimListing.profile.displayName,
        listingTitle: victimListing.title,
        previousRank: 1,
        newRank: 2,
        outbidAmount: numericAmount,
        outbidByName: payerUser?.profile?.displayName || payerUser?.name || "A challenger",
        listingId: victimListing.id,
      });

      await prisma.notification.create({
        data: {
          userId: victimUser.id,
          title: "Outbid Alert!",
          message: `${payerUser?.profile?.displayName || "A competitor"} paid $${numericAmount.toLocaleString()} to claim #${result.newRank} for "${targetListing.title}"!`,
          type: "OUTBID",
        },
      });
    }
  }

  return {
    success: true,
    alreadyProcessed: false,
    newRank: result.newRank,
    listingTitle: targetListing.title,
  };
}
