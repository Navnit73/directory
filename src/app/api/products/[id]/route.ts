import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cloudName } from "@/lib/cloudinary";
import { fail, readJson, requireUser } from "@/lib/http";
import { isBookableFreeDay, parseDateKey } from "@/lib/launch";
import { hasFreeSlot } from "@/lib/products";
import { validateProduct } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

async function loadOwned(id: string, user: { id: string; role: string }) {
  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true, makerId: true, status: true, launchType: true, payments: { where: { status: "SUCCEEDED" }, select: { id: true } } },
  });
  if (!product || (product.makerId !== user.id && user.role !== "ADMIN")) return null;
  return product;
}

/** Edit content. Editing a rejected product resubmits it (free ones must book a new day). */
export async function PATCH(req: Request, { params }: Ctx) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const product = await loadOwned((await params).id, user);
  if (!product) return fail("Not found", 404);
  // Reviewed content stays reviewed: otherwise a maker could swap the website to a scam after approval.
  if ((product.status === "APPROVED" || product.status === "PAUSED") && user.role !== "ADMIN")
    return fail("Approved products are locked. Contact us to change something", 403);

  const body = (await readJson(req)) as Record<string, unknown> | null;
  const parsed = validateProduct(body, cloudName());
  if (!parsed.ok) return fail(parsed.error);
  const { categorySlug, ...data } = parsed.data;
  const category = await prisma.category.findUnique({ where: { slug: categorySlug }, select: { id: true } });
  if (!category) return fail("Pick a category");
  const content = { ...data, categoryId: category.id };

  if (product.status !== "REJECTED") {
    await prisma.product.update({ where: { id: product.id }, data: content });
    return NextResponse.json({ ok: true });
  }

  if (product.launchType === "PAID") {
    const status = product.payments.length ? "PENDING_REVIEW" : "PENDING_PAYMENT";
    await prisma.product.update({ where: { id: product.id }, data: { ...content, status, rejectionReason: null } });
    return NextResponse.json({ ok: true });
  }

  const day = parseDateKey(body?.launchDate);
  if (!day || !isBookableFreeDay(day)) return fail("Pick a new launch day to resubmit");
  const ok = await prisma.$transaction(async (tx) => {
    if (!(await hasFreeSlot(tx, day, product.id))) return false;
    await tx.product.update({
      where: { id: product.id },
      data: { ...content, status: "PENDING_REVIEW", launchDate: day, rejectionReason: null },
    });
    return true;
  });
  return ok ? NextResponse.json({ ok: true }) : fail("That day just filled up, pick another", 409);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const product = await loadOwned((await params).id, user);
  if (!product) return fail("Not found", 404);
  if (product.payments.length && product.status !== "APPROVED" && user.role !== "ADMIN")
    return fail("This launch is paid. Contact us for a refund instead of deleting it", 409);
  await prisma.product.delete({ where: { id: product.id } });
  return NextResponse.json({ ok: true });
}
