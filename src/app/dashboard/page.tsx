"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Listing, User } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Trophy, PlusCircle, ExternalLink, Zap, Bell } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser(data.user);
          return fetch("/api/listings");
        } else {
          window.location.href = "/login";
        }
      })
      .then((res) => res?.json())
      .then((data) => {
        if (data?.listings) setListings(data.listings);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-16 text-center text-zinc-500">
          Loading dashboard...
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white">BUILDER DASHBOARD</h1>
            <p className="text-xs text-zinc-400">Welcome back, {user?.profile?.displayName || user?.name}</p>
          </div>

          <Link
            href="/dashboard/listings/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs shadow-md shadow-pink-600/20 transition-colors self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit New Spot</span>
          </Link>
        </div>

        {/* User Listings Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>My Ranked Listings</span>
          </h2>

          {listings.length === 0 ? (
            <div className="p-8 text-center bg-zinc-900/50 rounded-2xl border border-zinc-800 space-y-3">
              <p className="text-sm text-zinc-400">You haven't submitted any listings yet.</p>
              <Link
                href="/dashboard/listings/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-pink-600 text-white text-xs font-bold hover:bg-pink-500 transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Submit Your First Spot</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {listings.map((listing) => {
                const amount = Number(listing.currentAmount);
                return (
                  <div
                    key={listing.id}
                    className="glass-panel p-5 rounded-2xl border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Link href={`/listing/${listing.id}`} className="font-extrabold text-white hover:text-pink-400 transition-colors text-base">
                          {listing.title}
                        </Link>
                        <a href={listing.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-zinc-300">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-1">{listing.description}</p>
                      <div className="text-[11px] text-zinc-500">Created {formatDate(listing.createdAt)}</div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-auto">
                      <div className="text-right">
                        <div className="text-[10px] text-zinc-400 font-bold uppercase">Current Amount</div>
                        <div className="text-lg font-black text-emerald-400">{formatCurrency(amount)}</div>
                      </div>

                      <Link
                        href={`/listing/${listing.id}`}
                        className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs font-bold text-zinc-200 transition-colors"
                      >
                        View & Outbid
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
