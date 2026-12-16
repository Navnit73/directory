import type { Metadata } from "next";
import { ProductForm } from "@/components/ProductForm";
import { freeSlotOptions } from "@/lib/products";
import { SITE, freeSlotsPerDay } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Submit a product", robots: { index: false } };

export default async function SubmitPage() {
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight">Submit a product</h1>
      <p className="mt-1 mb-10 max-w-xl text-sm text-ink-2">
        Every submission is reviewed before launch. Free launches get one of {freeSlotsPerDay()} slots on a day at least 30 days out.
      </p>
      <ProductForm mode="create" slots={await freeSlotOptions()} instantPriceLabel={SITE.instantPriceLabel} />
    </div>
  );
}
