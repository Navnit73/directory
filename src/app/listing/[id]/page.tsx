"use client";

import { use, useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OutbidModal } from "@/components/OutbidModal";
import { ShareModal } from "@/components/ShareModal";
import { Listing } from "@/types";
import { formatCurrency, formatDate, timeAgo } from "@/lib/utils";
import { Trophy, ExternalLink, Zap, Share2, History, ArrowLeft, Crown } from "lucide-react";
import Link from "next/link";

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const listingId = resolvedParams.id;

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOutbidModalOpen, setIsOutbidModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const fetchListing = () => {
    fetch(`/api/listings/${listingId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.listing) setListing(data.listing);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchListing();
  }, [listingId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-16 text-center text-zinc-500">
          Loading listing details...
        </main>
        <Footer />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-16 text-center space-y-4">
          <h2 className="text-2xl font-bold text-white">Listing Not Found</h2>
          <Link href="/leaderboards" className="text-pink-400 font-bold hover:underline">
            ← Return to Leaderboard
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const currentAmount = Number(listing.currentAmount);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Leaderboard</span>
        </Link>

        {/* Header Card */}
        <div className="glass-panel border border-zinc-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {listing.profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={listing.profile.avatarUrl}
                  alt={listing.profile.displayName}
                  className="w-16 h-16 rounded-2xl object-cover border border-zinc-700"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center font-bold text-xl text-zinc-400">
                  {listing.profile.displayName.charAt(0)}
                </div>
              )}

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-white">{listing.title}</h1>
                  <a
                    href={listing.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 text-zinc-500 hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <p className="text-xs text-zinc-400">
                  Owner: <strong>@{listing.profile.username}</strong> ({listing.profile.displayName})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <div className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
                <div className="text-[10px] uppercase font-bold text-zinc-400">Current Rank</div>
                <div className="text-2xl font-black text-pink-400">#{listing.rank}</div>
              </div>
              <div className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
                <div className="text-[10px] uppercase font-bold text-zinc-400">Amount Paid</div>
                <div className="text-2xl font-black text-emerald-400">{formatCurrency(currentAmount)}</div>
              </div>
            </div>
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed">{listing.description}</p>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-zinc-900">
            <div className="text-xs text-zinc-400">
              Min to outbid & claim rank: <strong className="text-white">{formatCurrency(listing.minBidRequired || 0)}</strong>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsShareModalOpen(true)}
                className="p-3 rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                title="Share card"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsOutbidModalOpen(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-pink-600/30 transition-all hover:scale-105 cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>CLAIM SPOT & TAKE RANK</span>
              </button>
            </div>
          </div>
        </div>

        {/* Rank & Bid History */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-bold text-white">
            <History className="w-5 h-5 text-pink-400" />
            <h2>Public Bid Ledger</h2>
          </div>

          {listing.bids && listing.bids.length > 0 ? (
            <div className="space-y-2">
              {listing.bids.map((bid) => (
                <div
                  key={bid.id}
                  className="glass-panel p-4 rounded-xl border border-zinc-800/80 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="font-bold text-white">Confirmed Promotional Bid</span>
                    <span className="text-zinc-500">• {formatDate(bid.createdAt)} ({timeAgo(bid.createdAt)})</span>
                  </div>
                  <div className="font-extrabold text-emerald-400 text-sm">
                    {formatCurrency(Number(bid.amount))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-zinc-900/40 rounded-xl border border-zinc-800 text-xs text-zinc-500">
              No historical outbids recorded yet for this spot.
            </div>
          )}
        </div>
      </main>

      <OutbidModal
        isOpen={isOutbidModalOpen}
        onClose={() => setIsOutbidModalOpen(false)}
        listing={listing}
        onSuccess={() => fetchListing()}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        listing={listing}
        rank={listing.rank}
        amount={currentAmount}
      />

      <Footer />
    </div>
  );
}
