import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const totalUsers = await prisma.user.count();
    const totalListings = await prisma.listing.count();
    const totalBids = await prisma.bid.count({ where: { status: "CONFIRMED" } });

    const totalPaymentResult = await prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "SUCCEEDED" },
    });

    const listings = await prisma.listing.findMany({
      include: {
        category: true,
        profile: {
          include: {
            user: { select: { email: true } },
          },
        },
        bids: { take: 5, orderBy: { createdAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    const recentPayments = await prisma.payment.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true, name: true } },
        bids: {
          include: {
            listing: { select: { id: true, title: true, websiteUrl: true, createdAt: true } },
          },
        },
      },
    });

    return NextResponse.json({
      stats: {
        totalUsers,
        totalListings,
        totalBids,
        totalRevenue: Number(totalPaymentResult._sum.amount || 0),
      },
      listings,
      recentPayments,
    });
  } catch (error) {
    console.error("Admin API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
