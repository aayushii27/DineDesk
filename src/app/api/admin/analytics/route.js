
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("dinedesk_token")?.value;

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId || decoded.id;

    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!currentUser || !["ADMIN", "STAFF"].includes(currentUser.role)) {
      return NextResponse.json({ message: "Access denied" }, { status: 403 });
    }

    const [
      totalUsers,
      totalOrders,
      totalReservations,
      paidPayments,
      pendingPayments,
      orderStatuses,
      reservationStatuses,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.order.count(),
      prisma.reservation.count(),
      prisma.payment.aggregate({
        where: { status: "PAID" },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.payment.count({ where: { status: "PENDING" } }),
      prisma.order.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.reservation.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
    ]);

    return NextResponse.json({
      totalUsers,
      totalOrders,
      totalReservations,
      totalRevenue: Number(paidPayments._sum.amount || 0),
      paidPayments: paidPayments._count,
      pendingPayments,
      orderStatuses: orderStatuses.map((item) => ({
        status: item.status,
        count: item._count._all,
      })),
      reservationStatuses: reservationStatuses.map((item) => ({
        status: item.status,
        count: item._count._all,
      })),
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { message: "Unable to load analytics" },
      { status: 500 }
    );
  }
}
