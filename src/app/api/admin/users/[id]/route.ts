import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { fail, readJson, requireUser } from "@/lib/http";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireUser(true);
  if (admin instanceof NextResponse) return admin;

  const id = (await params).id;
  const body = (await readJson(req)) as { role?: unknown } | null;
  const role = body?.role === "ADMIN" ? "ADMIN" : body?.role === "USER" ? "USER" : null;
  if (!role) return fail("Unknown role");
  if (id === admin.id) return fail("You cannot change your own role");

  const updated = await prisma.user.updateMany({ where: { id }, data: { role } });
  return updated.count ? NextResponse.json({ ok: true }) : fail("Not found", 404);
}
