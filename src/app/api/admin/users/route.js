
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

async function isAdmin() {
  const token = (await cookies()).get("dinedesk_token")?.value;
  if (!token) return false;

  try {
    return jwt.verify(token, process.env.JWT_SECRET).role === "ADMIN";
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ message: "Admin access required." }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to load users." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ message: "Admin access required." }, { status: 403 });
    }

    const { name, email, phone, password, role } = await request.json();

    const validRoles = ["CUSTOMER", "STAFF", "KITCHEN", "ADMIN"];

    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      password.length < 8 ||
      !validRoles.includes(role)
    ) {
      return NextResponse.json(
        { message: "Enter valid details. Password must have at least 8 characters." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        passwordHash,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    return NextResponse.json(
      { message: "User created successfully.", user },
      { status: 201 }
    );
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json({ message: "Email already exists." }, { status: 409 });
    }

    console.error(error);
    return NextResponse.json({ message: "Unable to create user." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ message: "Admin access required." }, { status: 403 });
    }

    const { id, role } = await request.json();
    const validRoles = ["CUSTOMER", "STAFF", "KITCHEN", "ADMIN"];

    if (!id || !validRoles.includes(role)) {
      return NextResponse.json({ message: "Invalid user or role." }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json({ message: "User role updated.", user });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to update user." }, { status: 500 });
  }
}
