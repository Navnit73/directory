"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import { OutbidModal } from "@/components/OutbidModal";
import { ShareModal } from "@/components/ShareModal";
import { LeaderboardEntry } from "@/types";
import { Trophy, Flame, PlusCircle } from "lucide-react";
import Link from "next/link";

export default function LeaderboardsPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntryForOutbid, setSelectedEntryForOutbid] = useState<LeaderboardEntry | null>(null);
  const [selectedEntryForShare, setSelectedEntryForShare] = useState<LeaderboardEntry | null>(null);

  const loadData = () => {
    fetch("/api/leaderboards")
      .then((res) => res.json())
      .then((data) => {
        if (data.entries) setEntries(data.entries);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-pink-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Public Directory</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Flagship Leaderboard</h1>
            <p className="text-xs text-zinc-400 mt-1">Live ranking sorted by highest promotional bid amount.</p>
          </div>

          <Link
            href="/dashboard/listings/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs shadow-md shadow-pink-600/20 transition-colors self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit Your Project</span>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 bg-zinc-900/60 rounded-2xl animate-pulse border border-zinc-800/50" />
            ))}
          </div>
        ) : (
          <LeaderboardTable
            entries={entries}
            onOutbidClick={(entry) => setSelectedEntryForOutbid(entry)}
            onShareClick={(entry) => setSelectedEntryForShare(entry)}
          />
        )}
      </main>

      <OutbidModal
        isOpen={!!selectedEntryForOutbid}
        onClose={() => setSelectedEntryForOutbid(null)}
        listing={selectedEntryForOutbid?.listing || null}
        onSuccess={() => loadData()}
      />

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
