
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

async function getAuthorizedUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("dinedesk_token")?.value;

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!["ADMIN", "STAFF"].includes(decoded.role)) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

// GET: View all reservations (Admin and Staff)
export async function GET() {
  try {
    const user = await getAuthorizedUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized. Admin or Staff access required." },
        { status: 401 }
      );
    }

    const reservations = await prisma.reservation.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: [{ date: "asc" }, { time: "asc" }],
    });

    return NextResponse.json({ reservations });
  } catch (error) {
    console.error("Reservation fetch error:", error);

    return NextResponse.json(
      { message: "Unable to fetch reservations." },
      { status: 500 }
    );
  }
}

// PATCH: Update reservation status
export async function PATCH(request) {
  try {
    const user = await getAuthorizedUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized. Admin or Staff access required." },
        { status: 401 }
      );
    }

    const { id, status } = await request.json();

    const allowedStatuses = [
      "CONFIRMED",
      "CANCELLED",
      "COMPLETED",
    ];

    if (!id || !allowedStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid reservation ID or status." },
        { status: 400 }
      );
    }

    const existing = await prisma.reservation.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Reservation not found." },
        { status: 404 }
      );
    }

    if (
      existing.status === "CANCELLED" ||
      existing.status === "COMPLETED"
    ) {
      return NextResponse.json(
        { message: "This reservation can no longer be changed." },
        { status: 400 }
      );
    }

    if (
      status === "COMPLETED" &&
      existing.status !== "CONFIRMED"
    ) {
      return NextResponse.json(
        { message: "Only confirmed reservations can be completed." },
        { status: 400 }
      );
    }

    const reservation = await prisma.reservation.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      message: `Reservation ${status.toLowerCase()} successfully.`,
      reservation,
    });
  } catch (error) {
    console.error("Reservation update error:", error);

    return NextResponse.json(
      { message: "Unable to update reservation." },
      { status: 500 }
    );
  }
}
