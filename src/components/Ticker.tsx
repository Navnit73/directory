"use client";

import { ActivityBid } from "@/types";
import { Zap, TrendingUp } from "lucide-react";
import { formatCurrency, timeAgo } from "@/lib/utils";

interface TickerProps {
  bids: ActivityBid[];
}

export function Ticker({ bids }: TickerProps) {
  if (!bids || bids.length === 0) return null;

  // Duplicate list to create seamless infinite scrolling ticker effect
  const tickerBids = [...bids, ...bids, ...bids];

  return (
    <div className="w-full bg-gradient-to-r from-pink-950/40 via-purple-950/40 to-zinc-950 border-y border-pink-500/20 py-2.5 overflow-hidden select-none">
      <div className="flex items-center">
        <div className="flex items-center gap-1.5 px-4 bg-zinc-950/90 py-1 border-r border-zinc-800 z-10 font-bold text-xs text-pink-400 shrink-0">
          <Zap className="w-3.5 h-3.5 text-pink-500 fill-pink-500 animate-pulse" />
          <span>LIVE OUTBIDS:</span>
        </div>

        <div className="overflow-hidden flex-1 relative">
          <div className="animate-ticker flex items-center gap-8 pl-4">
            {tickerBids.map((bid, idx) => (
              <div
                key={`${bid.id}-${idx}`}
                className="flex items-center gap-2 text-xs shrink-0 bg-zinc-900/60 px-3 py-1 rounded-full border border-zinc-800/60 text-zinc-300"
              >
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                <span className="font-semibold text-white">{bid.userName}</span>
                <span className="text-zinc-400">claimed</span>
                <span className="font-bold text-pink-400">{bid.listingTitle}</span>
                <span className="text-zinc-400">for</span>
                <span className="font-extrabold text-emerald-400">{formatCurrency(bid.amount)}</span>
                <span className="text-[10px] text-zinc-500">({timeAgo(bid.createdAt)})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
