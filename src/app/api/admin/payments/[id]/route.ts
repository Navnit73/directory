import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const { id } = await context.params;

    const payment = await prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
    }

    // Delete associated bid records first
    await prisma.bid.deleteMany({
      where: { paymentId: id },
    });

    // Delete payment record
    await prisma.payment.delete({
      where: { id },
    });

    // Recalculate total revenue
    const revenueResult = await prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "SUCCEEDED" },
    });

    return NextResponse.json({
      success: true,
      deletedPaymentId: id,
      newTotalRevenue: Number(revenueResult._sum.amount || 0),
    });
  } catch (error: any) {
    console.error("Error deleting payment record:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
