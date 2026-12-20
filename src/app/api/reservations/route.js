
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

const TIME_SLOTS = [
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
  "09:00 PM"
];

const TOTAL_TABLES = 10;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const time = searchParams.get("time");

    if (!date || !time || !TIME_SLOTS.includes(time)) {
      return NextResponse.json(
        { message: "Select a valid date and time." },
        { status: 400 }
      );
    }

    const dateValue = new Date(`${date}T00:00:00.000Z`);

    if (Number.isNaN(dateValue.getTime())) {
      return NextResponse.json({ message: "Invalid date." }, { status: 400 });
    }

    const booked = await prisma.reservation.findMany({
      where: {
        date: dateValue,
        time,
        status: { not: "CANCELLED" },
        tableNumber: { not: null }
      },
      select: { tableNumber: true }
    });

    const occupied = booked.map(item => item.tableNumber);
    const available = Array.from(
      { length: TOTAL_TABLES },
      (_, index) => index + 1
    ).filter(number => !occupied.includes(number));

    return NextResponse.json({
      availableTables: available,
      totalTables: TOTAL_TABLES,
      slots: TIME_SLOTS
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Unable to check table availability." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const token = request.cookies.get("dinedesk_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please login before booking." },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const customer = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!customer || customer.role !== "CUSTOMER") {
      return NextResponse.json(
        { message: "Customer account not found." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { date, time, guests, specialRequest } = body;

    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !TIME_SLOTS.includes(time) ||
      !Number.isInteger(guests) ||
      guests < 1 ||
      guests > 6
    ) {
      return NextResponse.json(
        { message: "Please enter valid booking details. Maximum 6 guests per table." },
        { status: 400 }
      );
    }

    const dateValue = new Date(`${date}T00:00:00.000Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (
      Number.isNaN(dateValue.getTime()) ||
      dateValue < today
    ) {
      return NextResponse.json(
        { message: "Please select today or a future date." },
        { status: 400 }
      );
    }

    const reservation = await prisma.$transaction(
      async tx => {
        const existing = await tx.reservation.findMany({
          where: {
            date: dateValue,
            time,
            status: { not: "CANCELLED" },
            tableNumber: { not: null }
          },
          select: { tableNumber: true }
        });

        const occupied = existing.map(item => item.tableNumber);

        const tableNumber = Array.from(
          { length: TOTAL_TABLES },
          (_, index) => index + 1
        ).find(number => !occupied.includes(number));

        if (!tableNumber) {
          throw new Error("NO_TABLES_AVAILABLE");
        }

        return tx.reservation.create({
          data: {
            userId: customer.id,
            date: dateValue,
            time,
            guests,
            tableNumber,
            specialRequest: specialRequest?.trim() || null
          }
        });
      },
      { isolationLevel: "Serializable" }
    );

    return NextResponse.json({
      success: true,
      message: "Table reserved successfully!",
      reservation
    }, { status: 201 });

  } catch (error) {
    if (error.message === "NO_TABLES_AVAILABLE") {
      return NextResponse.json(
        { message: "Sorry, all tables are booked for this time." },
        { status: 409 }
      );
    }

    console.error("Reservation error:", error);

    return NextResponse.json(
      { message: "Unable to create reservation. Please try again." },
      { status: 500 }
    );
  }
}
