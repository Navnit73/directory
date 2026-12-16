import Link from "next/link";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { LaunchList } from "@/components/LaunchList";
import { CATEGORIES, PLATFORMS, PRICING } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { cardSelect, liveWhere } from "@/lib/products";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Explore products" };

const PAGE_SIZE = 30;
type Search = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Explore({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 80);
  const category = CATEGORIES.find((c) => c.slug === one(sp.category))?.slug ?? "";
  const pricing = PRICING.find((p) => p.value === one(sp.pricing))?.value ?? "";
  const platform = PLATFORMS.find((p) => p.value === one(sp.platform))?.value ?? "";
  const sort = one(sp.sort) === "top" ? "top" : "new";
  const page = Math.max(1, Math.min(100, Number(one(sp.page)) || 1));

  const where: Prisma.ProductWhereInput = {
    ...liveWhere(),
    ...(category && { category: { slug: category } }),
    ...(pricing && { pricing }),
    ...(platform && { platforms: { has: platform } }),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { tagline: { contains: q, mode: "insensitive" } },
        { tags: { has: q.toLowerCase() } },
      ],
    }),
  };
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: sort === "top" ? [{ upvoteCount: "desc" }, { launchDate: "desc" }] : [{ launchDate: "desc" }, { upvoteCount: "desc" }],
      select: cardSelect,
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  const params = { q, category, pricing, platform, sort };
  const href = (patch: Record<string, string | number>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, ...patch })) if (v && !(k === "sort" && v === "new") && !(k === "page" && String(v) === "1")) u.set(k, String(v));
    const s = u.toString();
    return s ? `/explore?${s}` : "/explore";
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr]">
      <aside className="min-w-0">
        <form action="/explore" className="mb-6">
          <label htmlFor="q" className="sr-only">Search</label>
          <input id="q" name="q" defaultValue={q} placeholder="Search" className="input" />
          {Object.entries({ category, pricing, platform, sort: sort === "new" ? "" : sort })
            .filter(([, v]) => v)
            .map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        </form>
        <h2 className="mb-2 text-xs font-medium text-ink-3">Categories</h2>
        <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
          <li>
            <Link href={href({ category: "", page: 1 })} className={`block whitespace-nowrap rounded px-2 py-1.5 text-sm ${!category ? "bg-raised text-ink" : "text-ink-2 hover:text-ink"}`}>
              All categories
            </Link>
          </li>
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link href={href({ category: c.slug, page: 1 })} className={`block whitespace-nowrap rounded px-2 py-1.5 text-sm ${category === c.slug ? "bg-raised text-ink" : "text-ink-2 hover:text-ink"}`}>
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      <section className="min-w-0">
        <header className="mb-4 flex flex-wrap items-center gap-3">
          <h1 className="mr-auto text-2xl font-semibold tracking-tight">
            {CATEGORIES.find((c) => c.slug === category)?.name ?? "All products"}
          </h1>
          <form action="/explore" className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            {q && <input type="hidden" name="q" value={q} />}
            {category && <input type="hidden" name="category" value={category} />}
            <select name="pricing" defaultValue={pricing} className="input h-9 sm:w-auto" aria-label="Pricing">
              <option value="">Any pricing</option>
              {PRICING.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
            <select name="platform" defaultValue={platform} className="input h-9 sm:w-auto" aria-label="Platform">
              <option value="">Any platform</option>
              {PLATFORMS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
            <select name="sort" defaultValue={sort} className="input h-9 sm:w-auto" aria-label="Sort">
              <option value="new">Newest</option>
              <option value="top">Most upvoted</option>
            </select>
            <button className="btn-quiet">Apply</button>
          </form>
        </header>
        <p className="stamp mb-2">{total} {total === 1 ? "product" : "products"}{q && ` matching "${q}"`}</p>

        {products.length ? (
          <LaunchList products={products} ranked={false} />
        ) : (
          <p className="py-8 text-sm text-ink-2">
            {q || category || pricing || platform ? "No products match these filters" : "No products have launched yet"}
          </p>
        )}

        {total > PAGE_SIZE && (
          <nav className="mt-8 flex items-center justify-between text-sm">
            {page > 1 ? <Link href={href({ page: page - 1 })} className="btn-quiet">Previous</Link> : <span />}
            <span className="stamp">Page {page} of {Math.ceil(total / PAGE_SIZE)}</span>
            {page * PAGE_SIZE < total ? <Link href={href({ page: page + 1 })} className="btn-quiet">Next</Link> : <span />}
          </nav>
        )}
      </section>
    </div>
  );
}
