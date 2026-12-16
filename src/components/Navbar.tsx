"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Zap, Moon, Sun, Menu, X, Trophy, HelpCircle, Shield } from "lucide-react";

interface NavbarProps {
  onClaimClick?: () => void;
}

export function Navbar({ onClaimClick }: NavbarProps = {}) {
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem("theme") as "dark" | "light" | null;
    const activeTheme = savedTheme || "light";
    setTheme(activeTheme);
    if (activeTheme === "light") {
      document.documentElement.classList.add("light-mode");
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.remove("light-mode");
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    if (newTheme === "light") {
      document.documentElement.classList.add("light-mode");
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.remove("light-mode");
      document.documentElement.classList.add("dark");
    }
  };

  const handleClaim = () => {
    setMobileMenuOpen(false);
    if (onClaimClick) {
      onClaimClick();
    } else {
      const el = document.getElementById("hero-bid-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.location.href = "/#hero-bid-section";
      }
    }
  };

  const isLight = mounted ? theme === "light" : true;

  return (
    <header
      style={{
        backgroundColor: isLight ? "rgba(255, 255, 255, 0.98)" : "rgba(12, 12, 14, 0.98)",
        borderColor: isLight ? "#e4e4e7" : "#27272a",
      }}
      className="w-full backdrop-blur-md sticky top-0 z-50 border-b transition-colors"
    >
      <div className="max-w-3xl mx-auto px-3 sm:px-6 h-15 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 shrink-0 group">
          <div className="w-7 h-7 rounded-lg bg-[#ff6b4a] flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105">
            <Zap className="w-4 h-4 text-black fill-white stroke-[2.5]" />
          </div>
          <span
            style={{ color: isLight ? "#09090b" : "#ffffff" }}
            className="text-base sm:text-lg font-black tracking-tight font-mono"
          >
            takemyspot<span style={{ color: "#ff6b4a" }}>.lol</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden sm:flex items-center gap-5 text-xs sm:text-sm font-semibold font-mono">
          <Link
            href="/how-it-works"
            style={{ color: isLight ? "#3f3f46" : "#a1a1aa" }}
            className="hover:text-[#ff6b4a] transition-colors whitespace-nowrap"
          >
            How it works
          </Link>
          <Link
            href="/rules"
            style={{ color: isLight ? "#3f3f46" : "#a1a1aa" }}
            className="hover:text-[#ff6b4a] transition-colors whitespace-nowrap"
          >
            Rules
          </Link>
        </div>

        {/* Right Section: Theme Toggle, Claim #1, & Mobile Hamburger */}
        <div className="flex items-center gap-2 sm:gap-4 font-semibold font-mono">
          {/* Theme Switcher Button */}
          <button
            type="button"
            onClick={toggleTheme}
            style={{
              backgroundColor: isLight ? "#f4f4f5" : "#18181b",
              borderColor: isLight ? "#e4e4e7" : "#27272a",
            }}
            className="w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-xs hover:opacity-80"
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {mounted && theme === "dark" ? (
              <Moon className="w-4 h-4 text-zinc-300" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
          </button>

          {/* Main CTA: ALWAYS VISIBLE ON BOTH MOBILE AND DESKTOP */}
          <button
            type="button"
            onClick={handleClaim}
            className="px-3 sm:px-3.5 py-1.5 rounded-full bg-[#ff6b4a] hover:bg-[#e55b3c] !text-white font-bold text-xs font-mono transition-all shrink-0 shadow-sm hover:scale-105 cursor-pointer"
            style={{ color: "#ffffff" }}
          >
            Claim #1
          </button>

          {/* Hamburger Menu Button (ONLY VISIBLE ON MOBILE) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              backgroundColor: isLight ? "#f4f4f5" : "#18181b",
              borderColor: isLight ? "#e4e4e7" : "#27272a",
              color: isLight ? "#18181b" : "#ffffff",
            }}
            className="sm:hidden w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer shrink-0"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* MOBILE SIDEBAR / DRAWER OVERLAY */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: isLight ? "rgba(255, 255, 255, 0.98)" : "rgba(12, 12, 14, 0.98)",
            borderColor: isLight ? "#e4e4e7" : "#27272a",
          }}
          className="sm:hidden border-b px-4 py-5 space-y-4 font-mono text-sm shadow-xl transition-all animate-in slide-in-from-top-2"
        >
          {/* Brand Tag Header */}
          <div className="flex items-center gap-2.5 pb-2 border-b border-zinc-200 dark:border-zinc-800">
            <div className="w-6 h-6 rounded-md bg-[#ff6b4a] flex items-center justify-center shrink-0 shadow-sm">
              <Zap className="w-3.5 h-3.5 text-black fill-white stroke-[2.5]" />
            </div>
            <span
              style={{ color: isLight ? "#09090b" : "#ffffff" }}
              className="text-sm font-black tracking-tight font-mono"
            >
              takemyspot<span style={{ color: "#ff6b4a" }}>.lol</span>
            </span>
          </div>

          <div className="space-y-2">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              style={{ color: isLight ? "#18181b" : "#e4e4e7" }}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-peach/10 hover:text-peach font-bold transition-all"
            >
              <Trophy className="w-4 h-4 text-peach" />
              <span>Leaderboard</span>
            </Link>

            <Link
              href="/how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              style={{ color: isLight ? "#18181b" : "#e4e4e7" }}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-peach/10 hover:text-peach font-bold transition-all"
            >
              <HelpCircle className="w-4 h-4 text-peach" />
              <span>How it works</span>
            </Link>

            <Link
              href="/rules"
              onClick={() => setMobileMenuOpen(false)}
              style={{ color: isLight ? "#18181b" : "#e4e4e7" }}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-peach/10 hover:text-peach font-bold transition-all"
            >
              <Shield className="w-4 h-4 text-peach" />
              <span>Rules</span>
            </Link>
          </div>

          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={handleClaim}
              className="w-full py-2.5 rounded-xl bg-[#ff6b4a] hover:bg-[#e55b3c] text-white font-bold text-xs font-mono transition-all shadow-md text-center cursor-pointer"
            >
              Claim #1 Spot Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
