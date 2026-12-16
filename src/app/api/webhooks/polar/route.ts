import { NextResponse } from "next/server";
import { processSuccessfulPayment } from "@/lib/payment-processor";
import { prisma } from "@/lib/db";
import { polar } from "@/lib/polar";

export async function POST(req: Request) {
  try {
    const payload = await req.json();

    const eventType = payload.type || payload.event;
    const data = payload.data || payload;

    console.log("[Polar Webhook Event Received]:", eventType, "Data ID:", data?.id);

    const isTargetEvent =
      eventType === "order.paid" ||
      eventType === "order.created" ||
      eventType === "checkout.updated" ||
      eventType === "checkout.created";

    if (isTargetEvent) {
      const isSuccessfulStatus =
        eventType === "order.paid" ||
        eventType === "order.created" ||
        data.status === "succeeded" ||
        data.status === "confirmed" ||
        data.status === "completed" ||
        data.paid === true;

      if (isSuccessfulStatus) {
        let metadata =
          data.metadata ||
          data.checkout?.metadata ||
          data.custom_field_data ||
          data.checkout?.custom_field_data ||
          {};

        let listingId = metadata.listingId || metadata.listing_id || data.checkout?.listing_id;
        const checkoutRefId = data.checkout_id || data.checkout?.id || data.id || `polar_${Date.now()}`;

        // If listingId is missing in webhook payload metadata, fetch checkout from Polar API directly
        if (!listingId && checkoutRefId && checkoutRefId !== "{CHECKOUT_ID}") {
          try {
            console.log(`[Polar Webhook] Missing listingId in payload metadata. Attempting Polar SDK lookup for checkoutId: ${checkoutRefId}`);
            const fetchedCheckout: any = await polar.checkouts.get({ id: checkoutRefId });
            if (fetchedCheckout?.metadata) {
              metadata = { ...metadata, ...fetchedCheckout.metadata };
              listingId = fetchedCheckout.metadata.listingId || fetchedCheckout.metadata.listing_id;
            }
          } catch (sdkErr) {
            console.warn(`[Polar Webhook] Could not fetch checkout details via SDK for ${checkoutRefId}:`, sdkErr);
          }
        }

        let amountInDollars = data.amount
          ? data.amount / 100
          : (data.checkout?.amount ? data.checkout.amount / 100 : Number(metadata.customAmount || 1));

        if (isNaN(amountInDollars) || amountInDollars <= 0) {
          amountInDollars = Number(metadata.customAmount || 1);
        }

        if (listingId) {
          const listing = await prisma.listing.findUnique({ where: { id: listingId } });
          if (listing) {
            const result = await processSuccessfulPayment({
              listingId: listing.id,
              amount: amountInDollars,
              razorpayPaymentId: data.id || checkoutRefId,
              razorpayOrderId: checkoutRefId,
              provider: "polar",
            });
            console.log(`[Polar Webhook] Successfully processed payment for listing ${listingId} ($${amountInDollars}). Result:`, result);
          } else {
            console.error(`[Polar Webhook Error] Listing with ID ${listingId} not found in database.`);
          }
        } else {
          console.warn("[Polar Webhook Warning] Could not determine listingId for payment event:", eventType, data?.id);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("[Polar Webhook Processing Error]:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

