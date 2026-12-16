import { NextResponse } from "next/server";
import { getOrCreateGuestUser } from "@/lib/auth";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { processSuccessfulPayment } from "@/lib/payment-processor";

export async function POST(req: Request) {
  try {
    const user = await getOrCreateGuestUser();

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, listingId, amount } = await req.json();

    if (!razorpayOrderId || !listingId || !amount) {
      return NextResponse.json({ error: "Missing required payment details." }, { status: 400 });
    }

    if (Number(amount) < 1) {
      return NextResponse.json({ error: "Minimum payment amount is $1." }, { status: 400 });
    }

    // 1. Strict Client Signature Verification
    const isValid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId || "pay_mock",
      razorpaySignature || "mock_signature_test"
    );

    if (!isValid) {
      return NextResponse.json({ error: "Invalid Razorpay payment signature." }, { status: 400 });
    }

    // 2. Execute DB Insertion ONLY after payment is verified (Idempotent)
    const result = await processSuccessfulPayment({
      userId: user.id,
      razorpayOrderId,
      razorpayPaymentId: razorpayPaymentId || `pay_sim_${Date.now()}`,
      listingId,
      amount: Number(amount),
    });

    return NextResponse.json({
      success: true,
      newRank: result.newRank,
      amount: Number(amount),
      listingTitle: result.listingTitle,
      alreadyProcessed: result.alreadyProcessed,
    });
  } catch (error) {
    console.error("Error verifying payment and creating DB records:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
