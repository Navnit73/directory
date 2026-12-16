import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { fail, rateLimited, readJson } from "@/lib/http";
import { validateSignup } from "@/lib/validation";

export async function POST(req: Request) {
  if (rateLimited(req, "signup", 5, 60 * 60 * 1000)) return fail("Too many attempts, try again later", 429);
  const parsed = validateSignup(await readJson(req));
  if (!parsed.ok) return fail(parsed.error);
  const { email, name, username, password } = parsed.data;

  const clash = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] }, select: { email: true } });
  if (clash) return fail(clash.email === email ? "An account with this email exists" : "That username is taken", 409);

  const user = await prisma.user
    .create({ data: { email, name, username, password: await bcrypt.hash(password, 12) }, select: { id: true, role: true } })
    .catch((e: { code?: string }) => {
      if (e.code === "P2002") return null; // lost a race for the same email/username
      throw e;
    });
  if (!user) return fail("That email or username was just taken", 409);
  const res = NextResponse.json({ ok: true });
  await setSessionCookie(res, user);
  return res;
}
