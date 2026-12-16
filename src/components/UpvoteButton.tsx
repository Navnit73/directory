"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronUp } from "lucide-react";

type Props = { productId: string; count: number; upvoted: boolean; signedIn: boolean; open: boolean; size?: "md" | "lg" };

export function UpvoteButton({ productId, count, upvoted, signedIn, open, size = "md" }: Props) {
  const [state, setState] = useState({ count, upvoted });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const login = () => router.push(`/login?next=${encodeURIComponent(pathname)}`);
  const dims = size === "lg" ? "h-14 w-16" : "h-12 w-12";

  // Voting closes when the launch day ends, so final counts (and day badges) stay fixed.
  if (!open) {
    return (
      <div title="Voting closed" className={`${dims} flex shrink-0 flex-col items-center justify-center rounded border border-line text-ink-2`}>
        <ChevronUp size={16} strokeWidth={1.5} aria-hidden />
        <span className="font-mono text-xs tabular-nums">
          {state.count}
          <span className="sr-only"> upvotes, voting closed</span>
        </span>
      </div>
    );
  }

  async function toggle() {
    if (!signedIn) return login();
    setBusy(true);
    setError("");
    const prev = state;
    setState({ upvoted: !prev.upvoted, count: prev.count + (prev.upvoted ? -1 : 1) }); // optimistic
    const res = await fetch(`/api/products/${productId}/upvote`, { method: "POST" });
    if (res.ok) {
      const d = await res.json();
      setState({ count: d.upvoteCount, upvoted: d.upvoted });
    } else {
      setState(prev);
      if (res.status === 401) login();
      else setError((await res.json().catch(() => ({}))).error || "Vote not saved, try again");
    }
    setBusy(false);
  }

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={state.upvoted}
        aria-label={`${state.upvoted ? "Remove upvote" : "Upvote"}, ${state.count} upvotes`}
        className={`${dims} flex flex-col items-center justify-center rounded border transition-colors ${
          state.upvoted ? "border-ember bg-ember-soft text-ember-ink" : "border-line-strong bg-card text-ink hover:border-ink"
        }`}
      >
        <ChevronUp size={16} strokeWidth={2} aria-hidden />
        <span className="font-mono text-xs font-medium tabular-nums">{state.count}</span>
      </button>
      <p role="status" className="absolute top-full right-0 mt-1 w-40 text-right text-xs text-bad">
        {error}
      </p>
    </div>
  );
}
