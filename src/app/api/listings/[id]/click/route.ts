import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const rawParams = await context.params;
    const id = rawParams?.id;
    if (!id) {
      return NextResponse.json({ error: "Listing ID is required." }, { status: 400 });
    }

    const updatedListing = await prisma.listing.update({
      where: { id },
      data: {
        clicks: { increment: 1 },
      },
    });

    return NextResponse.json({ success: true, clicks: updatedListing.clicks });
  } catch (error) {
    console.error("Error recording click:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Internal server error" }, { status: 500 });
  }
}
