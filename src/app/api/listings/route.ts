import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, getOrCreateGuestUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      const publicListings = await prisma.listing.findMany({
        where: { status: "LIVE" },
        include: {
          profile: true,
        },
        orderBy: { currentAmount: "desc" },
        take: 50,
      });

      return NextResponse.json({ listings: publicListings });
    }

    const userListings = await prisma.listing.findMany({
      where: {
        profileId: user.profile!.id,
      },
      include: {
        entries: true,
        bids: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ listings: userListings });
  } catch (error) {
    console.error("Error fetching listings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    // Seamlessly get or create guest user — no signup required!
    const user = await getOrCreateGuestUser();

    const { title, description, websiteUrl, imageUrl, categorySlug } = await req.json();

    if (!title || !description || !websiteUrl) {
      return NextResponse.json(
        { error: "Title, description, and website URL are required." },
        { status: 400 }
      );
    }

    // Check if listing with this website URL already exists
    const existingListing = await prisma.listing.findFirst({
      where: { websiteUrl },
      include: { profile: true },
    });

    if (existingListing) {
      if (categorySlug) {
        const targetCategory = await prisma.category.findFirst({
          where: { slug: categorySlug },
        });
        if (targetCategory) {
          await prisma.listing.update({
            where: { id: existingListing.id },
            data: { categoryId: targetCategory.id },
          });
        }
      }
      return NextResponse.json({
        success: true,
        listing: existingListing,
      });
    }

    let category = categorySlug
      ? await prisma.category.findFirst({ where: { slug: categorySlug } })
      : null;

    if (!category) {
      category = await prisma.category.findFirst({
        where: { slug: "indie-projects" },
      });
    }

    if (!category) {
      category = await prisma.category.create({
        data: {
          slug: categorySlug || "indie-projects",
          name: categorySlug ? categorySlug.replace(/-/g, " ") : "Indie Projects",
        },
      });
    }

    let leaderboard = await prisma.leaderboard.findFirst({
      where: { slug: "flagship" },
    });

    if (!leaderboard) {
      leaderboard = await prisma.leaderboard.create({
        data: {
          name: "Flagship Leaderboard",
          slug: "flagship",
        },
      });
    }

    let finalImageUrl = imageUrl;
    if (!finalImageUrl && websiteUrl) {
      const clean = websiteUrl.replace(/^https?:\/\//, "").trim();
      if (clean.includes("x.com/") || clean.includes("twitter.com/")) {
        const handle = clean.split("/")[1]?.replace(/^@/, "");
        if (handle) {
          finalImageUrl = `https://unavatar.io/twitter/${handle}`;
        }
      } else {
        const domain = clean.split("/")[0].split(":")[0];
        if (domain && domain.includes(".")) {
          finalImageUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
        }
      }
    }

    const listing = await prisma.listing.create({
      data: {
        profileId: user.profile!.id,
        categoryId: category.id,
        title,
        description,
        websiteUrl,
        imageUrl: finalImageUrl || null,
        status: "PENDING",
        currentAmount: 0,
      },
      include: {
        profile: true,
      },
    });

    // Count existing entries to assign unranked tail rankCache
    const totalEntries = await prisma.leaderboardEntry.count({
      where: { leaderboardId: leaderboard.id },
    });

    await prisma.leaderboardEntry.create({
      data: {
        leaderboardId: leaderboard.id,
        listingId: listing.id,
        currentAmount: 0,
        rankCache: totalEntries + 1,
      },
    });

    return NextResponse.json({
      success: true,
      listing,
    });
  } catch (error) {
    console.error("Error creating listing:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
