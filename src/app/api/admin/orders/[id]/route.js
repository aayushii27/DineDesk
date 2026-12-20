
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

export async function GET(request, { params }) {
  try {
    const token = (await cookies()).get("dinedesk_token")?.value;
    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let user;
    try {
      user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return NextResponse.json({ message: "Invalid session" }, { status: 401 });
    }

    if (!["ADMIN", "STAFF"].includes(user.role)) {
      return NextResponse.json({ message: "Access denied" }, { status: 403 });
    }

    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: {
          select: { name: true, email: true, phone: true },
        },
        items: {
          include: {
            product: { select: { name: true } },
          },
        },
        payment: true,
      },
    });

    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to load invoice" }, { status: 500 });
  }
}
