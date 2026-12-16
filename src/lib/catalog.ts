// Fixed vocabularies. Categories are also seeded into the database (prisma/seed.ts).

export const CATEGORIES = [
  { slug: "mac-apps", name: "Mac apps" },
  { slug: "developer-tools", name: "Developer tools" },
  { slug: "productivity", name: "Productivity" },
  { slug: "design", name: "Design" },
  { slug: "ai", name: "AI tools" },
  { slug: "marketing", name: "Marketing" },
  { slug: "sales", name: "Sales and CRM" },
  { slug: "finance", name: "Finance" },
  { slug: "analytics", name: "Analytics" },
  { slug: "writing", name: "Writing" },
  { slug: "communication", name: "Communication" },
  { slug: "education", name: "Education" },
  { slug: "health", name: "Health and fitness" },
  { slug: "security", name: "Security and privacy" },
  { slug: "games", name: "Games" },
  { slug: "other", name: "Other" },
] as const;

export const PLATFORMS = [
  { value: "mac", label: "macOS" },
  { value: "windows", label: "Windows" },
  { value: "linux", label: "Linux" },
  { value: "web", label: "Web" },
  { value: "ios", label: "iOS" },
  { value: "android", label: "Android" },
  { value: "chrome", label: "Browser extension" },
  { value: "api", label: "API" },
] as const;

export const PRICING = [
  { value: "FREE", label: "Free" },
  { value: "FREEMIUM", label: "Freemium" },
  { value: "PAID", label: "Paid" },
  { value: "SUBSCRIPTION", label: "Subscription" },
  { value: "OPEN_SOURCE", label: "Open source" },
] as const;

export type PricingValue = (typeof PRICING)[number]["value"];

export const platformLabel = (v: string) => PLATFORMS.find((p) => p.value === v)?.label ?? v;
export const pricingLabel = (v: string) => PRICING.find((p) => p.value === v)?.label ?? v;
