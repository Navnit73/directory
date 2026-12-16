import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { calculateMinimumBid } from "@/lib/utils";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            slug: true,
            name: true,
          },
        },
        profile: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            bio: true,
            websiteUrl: true,
            twitterUrl: true,
            githubUrl: true,
          },
        },
        entries: {
          select: {
            leaderboardId: true,
            rankCache: true,
          },
        },
      },
    });

    if (!listing) {
      return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    }

    // Get current ranking on flagship leaderboard
    const allEntries = await prisma.leaderboardEntry.findMany({
      where: { leaderboardId: listing.entries[0]?.leaderboardId },
      orderBy: { currentAmount: "desc" },
    });

    const rankIndex = allEntries.findIndex((e) => e.listingId === id);
    const currentRank = rankIndex !== -1 ? rankIndex + 1 : allEntries.length + 1;
    const currentAmountNum = Number(listing.currentAmount);
    const minBidRequired = calculateMinimumBid(currentAmountNum);

    return NextResponse.json({
      listing: {
        id: listing.id,
        title: listing.title,
        description: listing.description,
        websiteUrl: listing.websiteUrl,
        imageUrl: listing.imageUrl,
        status: listing.status,
        currentAmount: currentAmountNum,
        clicks: listing.clicks,
        createdAt: listing.createdAt,
        updatedAt: listing.updatedAt,
        category: listing.category,
        profile: listing.profile,
        rank: currentRank,
        minBidRequired,
      },
    });
  } catch (error) {
    console.error("Error fetching listing by ID:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
