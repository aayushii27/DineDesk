
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

async function authorized() {
  const token = (await cookies()).get("dinedesk_token")?.value;
  if (!token) return false;

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    return ["ADMIN", "STAFF"].includes(user.role);
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    if (!(await authorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const tables = await prisma.diningTable.findMany({
      orderBy: { number: "asc" },
    });

    return NextResponse.json({ tables });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Unable to fetch tables." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    if (!(await authorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { number, capacity } = await request.json();

    if (
      !Number.isInteger(number) ||
      number < 1 ||
      !Number.isInteger(capacity) ||
      capacity < 1 ||
      capacity > 20
    ) {
      return NextResponse.json(
        { message: "Enter a valid table number and capacity (1–20)." },
        { status: 400 }
      );
    }

    const table = await prisma.diningTable.create({
      data: { number, capacity },
    });

    return NextResponse.json(
      { message: "Table added successfully.", table },
      { status: 201 }
    );
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { message: "That table number already exists." },
        { status: 409 }
      );
    }

    console.error(error);
    return NextResponse.json(
      { message: "Unable to add table." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    if (!(await authorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id, capacity, isActive } = await request.json();

    if (!id || (capacity === undefined && isActive === undefined)) {
      return NextResponse.json(
        { message: "Table ID and an update are required." },
        { status: 400 }
      );
    }

    const data = {};

    if (capacity !== undefined) {
      if (!Number.isInteger(capacity) || capacity < 1 || capacity > 20) {
        return NextResponse.json(
          { message: "Capacity must be between 1 and 20." },
          { status: 400 }
        );
      }
      data.capacity = capacity;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return NextResponse.json(
          { message: "Invalid active status." },
          { status: 400 }
        );
      }

      // Do not deactivate a table that has a future pending/confirmed booking.
      if (!isActive) {
        const table = await prisma.diningTable.findUnique({ where: { id } });

        if (!table) {
          return NextResponse.json(
            { message: "Table not found." },
            { status: 404 }
          );
        }

        const booking = await prisma.reservation.findFirst({
          where: {
            tableNumber: table.number,
            date: { gte: new Date() },
            status: { in: ["PENDING", "CONFIRMED"] },
          },
        });

        if (booking) {
          return NextResponse.json(
            { message: "This table has a future reservation and cannot be deactivated." },
            { status: 409 }
          );
        }
      }

      data.isActive = isActive;
    }

    const table = await prisma.diningTable.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      message: "Table updated successfully.",
      table,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Unable to update table." },
      { status: 500 }
    );
  }
}
