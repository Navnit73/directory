import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Calculates minimum required bid amount to take a spot in USD ($).
 * Rule: Exceed current amount by exactly $1 (1 $ gap).
 * Base starting bid for an unranked spot is $5.
 */
export function calculateMinimumBid(currentAmount: number | string): number {
  const numericAmount = typeof currentAmount === "string" ? parseFloat(currentAmount) : currentAmount;
  if (isNaN(numericAmount) || numericAmount <= 0) {
    return 1; // Base starting bid for an unranked spot is $1
  }

  // Exactly $1 gap rule: exceeding by $1 is sufficient to claim the higher rank!
  return Math.ceil(numericAmount + 1);
}

/**
 * Formats monetary amounts in USD ($).
 */
export function formatCurrency(amount: number | string, currency: string = "USD"): string {
  const numericAmount = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(numericAmount)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    maximumFractionDigits: 0,
  }).format(numericAmount);
}

/**
 * Dynamically predicts what rank position a custom bid amount will achieve.
 */
export function predictRank(customBidAmount: number, entries: { currentAmount: number | string }[]): number {
  if (!entries || entries.length === 0) return 1;
  let rank = 1;
  for (const entry of entries) {
    const amount = typeof entry.currentAmount === "string" ? parseFloat(entry.currentAmount) : entry.currentAmount;
    if (customBidAmount > amount) {
      break;
    }
    rank++;
  }
  return rank;
}

export function formatDate(dateString: string | Date): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function timeAgo(dateString: string | Date): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/**
 * Ensures a website URL is absolute and appends utm_source tracking.
 * Target format: https://domain.com/?utm_source=takemyspot.lol
 */
export function formatExternalUrl(url?: string | null, utmSource: string = "takemyspot.lol"): string {
  if (!url) return "#";
  let trimmed = url.trim();
  if (trimmed.startsWith("@")) {
    return `https://x.com/${trimmed.slice(1)}`;
  }
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    trimmed = `https://${trimmed}`;
  }
  try {
    const parsed = new URL(trimmed);
    parsed.searchParams.set("utm_source", utmSource);
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

