
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

export async function GET(request) {
  try {
    const token = request.cookies.get("dinedesk_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const reservations = await prisma.reservation.findMany({
      where: { userId: decoded.userId },
      orderBy: { date: "desc" }
    });

    return NextResponse.json(reservations);

  } catch (error) {
    return NextResponse.json(
      { message: "Unable to load reservations." },
      { status: 401 }
    );
  }
}
