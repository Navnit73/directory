import { NextResponse } from "next/server";
import { processSuccessfulPayment } from "@/lib/payment-processor";
import { prisma } from "@/lib/db";
import { polar } from "@/lib/polar";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const checkoutId = searchParams.get("checkout_id");
    const mock = searchParams.get("mock");
    const mockListingId = searchParams.get("listing_id");
    const mockAmount = searchParams.get("amount");

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://takemyspot.lol";

    // Handle dev / mock mode
    if (mock === "true" && mockListingId && mockAmount) {
      const listing = await prisma.listing.findUnique({ where: { id: mockListingId } });
      if (listing) {
        const result = await processSuccessfulPayment({
          listingId: listing.id,
          amount: Number(mockAmount),
          razorpayPaymentId: `polar_mock_${Date.now()}`,
          provider: "polar",
        });

        return NextResponse.redirect(
          `${baseUrl}/listing/${listing.id}?payment=success&rank=${result.newRank}`
        );
      }
    }

    const queryListingId = searchParams.get("listing_id");
    const queryAmount = searchParams.get("amount");

    // Fetch checkout details from Polar API
    let checkoutData: any;
    if (checkoutId && checkoutId !== "{CHECKOUT_ID}") {
      try {
        checkoutData = await polar.checkouts.get({ id: checkoutId });
      } catch (e) {
        console.warn("[Polar Success Route] Could not fetch checkout via SDK, using query param fallbacks");
      }
    }

    const metadata = checkoutData?.metadata;
    const listingId = metadata?.listingId || metadata?.listing_id || queryListingId;
    const amount = checkoutData?.amount
      ? checkoutData.amount / 100
      : Number(metadata?.customAmount || queryAmount || 1);

    if (listingId) {
      const listing = await prisma.listing.findUnique({ where: { id: listingId } });
      if (listing) {
        const paymentRefId = checkoutId && checkoutId !== "{CHECKOUT_ID}" ? checkoutId : `polar_success_${listingId}_${Date.now()}`;
        const result = await processSuccessfulPayment({
          listingId: listing.id,
          amount,
          razorpayPaymentId: paymentRefId,
          razorpayOrderId: paymentRefId,
          provider: "polar",
        });

        return NextResponse.redirect(
          `${baseUrl}/listing/${listing.id}?payment=success&rank=${result.newRank}`
        );
      }
    }

    return NextResponse.redirect(`${baseUrl}/?payment=success`);
  } catch (error: any) {
    console.error("[Polar Success Route Error]:", error);
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://takemyspot.lol";
    return NextResponse.redirect(`${baseUrl}/?payment=error`);
  }
}
