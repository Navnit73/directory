"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Zap, PlusCircle, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

export default function NewListingPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !websiteUrl) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          websiteUrl,
          imageUrl: imageUrl || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = "/login?redirect=/dashboard/listings/new";
          return;
        }
        throw new Error(data.error || "Failed to create listing.");
      }

      window.location.href = `/listing/${data.listing.id}`;
    } catch (err: any) {
      setError(err.message || "An error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-10 space-y-6">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="glass-panel border border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-pink-500">
              <Zap className="w-5 h-5 fill-pink-500" />
              <h1 className="text-2xl font-black text-white">SUBMIT YOUR SPOT</h1>
            </div>
            <p className="text-xs text-zinc-400">
              List your startup or indie project on the flagship leaderboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase mb-1.5">
                Project Name / Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. DevTool AI"
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl py-2.5 px-3.5 text-sm text-white outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase mb-1.5">
                Short Tagline / Description * (max 160 chars)
              </label>
              <textarea
                required
                maxLength={160}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="AI code review bot that automates pull requests..."
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl py-2.5 px-3.5 text-sm text-white outline-none transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase mb-1.5">
                Website / Product URL *
              </label>
              <input
                type="url"
                required
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://yourproduct.com"
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl py-2.5 px-3.5 text-sm text-white outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 uppercase mb-1.5">
                Project Image / Screenshot URL (Optional)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 rounded-xl py-2.5 px-3.5 text-sm text-white outline-none transition-all"
              />
            </div>

            {error && <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-sm shadow-lg shadow-pink-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Project...</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" />
                  <span>Publish Listing to Board</span>
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
