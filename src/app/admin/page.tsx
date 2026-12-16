import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { AdminProductActions, RoleToggle } from "@/components/AdminActions";
import { DateStamp } from "@/components/DateStamp";
import { StatusLabel } from "@/components/StatusLabel";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cld } from "@/lib/image";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const TABS = [
  { key: "review", label: "Review queue" },
  { key: "products", label: "All products" },
  { key: "payments", label: "Payments" },
  { key: "users", label: "Users" },
] as const;

const STATUSES = ["PENDING_PAYMENT", "PENDING_REVIEW", "APPROVED", "REJECTED", "PAUSED"] as const;

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string; status?: string }> }) {
  const user = await getCurrentUser();
  if (user?.role !== "ADMIN") notFound(); // proxy already gates this; the DB role is the real check
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.tab)?.key ?? "review";

  const [inReview, live, paid] = await Promise.all([
    prisma.product.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.product.count({ where: { status: "APPROVED" } }),
    prisma.payment.count({ where: { status: "SUCCEEDED" } }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
      <p className="stamp mt-1">{inReview} in review · {live} approved · {paid} paid launches</p>
      <nav className="mt-6 mb-8 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <Link key={t.key} href={`/admin?tab=${t.key}`} className={`-mb-px border-b-2 px-3 py-2 text-sm whitespace-nowrap ${tab === t.key ? "border-ink text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}>
            {t.label}
            {t.key === "review" && inReview > 0 && <span className="ml-1.5 font-mono text-xs text-ember-ink">{inReview}</span>}
          </Link>
        ))}
      </nav>
      {tab === "review" && <ProductTable where={{ status: "PENDING_REVIEW" }} review />}
      {tab === "products" && <AllProducts status={STATUSES.find((s) => s === sp.status)} />}
      {tab === "payments" && <Payments />}
      {tab === "users" && <Users selfId={user.id} />}
    </div>
  );
}

function AllProducts({ status }: { status?: (typeof STATUSES)[number] }) {
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        {[undefined, ...STATUSES].map((s) => (
          <Link key={s ?? "all"} href={`/admin?tab=products${s ? `&status=${s}` : ""}`} className={`rounded px-2 py-1 ${status === s ? "bg-raised text-ink" : "text-ink-2 hover:text-ink"}`}>
            {s ? s.replace("_", " ").toLowerCase().replace(/^./, (c) => c.toUpperCase()) : "All"}
          </Link>
        ))}
      </div>
      <ProductTable where={status ? { status } : {}} />
    </>
  );
}

async function ProductTable({ where, review = false }: { where: Prisma.ProductWhereInput; review?: boolean }) {
  const products = await prisma.product.findMany({
    where,
    // Paid launches first in the queue, then oldest first.
    orderBy: review ? [{ launchType: "desc" }, { createdAt: "asc" }] : [{ createdAt: "desc" }],
    take: 200,
    include: { maker: { select: { email: true } }, category: { select: { name: true } } },
  });
  if (!products.length) return <p className="py-12 text-sm text-ink-2">{review ? "The queue is empty" : "No products"}</p>;

  return (
    <ul className="divide-y divide-line rounded border border-line bg-card">
      {products.map((p) => (
        <li key={p.id} className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
          <img src={cld(p.logoUrl, "w_96,h_96,c_fill")} alt="" className="size-12 shrink-0 rounded border border-line object-cover" />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline gap-x-3">
              <Link href={`/products/${p.slug}`} className="font-medium hover:underline">{p.name}</Link>
              <a href={p.websiteUrl} target="_blank" rel="noopener noreferrer" className="truncate text-xs text-ink-2 hover:text-ink">{p.websiteUrl}</a>
            </p>
            <p className="truncate text-sm text-ink-2">{p.tagline}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <StatusLabel product={p} />
              <span className={`stamp ${p.launchType === "PAID" ? "text-ember-ink" : ""}`}>{p.launchType === "PAID" ? "Instant (paid)" : "Free"}</span>
              {p.launchDate ? <DateStamp day={p.launchDate} /> : <span className="stamp">Launches on approval</span>}
              <span className="stamp">{p.category.name} · {p.maker.email}</span>
            </p>
          </div>
          <AdminProductActions id={p.id} canApprove={p.status === "PENDING_REVIEW" || p.status === "REJECTED"} />
        </li>
      ))}
    </ul>
  );
}

async function Payments() {
  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { user: { select: { email: true } }, product: { select: { name: true, slug: true } } },
  });
  if (!payments.length) return <p className="py-12 text-sm text-ink-2">No payments yet</p>;
  // A product with more than one successful payment was charged twice: the later ones need a refund.
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const p of [...payments].reverse()) {
    if (p.status !== "SUCCEEDED" || !p.productId) continue;
    if (seen.has(p.productId)) duplicates.add(p.id);
    seen.add(p.productId);
  }
  return (
    <div className="overflow-x-auto rounded border border-line bg-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs text-ink-3">
          <tr>{["Date", "Product", "Customer", "Amount", "Status", "Dodo payment"].map((h) => <th key={h} className="px-4 py-2 font-normal">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-2.5"><DateStamp day={p.createdAt} /></td>
              <td className="px-4 py-2.5">{p.product ? <Link href={`/products/${p.product.slug}`} className="hover:underline">{p.product.name}</Link> : <span className="text-ink-3">Deleted</span>}</td>
              <td className="px-4 py-2.5 text-ink-2">{p.user.email}</td>
              <td className="px-4 py-2.5 font-mono tabular-nums">{p.amount != null ? `${(p.amount / 100).toFixed(2)} ${p.currency ?? ""}` : "–"}</td>
              <td className="px-4 py-2.5 text-ink-2">
                {p.status.toLowerCase()}
                {duplicates.has(p.id) && <span className="ml-2 font-medium text-bad">duplicate, refund</span>}
              </td>
              <td className="px-4 py-2.5 font-mono text-xs text-ink-3">{p.dodoPaymentId ?? p.dodoSessionId}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Users({ selfId }: { selfId: string }) {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    select: { id: true, email: true, name: true, username: true, role: true, createdAt: true, _count: { select: { products: true } } },
  });
  return (
    <ul className="divide-y divide-line rounded border border-line bg-card">
      {users.map((u) => (
        <li key={u.id} className="flex flex-wrap items-center gap-4 p-4">
          <div className="min-w-0 flex-1">
            <p className="font-medium">{u.name} <span className="font-normal text-ink-3">@{u.username}</span></p>
            <p className="stamp">{u.email} · {u._count.products} products · joined <DateStamp day={u.createdAt} /></p>
          </div>
          {u.role === "ADMIN" && <span className="stamp text-ink">Admin</span>}
          {u.id !== selfId && <RoleToggle id={u.id} role={u.role} />}
        </li>
      ))}
    </ul>
  );
}
