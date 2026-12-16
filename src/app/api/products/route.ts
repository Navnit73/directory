import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { backlinkSnippet, checkBacklink } from "@/lib/backlink";
import { cloudName } from "@/lib/cloudinary";
import { startInstantCheckout } from "@/lib/checkout";
import { emails } from "@/lib/email";
import { fail, rateLimited, readJson, requireUser } from "@/lib/http";
import { isBookableFreeDay, parseDateKey } from "@/lib/launch";
import { hasFreeSlot, uniqueSlug } from "@/lib/products";
import { validateProduct } from "@/lib/validation";

const isUniqueClash = (e: unknown) => (e as { code?: string })?.code === "P2002";

export async function POST(req: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const body = (await readJson(req)) as Record<string, unknown> | null;
  const parsed = validateProduct(body, cloudName());
  if (!parsed.ok) return fail(parsed.error);
  const { categorySlug, ...data } = parsed.data;

  const category = await prisma.category.findUnique({ where: { slug: categorySlug }, select: { id: true } });
  if (!category) return fail("Pick a category");
  // Counted only for valid submissions, so fixing form mistakes doesn't use up the quota.
  if (rateLimited(req, "submit", 10, 60 * 60 * 1000)) return fail("Too many submissions, try again later", 429);

  const launchType = body?.launchType === "PAID" ? "PAID" : "FREE";
  const base = { ...data, slug: await uniqueSlug(data.name), categoryId: category.id, makerId: user.id, launchType } as const;

  if (launchType === "FREE") {
    const day = parseDateKey(body?.launchDate);
    if (!day || !isBookableFreeDay(day)) return fail("Pick an available launch day");
    const linked = await checkBacklink(data.websiteUrl);
    if (linked === null) return fail("We could not reach your website to check the backlink. Try again");
    if (!linked) return fail(`Free launches need a dofollow link to us on your homepage. Add this to your footer: ${backlinkSnippet()}`);

    const product = await prisma
      .$transaction(async (tx) => {
        if (!(await hasFreeSlot(tx, day))) return null;
        return tx.product.create({ data: { ...base, status: "PENDING_REVIEW", launchDate: day }, select: { id: true } });
      })
      .catch((e) => {
        if (isUniqueClash(e)) return "clash" as const; // same name submitted at the same moment
        throw e;
      });
    if (product === "clash") return fail("Something collided, submit again", 409);
    if (!product) return fail("That day just filled up, pick another", 409);
    await emails.submitted(user.email, data.name);
    return NextResponse.json({ id: product.id });
  }

  const product = await prisma.product
    .create({ data: { ...base, status: "PENDING_PAYMENT" }, select: { id: true, name: true } })
    .catch((e) => {
      if (isUniqueClash(e)) return null;
      throw e;
    });
  if (!product) return fail("Something collided, submit again", 409);
  try {
    return NextResponse.json({ id: product.id, checkoutUrl: await startInstantCheckout(product, user) });
  } catch (err) {
    console.error("Checkout creation failed", err);
    // The product is saved as unpaid; the maker can retry payment from the dashboard.
    return NextResponse.json({ id: product.id, error: "Payment could not be started. Try again from your dashboard." }, { status: 502 });
  }
}
