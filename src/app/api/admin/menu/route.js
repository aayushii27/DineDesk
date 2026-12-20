
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

async function isAuthorized() {
  const token = (await cookies()).get("dinedesk_token")?.value;
  if (!token) return false;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return ["ADMIN", "STAFF"].includes(decoded.role);
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    if (!(await isAuthorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const [categories, products] = await Promise.all([
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.product.findMany({
        include: { category: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({ categories, products });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to load menu." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (!(await isAuthorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    if (body.type === "category") {
      const name = String(body.name || "").trim();

      if (!name) {
        return NextResponse.json({ message: "Category name is required." }, { status: 400 });
      }

      const category = await prisma.category.create({ data: { name } });

      return NextResponse.json(
        { message: "Category added successfully.", category },
        { status: 201 }
      );
    }

    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const price = Number(body.price);
    const categoryId = body.categoryId;
    const imageUrl = String(body.imageUrl || "").trim();

    if (!name || !categoryId || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { message: "Enter a valid name, category and price." },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price,
        categoryId,
        imageUrl: imageUrl || null,
        available: true,
      },
    });

    return NextResponse.json(
      { message: "Food item added successfully.", product },
      { status: 201 }
    );
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json({ message: "This category already exists." }, { status: 409 });
    }

    console.error(error);
    return NextResponse.json({ message: "Unable to save menu item." }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    if (!(await isAuthorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id, name, description, price, categoryId, imageUrl, available } =
      await request.json();

    if (!id) {
      return NextResponse.json({ message: "Product ID is required." }, { status: 400 });
    }

    const data = {};

    if (name !== undefined) {
      if (!String(name).trim()) {
        return NextResponse.json({ message: "Product name cannot be empty." }, { status: 400 });
      }
      data.name = String(name).trim();
    }

    if (description !== undefined) data.description = String(description).trim();

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
        return NextResponse.json({ message: "Enter a valid price." }, { status: 400 });
      }
      data.price = Number(price);
    }

    if (categoryId !== undefined) data.categoryId = categoryId;
    if (imageUrl !== undefined) data.imageUrl = String(imageUrl).trim() || null;

    if (available !== undefined) {
      if (typeof available !== "boolean") {
        return NextResponse.json({ message: "Invalid availability value." }, { status: 400 });
      }
      data.available = available;
    }

    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return NextResponse.json({ message: "Product updated successfully.", product });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to update product." }, { status: 500 });
  }
}

// Soft delete: keep old order history intact.
export async function DELETE(request) {
  try {
    if (!(await isAuthorized())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ message: "Product ID is required." }, { status: 400 });
    }

    await prisma.product.update({
      where: { id },
      data: { available: false },
    });

    return NextResponse.json({ message: "Product removed from active menu." });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to remove product." }, { status: 500 });
  }
}
