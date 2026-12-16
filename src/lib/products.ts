import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { freeDayRange, slugify, toDateKey, utcDay } from "./launch";
import { freeSlotsPerDay } from "./site";

export const cardSelect = {
  id: true,
  slug: true,
  name: true,
  tagline: true,
  logoUrl: true,
  upvoteCount: true,
  pricing: true,
  platforms: true,
  launchDate: true,
  category: { select: { slug: true, name: true } },
} satisfies Prisma.ProductSelect;

export type ProductCard = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;

/** Live = approved and its launch day has arrived. This is the whole "automated publishing" mechanism. */
export const liveWhere = (now = new Date()): Prisma.ProductWhereInput => ({
  status: "APPROVED",
  launchDate: { lte: utcDay(now) },
});

export function isLive(p: { status: string; launchDate: Date | null }, now = new Date()) {
  return p.status === "APPROVED" && !!p.launchDate && p.launchDate.getTime() <= utcDay(now).getTime();
}

/** Voting is open only on the launch day itself. */
export function votingOpen(p: { status: string; launchDate: Date | null }, now = new Date()) {
  return p.status === "APPROVED" && !!p.launchDate && p.launchDate.getTime() === utcDay(now).getTime();
}

export function launchesOn(day: Date, take = 50) {
  return prisma.product.findMany({
    where: { status: "APPROVED", launchDate: utcDay(day) },
    orderBy: [{ upvoteCount: "desc" }, { approvedAt: "asc" }],
    select: cardSelect,
    take,
  });
}

export async function upvotedIds(userId: string | undefined, productIds: string[]): Promise<Set<string>> {
  if (!userId || productIds.length === 0) return new Set();
  const rows = await prisma.upvote.findMany({
    where: { userId, productId: { in: productIds } },
    select: { productId: true },
  });
  return new Set(rows.map((r) => r.productId));
}

// Free products holding a slot: anything not rejected and not abandoned at payment.
const holdsSlot: Prisma.ProductWhereInput = { launchType: "FREE", status: { in: ["PENDING_REVIEW", "APPROVED", "PAUSED"] } };

export async function freeSlotUsage(from: Date, to: Date): Promise<Map<string, number>> {
  const rows = await prisma.product.groupBy({
    by: ["launchDate"],
    where: { ...holdsSlot, launchDate: { gte: from, lte: to } },
    _count: { _all: true },
  });
  return new Map(rows.filter((r) => r.launchDate).map((r) => [toDateKey(r.launchDate!), r._count._all]));
}

/** Call inside a transaction before inserting a free product. Serialises bookings for the same day. */
export async function hasFreeSlot(tx: Prisma.TransactionClient, day: Date, excludeProductId?: string): Promise<boolean> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"free-slot:" + toDateKey(day)}))`;
  const taken = await tx.product.count({
    where: { ...holdsSlot, launchDate: day, ...(excludeProductId ? { id: { not: excludeProductId } } : {}) },
  });
  return taken < freeSlotsPerDay();
}

export async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || "product";
  for (let i = 0; i < 5; i++) {
    const candidate = i === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
    if (!(await prisma.product.findUnique({ where: { slug: candidate }, select: { id: true } }))) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

/** Bookable free days with remaining slot counts, for the submit form. */
export async function freeSlotOptions(excludeProductId?: string) {
  const days = freeDayRange();
  const used = await freeSlotUsage(days[0], days[days.length - 1]);
  const mine = excludeProductId
    ? await prisma.product.findUnique({ where: { id: excludeProductId }, select: { launchDate: true, launchType: true, status: true } })
    : null;
  return days.map((d) => {
    const key = toDateKey(d);
    // A rejected product doesn't hold a slot, so nothing to give back; only adjust if it still holds one.
    const ownHold = mine?.launchType === "FREE" && mine.status !== "REJECTED" && mine.launchDate && toDateKey(mine.launchDate) === key ? 1 : 0;
    return {
      key,
      label: d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
      left: freeSlotsPerDay() - (used.get(key) ?? 0) + ownHold,
    };
  });
}
