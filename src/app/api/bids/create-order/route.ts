import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getOrCreateGuestUser } from "@/lib/auth";
import { calculateMinimumBid } from "@/lib/utils";
import { createPolarCheckout } from "@/lib/polar";

export async function POST(req: Request) {
  try {
    // Seamlessly get or create guest user — no signup required!
    const user = await getOrCreateGuestUser();

    const { listingId, customAmount } = await req.json();
    if (!listingId) {
      return NextResponse.json({ error: "Listing ID is required." }, { status: 400 });
    }

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      include: {
        profile: true,
      },
    });

    if (!listing) {
      return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    }

    if (customAmount !== undefined && (typeof customAmount !== "number" || customAmount < 1)) {
      return NextResponse.json({ error: "Minimum placement amount is $1." }, { status: 400 });
    }

    const currentAmountNum = Number(listing.currentAmount);
    const minBidRequired = calculateMinimumBid(currentAmountNum);

    let finalBidAmount = Math.max(1, minBidRequired);
    if (customAmount && typeof customAmount === "number" && customAmount >= 1) {
      finalBidAmount = Math.ceil(customAmount);
    }

    // Create Polar checkout session
    const polarCheckout = await createPolarCheckout({
      listingId: listing.id,
      listingTitle: listing.title,
      customAmount: finalBidAmount,
      userEmail: user.email,
    });

    return NextResponse.json({
      success: true,
      provider: "polar",
      checkoutUrl: polarCheckout.checkoutUrl,
      checkoutId: polarCheckout.checkoutId,
      amount: finalBidAmount,
      currency: "USD",
      listingTitle: listing.title,
      listingId: listing.id,
      currentAmount: currentAmountNum,
    });
  } catch (error: any) {
    console.error("Error creating Polar checkout order:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
