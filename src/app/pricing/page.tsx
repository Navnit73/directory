import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { SITE, freeSlotsPerDay } from "@/lib/site";

export const metadata: Metadata = { title: "Pricing", description: "Launch free on a scheduled day, or launch instantly." };

const PLANS = [
  {
    name: "Free launch",
    price: "Free",
    note: "30+ days wait",
    points: ["Book any open day at least 30 days out", `${freeSlotsPerDay()} free slots per day`, "Reviewed before launch", "Listed in the directory permanently"],
    cta: "Book a free launch",
  },
  {
    name: "Instant launch",
    price: SITE.instantPriceLabel,
    note: "one-time",
    points: ["Skip the 30-day queue", "Reviewed first", "Live on the day it is approved", "Listed in the directory permanently"],
    cta: "Launch instantly",
  },
];

export default function Pricing() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">Pricing</h1>
      <p className="mt-1 max-w-lg text-sm text-ink-2">Every product gets the same board and the same upvotes. Paying only changes when you launch.</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {PLANS.map((p) => (
          <section key={p.name} className="flex flex-col rounded border border-line bg-card p-6">
            <h2 className="font-medium">{p.name}</h2>
            <p className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-semibold tracking-tight tabular-nums">{p.price}</span>
              <span className="stamp">{p.note}</span>
            </p>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm text-ink-2">
              {p.points.map((pt) => (
                <li key={pt} className="flex gap-2.5">
                  <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-ink-3" />
                  {pt}
                </li>
              ))}
            </ul>
            <Link href="/submit" className={`${p.price === "Free" ? "btn-quiet" : "btn-primary"} mt-8`}>{p.cta}</Link>
          </section>
        ))}
      </div>
      <p className="mt-6 text-xs text-ink-3">Payments are handled by Dodo Payments. Paid launches are not a guarantee of approval or ranking.</p>
    </div>
  );
}
