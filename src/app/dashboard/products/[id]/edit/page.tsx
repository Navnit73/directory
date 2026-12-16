import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductForm } from "@/components/ProductForm";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { freeSlotOptions } from "@/lib/products";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit product", robots: { index: false } };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const p = await prisma.product.findUnique({ where: { id: (await params).id }, include: { category: true } });
  if (!user || !p || (p.makerId !== user.id && user.role !== "ADMIN")) notFound();

  // Resubmitting a rejected free launch needs a fresh day.
  const needsDay = p.status === "REJECTED" && p.launchType === "FREE";
  return (
    <div className="max-w-4xl">
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">Edit {p.name}</h1>
      {p.rejectionReason && (
        <p className="mb-8 rounded border border-line-strong bg-raised px-4 py-3 text-sm text-ink-2">
          Not approved: {p.rejectionReason}
        </p>
      )}
      <div className="mt-8">
        <ProductForm
          mode="edit"
          productId={p.id}
          initial={{ ...p, categorySlug: p.category.slug }}
          slots={needsDay ? await freeSlotOptions(p.id) : []}
          instantPriceLabel={SITE.instantPriceLabel}
        />
      </div>
    </div>
  );
}
