import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { liveWhere } from "@/lib/products";
import { SITE } from "@/lib/site";

/** Outbound link: counts the click, then sends the visitor to the product's site. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({ where: { slug, ...liveWhere() }, select: { id: true, websiteUrl: true } });
  if (!product) return NextResponse.redirect(new URL("/", SITE.url));

  await prisma.product.update({ where: { id: product.id }, data: { clicks: { increment: 1 } } });
  const target = new URL(product.websiteUrl);
  target.searchParams.set("ref", new URL(SITE.url).hostname);
  return NextResponse.redirect(target);
}
