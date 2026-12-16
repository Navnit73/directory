import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { emails } from "@/lib/email";
import { fail, readJson, requireUser } from "@/lib/http";
import { launchDayOnApproval, utcDay } from "@/lib/launch";
import { hasFreeSlot } from "@/lib/products";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireUser(true);
  if (admin instanceof NextResponse) return admin;

  const body = (await readJson(req)) as { action?: unknown; reason?: unknown } | null;
  const product = await prisma.product.findUnique({
    where: { id: (await params).id },
    select: { id: true, name: true, slug: true, maker: { select: { email: true } } },
  });
  if (!product) return fail("Not found", 404);

  switch (body?.action) {
    case "approve": {
      const result = await prisma.$transaction(async (tx) => {
        // Lock the row: the payment webhook takes the same lock, so neither overwrites the other.
        await tx.$executeRaw`SELECT 1 FROM "Product" WHERE id = ${product.id} FOR UPDATE`;
        const p = await tx.product.findUnique({
          where: { id: product.id },
          select: { status: true, launchType: true, launchDate: true, payments: { where: { status: "SUCCEEDED" }, select: { id: true } } },
        });
        if (!p || (p.status !== "PENDING_REVIEW" && p.status !== "REJECTED")) return "Only products in review can be approved";
        if (p.launchType === "PAID" && !p.payments.length) return "This instant launch has no successful payment";
        if (p.launchType === "FREE") {
          if (!p.launchDate || p.launchDate < utcDay()) return "Its booked day has passed. Reject it so the maker can pick a new day";
          // A rejected product gave up its slot; it only gets it back if the day still has room.
          if (p.status === "REJECTED" && !(await hasFreeSlot(tx, p.launchDate, product.id)))
            return "Its booked day is full now. Reject it so the maker can pick a new day";
        }
        const launchDate = launchDayOnApproval(p.launchType, p.launchDate);
        await tx.product.update({
          where: { id: product.id },
          data: { status: "APPROVED", launchDate, approvedAt: new Date(), rejectionReason: null },
        });
        return launchDate;
      });
      if (typeof result === "string") return fail(result, 409);
      await emails.approved(product.maker.email, product.name, product.slug, result);
      return NextResponse.json({ ok: true });
    }
    case "reject": {
      const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
      if (!reason) return fail("Give the maker a reason");
      await prisma.product.update({ where: { id: product.id }, data: { status: "REJECTED", rejectionReason: reason } });
      await emails.rejected(product.maker.email, product.name, reason);
      return NextResponse.json({ ok: true });
    }
    case "delete":
      await prisma.product.delete({ where: { id: product.id } });
      return NextResponse.json({ ok: true });
    default:
      return fail("Unknown action");
  }
}
