"use client";

import { useState, useEffect } from "react";
import { Listing, LeaderboardEntry } from "@/types";
import { formatCurrency, calculateMinimumBid, predictRank } from "@/lib/utils";
import { Zap, ShieldCheck, X, Loader2, ArrowUpRight, Plus, Minus, Trophy, Sparkles, Globe, User } from "lucide-react";
import confetti from "canvas-confetti";

interface OutbidModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing | null;
  allEntries?: LeaderboardEntry[];
  initialBid?: number;
  onSuccess: (newRank: number, amount: number) => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function OutbidModal({ isOpen, onClose, listing, allEntries = [], initialBid, onSuccess }: OutbidModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentAmount = listing ? Number(listing.currentAmount) : 0;
  const minRequired = calculateMinimumBid(currentAmount);
  const [bidAmount, setBidAmount] = useState<number>(minRequired);

  useEffect(() => {
    if (listing) {
      const min = calculateMinimumBid(Number(listing.currentAmount));
      const targetBid = initialBid && initialBid >= min ? initialBid : min;
      setBidAmount(targetBid);
      setError(null);
    }
  }, [listing, initialBid]);

  if (!isOpen || !listing) return null;

  // Real-time rank prediction based on bid amount
  const predictedRank = predictRank(bidAmount, allEntries);

  const handleIncrement = (delta: number) => {
    setBidAmount((prev) => Math.max(minRequired, prev + delta));
  };

  const handlePayment = async () => {
    if (bidAmount < minRequired) {
      setError(`Minimum amount required to pass is ${formatCurrency(minRequired)}.`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const orderRes = await fetch("/api/bids/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          customAmount: bidAmount,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || orderData.error) {
        if (orderRes.status === 401) {
          window.location.href = `/login?redirect=/listing/${listing.id}`;
          return;
        }
        throw new Error(orderData.error || "Failed to create payment order.");
      }

      if (orderData.checkoutUrl) {
        window.location.href = orderData.checkoutUrl;
        return;
      }

      throw new Error("Unable to initialize payment checkout session.");
    } catch (err: any) {
      setError(err.message || "Payment processing error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-in fade-in duration-200">
      <div className="outbid-modal-card relative w-full max-w-md border rounded-3xl p-6 shadow-2xl space-y-4">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="outbid-close-btn absolute top-4 right-4 p-2 rounded-xl transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-peach flex items-center justify-center shrink-0 shadow-md shadow-orange-500/20">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <div>
            <h3 className="text-base font-black uppercase font-mono tracking-tight outbid-modal-title">
              BOOST YOUR RANK
            </h3>
            <p className="text-xs outbid-modal-subtitle">
              Set placement amount to feature your project higher.
            </p>
          </div>
        </div>

        {/* Target Spot Detail */}
        <div className="outbid-target-box border rounded-2xl p-4 font-mono text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="outbid-label text-[11px]">Target Listing:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-peach/10 border border-peach/30 text-peach font-bold text-xs">
              Current Rank #{listing.rank || "—"}
            </span>
          </div>
          <div className="text-base font-extrabold outbid-modal-title truncate">
            {listing.title}
          </div>
          {listing.websiteUrl && (
            <div className="flex items-center gap-1.5 text-[11px] outbid-label truncate pt-0.5">
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{listing.websiteUrl}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-[11px] outbid-label pt-2 border-t border-zinc-200/30">
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" /> @{listing.profile?.username || "spot_creator"}
            </span>
            <span>
              Current Paid: <strong className="text-emerald-500 font-bold">{formatCurrency(currentAmount)}</strong>
            </span>
          </div>
        </div>

        {/* Dynamic Rank Prediction Box */}
        <div
          className={`p-3.5 rounded-2xl border font-mono text-xs flex items-center justify-between transition-all ${
            predictedRank === 1
              ? "bg-amber-500/10 border-amber-500/40 text-amber-600"
              : "bg-peach/10 border-peach/30 text-peach"
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-xs">
            {predictedRank === 1 ? (
              <Trophy className="w-4 h-4 text-amber-500" />
            ) : (
              <Sparkles className="w-4 h-4 text-peach" />
            )}
            <span>Predicted Rank position:</span>
          </div>
          <span className="text-xs font-black uppercase font-mono px-3 py-1 rounded-xl bg-peach text-white font-bold shadow-sm">
            {predictedRank === 1 ? "👑 Rank #1" : `Rank #${predictedRank}`}
          </span>
        </div>

        {/* Interactive Custom Bid Amount & Increment/Decrement Controls */}
        <div className="space-y-3">
          <label className="block text-[11px] font-mono font-bold uppercase tracking-wider outbid-label">
            Placement Amount ($ USD)
          </label>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleIncrement(-10)}
              className="outbid-step-btn w-11 h-12 rounded-2xl border font-mono font-bold flex items-center justify-center transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98]"
              title="Decrease $10"
            >
              <Minus className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <span className="absolute left-4 top-3 text-lg font-mono font-bold text-zinc-400">$</span>
              <input
                type="number"
                min={minRequired}
                value={bidAmount}
                onChange={(e) => setBidAmount(Math.max(0, Number(e.target.value)))}
                className="outbid-input w-full border focus:border-peach rounded-2xl py-2.5 pl-9 pr-4 text-2xl font-mono font-black outline-none transition-all text-center shadow-inner"
              />
            </div>

            <button
              type="button"
              onClick={() => handleIncrement(10)}
              className="outbid-step-btn w-11 h-12 rounded-2xl border font-mono font-bold flex items-center justify-center transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98]"
              title="Increase $10"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Preset Increment Step Pills */}
          <div className="flex items-center justify-between gap-1.5 font-mono text-[11px] pt-1">
            <span className="outbid-label">Quick add:</span>
            <div className="flex items-center gap-1.5">
              {[10, 50, 100, 500].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => handleIncrement(step)}
                  className="outbid-pill-btn px-3 py-1.5 rounded-xl border hover:border-peach hover:bg-peach/10 font-mono font-bold text-xs transition-all cursor-pointer shadow-sm"
                >
                  +${step}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-mono">
              {error}
            </div>
          )}

          <div className="outbid-target-box border rounded-2xl p-3 text-[11px] font-mono flex items-center gap-2.5 shadow-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="outbid-label">Min bid required: {formatCurrency(minRequired)}. Paying more locks higher rank.</span>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={handlePayment}
          disabled={loading}
          className="w-full py-4 px-5 rounded-2xl bg-peach hover:bg-[#e55b3c] active:scale-[0.99] text-white font-mono font-black text-sm shadow-xl shadow-orange-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span className="text-white">Processing Checkout...</span>
            </>
          ) : (
            <>
              <span className="text-white">PAY {formatCurrency(bidAmount)} & TAKE RANK #{predictedRank}</span>
              <ArrowUpRight className="w-5 h-5 text-white" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
