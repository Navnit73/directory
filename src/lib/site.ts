export const SITE = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Directory",
  url: (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  description: "A daily launch board for Mac apps, SaaS tools and desktop software. Launch free on a scheduled day, or skip the queue.",
  instantPriceLabel: process.env.NEXT_PUBLIC_INSTANT_PRICE_LABEL || "$29",
};

export const freeSlotsPerDay = () => Math.max(1, Number(process.env.FREE_SLOTS_PER_DAY) || 10);
