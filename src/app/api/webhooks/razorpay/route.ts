import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { processSuccessfulPayment } from "@/lib/payment-processor";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";

    // 1. Strict Webhook Signature Verification
    const isValid = verifyRazorpayWebhookSignature(rawBody, signature);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;

    console.log(`[RAZORPAY WEBHOOK VERIFIED] Event: ${event}`);

    // 2. Insert records ONLY after successful payment capture
    if (event === "payment.captured" || event === "order.paid") {
      const paymentEntity = payload.payload.payment.entity;
      const orderNotes = paymentEntity.notes || {};

      const listingId = orderNotes.listingId;
      const userId = orderNotes.userId;
      // Razorpay amounts are passed in cents/paise (e.g. 500 for $5.00)
      const amount = paymentEntity.amount ? Number(paymentEntity.amount) / 100 : Number(orderNotes.finalBidAmount || 0);

      if (listingId && userId && amount > 0) {
        await processSuccessfulPayment({
          userId,
          razorpayOrderId: paymentEntity.order_id,
          razorpayPaymentId: paymentEntity.id,
          listingId,
          amount,
          currency: paymentEntity.currency || "USD",
        });
        console.log(`[WEBHOOK DB INSERT SUCCESS] PaymentId: ${paymentEntity.id}, Listing: ${listingId}, Amount: $${amount}`);
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Razorpay webhook processing error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
