import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { webhookVerifier } from "@/lib/dodo";
import { emails } from "@/lib/email";
import { utcDay } from "@/lib/launch";

type PaymentData = {
  payment_id: string;
  checkout_session_id?: string | null;
  total_amount?: number;
  currency?: string;
  metadata?: Record<string, unknown>;
};

async function findPayment(tx: Prisma.TransactionClient, data: PaymentData) {
  if (data.checkout_session_id) {
    const p = await tx.payment.findUnique({ where: { dodoSessionId: data.checkout_session_id } });
    if (p) return p;
  }
  const byPayment = await tx.payment.findUnique({ where: { dodoPaymentId: data.payment_id } });
  if (byPayment) return byPayment;
  const productId = typeof data.metadata?.productId === "string" ? data.metadata.productId : null;
  return productId
    ? tx.payment.findFirst({ where: { productId, status: { in: ["PENDING", "FAILED"] } }, orderBy: { createdAt: "desc" } })
    : null;
}

export async function POST(req: Request) {
  const raw = await req.text(); // the exact bytes are needed for the signature check
  const headers = {
    "webhook-id": req.headers.get("webhook-id") ?? "",
    "webhook-signature": req.headers.get("webhook-signature") ?? "",
    "webhook-timestamp": req.headers.get("webhook-timestamp") ?? "",
  };

  const verifier = webhookVerifier();
  if (!verifier) {
    console.error("DODO_PAYMENTS_WEBHOOK_KEY is not set; webhook not processed");
    return NextResponse.json({ error: "Not configured" }, { status: 500 }); // non-2xx so Dodo retries later
  }

  let event: { type: string; data: unknown };
  try {
    event = verifier.webhooks.unwrap(raw, { headers });
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const handled = ["payment.succeeded", "payment.failed", "payment.cancelled", "refund.succeeded"];
  if (!handled.includes(event.type)) return NextResponse.json({ received: true });

  const notify: { email: string; product: string }[] = [];

  // Claim and effects commit together: a crash mid-way rolls back the claim and Dodo's retry re-runs it.
  await prisma.$transaction(async (tx) => {
    const claim = await tx.webhookEvent.createMany({
      data: [{ id: headers["webhook-id"], type: event.type }],
      skipDuplicates: true,
    });
    if (claim.count === 0) return; // already processed

    if (event.type === "refund.succeeded") {
      const { payment_id, is_partial } = event.data as { payment_id: string; is_partial?: boolean };
      if (is_partial) return; // the launch is still paid for
      const refunded = await tx.payment.findUnique({ where: { dodoPaymentId: payment_id } });
      if (!refunded) return;
      await tx.payment.update({ where: { id: refunded.id }, data: { status: "REFUNDED" } });
      // An unlaunched product with no remaining payment goes back to unpaid, so it can't be approved for free.
      if (refunded.productId) {
        const stillPaid = await tx.payment.count({ where: { productId: refunded.productId, status: "SUCCEEDED" } });
        if (!stillPaid) {
          await tx.product.updateMany({
            where: { id: refunded.productId, launchType: "PAID", status: { not: "APPROVED" } },
            data: { status: "PENDING_PAYMENT" },
          });
        }
      }
      return;
    }

    const data = event.data as PaymentData;
    const payment = await findPayment(tx, data);
    if (!payment) {
      console.warn(`Dodo ${event.type} for unknown payment ${data.payment_id}`);
      return;
    }

    if (event.type !== "payment.succeeded") {
      if (payment.status === "PENDING") {
        await tx.payment.update({ where: { id: payment.id }, data: { status: "FAILED", dodoPaymentId: data.payment_id } });
      }
      return;
    }

    if (payment.status === "SUCCEEDED") return;
    await tx.payment.update({
      where: { id: payment.id },
      data: { status: "SUCCEEDED", dodoPaymentId: data.payment_id, amount: data.total_amount, currency: data.currency },
    });
    if (!payment.productId) return;

    const alreadyPaid = await tx.payment.count({ where: { productId: payment.productId, status: "SUCCEEDED", id: { not: payment.id } } });
    if (alreadyPaid) {
      // Two checkouts were paid for one launch. Keep the record; the admin Payments tab flags it for refund.
      console.error(`Duplicate payment ${data.payment_id} for product ${payment.productId}: refund it in Dodo`);
      return;
    }

    await tx.$executeRaw`SELECT 1 FROM "Product" WHERE id = ${payment.productId} FOR UPDATE`; // serialise with admin approval
    const product = await tx.product.findUnique({
      where: { id: payment.productId },
      select: { id: true, name: true, status: true, launchDate: true, maker: { select: { email: true } } },
    });
    if (!product) return;

    if (product.status === "PENDING_PAYMENT" || product.status === "PENDING_REVIEW") {
      // Paid launches drop any booked free day (freeing the slot) and launch on approval.
      await tx.product.update({ where: { id: product.id }, data: { launchType: "PAID", status: "PENDING_REVIEW", launchDate: null } });
    } else if (product.status === "APPROVED") {
      const today = utcDay();
      const launchDate = product.launchDate && product.launchDate < today ? product.launchDate : today;
      await tx.product.update({ where: { id: product.id }, data: { launchType: "PAID", launchDate } });
    } else {
      await tx.product.update({ where: { id: product.id }, data: { launchType: "PAID" } });
    }
    notify.push({ email: product.maker.email, product: product.name });
  });

  for (const n of notify) await emails.paymentReceived(n.email, n.product);
  return NextResponse.json({ received: true });
}
