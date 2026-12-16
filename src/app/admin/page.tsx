"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ShieldAlert, Users, Trophy, DollarSign, Activity, ExternalLink, Ban, CheckCircle2, AlertTriangle, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchAdminData = () => {
    fetch("/api/admin")
      .then((res) => {
        if (res.status === 403) throw new Error("Admin access required.");
        return res.json();
      })
      .then((d) => setData(d))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const [editingAmountMap, setEditingAmountMap] = useState<Record<string, string>>({});

  const handleUpdateStatus = async (listingId: string, status: "LIVE" | "REMOVED" | "BANNED") => {
    setUpdatingId(listingId);
    try {
      const res = await fetch(`/api/admin/listings/${listingId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to update status.");

      // Refresh admin data
      fetchAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to update listing status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateAmount = async (listingId: string) => {
    const rawVal = editingAmountMap[listingId];
    const val = Number(rawVal);
    if (isNaN(val) || val < 0) {
      alert("Please enter a valid non-negative number for amount.");
      return;
    }

    setUpdatingId(listingId);
    try {
      const res = await fetch(`/api/admin/listings/${listingId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: val, status: "LIVE" }),
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to update amount.");

      // Refresh admin data
      fetchAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to update amount.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    if (!confirm("Are you sure you want to delete this payment log entry? Total revenue will update automatically.")) {
      return;
    }
    setUpdatingId(paymentId);
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}`, {
        method: "DELETE",
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to delete payment.");

      fetchAdminData();
    } catch (err: any) {
      alert(err.message || "Failed to delete payment.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d0d0f] text-zinc-100 flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-16 text-center text-zinc-500 font-mono">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-peach mb-2" />
          Loading admin security & moderation portal...
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#0d0d0f] text-zinc-100 flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 max-w-xl w-full mx-auto px-4 py-16 text-center space-y-4 font-mono">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-2xl font-bold text-white">Access Denied</h2>
          <p className="text-xs text-zinc-400">You must be logged in as an ADMIN to view this panel.</p>
          <Link href="/" className="text-peach font-bold text-xs hover:underline block">
            Return to Homepage
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const { stats, listings, recentPayments } = data;

  return (
    <div className="min-h-screen bg-[#0d0d0f] text-zinc-100 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-peach/10 border border-peach/30 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-peach" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white font-mono">ADMIN MODERATION DASHBOARD</h1>
              <p className="text-xs text-zinc-400 font-mono">Manage submissions, suspend spam, ban malicious content, and review revenue.</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
          <div className="bg-[#121215] p-5 rounded-2xl border border-zinc-800 space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-[11px] font-bold uppercase">Total Revenue</span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400">{formatCurrency(stats.totalRevenue)}</div>
          </div>

          <div className="bg-[#121215] p-5 rounded-2xl border border-zinc-800 space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-[11px] font-bold uppercase">Total Users</span>
              <Users className="w-4 h-4 text-peach" />
            </div>
            <div className="text-2xl font-black text-white">{stats.totalUsers}</div>
          </div>

          <div className="bg-[#121215] p-5 rounded-2xl border border-zinc-800 space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-[11px] font-bold uppercase">Listings</span>
              <Trophy className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white">{stats.totalListings}</div>
          </div>

          <div className="bg-[#121215] p-5 rounded-2xl border border-zinc-800 space-y-1">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-[11px] font-bold uppercase">Bids Placed</span>
              <Activity className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-black text-white">{stats.totalBids}</div>
          </div>
        </div>

        {/* Moderation & Payments */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Listings Moderation Column (Takes 2/3 width) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-peach" />
                <span>Listings Moderation & Anti-Spam ({listings.length})</span>
              </h2>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {listings.length === 0 ? (
                <div className="p-8 text-center bg-[#121215] border border-zinc-800 rounded-2xl text-xs font-mono text-zinc-400">
                  No listings created yet.
                </div>
              ) : (
                listings.map((l: any) => {
                  const isUpdating = updatingId === l.id;

                  return (
                    <div
                      key={l.id}
                      className="bg-[#121215] p-4 rounded-2xl border border-zinc-800 text-xs font-mono space-y-3 shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-white truncate">{l.title}</span>
                            <a
                              href={l.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-peach hover:underline flex items-center gap-1 text-[11px] shrink-0"
                            >
                              <span>{l.websiteUrl}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          <p className="text-zinc-400 text-[11px] line-clamp-2">{l.description}</p>
                          <div className="text-[10px] text-zinc-500 flex items-center gap-2 flex-wrap">
                            <span>Owner: @{l.profile?.username} ({l.profile?.user?.email})</span>
                            <span>•</span>
                            <span className="text-zinc-400 font-semibold">Added: {formatDate(l.createdAt)}</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-black text-peach text-sm">{formatCurrency(Number(l.currentAmount))}</div>
                          <div className="text-[10px] text-zinc-400">{l.clicks ?? 0} clicks</div>
                        </div>
                      </div>

                      {/* Manual Amount Override & Direct Activation */}
                      <div className="flex items-center justify-between gap-2 bg-zinc-900/60 p-2 rounded-xl border border-zinc-800/60">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-zinc-400 font-bold uppercase">Manual Amount Override ($):</span>
                          <input
                            type="number"
                            placeholder={String(l.currentAmount || "1")}
                            value={editingAmountMap[l.id] ?? ""}
                            onChange={(e) =>
                              setEditingAmountMap((prev) => ({ ...prev, [l.id]: e.target.value }))
                            }
                            className="w-20 bg-zinc-950 border border-zinc-700/60 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-peach font-mono"
                          />
                        </div>
                        <button
                          onClick={() => handleUpdateAmount(l.id)}
                          disabled={isUpdating || !editingAmountMap[l.id]}
                          className="px-3 py-1 rounded-lg bg-peach text-white font-bold text-[10px] hover:bg-[#ff522b] transition-all disabled:opacity-40 cursor-pointer shadow-sm"
                        >
                          Set Amount & Make Live
                        </button>
                      </div>

                      {/* Status & Moderation Action Buttons */}
                      <div className="flex items-center justify-between border-t border-zinc-800/80 pt-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-zinc-500 text-[10px]">Status:</span>
                          {l.status === "LIVE" && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              LIVE
                            </span>
                          )}
                          {l.status === "REMOVED" && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              REMOVED
                            </span>
                          )}
                          {l.status === "BANNED" && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[10px] font-bold flex items-center gap-1">
                              <Ban className="w-3 h-3" />
                              BANNED
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {l.status !== "LIVE" && (
                            <button
                              onClick={() => handleUpdateStatus(l.id, "LIVE")}
                              disabled={isUpdating}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold transition-all cursor-pointer disabled:opacity-50"
                            >
                              Approve / Live
                            </button>
                          )}

                          {l.status !== "REMOVED" && (
                            <button
                              onClick={() => handleUpdateStatus(l.id, "REMOVED")}
                              disabled={isUpdating}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold transition-all cursor-pointer disabled:opacity-50"
                            >
                              Suspend
                            </button>
                          )}

                          {l.status !== "BANNED" && (
                            <button
                              onClick={() => handleUpdateStatus(l.id, "BANNED")}
                              disabled={isUpdating}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-bold transition-all cursor-pointer disabled:opacity-50"
                            >
                              Ban Spam
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Payment Feed Column (Takes 1/3 width) */}
          <div className="space-y-4 font-mono">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Payments Log</span>
            </h2>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {recentPayments.length === 0 ? (
                <div className="p-8 text-center bg-[#121215] border border-zinc-800 rounded-2xl text-xs text-zinc-400">
                  No payment records found.
                </div>
              ) : (
                recentPayments.map((p: any) => {
                  const linkedListing = p.bids?.[0]?.listing;
                  const isDeleting = updatingId === p.id;

                  return (
                    <div key={p.id} className="bg-[#121215] p-3 rounded-xl border border-zinc-800 text-xs flex items-center justify-between gap-2 shadow-sm">
                      <div className="space-y-0.5 truncate min-w-0 flex-1">
                        <div className="font-bold text-white truncate text-[11px]">{p.user?.email || "Anonymous"}</div>
                        {linkedListing && (
                          <div className="text-[10px] text-peach font-bold truncate">
                            Target: {linkedListing.title} ({linkedListing.websiteUrl})
                          </div>
                        )}
                        <div className="text-[10px] text-zinc-500 truncate">{p.razorpayOrderId}</div>
                        <div className="text-[9px] text-zinc-500 flex items-center gap-2 flex-wrap">
                          <span>Paid: {formatDate(p.createdAt)}</span>
                          {linkedListing?.createdAt && (
                            <>
                              <span>•</span>
                              <span>URL Added: {formatDate(linkedListing.createdAt)}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="font-black text-emerald-400 text-xs">{formatCurrency(Number(p.amount))}</div>
                        <button
                          onClick={() => handleDeletePayment(p.id)}
                          disabled={isDeleting}
                          title="Delete payment entry"
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
