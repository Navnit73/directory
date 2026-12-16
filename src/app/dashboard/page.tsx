import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DateStamp } from "@/components/DateStamp";
import { ProductActions } from "@/components/ProductActions";
import { StatusLabel } from "@/components/StatusLabel";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cld } from "@/lib/image";
import { SITE } from "@/lib/site";
import { backlinkSnippet } from "@/lib/backlink";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ checkout?: string; saved?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  const sp = await searchParams;
  const products = await prisma.product.findMany({
    where: { makerId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, slug: true, name: true, tagline: true, logoUrl: true, status: true, launchType: true, launchDate: true, upvoteCount: true, clicks: true, rejectionReason: true, payments: { where: { status: "SUCCEEDED" }, select: { id: true } } },
  });
  // The redirect back from Dodo proves nothing; only a webhook-confirmed payment counts.
  const returned = sp.checkout ? products.find((p) => p.id === sp.checkout) : undefined;
  const paid = !!returned?.payments.length;

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your products</h1>
          <p className="mt-1 text-sm text-ink-2">Signed in as {user.email}</p>
        </div>
        <Link href="/submit" className="btn-primary">Submit a product</Link>
      </header>

      {returned && (
        <p role="status" className="mb-6 rounded border border-line-strong bg-raised px-4 py-3 text-sm text-ink-2">
          {paid
            ? "Payment confirmed. Your product is in the review queue"
            : "Waiting for the payment provider to confirm. If you completed payment, this updates within a minute; refresh to check"}
        </p>
      )}
      {sp.saved && <p role="status" className="mb-6 rounded border border-line-strong bg-raised px-4 py-3 text-sm text-ink-2">Saved</p>}

      {products.some((p) => p.launchType === "FREE") && (
        <div className="mb-6 rounded border border-line-strong bg-raised px-4 py-3 text-sm text-ink-2">
          <p>Free launches stay listed while your homepage links to us (no nofollow). Put this in your footer:</p>
          <code className="mt-2 block overflow-x-auto font-mono text-xs text-ink">{backlinkSnippet()}</code>
        </div>
      )}

      {products.length === 0 ? (
        <div className="rounded border border-dashed border-line-strong px-6 py-12 text-center">
          <p className="font-medium">No products yet</p>
          <p className="mt-1 text-sm text-ink-2">Submit your first product to book a launch day.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line rounded border border-line bg-card">
          {products.map((p) => (
            <li key={p.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <img src={cld(p.logoUrl, "w_96,h_96,c_fill")} alt="" className="size-12 shrink-0 rounded border border-line object-cover" />
              <div className="min-w-0 flex-1">
                <Link href={`/products/${p.slug}`} className="font-medium hover:underline">{p.name}</Link>
                <p className="truncate text-sm text-ink-2">{p.tagline}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StatusLabel product={p} />
                  <span className="stamp">{p.launchType === "PAID" ? "Instant" : "Free"}</span>
                  {p.launchDate && <DateStamp day={p.launchDate} />}
                  <span className="stamp">{p.upvoteCount} upvotes · {p.clicks} clicks</span>
                </p>
                {p.status === "REJECTED" && p.rejectionReason && <p className="mt-2 text-sm text-bad">{p.rejectionReason}</p>}
                {p.status === "PAUSED" && <p className="mt-2 text-sm text-bad">We could not find your link back to us, so this launch is hidden. Add it again and it comes back after the next check.</p>}
              </div>
              <ProductActions
                id={p.id}
                canPay={!p.payments.length && (p.status === "PENDING_PAYMENT" || (p.launchType === "FREE" && p.status === "PENDING_REVIEW"))}
                canEdit={p.status !== "APPROVED" && p.status !== "PAUSED"}
                payLabel={p.status === "PENDING_PAYMENT" ? "Complete payment" : `Launch instantly · ${SITE.instantPriceLabel}`}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
