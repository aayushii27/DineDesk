
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("dinedesk_token")?.value;

  if (!token) return null;

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const userId = decoded.userId || decoded.id;

  if (!userId) return null;

  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error("Notification GET error:", error);
    return NextResponse.json(
      { message: "Unable to load notifications" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json({ message: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const title = String(body.title || "").trim();
    const message = String(body.message || "").trim();

    if (!title || !message || title.length > 100 || message.length > 1000) {
      return NextResponse.json(
        { message: "Enter a title and message within the allowed length." },
        { status: 400 }
      );
    }

    const users = await prisma.user.findMany({
      select: { id: true },
    });

    await prisma.notification.createMany({
      data: users.map((item) => ({
        userId: item.id,
        title,
        message,
      })),
    });

    return NextResponse.json({
      message: "Announcement sent successfully",
      recipientCount: users.length,
    });
  } catch (error) {
    console.error("Notification POST error:", error);
    return NextResponse.json(
      { message: "Unable to send announcement" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { notificationId } = await request.json();

    if (!notificationId) {
      return NextResponse.json(
        { message: "Notification ID is required" },
        { status: 400 }
      );
    }

    const result = await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId: user.id,
      },
      data: { isRead: true },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Notification not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Marked as read" });
  } catch (error) {
    console.error("Notification PATCH error:", error);
    return NextResponse.json(
      { message: "Unable to update notification" },
      { status: 500 }
    );
  }
}
