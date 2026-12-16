import Link from "next/link";
import { cld } from "@/lib/image";
import { platformLabel, pricingLabel } from "@/lib/catalog";
import { votingOpen, type ProductCard } from "@/lib/products";
import { UpvoteButton } from "./UpvoteButton";

type Props = { product: ProductCard; rank?: number; upvoted: boolean; signedIn: boolean };

export function ProductRow({ product: p, rank, upvoted, signedIn }: Props) {
  return (
    <li className="flex items-center gap-4 border-b border-line py-4 last:border-b-0">
      {rank !== undefined && (
        <span className="hidden w-6 shrink-0 font-mono text-sm text-ink-3 tabular-nums sm:block">{String(rank).padStart(2, "0")}</span>
      )}
      <img
        src={cld(p.logoUrl, "w_112,h_112,c_fill")}
        alt=""
        width={56}
        height={56}
        loading="lazy"
        className="size-12 shrink-0 rounded border border-line bg-raised object-cover sm:size-14"
      />
      <div className="min-w-0 flex-1">
        <Link href={`/products/${p.slug}`} className="font-medium text-ink hover:underline">
          {p.name}
        </Link>
        <p className="truncate text-sm text-ink-2">{p.tagline}</p>
        <p className="mt-1 truncate text-xs text-ink-3">
          <Link href={`/explore?category=${p.category.slug}`} className="hover:text-ink">
            {p.category.name}
          </Link>
          {" · "}
          {pricingLabel(p.pricing)}
          {p.platforms.length > 0 && ` · ${p.platforms.slice(0, 3).map(platformLabel).join(", ")}`}
        </p>
      </div>
      <UpvoteButton productId={p.id} count={p.upvoteCount} upvoted={upvoted} signedIn={signedIn} open={votingOpen({ status: "APPROVED", launchDate: p.launchDate })} />
    </li>
  );
}
