
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

async function authorized() {
  const token = (await cookies()).get("dinedesk_token")?.value;
  if (!token) return false;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return ["ADMIN", "STAFF", "KITCHEN"].includes(decoded.role);
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    if (!(await authorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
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
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to load orders." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    if (!(await authorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id, status } = await request.json();
    const allowed = [
      "CONFIRMED",
      "PREPARING",
      "READY",
      "SERVED",
      "CANCELLED",
    ];

    if (!id || !allowed.includes(status)) {
      return NextResponse.json({ message: "Invalid order or status." }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    if (["SERVED", "CANCELLED"].includes(existing.status)) {
      return NextResponse.json(
        { message: "This order is already closed." },
        { status: 400 }
      );
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      message: "Order status updated successfully.",
      order,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to update order." }, { status: 500 });
  }
}
