import Link from "next/link";
import { Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0c0c0e] py-10 px-4 sm:px-6 lg:px-8 text-zinc-600 dark:text-zinc-400 text-sm transition-colors">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Brand & Tagline */}
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-[#ff6b4a] flex items-center justify-center shrink-0 shadow-sm">
            <Zap className="w-4 h-4 text-black fill-white stroke-[2.5]" />
          </div>
          <div>
            <span className="brand-title text-base font-black tracking-tight text-zinc-900 dark:text-white font-mono">
              takemyspot<span className="text-peach">.lol</span>
            </span>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
              The pay-to-rank leaderboard for projects & creators.
            </p>
          </div>
        </div>

        {/* Essential Navigation Links */}
        <div className="flex items-center gap-4 sm:gap-5 text-xs font-mono font-medium flex-wrap justify-center">
          <Link href="/" className="hover:text-peach transition-colors">
            Leaderboard
          </Link>
          <Link href="/how-it-works" className="hover:text-peach transition-colors">
            How it works
          </Link>
          <Link href="/rules" className="hover:text-peach transition-colors">
            Rules
          </Link>
          <a
            href="mailto:support@takemyspot.lol"
            className="hover:text-peach transition-colors text-zinc-700 dark:text-zinc-300 font-semibold"
          >
            support@takemyspot.lol
          </a>
          <a
            href="https://x.com/supermansandy1m"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-peach transition-colors flex items-center gap-1 text-zinc-700 dark:text-zinc-300 font-semibold"
          >
            <span>@supermansandy1m</span>
          </a>
        </div>
      </div>

      {/* Bottom Copyright & Contact Bar */}
      <div className="max-w-4xl mx-auto mt-8 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-zinc-500">
        <div>
          © {new Date().getFullYear()} takemyspot.lol • Built by{" "}
          <a
            href="https://x.com/supermansandy1m"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-zinc-700 dark:text-zinc-300 hover:text-peach transition-colors underline decoration-peach/40 underline-offset-2"
          >
            @supermansandy1m
          </a>
        </div>
        <div className="flex gap-4">
          <Link href="/terms" className="hover:text-peach transition-colors">Terms</Link>
          <Link href="/privacy" className="hover:text-peach transition-colors">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
