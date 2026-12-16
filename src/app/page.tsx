"use client";

import { useEffect, useState, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import { ShareModal } from "@/components/ShareModal";
import { CategoryDropdown } from "@/components/CategoryDropdown";
import { LeaderboardEntry, ActivityBid } from "@/types";
import { formatCurrency, calculateMinimumBid, predictRank, timeAgo, formatExternalUrl } from "@/lib/utils";
import { Flame, Globe, Loader2, Trophy, Plus, Minus, AtSign, ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import confetti from "canvas-confetti";

declare global {
  interface Window {
    Razorpay: any;
  }
}

function AnimatedCounter({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (value <= 0) {
      setDisplayValue(0);
      return;
    }

    let startTime: number | null = null;
    let animationFrameId: number;
    const duration = 1800;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easeOut * value);

      setDisplayValue(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(value);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [value]);

  return <>{displayValue.toLocaleString()}</>;
}

export default function HomePage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [recentBids, setRecentBids] = useState<ActivityBid[]>([]);
  const [loading, setLoading] = useState(true);

  // Hero Bidding Form State
  const [quickInput, setQuickInput] = useState("");
  const [listingTitle, setListingTitle] = useState("");
  const [listingDescription, setListingDescription] = useState("");
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>("indie-projects");
  const [userEditedTitle, setUserEditedTitle] = useState(false);
  const [customBid, setCustomBid] = useState<number>(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  // Collapsible Widgets State (Show more / Show less)
  const [showMoreTrending, setShowMoreTrending] = useState(false);
  const [showMoreActivity, setShowMoreActivity] = useState(false);
  const [selectedEntryForShare, setSelectedEntryForShare] = useState<LeaderboardEntry | null>(null);
  const [liveStats, setLiveStats] = useState<{
    totalRevenue?: number;
    hoursSinceLaunch?: number;
    totalListings?: number;
    totalBidsCount?: number;
    totalUsersCount?: number;
    onlineVisitors?: number;
    totalVisitors?: number;
  }>({});

  const fetchLeaderboardData = () => {
    fetch("/api/leaderboards", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.entries) {
          setEntries(data.entries);
          if (data.entries.length > 0) {
            const topCost = Number(data.entries[0].currentAmount);
            const minRequired = calculateMinimumBid(topCost);
            setCustomBid(minRequired);
          }
        }
        if (data.recentBids) setRecentBids(data.recentBids);
        if (data.totalRevenue !== undefined) {
          setLiveStats({
            totalRevenue: data.totalRevenue,
            hoursSinceLaunch: data.hoursSinceLaunch,
            totalListings: data.totalListings,
            totalBidsCount: data.totalBidsCount,
            totalUsersCount: data.totalUsersCount,
            onlineVisitors: data.onlineVisitors,
            totalVisitors: data.totalVisitors,
          });
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleListingClick = (listingId: string) => {
    if (!listingId) return;

    // Optimistically update clicks in state immediately
    setEntries((prevEntries) =>
      prevEntries.map((e) =>
        e.listing.id === listingId
          ? {
              ...e,
              listing: {
                ...e.listing,
                clicks: (e.listing.clicks ?? 0) + 1,
              },
            }
          : e
      )
    );

    // Send click counter increment to database with keepalive
    fetch(`/api/listings/${listingId}/click`, { method: "POST", keepalive: true })
      .then(() => fetchLeaderboardData())
      .catch(() => {});
  };

  useEffect(() => {
    fetchLeaderboardData();

    // Anonymous real DB visitor session tracking
    let sessionId = typeof window !== "undefined" ? sessionStorage.getItem("tms_session_id") : null;
    if (!sessionId) {
      sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("tms_session_id", sessionId);
      }
    }

    const sendPing = () => {
      fetch("/api/analytics/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, path: "/" }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.onlineVisitors !== undefined) {
            setLiveStats((prev) => ({
              ...prev,
              onlineVisitors: data.onlineVisitors,
              totalVisitors: data.totalVisitors,
            }));
          }
        })
        .catch((err) => console.error(err));
    };

    sendPing();
    const pingInterval = setInterval(sendPing, 15000);

    // 5-second automatic live data polling for instant updates without page reload
    const dataInterval = setInterval(() => {
      fetchLeaderboardData();
    }, 5000);

    // Load Razorpay Checkout Script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      clearInterval(pingInterval);
      clearInterval(dataInterval);
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  // Dynamic handle & X profile avatar detection
  const cleanInput = quickInput.trim();
  const isHandle = cleanInput.startsWith("@");
  const handleName = isHandle ? cleanInput.replace(/^@/, "") : "";
  const avatarUrl = isHandle && handleName.length >= 1
    ? `https://unavatar.io/twitter/${handleName}?fallback=https://api.dicebear.com/7.x/bottts/svg?seed=${handleName}`
    : null;

  // Predict rank based on customBid
  const predictedRank = predictRank(customBid, entries);

  // Calculate total platform revenue from entries sum
  const totalRevenue = useMemo(() => {
    if (liveStats.totalRevenue !== undefined) return liveStats.totalRevenue;
    if (!entries || entries.length === 0) return 0;
    return entries.reduce((acc, curr) => acc + Number(curr.currentAmount), 0);
  }, [entries, liveStats.totalRevenue]);

  // Handle "take it" click from LeaderboardTable: scroll to hero & auto fill required bid amount for that position
  const handleTakeItClick = (entry: LeaderboardEntry) => {
    const amount = Number(entry.currentAmount);
    const minRequired = calculateMinimumBid(amount);
    setCustomBid(minRequired);
    setIsExpanded(true);

    const heroElement = document.getElementById("hero-bid-section");
    if (heroElement) {
      heroElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Direct Inline Hero Form Checkout
  const handleHeroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanInput) {
      setInputError("Please enter your product URL or @handle");
      return;
    }

    const isValidHandle = isHandle && handleName.length >= 1;
    const isValidUrl = (cleanInput.includes(".") && !cleanInput.includes(" ")) || cleanInput.startsWith("http");

    if (!isValidHandle && !isValidUrl) {
      setInputError("Must be a valid website URL (e.g. myapp.com) or @handle (e.g. @username)");
      return;
    }

    setSubmitting(true);
    setInputError(null);

    const cleanUrl = isValidUrl
      ? cleanInput.startsWith("http")
        ? cleanInput
        : `https://${cleanInput}`
      : `https://x.com/${handleName}`;

    const finalTitle = (
      listingTitle.trim() ||
      (isValidHandle ? `@${handleName}` : cleanInput.replace(/^https?:\/\//, "").split("/")[0])
    ).slice(0, 60);

    const finalDescription = (
      listingDescription.trim() ||
      (isValidHandle ? `X Profile @${handleName}` : `Project listing for ${finalTitle}`)
    ).slice(0, 120);

    try {
      // 1. Create or retrieve listing
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: finalTitle,
          description: finalDescription,
          websiteUrl: cleanUrl,
          imageUrl: avatarUrl || undefined,
          categorySlug: selectedCategorySlug,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = `/login?redirect=/`;
          return;
        }
        throw new Error(data.error || "Failed to create listing.");
      }

      const listingId = data.listing.id;

      // 2. Create Razorpay Payment Order
      const orderRes = await fetch("/api/bids/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId,
          customAmount: customBid,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || orderData.error) {
        throw new Error(orderData.error || "Failed to create payment order.");
      }

      if (orderData.checkoutUrl) {
        window.location.href = orderData.checkoutUrl;
        return;
      }

      throw new Error("Unable to initialize payment checkout session.");
    } catch (err: any) {
      setInputError(err.message || "An error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const top1Cost = entries.length > 0 ? Number(entries[0].currentAmount) : 0;
  const top1MinBid = calculateMinimumBid(top1Cost);

  // Trending products sorted by most clicks descending
  const trendingListings = [...entries]
    .sort((a, b) => (b.listing?.clicks ?? 0) - (a.listing?.clicks ?? 0))
    .slice(0, 5);

  const visibleTrending = trendingListings;
  const activityList = recentBids.slice(0, 5).map((b: any) => ({
    title: b.listingTitle,
    rank: b.rank || 1,
    amount: b.amount,
    time: timeAgo(b.createdAt),
    listingId: b.listingId,
    websiteUrl: b.websiteUrl,
  }));

  const visibleActivity = activityList;

  const handleClaimNumber1Click = () => {
    setCustomBid(top1MinBid);
    setIsExpanded(true);
    const heroElement = document.getElementById("hero-bid-section");
    if (heroElement) {
      heroElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0f] text-zinc-100 flex flex-col font-sans selection:bg-peach selection:text-white">
      <Navbar onClaimClick={handleClaimNumber1Click} />

      <main className="flex-1 max-w-3xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* TOP LIVE VISITORS PILL BADGE */}
        <div className="text-center px-1">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f4f3ed] border border-[#e5e3dc] text-[11px] sm:text-xs font-mono text-[#33312e] shadow-sm flex-wrap justify-center leading-normal">
            <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse shrink-0" />
            <span className="text-[#16a34a] font-semibold">
              {(liveStats.onlineVisitors ?? 1).toLocaleString()} online
            </span>
            <span className="text-[#8c887e]">·</span>
            <span className="text-[#33312e]">
              {(liveStats.totalVisitors ?? 1).toLocaleString()} visitors since launch
            </span>
          </div>
        </div>

        {/* HERO TITLE & INLINE BIDDING FORM SECTION */}
        <section id="hero-bid-section" className="text-center space-y-3 pt-1 scroll-mt-20">
          <h1 className="text-2xl sm:text-5xl font-black tracking-tight text-white flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            <span>Claim #1 for</span>
            <span className="inline-flex items-center gap-1 px-3 py-0.5 sm:py-1 rounded-full bg-peach/10 border border-peach/40 text-peach font-mono text-xl sm:text-4xl">
              {formatCurrency(top1MinBid)}
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed px-2">
            New spots start at $1. Featured placement places your project on the board at its matching rank.
          </p>

          {/* INLINE HERO FORM (NO SEPARATE MODAL) */}
          <form onSubmit={handleHeroSubmit} className="max-w-xl mx-auto space-y-3 pt-2 px-1">
            {/* Input Row: Product URL or @handle + Outbid Button */}
            <div className="relative flex items-center bg-[#141418] border border-zinc-800 focus-within:border-peach rounded-full p-1 sm:p-1.5 shadow-xl transition-all">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={handleName}
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover ml-2 border border-zinc-700 shrink-0"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              ) : isHandle ? (
                <AtSign className="w-4 h-4 text-peach ml-2.5 sm:ml-3 shrink-0" />
              ) : (
                <Globe className="w-4 h-4 text-zinc-500 ml-2.5 sm:ml-3 shrink-0" />
              )}

              <input
                type="text"
                value={quickInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuickInput(val);
                  if (inputError) setInputError(null);
                  if (val.trim()) setIsExpanded(true);
                  if (!userEditedTitle) {
                    const clean = val.trim().replace(/^https?:\/\//, "").split("/")[0];
                    setListingTitle(clean.slice(0, 60));
                  }
                }}
                onFocus={() => setIsExpanded(true)}
                placeholder="Your product URL or @handle"
                className="w-full bg-transparent border-none text-xs sm:text-sm text-white px-2.5 outline-none font-mono placeholder:text-zinc-500 min-w-0"
              />

              {!isExpanded && (
                <button
                  type="button"
                  onClick={() => setIsExpanded(true)}
                  className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-peach hover:bg-[#e55b3c] text-white font-bold text-xs font-mono transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer"
                >
                  Claim Spot
                </button>
              )}
            </div>

            {inputError && (
              <p className="text-xs text-red-400 font-mono text-left px-3 pt-0.5">
                {inputError}
              </p>
            )}

            {/* EXPANDED INLINE OPTIONS: NAME (60 CHAR MAX) + ONE-LINE (120 CHAR MAX) + CATEGORY + BID CONTROLS */}
            {isExpanded && (
              <div className="bg-[#121215] border border-zinc-800 rounded-3xl p-4 sm:p-5 text-left space-y-4 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
                {/* Product Name (60 char max) */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                    <span className="font-bold">Product Name</span>
                    <span className={listingTitle.length > 50 ? "text-amber-400" : ""}>
                      {listingTitle.length}/60 char
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={60}
                    value={listingTitle}
                    onChange={(e) => {
                      setUserEditedTitle(true);
                      setListingTitle(e.target.value);
                    }}
                    placeholder="e.g. DevPulse AI"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-peach rounded-xl py-2 px-3 text-xs font-mono text-white outline-none"
                  />
                </div>

                {/* One line description (120 char max) */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                    <span className="font-bold">One line description</span>
                    <span className={listingDescription.length > 100 ? "text-amber-400" : ""}>
                      {listingDescription.length}/120 char
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={120}
                    value={listingDescription}
                    onChange={(e) => setListingDescription(e.target.value)}
                    placeholder="e.g. AI-powered developer productivity telemetry & code review bot."
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-peach rounded-xl py-2 px-3 text-xs font-mono text-white outline-none"
                  />
                </div>

                {/* Category Selection */}
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-zinc-400 font-bold">Category</div>
                  <CategoryDropdown
                    selectedSlug={selectedCategorySlug}
                    onSelect={(cat) => setSelectedCategorySlug(cat.slug)}
                  />
                </div>

                {/* CUSTOM BID CONTROLS & PREDICTED RANK */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-zinc-900/90 border border-zinc-800/80 rounded-2xl p-3 text-xs font-mono">
                  <div className="flex items-center justify-between sm:justify-start gap-2">
                    <span className="text-zinc-400 text-[11px] sm:text-xs font-bold">Placement Amount ($):</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setCustomBid((prev) => Math.max(1, prev - 1))}
                        className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 text-white flex items-center justify-center font-bold hover:bg-zinc-700 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <input
                        type="number"
                        min={1}
                        value={customBid}
                        onChange={(e) => setCustomBid(Math.max(1, Number(e.target.value)))}
                        className="w-20 bg-zinc-800 border border-zinc-700 text-center py-1 px-1 text-white font-black text-xs sm:text-sm rounded-lg outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => setCustomBid((prev) => prev + 10)}
                        className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 text-white flex items-center justify-center font-bold hover:bg-zinc-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Predicted Rank Badge */}
                  <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-peach/10 border border-peach/30 text-peach font-bold shrink-0">
                    <Trophy className="w-4 h-4" />
                    <span>Predicted Rank #{predictedRank}</span>
                  </div>
                </div>

                {/* INLINE SUBMIT CHECKOUT CTA */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-peach hover:bg-[#e55b3c] text-white font-mono font-black text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                  ) : (
                    <>
                      <span className="text-white">PAY ${customBid} & CLAIM RANK #{predictedRank}</span>
                      <ArrowUpRight className="w-4 h-4 text-white" />
                    </>
                  )}
                </button>
              </div>
            )}

            <p className="text-[10px] sm:text-[11px] text-zinc-500 font-mono text-center">
              Already on the list? Enter the same URL or @handle and up your bid.
            </p>

            {inputError && (
              <p className="text-xs text-rose-400 font-mono text-center">{inputError}</p>
            )}
          </form>
        </section>

        {/* 2-COLUMN HIGHLIGHT WIDGETS WITH REAL FAVICONS / AVATARS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* CARD 1: 🔥 Trending right now */}
          <div className="relative bg-[#161414] border border-zinc-800/80 rounded-3xl p-4 space-y-3 shadow-md">
            <div className="flex items-center gap-2 text-sm font-bold text-white pb-1">
              <Flame className="w-4 h-4 text-peach fill-peach" />
              <span>Trending right now</span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              {visibleTrending.map((entry, idx) => {
                const domain = entry.listing.websiteUrl ? entry.listing.websiteUrl.replace(/^https?:\/\//, "").split("/")[0] : entry.listing.title;
                const targetUrl = formatExternalUrl(entry.listing.websiteUrl);
                const avatar = entry.listing.profile?.avatarUrl || `https://unavatar.io/${domain}?fallback=https://api.dicebear.com/7.x/identicon/svg?seed=${domain}`;
                const isHiddenOnMobile = !showMoreTrending && idx >= 2;
                const isSecondItemMaskedOnMobile = !showMoreTrending && idx === 1;

                return (
                  <a
                    key={entry.id}
                    href={targetUrl}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    onClick={() => {
                      if (entry.listing?.id) {
                        handleListingClick(entry.listing.id);
                      }
                    }}
                    className={`group items-center justify-between p-2 rounded-xl transition-all cursor-pointer ${isHiddenOnMobile ? "hidden sm:flex" : "flex"
                      } ${isSecondItemMaskedOnMobile ? "opacity-40 sm:opacity-100 blur-[0.5px] sm:blur-none" : "hover:bg-zinc-100 dark:hover:bg-zinc-900/80"
                      }`}
                  >
                    <div className="flex items-center gap-2.5 truncate min-w-0 flex-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={avatar}
                        alt={domain}
                        className="w-6 h-6 rounded-full object-cover border border-zinc-700/60 shrink-0 bg-zinc-800"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${domain}`;
                        }}
                      />
                      <span className="font-bold text-white text-xs truncate group-hover:text-peach group-hover:underline group-hover:decoration-peach decoration-2 underline-offset-4 transition-all">
                        {domain}
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-400 shrink-0 font-mono ml-2">
                      {entry.listing?.clicks ?? 0} clicks
                    </span>
                  </a>
                );
              })}
            </div>

            {/* Floating "Show more" pill button (ONLY VISIBLE ON MOBILE DEVICES) */}
            <div className="flex justify-center pt-1 sm:hidden">
              <button
                onClick={() => setShowMoreTrending((prev) => !prev)}
                className="px-4 py-1 rounded-full bg-[#242222] hover:bg-zinc-800 text-white font-bold text-xs font-mono border border-zinc-700/80 shadow-lg transition-all cursor-pointer"
              >
                {showMoreTrending ? "Show less" : "Show more"}
              </button>
            </div>
          </div>

          {/* CARD 2: 🟠 Latest activity */}
          <div className="relative bg-[#161414] border border-zinc-800/80 rounded-3xl p-4 space-y-3 shadow-md">
            <div className="flex items-center gap-2 text-sm font-bold text-white pb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-peach shrink-0" />
              <span>Latest activity</span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              {visibleActivity.length === 0 ? (
                <div className="py-4 text-center text-zinc-500 font-mono text-xs">
                  No placements yet. Be the first to claim position #1!
                </div>
              ) : (
                visibleActivity.map((item, idx) => {
                  const domain = item.title ? item.title.replace(/^https?:\/\//, "").split("/")[0] : "spot";
                  const targetUrl = formatExternalUrl(item.websiteUrl || item.title);
                  const avatar = `https://unavatar.io/${domain}?fallback=https://api.dicebear.com/7.x/identicon/svg?seed=${domain}`;
                  const isHiddenOnMobile = !showMoreActivity && idx >= 2;
                  const isSecondItemMaskedOnMobile = !showMoreActivity && idx === 1;

                  return (
                    <a
                      key={idx}
                      href={targetUrl}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      onClick={() => {
                        if (item.listingId) {
                          handleListingClick(item.listingId);
                        }
                      }}
                      className={`group items-center justify-between p-2 rounded-xl transition-all ${isHiddenOnMobile ? "hidden sm:flex" : "flex"
                        } ${isSecondItemMaskedOnMobile ? "opacity-40 sm:opacity-100 blur-[0.5px] sm:blur-none" : "hover:bg-zinc-100 dark:hover:bg-zinc-900/80"
                        }`}
                    >
                      <div className="flex items-center gap-2 truncate min-w-0 flex-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={avatar}
                          alt={item.title}
                          className="w-6 h-6 rounded-full object-cover border border-zinc-700/60 shrink-0 bg-zinc-800"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${domain}`;
                          }}
                        />
                        <span className="font-bold text-white text-xs truncate group-hover:text-peach group-hover:underline group-hover:decoration-peach decoration-2 underline-offset-4 transition-all">
                          {item.title}
                        </span>
                        <span className="text-zinc-400 text-xs shrink-0 font-normal">
                          at #{item.rank} · ${item.amount}
                        </span>
                      </div>

                      <span className="text-xs text-zinc-400 shrink-0 font-mono ml-2">
                        {item.time}
                      </span>
                    </a>
                  );
                })
              )}
            </div>

            {/* Floating "Show more" pill button (ONLY VISIBLE ON MOBILE DEVICES) */}
            <div className="flex justify-center pt-1 sm:hidden">
              <button
                onClick={() => setShowMoreActivity((prev) => !prev)}
                className="px-4 py-1 rounded-full bg-[#242222] hover:bg-zinc-800 text-white font-bold text-xs font-mono border border-zinc-700/80 shadow-lg transition-all cursor-pointer"
              >
                {showMoreActivity ? "Show less" : "Show more"}
              </button>
            </div>
          </div>
        </section>

        {/* MAIN LEADERBOARD SECTION WITH TIER DIVIDERS & PAGINATION */}
        <section className="pt-2">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-20 bg-zinc-900/60 rounded-2xl animate-pulse border border-zinc-800/50" />
              ))}
            </div>
          ) : (
            <LeaderboardTable
              entries={entries}
              onOutbidClick={handleTakeItClick}
              onShareClick={(entry) => setSelectedEntryForShare(entry)}
              onListingClick={handleListingClick}
            />
          )}
        </section>

        {/* REVENUE MILESTONE SECTION AT BOTTOM */}
        <section id="stats-section" className="pt-8 pb-4 text-center font-mono space-y-1.5 scroll-mt-20">
          <p className="text-xs sm:text-sm text-zinc-400 font-medium">
            This <span className="text-peach font-bold">simple side project</span> made
          </p>
          <div className="py-1">
            <span className="text-4xl sm:text-6xl font-black tracking-tight text-zinc-900 dark:text-white">
              <span className="text-peach mr-1">$</span><AnimatedCounter value={totalRevenue} />
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 font-medium">
            since its launch {liveStats.hoursSinceLaunch ?? 1} {liveStats.hoursSinceLaunch === 1 ? "hour" : "hours"} ago
          </p>
        </section>
      </main>

      {/* SHARE MODAL ONLY */}
      <ShareModal
        isOpen={!!selectedEntryForShare}
        onClose={() => setSelectedEntryForShare(null)}
        listing={selectedEntryForShare?.listing || null}
        rank={selectedEntryForShare?.rank}
        amount={selectedEntryForShare ? Number(selectedEntryForShare.currentAmount) : 0}
      />

      <Footer />
    </div>
  );
}
