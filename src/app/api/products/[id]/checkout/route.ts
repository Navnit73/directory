import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { startInstantCheckout } from "@/lib/checkout";
import { fail, rateLimited, requireUser } from "@/lib/http";

/** Retry payment for an unpaid instant launch, or upgrade a pending free launch to instant. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  if (rateLimited(req, "checkout", 20, 60 * 60 * 1000)) return fail("Too many attempts, try again later", 429);

  const product = await prisma.product.findUnique({
    where: { id: (await params).id },
    select: { id: true, name: true, makerId: true, status: true, launchType: true, payments: { where: { status: "SUCCEEDED" }, select: { id: true } } },
  });
  if (!product || product.makerId !== user.id) return fail("Not found", 404);
  if (product.payments.length) return fail("This launch is already paid. Refresh your dashboard", 409);
  const payable = product.status === "PENDING_PAYMENT" || (product.launchType === "FREE" && product.status === "PENDING_REVIEW");
  if (!payable) return fail("This product does not need payment");

  try {
    return NextResponse.json({ checkoutUrl: await startInstantCheckout(product, user) });
  } catch (err) {
    console.error("Checkout creation failed", err);
    return fail("Payment could not be started, try again shortly", 502);
  }
}
