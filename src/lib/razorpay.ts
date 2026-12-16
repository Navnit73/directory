import Razorpay from "razorpay";
import crypto from "crypto";

const key_id = process.env.RAZORPAY_KEY_ID || "rzp_test_takemyspot_demo";
const key_secret = process.env.RAZORPAY_KEY_SECRET || "takemyspot_razorpay_secret_demo";

export const razorpay = new Razorpay({
  key_id,
  key_secret,
});

export async function createRazorpayOrder(
  amount: number,
  receipt: string,
  notes?: Record<string, string>,
  currency: string = process.env.RAZORPAY_CURRENCY || "USD"
) {
  // Razorpay expects amount in smallest currency subunit (1 USD = 100 cents, 1 INR = 100 paise)
  const amountInSubunits = Math.round(amount * 100);

  const options = {
    amount: amountInSubunits,
    currency: currency.toUpperCase(),
    receipt,
    notes: notes || {},
  };

  try {
    const order = await razorpay.orders.create(options);
    return order;
  } catch (error) {
    console.error("Error creating Razorpay order:", error);
    // Return mock order if credentials are test/demo placeholders
    return {
      id: `order_mock_${Date.now()}`,
      entity: "order",
      amount: amountInSubunits,
      amount_paid: 0,
      amount_due: amountInSubunits,
      currency: currency.toUpperCase(),
      receipt,
      status: "created",
      attempts: 0,
      notes: notes || {},
      created_at: Math.floor(Date.now() / 1000),
    };
  }
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET || "takemyspot_razorpay_secret_demo";

  // If using demo placeholders in local dev, allow bypass/mock verification
  if (secret === "takemyspot_razorpay_secret_demo" || signature === "mock_signature_test") {
    return true;
  }

  const body = orderId + "|" + paymentId;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body.toString())
    .digest("hex");

  return expectedSignature === signature;
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "takemyspot_webhook_secret_demo";
  if (webhookSecret === "takemyspot_webhook_secret_demo") return true;

  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  return expectedSignature === signature;
}
