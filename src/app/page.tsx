import Link from "next/link";
import { DateStamp } from "@/components/DateStamp";
import { LaunchList } from "@/components/LaunchList";
import { prisma } from "@/lib/db";
import { addDays, hoursUntilNextDay, toDateKey, utcDay } from "@/lib/launch";
import { cardSelect, launchesOn } from "@/lib/products";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function Home() {
  const today = utcDay();
  const [todays, pastDays] = await Promise.all([
    launchesOn(today),
    Promise.all(
      [1, 2, 3, 4, 5, 6].map(async (n) => {
        const day = addDays(today, -n);
        const top = await prisma.product.findMany({
          where: { status: "APPROVED", launchDate: day },
          orderBy: [{ upvoteCount: "desc" }, { approvedAt: "asc" }],
          select: cardSelect,
          take: 3,
        });
        return { day, top };
      })
    ),
  ]);
  const hoursLeft = hoursUntilNextDay();

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_300px]">
      <section className="min-w-0">
        <header className="mb-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Launching today</h1>
          <p className="stamp">
            <DateStamp day={today} /> · board closes in {hoursLeft}h
          </p>
        </header>
        <p className="mb-6 max-w-xl text-sm text-ink-2">
          Mac apps, SaaS tools and desktop software from independent makers. Upvote what you would use; the top three get a badge.
        </p>

        {todays.length ? (
          <LaunchList products={todays} />
        ) : (
          <div className="rounded border border-dashed border-line-strong px-6 py-12 text-center">
            <p className="font-medium">Nothing has launched today yet</p>
            <p className="mt-1 text-sm text-ink-2">Instant launches go live the day they are approved</p>
            <Link href="/pricing" className="btn-quiet mt-5">
              How launching works
            </Link>
          </div>
        )}

        {pastDays.some((d) => d.top.length) && (
          <div className="mt-16 space-y-12">
            {pastDays
              .filter((d) => d.top.length)
              .map(({ day, top }) => (
                <section key={toDateKey(day)}>
                  <header className="mb-1 flex items-baseline justify-between border-b border-line pb-2">
                    <DateStamp day={day} />
                    <Link href={`/launches/${toDateKey(day)}`} className="text-xs text-ink-2 hover:text-ink">
                      All launches that day
                    </Link>
                  </header>
                  <LaunchList products={top} />
                </section>
              ))}
          </div>
        )}
      </section>

      <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
        <div className="rounded border border-line bg-card p-5">
          <h2 className="font-medium">Launch your product</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="flex items-baseline justify-between font-medium">
                Free <span className="stamp">30+ days</span>
              </dt>
              <dd className="mt-1 text-ink-2">Book a free launch day at least 30 days out. Limited slots per day.</dd>
            </div>
            <div>
              <dt className="flex items-baseline justify-between font-medium">
                Instant <span className="stamp">{SITE.instantPriceLabel}</span>
              </dt>
              <dd className="mt-1 text-ink-2">Skip the queue. Reviewed first and live the day it is approved.</dd>
            </div>
          </dl>
          <Link href="/submit" className="btn-primary mt-5 w-full">
            Submit a product
          </Link>
        </div>
        <p className="px-1 text-xs leading-relaxed text-ink-3">
          Every product is reviewed by a person before it launches. Boards reset at 00:00 UTC.
        </p>
      </aside>
    </div>
  );
}
