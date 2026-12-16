"use client";

import { useState, useRef } from "react";
import { LeaderboardEntry } from "@/types";
import { formatCurrency, calculateMinimumBid, timeAgo, formatExternalUrl } from "@/lib/utils";
import { CATEGORIES } from "@/constants/categories";
import {
  Share2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Search,
  Bot,
  Megaphone,
  Code2,
  SlidersHorizontal,
  User,
  Palette,
  FileText,
  Target,
  Scale,
  Gamepad2,
  GraduationCap,
  Heart,
  ShoppingCart,
  Compass,
  Briefcase,
  Mic,
  Coins,
  Building2,
  ShieldCheck,
  MapPin,
  Newspaper,
  Globe,
  Trophy,
  Home,
  Layers,
  LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Search,
  Bot,
  Sparkles,
  Megaphone,
  Code2,
  SlidersHorizontal,
  User,
  Palette,
  Share2,
  FileText,
  Target,
  Scale,
  Gamepad2,
  GraduationCap,
  Heart,
  ShoppingCart,
  Compass,
  Briefcase,
  Mic,
  Coins,
  Building2,
  ShieldCheck,
  MapPin,
  Newspaper,
  Globe,
  Trophy,
  Home,
  LayoutGrid,
  Layers,
};

function getCategoryIcon(iconName: string): LucideIcon {
  return ICON_MAP[iconName] || LayoutGrid;
}

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  onOutbidClick: (entry: LeaderboardEntry) => void;
  onShareClick: (entry: LeaderboardEntry) => void;
  onListingClick?: (listingId: string) => void;
}

export function LeaderboardTable({
  entries,
  onOutbidClick,
  onShareClick,
  onListingClick,
}: LeaderboardTableProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;
  const categoryScrollRef = useRef<HTMLDivElement>(null);

  // Mouse Drag-to-Scroll & Wheel-to-Scroll State
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!categoryScrollRef.current) return;
    setIsDragging(true);
    setHasDragged(false);
    setStartX(e.pageX - categoryScrollRef.current.offsetLeft);
    setScrollLeftState(categoryScrollRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !categoryScrollRef.current) return;
    const x = e.pageX - categoryScrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    if (Math.abs(x - startX) > 5) {
      setHasDragged(true);
    }
    categoryScrollRef.current.scrollLeft = scrollLeftState - walk;
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!categoryScrollRef.current) return;
    if (e.deltaY !== 0) {
      categoryScrollRef.current.scrollLeft += e.deltaY;
    }
  };

  const handleSelectCategory = (slug: string) => {
    if (hasDragged) return;
    setSelectedCategory(slug);
    setCurrentPage(1);
  };

  // Helper to normalize strings for robust category matching (ignores case, spaces, symbols)
  const normalizeCategoryStr = (str?: string | null) =>
    str ? str.toLowerCase().replace(/[^a-z0-9]/g, "") : "";

  // Filter entries based on selected category
  const filteredEntries = entries.filter((e) => {
    if (selectedCategory === "ALL") return true;
    const cat = e.listing?.category;
    if (!cat) return false;

    const selNorm = normalizeCategoryStr(selectedCategory);
    const catSlugNorm = normalizeCategoryStr(cat.slug);
    const catNameNorm = normalizeCategoryStr(cat.name);
    const catIdNorm = normalizeCategoryStr(cat.id);

    return (
      selNorm === catSlugNorm ||
      selNorm === catNameNorm ||
      selNorm === catIdNorm
    );
  });

  const totalEntriesCount = filteredEntries.length;
  const totalPages = Math.max(1, Math.ceil(totalEntriesCount / itemsPerPage));

  // Paginated entries for current page (Max 50 per page)
  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Dynamic Page Sub-Slicing
  const pageTop3 = paginatedEntries.filter((e) => (e.rank ?? 0) <= 3);
  const pageTop10 = paginatedEntries.filter((e) => (e.rank ?? 0) > 3 && (e.rank ?? 0) <= 10);
  const pageTop20 = paginatedEntries.filter((e) => (e.rank ?? 0) > 10 && (e.rank ?? 0) <= 20);
  const pageTop50 = paginatedEntries.filter((e) => (e.rank ?? 0) > 20 && (e.rank ?? 0) <= 50);
  const pageRemaining = paginatedEntries.filter((e) => (e.rank ?? 0) > 50);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    const el = document.getElementById("leaderboard-start");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollCategories = (direction: "left" | "right") => {
    if (categoryScrollRef.current) {
      const scrollAmount = direction === "left" ? -260 : 260;
      categoryScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const getFaviconUrl = (
    websiteUrl?: string | null,
    imageUrl?: string | null,
    avatarUrl?: string | null,
    title?: string | null
  ) => {
    if (imageUrl) return imageUrl;
    if (avatarUrl && !avatarUrl.includes("dicebear")) return avatarUrl;

    if (websiteUrl) {
      const clean = websiteUrl.replace(/^https?:\/\//, "").trim();

      if (clean.includes("x.com/") || clean.includes("twitter.com/")) {
        const handle = clean.split("/")[1]?.replace(/^@/, "");
        if (handle) {
          return `https://unavatar.io/twitter/${handle}`;
        }
      }

      const domain = clean.split("/")[0].split(":")[0];
      if (domain && domain.includes(".")) {
        return `https://unavatar.io/${domain}?fallback=https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
      }
    }

    return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(title || "spot")}`;
  };

  const renderRowItem = (entry: LeaderboardEntry) => {
    const rank = entry.rank;
    const listing = entry.listing;
    const profile = listing.profile;
    const amount = Number(entry.currentAmount);
    const minBid = calculateMinimumBid(amount);
    const targetUrl = formatExternalUrl(listing.websiteUrl);
    const avatar = getFaviconUrl(listing.websiteUrl, listing.imageUrl, profile?.avatarUrl, listing.title);

    return (
      <div
        key={entry.id}
        className="group relative outbid-row-card p-3.5 sm:p-4 hover:bg-zinc-100 dark:hover:bg-zinc-900/60 transition-colors cursor-pointer space-y-2.5 rounded-2xl border border-zinc-200/60 dark:border-zinc-800/80"
      >
        {/* Full Card Overlay Link */}
        <a
          href={targetUrl}
          target="_blank"
          rel="sponsored noopener noreferrer"
          aria-label={`Visit ${listing.title}`}
          onClick={() => {
            if (listing.id) {
              if (onListingClick) {
                onListingClick(listing.id);
              } else {
                fetch(`/api/listings/${listing.id}/click`, { method: "POST", keepalive: true }).catch(() => {});
              }
            }
          }}
          className="absolute inset-0 z-0 rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peach/50"
        />

        {/* Header Row: Rank + Title + Price */}
        <div className="relative z-10 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="font-mono text-xs font-black text-zinc-400 w-6 shrink-0">
              #{rank}
            </span>

            <span className="font-bold text-sm sm:text-base text-zinc-900 dark:text-white group-hover:text-peach group-hover:underline group-hover:decoration-peach decoration-2 underline-offset-4 transition-all truncate">
              {listing.title}
            </span>
          </div>

          <span className="text-sm sm:text-base font-black text-peach font-mono shrink-0">
            {formatCurrency(amount)}
          </span>
        </div>

        {/* Content Row: Image + Description */}
        <div className="relative z-10 flex items-start gap-3 pointer-events-none">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden shrink-0 shadow-sm border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatar}
              alt={listing.title}
              className="w-full h-full object-cover scale-110"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(listing.title)}`;
              }}
            />
          </div>

          <div className="space-y-1 flex-1 min-w-0">
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-2">
              {listing.description}
            </p>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono whitespace-nowrap">
                <span>{timeAgo(listing.updatedAt)}</span>
                <span>•</span>
                {listing.category?.name && (
                  <>
                    <span className="text-zinc-600 dark:text-zinc-300 font-medium truncate max-w-[120px] sm:max-w-[180px]">
                      {listing.category.name}
                    </span>
                    <span>•</span>
                  </>
                )}
                <span className="text-peach font-bold flex items-center gap-1 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-peach animate-pulse" />
                  {listing.clicks ?? 0} clicks
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 pointer-events-auto z-20">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onShareClick(entry);
                  }}
                  className="p-1 text-zinc-400 hover:text-zinc-800 dark:hover:text-white transition-colors"
                  title="Share rank"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onOutbidClick(entry);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-peach/30 bg-peach/10 hover:bg-peach text-[11px] font-mono font-bold text-peach hover:text-white transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
                >
                  Claim Spot <span className="hidden sm:inline text-zinc-400 font-normal">• {formatCurrency(minBid)}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const startRange = totalEntriesCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endRange = Math.min(currentPage * itemsPerPage, totalEntriesCount);

  return (
    <div id="leaderboard-start" className="w-full space-y-6 scroll-mt-24">
      {/* HORIZONTALLY SLIDABLE CATEGORIES BAR */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400 px-0.5">
          <span className="text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
            Categories
          </span>
          <span className="text-zinc-400 text-xs">
            Showing {paginatedEntries.length} of {totalEntriesCount} listings
          </span>
        </div>

        <div className="relative w-full">
          {/* Slidable Pills Container */}
          <div
            ref={categoryScrollRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            onWheel={handleWheel}
            className={`flex items-center gap-2 overflow-x-auto py-1 px-0.5 no-scrollbar scroll-smooth w-full select-none cursor-grab active:cursor-grabbing`}
          >
            {/* ALL Category Pill */}
            <button
              onClick={() => handleSelectCategory("ALL")}
              className={`px-3.5 py-1.5 rounded-full font-mono text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                selectedCategory === "ALL"
                  ? "bg-peach text-white shadow-md border border-peach"
                  : "category-pill-inactive"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>All</span>
            </button>

            {/* Dynamic Category Pills */}
            {CATEGORIES.map((cat) => {
              const Icon = getCategoryIcon(cat.iconName);
              const isSelected =
                selectedCategory === cat.slug ||
                selectedCategory.toLowerCase() === cat.name.toLowerCase();

              return (
                <button
                  key={cat.slug}
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                    isSelected
                      ? "bg-peach text-white shadow-md border border-peach"
                      : "category-pill-inactive"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* EMPTY CATEGORY STATE */}
      {filteredEntries.length === 0 ? (
        <div className="text-center py-12 px-4 bg-[#121215] border border-zinc-800/80 rounded-3xl space-y-3 font-mono">
          <LayoutGrid className="w-8 h-8 text-zinc-500 mx-auto" />
          <p className="text-sm text-zinc-200 font-bold">No spots claimed in this category yet</p>
          <p className="text-xs text-zinc-400">Be the first project to claim a spot in this category!</p>
          <button
            onClick={() => setSelectedCategory("ALL")}
            className="mt-2 px-4 py-2 rounded-xl bg-peach/10 border border-peach/30 text-peach hover:bg-peach hover:text-white transition-all text-xs font-bold cursor-pointer"
          >
            View All Categories
          </button>
        </div>
      ) : (
        <>
          {/* 👑 TOP 3 PODIUM CARDS */}
          {pageTop3.length > 0 && (
            <div className="space-y-4">
              {pageTop3.map((entry) => {
                const rank = entry.rank;
                const listing = entry.listing;
                const profile = listing.profile;
                const amount = Number(entry.currentAmount);
                const targetUrl = formatExternalUrl(listing.websiteUrl);
                const avatar = getFaviconUrl(listing.websiteUrl, listing.imageUrl, profile?.avatarUrl, listing.title);

                const cardClass =
                  rank === 1
                    ? "podium-card-1"
                    : rank === 2
                    ? "podium-card-2"
                    : "podium-card-3";

                const minBid = calculateMinimumBid(amount);

                return (
                  <div
                    key={entry.id}
                    className={`relative ${cardClass} rounded-2xl p-4 sm:p-5 transition-all hover:scale-[1.01] cursor-pointer group space-y-3`}
                  >
                    {/* Full Card Overlay Link */}
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      aria-label={`Open ${listing.title}`}
                      onClick={() => {
                        if (listing.id) {
                          if (onListingClick) {
                            onListingClick(listing.id);
                          } else {
                            fetch(`/api/listings/${listing.id}/click`, { method: "POST", keepalive: true }).catch(() => {});
                          }
                        }
                      }}
                      className="absolute inset-0 z-0 rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peach/50"
                    />

                    {/* Hover Claim Rank Floating Pill Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onOutbidClick(entry);
                      }}
                      className="absolute left-1/2 z-20 -translate-x-1/2 rounded-full bg-peach px-3 py-1 text-xs font-bold font-mono text-white shadow-lg transition-all duration-150 top-0 -translate-y-1/2 pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 cursor-pointer whitespace-nowrap"
                    >
                      claim rank #{rank} for {formatCurrency(minBid)}
                    </button>

                    {/* Header: # Badge + Title + Price */}
                    <div className="relative z-10 flex items-center justify-between gap-2 pointer-events-none">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="px-2 py-0.5 rounded-full bg-peach text-white text-xs font-black font-mono shadow-sm">
                          #{rank}
                        </span>
                        <span className="font-black text-base sm:text-lg text-zinc-900 dark:text-white group-hover:text-peach group-hover:underline group-hover:decoration-peach decoration-2 underline-offset-4 transition-all truncate">
                          {listing.title}
                        </span>
                      </div>

                      <span className="text-base sm:text-xl font-black text-peach font-mono shrink-0">
                        {formatCurrency(amount)}
                      </span>
                    </div>

                    {/* Content: Image + Description */}
                    <div className="relative z-10 flex items-start gap-3 pointer-events-none">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl overflow-hidden shrink-0 shadow-sm border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900 flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={avatar}
                          alt={listing.title}
                          className="w-full h-full object-cover scale-110"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(listing.title)}`;
                          }}
                        />
                      </div>

                      <div className="space-y-1.5 flex-1 min-w-0">
                        <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-3">
                          {listing.description}
                        </p>

                        <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono pt-1 whitespace-nowrap">
                          <span>{timeAgo(listing.updatedAt)}</span>
                          <span>•</span>
                          {listing.category?.name && (
                            <>
                              <span className="text-zinc-600 dark:text-zinc-300 font-medium truncate max-w-[120px] sm:max-w-[180px]">
                                {listing.category.name}
                              </span>
                              <span>•</span>
                            </>
                          )}
                          <span className="text-peach font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-peach animate-pulse" />
                            {listing.clicks ?? 0} clicks
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TIER DIVIDER: TOP 3 */}
          {pageTop3.length > 0 && pageTop10.length > 0 && (
            <div className="relative py-3 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800/80" />
              </div>
              <div className="relative px-3.5 py-1 rounded-full bg-[#121215] border border-zinc-800 text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>TOP 3</span>
              </div>
            </div>
          )}

          {/* TOP 10 RANKS (4-10) */}
          {pageTop10.length > 0 && (
            <div className="bg-[#121215] rounded-2xl border border-zinc-800/80 divide-y divide-zinc-800/60 overflow-hidden">
              {pageTop10.map(renderRowItem)}
            </div>
          )}

          {/* TIER DIVIDER: TOP 10 */}
          {pageTop10.length > 0 && pageTop20.length > 0 && (
            <div className="relative py-3 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800/80" />
              </div>
              <div className="relative px-3.5 py-1 rounded-full bg-[#121215] border border-zinc-800 text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>TOP 10</span>
              </div>
            </div>
          )}

          {/* TOP 20 RANKS (11-20) */}
          {pageTop20.length > 0 && (
            <div className="bg-[#121215] rounded-2xl border border-zinc-800/80 divide-y divide-zinc-800/60 overflow-hidden">
              {pageTop20.map(renderRowItem)}
            </div>
          )}

          {/* TIER DIVIDER: TOP 20 */}
          {pageTop20.length > 0 && pageTop50.length > 0 && (
            <div className="relative py-3 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800/80" />
              </div>
              <div className="relative px-3.5 py-1 rounded-full bg-[#121215] border border-zinc-800 text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>TOP 20</span>
              </div>
            </div>
          )}

          {/* TOP 50 RANKS (21-50) */}
          {pageTop50.length > 0 && (
            <div className="bg-[#121215] rounded-2xl border border-zinc-800/80 divide-y divide-zinc-800/60 overflow-hidden">
              {pageTop50.map(renderRowItem)}
            </div>
          )}

          {/* REMAINING RANKS (51+) ON PAGE 2+ */}
          {pageRemaining.length > 0 && (
            <div className="bg-[#121215] rounded-2xl border border-zinc-800/80 divide-y divide-zinc-800/60 overflow-hidden">
              {pageRemaining.map(renderRowItem)}
            </div>
          )}
        </>
      )}

      {/* CONDITIONAL PAGINATION */}
      {totalEntriesCount > itemsPerPage && (
        <div className="flex items-center justify-between pt-4 border-t border-zinc-800/80 font-mono text-xs">
          <span className="text-zinc-400">
            Showing {startRange}–{endRange} of {totalEntriesCount}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-3 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 font-bold">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
