import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { DateStamp } from "@/components/DateStamp";
import { UpvoteButton } from "@/components/UpvoteButton";
import { getCurrentUser } from "@/lib/auth";
import { platformLabel, pricingLabel } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { cld } from "@/lib/image";
import { toDateKey, utcDay } from "@/lib/launch";
import { isLive, upvotedIds, votingOpen } from "@/lib/products";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const getProduct = (slug: string) =>
  prisma.product.findUnique({
    where: { slug },
    include: { category: true, maker: { select: { name: true, username: true } } },
  });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p || !isLive(p)) return { title: "Product", robots: { index: false } };
  return {
    title: `${p.name}: ${p.tagline}`,
    description: p.description.slice(0, 160),
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description: p.tagline, images: [cld(p.screenshots[0] ?? p.logoUrl, "w_1200,h_630,c_fill")] },
  };
}

export default async function ProductPage({ params }: Props) {
  const [p, user] = await Promise.all([getProduct((await params).slug), getCurrentUser()]);
  if (!p) notFound();
  const live = isLive(p);
  const canPreview = user && (user.id === p.makerId || user.role === "ADMIN");
  if (!live && !canPreview) notFound();

  const voted = live ? await upvotedIds(user?.id, [p.id]) : new Set<string>();
  // Day badge: top three of a finished day.
  let dayRank = 0;
  if (live && p.launchDate && p.launchDate < utcDay()) {
    const top = await prisma.product.findMany({
      where: { status: "APPROVED", launchDate: p.launchDate },
      orderBy: [{ upvoteCount: "desc" }, { approvedAt: "asc" }],
      select: { id: true },
      take: 3,
    });
    dayRank = top.findIndex((t) => t.id === p.id) + 1;
  }

  return (
    <article className="max-w-4xl">
      {!live && (
        <p className="mb-6 rounded border border-line-strong bg-raised px-4 py-3 text-sm text-ink-2">
          Preview. Only you can see this page until it launches.{" "}
          <Link href="/dashboard" className="text-ink underline">Back to dashboard</Link>
        </p>
      )}

      <header className="flex flex-wrap items-start gap-5">
        <img src={cld(p.logoUrl, "w_160,h_160,c_fill")} alt={`${p.name} logo`} width={80} height={80} className="size-16 rounded border border-line bg-raised object-cover sm:size-20" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{p.name}</h1>
          <p className="mt-1 text-ink-2 sm:text-lg">{p.tagline}</p>
          {dayRank > 0 && p.launchDate && (
            <Link href={`/launches/${toDateKey(p.launchDate)}`} className="mt-3 inline-flex items-center gap-2 rounded border border-ember px-2 py-1 text-xs font-medium text-ember-ink">
              #{dayRank} product of the day
            </Link>
          )}
        </div>
        <div className="flex w-full items-center gap-3 sm:w-auto">
          {live && (
            <a href={`/go/${p.slug}`} target="_blank" rel="noopener" className="btn-primary h-14 flex-1 px-5 sm:flex-none">
              Visit website <ArrowUpRight size={16} strokeWidth={1.5} />
            </a>
          )}
          {live && <UpvoteButton productId={p.id} count={p.upvoteCount} upvoted={voted.has(p.id)} signedIn={!!user} open={votingOpen(p)} size="lg" />}
        </div>
      </header>

      {p.screenshots.length > 0 && (
        <div className="-mx-4 mt-8 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {p.screenshots.map((s, i) => (
            <a key={s} href={cld(s, "w_2400,c_limit")} target="_blank" rel="noopener" className="shrink-0 snap-start">
              <img
                src={cld(s, "h_720,c_limit")}
                alt={`${p.name} screenshot ${i + 1}`}
                loading={i === 0 ? "eager" : "lazy"}
                className="h-56 w-auto rounded border border-line bg-raised sm:h-80"
              />
            </a>
          ))}
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-[1fr_240px]">
        <div className="min-w-0 break-words whitespace-pre-line text-[15px] leading-relaxed text-ink">{p.description}</div>
        <dl className="space-y-4 text-sm">
          <Meta label="Launched">{p.launchDate ? <DateStamp day={p.launchDate} /> : "Not scheduled"}</Meta>
          <Meta label="Category">
            <Link href={`/explore?category=${p.category.slug}`} className="hover:underline">{p.category.name}</Link>
          </Meta>
          <Meta label="Pricing">{pricingLabel(p.pricing)}</Meta>
          <Meta label="Platforms">{p.platforms.map(platformLabel).join(", ")}</Meta>
          {p.tags.length > 0 && (
            <Meta label="Tags">
              <span className="flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <Link key={t} href={`/explore?q=${encodeURIComponent(t)}`} className="rounded-sm bg-raised px-1.5 py-0.5 font-mono text-xs text-ink-2 hover:text-ink">
                    {t}
                  </Link>
                ))}
              </span>
            </Meta>
          )}
          <Meta label="Maker">{p.maker.name}</Meta>
        </dl>
      </div>
    </article>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className="mt-0.5 text-ink">{children}</dd>
    </div>
  );
}
