import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { fail, rateLimited, requireUser } from "@/lib/http";
import { isLive, votingOpen } from "@/lib/products";

/** Toggles the signed-in user's upvote on a live product. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  if (rateLimited(req, "upvote", 60, 60 * 1000)) return fail("Slow down a little", 429);

  const productId = (await params).id;
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { status: true, launchDate: true } });
  if (!product || !isLive(product)) return fail("Not found", 404);
  if (!votingOpen(product)) return fail("Voting closed when this launch day ended", 409);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const removed = await tx.upvote.deleteMany({ where: { userId: user.id, productId } });
      if (removed.count === 0) await tx.upvote.create({ data: { userId: user.id, productId } });
      const { upvoteCount } = await tx.product.update({
        where: { id: productId },
        data: { upvoteCount: { increment: removed.count ? -1 : 1 } },
        select: { upvoteCount: true },
      });
      return { upvoted: removed.count === 0, upvoteCount };
    });
    return NextResponse.json(result);
  } catch {
    return fail("Try again", 409); // two clicks raced on the same vote
  }
}
