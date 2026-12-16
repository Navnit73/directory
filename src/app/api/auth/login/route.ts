import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { fail, rateLimited, readJson } from "@/lib/http";

// Compared against when the email is unknown, so response time doesn't reveal which emails exist.
const DUMMY_HASH = "$2b$12$xL6Li10NYqs50lAXP182EeOC6TwmicLomx3eyFzQyUSQx6QywhUVa";

export async function POST(req: Request) {
  if (rateLimited(req, "login", 10, 15 * 60 * 1000)) return fail("Too many attempts, try again in a few minutes", 429);
  const body = (await readJson(req)) as { email?: unknown; password?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) return fail("Email and password are required");

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true, password: true } });
  const ok = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user || !ok) return fail("Wrong email or password", 401);

  const res = NextResponse.json({ ok: true, role: user.role });
  await setSessionCookie(res, user);
  return res;
}
