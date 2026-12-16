import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { processSuccessfulPayment } from "@/lib/payment-processor";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const { status, amount } = body; // 'LIVE' | 'REMOVED' | 'BANNED', optional amount (number)

    const listing = await prisma.listing.findUnique({
      where: { id },
      include: { profile: true },
    });
    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    const updateData: any = {};
    if (status && ["LIVE", "REMOVED", "BANNED"].includes(status)) {
      updateData.status = status;
    }

    if (typeof amount === "number" && !isNaN(amount) && amount >= 0) {
      updateData.currentAmount = amount;
      if (!updateData.status) {
        updateData.status = "LIVE";
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No valid status or amount provided" }, { status: 400 });
    }

    // Update listing status & currentAmount directly
    const updated = await prisma.listing.update({
      where: { id },
      data: updateData,
    });

    const leaderboard = await prisma.leaderboard.findFirst();

    if (leaderboard) {
      const finalStatus = updated.status;
      const finalAmount = Number(updated.currentAmount);

      if (finalStatus === "REMOVED" || finalStatus === "BANNED") {
        // Remove from active leaderboard entries
        await prisma.leaderboardEntry.deleteMany({
          where: { listingId: id },
        });
      } else if (finalStatus === "LIVE") {
        // Upsert leaderboard entry with updated amount
        await prisma.leaderboardEntry.upsert({
          where: {
            leaderboardId_listingId: {
              leaderboardId: leaderboard.id,
              listingId: id,
            },
          },
          update: {
            currentAmount: finalAmount,
          },
          create: {
            leaderboardId: leaderboard.id,
            listingId: id,
            currentAmount: finalAmount,
          },
        });

        // Ensure a confirmed Bid & Payment record exists so the activity log & total revenue update automatically
        const existingBids = await prisma.bid.count({
          where: { listingId: id, status: "CONFIRMED" },
        });

        if (existingBids === 0 || typeof amount === "number") {
          try {
            await processSuccessfulPayment({
              userId: user.id,
              listingId: id,
              amount: finalAmount > 0 ? finalAmount : 1,
              provider: "admin_override",
              razorpayOrderId: `admin_override_${id}_${Date.now()}`,
              razorpayPaymentId: `admin_pay_${id}_${Date.now()}`,
            });
          } catch (payErr) {
            console.warn("Could not auto-generate bid/payment record on admin override:", payErr);
          }
        }

        // Recalculate rankCache
        await prisma.$executeRaw`
          UPDATE "LeaderboardEntry" le
          SET "rankCache" = sub.rn
          FROM (
            SELECT id, ROW_NUMBER() OVER (ORDER BY "currentAmount" DESC, "updatedAt" ASC) AS rn
            FROM "LeaderboardEntry"
            WHERE "leaderboardId" = ${leaderboard.id}
          ) sub
          WHERE le.id = sub.id;
        `;
      }
    }

    return NextResponse.json({ success: true, listing: updated });
  } catch (error: any) {
    console.error("Admin listing status error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

