import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DateStamp } from "@/components/DateStamp";
import { LaunchList } from "@/components/LaunchList";
import { addDays, parseDateKey, toDateKey, utcDay } from "@/lib/launch";
import { launchesOn } from "@/lib/products";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ date: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Launches on ${(await params).date}` };
}

export default async function LaunchDay({ params }: Props) {
  const day = parseDateKey((await params).date);
  // Future days stay private until they arrive.
  if (!day || day > utcDay()) notFound();
  const products = await launchesOn(day, 100);
  const prev = addDays(day, -1);
  const next = addDays(day, 1);

  return (
    <div className="max-w-3xl">
      <nav className="mb-6 flex justify-between text-sm text-ink-2">
        <Link href={`/launches/${toDateKey(prev)}`} className="hover:text-ink">Previous day</Link>
        {next <= utcDay() && <Link href={`/launches/${toDateKey(next)}`} className="hover:text-ink">Next day</Link>}
      </nav>
      <DateStamp day={day} />
      <h1 className="mt-1 mb-6 text-2xl font-semibold tracking-tight">Launches</h1>
      {products.length ? <LaunchList products={products} /> : <p className="text-sm text-ink-2">No launches on this day</p>}
    </div>
  );
}
