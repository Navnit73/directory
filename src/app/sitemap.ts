import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { liveWhere } from "@/lib/products";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await prisma.product.findMany({ where: liveWhere(), select: { slug: true, updatedAt: true }, take: 50_000 });
  return [
    { url: SITE.url, changeFrequency: "daily", priority: 1 },
    { url: `${SITE.url}/explore`, changeFrequency: "daily" },
    { url: `${SITE.url}/pricing` },
    ...products.map((p) => ({ url: `${SITE.url}/products/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
