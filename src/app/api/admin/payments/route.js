
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

async function authorized() {
  const token = (await cookies()).get("dinedesk_token")?.value;
  if (!token) return false;

  try {
    const role = jwt.verify(token, process.env.JWT_SECRET).role;
    return ["ADMIN", "STAFF"].includes(role);
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    if (!(await authorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const payments = await prisma.payment.findMany({
      include: {
        order: {
          include: {
            customer: {
              select: { name: true, email: true, phone: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ payments });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to fetch payments." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    if (!(await authorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id, status } = await request.json();
    const allowed = ["PAID", "FAILED", "REFUNDED"];

    if (!id || !allowed.includes(status)) {
      return NextResponse.json({ message: "Invalid payment or status." }, { status: 400 });
    }

    const existing = await prisma.payment.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!existing) {
      return NextResponse.json({ message: "Payment not found." }, { status: 404 });
    }

    if (status === "REFUNDED" && existing.status !== "PAID") {
      return NextResponse.json(
        { message: "Only paid payments can be refunded." },
        { status: 400 }
      );
    }

    if (existing.status === "REFUNDED" || existing.status === "FAILED") {
      return NextResponse.json(
        { message: "This payment cannot be updated further." },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      message: `Payment marked ${status}.`,
      payment,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to update payment." }, { status: 500 });
  }
}
