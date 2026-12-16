import { NextResponse } from "next/server";
import { getCurrentUser, type CurrentUser } from "./auth";

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

// shortcut: in-memory per-process limiter; fine for one server (ecosystem.config.js runs 1 instance), move to Redis when scaling out.
const hits = new Map<string, { count: number; reset: number }>();
export function rateLimited(req: Request, bucket: string, max: number, windowMs: number): boolean {
  // Clients can send any of these headers; only trust the one our own proxy sets.
  // The first X-Forwarded-For entry is client-controlled, so use the last hop.
  const ip =
    (process.env.TRUST_CLOUDFLARE === "1" && req.headers.get("cf-connecting-ip")) ||
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    if (hits.size > 10_000) hits.clear();
    hits.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

/** Returns the user, or a 401/403 response to send back. */
export async function requireUser(admin = false): Promise<CurrentUser | NextResponse> {
  const user = await getCurrentUser();
  if (!user) return fail("Sign in required", 401);
  if (admin && user.role !== "ADMIN") return fail("Forbidden", 403);
  return user;
}
