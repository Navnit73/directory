"use client";

import { useState } from "react";
import { Listing } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { X, Copy, Check, Share2, MessageCircle, ExternalLink } from "lucide-react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing | null;
  rank?: number;
  amount?: number;
}

export function ShareModal({ isOpen, onClose, listing, rank, amount }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !listing) return null;

  const currentRank = rank || listing.rank || 1;
  const currentAmount = amount || Number(listing.currentAmount);

  const appUrl = typeof window !== "undefined" ? window.location.origin : "https://takemyspot.lol";
  const shareUrl = `${appUrl}/listing/${listing.id}`;
  const shareText = `I claimed rank #${currentRank} for "${listing.title}" on Take My Spot! ⚡ Take my spot here:`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  const redditShareUrl = `https://reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(`Rank #${currentRank} on Take My Spot — ${listing.title}`)}`;

  const cleanDomain = listing.websiteUrl ? listing.websiteUrl.replace(/^https?:\/\//, "").split("/")[0].split(":")[0] : "";
  const avatarUrl = listing.imageUrl || (cleanDomain ? `https://unavatar.io/${cleanDomain}?fallback=https://www.google.com/s2/favicons?domain=${cleanDomain}&sz=128` : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(listing.title)}`);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="share-modal-card relative w-full max-w-md rounded-3xl p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-4 transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-peach/10 border border-peach/20 flex items-center justify-center text-peach shrink-0">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="share-modal-text-main text-base font-bold text-zinc-900 dark:text-white">
                Share Rank #{currentRank}
              </h3>
              <p className="share-modal-text-sub text-xs text-zinc-500 dark:text-zinc-400">
                Challenge rivals to take your spot
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-white rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Dynamic Social Card Preview (Seamless Light & Dark Theme) */}
        <div className="share-modal-box relative w-full rounded-2xl p-4 bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-3 transition-colors">
          <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800 pb-2">
            <span className="text-peach font-bold">takemyspot.lol</span>
            <span>Rank Card Preview</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatarUrl}
                alt={listing.title}
                className="w-11 h-11 rounded-2xl object-cover shrink-0 shadow-sm border border-zinc-200 dark:border-zinc-700/60"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(listing.title)}`;
                }}
              />
              <div className="min-w-0 flex-1">
                <h4 className="share-modal-text-main font-bold text-sm sm:text-base text-zinc-900 dark:text-white truncate">
                  {listing.title}
                </h4>
                <p className="share-modal-text-sub text-xs text-zinc-600 dark:text-zinc-300 line-clamp-1 leading-snug">
                  {listing.description}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-xl sm:text-2xl font-extrabold text-peach font-mono leading-none">
                #{currentRank}
              </div>
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                {formatCurrency(currentAmount)}
              </div>
            </div>
          </div>

          <div className="pt-2 text-[11px] share-modal-text-sub text-zinc-500 dark:text-zinc-400 flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800">
            <span>Take my spot at takemyspot.lol</span>
            <ExternalLink className="w-3.5 h-3.5 text-peach" />
          </div>
        </div>

        {/* Share Buttons Row */}
        <div className="grid grid-cols-3 gap-2">
          <a
            href={twitterShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="share-modal-box flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:text-sky-500 dark:hover:text-sky-400 transition-colors text-xs font-semibold whitespace-nowrap"
          >
            <svg className="w-3.5 h-3.5 fill-current text-sky-500 shrink-0" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span>X / Twitter</span>
          </a>

          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="share-modal-box flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors text-xs font-semibold whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>WhatsApp</span>
          </a>

          <a
            href={redditShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="share-modal-box flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:text-orange-500 dark:hover:text-orange-400 transition-colors text-xs font-semibold whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
            <span>Reddit</span>
          </a>
        </div>

        {/* Copy Link Field */}
        <div className="share-modal-box flex items-center gap-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-1.5 pl-3">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="bg-transparent text-xs share-modal-text-main text-zinc-700 dark:text-zinc-300 flex-1 outline-none font-mono min-w-0"
          />
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-peach hover:bg-[#e55b3c] text-white text-xs font-bold transition-colors shrink-0 cursor-pointer shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span className="text-white">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-white" />
                <span className="text-white">Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
