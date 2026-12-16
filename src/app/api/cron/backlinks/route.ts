import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db";
import { checkBacklink } from "@/lib/backlink";
import { emails } from "@/lib/email";
import { fail } from "@/lib/http";

const authorized = (req: Request) => {
  const secret = process.env.CRON_SECRET;
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return !!secret && got.length === want.length && timingSafeEqual(got, want);
};

/** Re-checks free launches: pauses ones whose backlink is gone, restores ones that put it back. */
export async function POST(req: Request) {
  if (!authorized(req)) return fail("Forbidden", 403);
  const products = await prisma.product.findMany({
    where: { launchType: "FREE", status: { in: ["APPROVED", "PAUSED"] } },
    select: { id: true, name: true, status: true, websiteUrl: true, maker: { select: { email: true } } },
  });
  let paused = 0, restored = 0;
  for (const p of products) {
    const linked = await checkBacklink(p.websiteUrl);
    if (linked === null) continue; // site unreachable: try again next run
    if (!linked && p.status === "APPROVED") {
      // Conditional update so an admin change made mid-run is not overwritten.
      const { count } = await prisma.product.updateMany({ where: { id: p.id, status: "APPROVED" }, data: { status: "PAUSED" } });
      if (count) {
        paused++;
        await emails.paused(p.maker.email, p.name);
      }
    } else if (linked && p.status === "PAUSED") {
      restored += (await prisma.product.updateMany({ where: { id: p.id, status: "PAUSED" }, data: { status: "APPROVED" } })).count;
    }
  }
  return NextResponse.json({ checked: products.length, paused, restored });
}
