import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;

    // Parse pagination parameters (Default: page = 1, limit = 50)
    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const limitParam = parseInt(searchParams.get("limit") || "50", 10);
    const categorySlug = searchParams.get("category");

    const page = Math.max(1, isNaN(pageParam) ? 1 : pageParam);
    const limit = Math.min(100, Math.max(1, isNaN(limitParam) ? 50 : limitParam));
    const skip = (page - 1) * limit;

    // Ensure default flagship leaderboard exists
    let leaderboard = await prisma.leaderboard.findFirst();

    if (!leaderboard) {
      leaderboard = await prisma.leaderboard.create({
        data: {
          slug: "flagship",
          name: "Main Leaderboard",
          minIncrementFlat: 100,
          minIncrementPct: 0.05,
        },
      });
    }

    // Build filter condition for entries (Only LIVE listings with confirmed bids > $0)
    const whereCondition: any = {
      leaderboardId: leaderboard.id,
      currentAmount: { gt: 0 },
      listing: {
        status: "LIVE",
      },
    };

    if (categorySlug && categorySlug !== "all") {
      whereCondition.listing.category = {
        slug: categorySlug,
      };
    }

    // Count total matching entries for pagination metadata
    const totalEntries = await prisma.leaderboardEntry.count({
      where: whereCondition,
    });

    const totalPages = Math.max(1, Math.ceil(totalEntries / limit));

    // Query per-page entries ordered by currentAmount DESC
    const entries = await prisma.leaderboardEntry.findMany({
      where: whereCondition,
      orderBy: { currentAmount: "desc" },
      skip,
      take: limit,
      include: {
        listing: {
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
          },
        },
      },
    });

    // Sanitize entries to strip out sensitive data (e.g. user emails, payment/bid details)
    const sanitizedEntries = entries.map((entry, index) => {
      const overallRank = skip + index + 1;
      return {
        id: entry.id,
        leaderboardId: entry.leaderboardId,
        listingId: entry.listingId,
        currentAmount: String(entry.currentAmount),
        currentAmountNumber: Number(entry.currentAmount),
        rank: overallRank,
        rankCache: entry.rankCache || overallRank,
        updatedAt: entry.updatedAt,
        listing: {
          id: entry.listing.id,
          title: entry.listing.title,
          description: entry.listing.description,
          websiteUrl: entry.listing.websiteUrl,
          imageUrl: entry.listing.imageUrl,
          status: entry.listing.status,
          currentAmount: String(entry.listing.currentAmount),
          clicks: entry.listing.clicks,
          createdAt: entry.listing.createdAt,
          updatedAt: entry.listing.updatedAt,
          category: entry.listing.category,
          profile: entry.listing.profile,
        },
      };
    });

    // Fetch recent activity ticker (last 10 confirmed bids) - public presentation only
    let recentBids = await prisma.bid.findMany({
      where: { status: "CONFIRMED" },
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            websiteUrl: true,
            profile: {
              select: {
                displayName: true,
                avatarUrl: true,
              },
            },
            entries: {
              select: {
                rankCache: true,
              },
            },
          },
        },
      },
    });

    // Map formatted bids
    let formattedActivity = recentBids.map((b) => ({
      id: b.id,
      amount: Number(b.amount),
      listingTitle: b.listing.title,
      listingId: b.listing.id,
      websiteUrl: b.listing.websiteUrl,
      rank: b.listing.entries[0]?.rankCache || 1,
      userName: b.listing.profile.displayName,
      userAvatar: b.listing.profile.avatarUrl,
      createdAt: b.createdAt,
    }));

    // Fallback: If fewer than 5 bid activity entries, include LIVE listings with amount > 0 that aren't already included
    if (formattedActivity.length < 5) {
      const activeListingIds = new Set(formattedActivity.map((a) => a.listingId));
      const fallbackListings = await prisma.listing.findMany({
        where: {
          status: "LIVE",
          currentAmount: { gt: 0 },
          id: { notIn: Array.from(activeListingIds) },
        },
        take: 10 - formattedActivity.length,
        orderBy: { updatedAt: "desc" },
        include: {
          profile: {
            select: {
              displayName: true,
              avatarUrl: true,
            },
          },
          entries: {
            select: {
              rankCache: true,
            },
          },
        },
      });

      for (const fl of fallbackListings) {
        formattedActivity.push({
          id: `fallback_${fl.id}`,
          amount: Number(fl.currentAmount),
          listingTitle: fl.title,
          listingId: fl.id,
          websiteUrl: fl.websiteUrl,
          rank: fl.entries[0]?.rankCache || 1,
          userName: fl.profile.displayName,
          userAvatar: fl.profile.avatarUrl,
          createdAt: fl.updatedAt,
        });
      }
    }

    // Aggregate revenue & statistics safely
    const totalRevenueAgg = await prisma.payment.aggregate({
      where: { status: "SUCCEEDED" },
      _sum: { amount: true },
    });

    const entriesSum = entries.reduce(
      (acc, curr) => acc + Number(curr.currentAmount),
      0
    );

    const totalRevenue = Math.max(entriesSum, Number(totalRevenueAgg._sum.amount || 0));

    // Live hours since launch
    const launchTimestamp = leaderboard.createdAt ? new Date(leaderboard.createdAt).getTime() : Date.now();
    const hoursSinceLaunch = Math.max(
      1,
      Math.floor((Date.now() - launchTimestamp) / (1000 * 60 * 60))
    );

    const totalListings = await prisma.listing.count({ where: { status: "LIVE" } });
    const totalBidsCount = await prisma.bid.count();
    const totalUsersCount = await prisma.user.count();

    // Visitor analytics
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const activeSessionsCount = await prisma.visitorSession.count({
      where: { lastSeen: { gte: fiveMinutesAgo } },
    });
    const dbTotalPageViews = await prisma.pageView.count();

    const onlineVisitors = Math.max(activeSessionsCount, 1);
    const totalVisitors = dbTotalPageViews;

    return NextResponse.json({
      leaderboard: {
        id: leaderboard.id,
        name: leaderboard.name,
        slug: leaderboard.slug,
        minIncrementFlat: Number(leaderboard.minIncrementFlat),
        minIncrementPct: Number(leaderboard.minIncrementPct),
      },
      entries: sanitizedEntries,
      pagination: {
        page,
        limit,
        totalEntries,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      recentBids: formattedActivity,
      totalRevenue,
      hoursSinceLaunch,
      totalListings,
      totalBidsCount,
      totalUsersCount,
      onlineVisitors,
      totalVisitors,
    });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
