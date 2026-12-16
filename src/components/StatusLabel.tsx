import { isLive } from "@/lib/products";

type P = { status: string; launchDate: Date | null };

/** Status as quiet text with a small dot; colour only where it carries meaning. */
export function StatusLabel({ product }: { product: P }) {
  const [label, dot] = isLive(product)
    ? ["Live", "bg-good"]
    : ({
        PENDING_PAYMENT: ["Awaiting payment", "bg-ember"],
        PENDING_REVIEW: ["In review", "bg-ink-3"],
        APPROVED: ["Scheduled", "bg-ink"],
        REJECTED: ["Not approved", "bg-bad"],
        PAUSED: ["Paused: backlink missing", "bg-bad"],
      } as Record<string, [string, string]>)[product.status] ?? [product.status, "bg-ink-3"];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-2">
      <span className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
