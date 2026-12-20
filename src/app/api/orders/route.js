
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

export async function POST(request) {
  try {
    const token = request.cookies.get("dinedesk_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please login before placing an order." },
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

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { message: "Your cart is empty." },
        { status: 400 }
      );
    }

    const quantities = new Map();

    for (const item of body.items) {
      if (
        !item.id ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
      ) {
        return NextResponse.json(
          { message: "Invalid product or quantity." },
          { status: 400 }
        );
      }

      quantities.set(
        item.id,
        (quantities.get(item.id) || 0) + item.quantity
      );
    }

    const products = await prisma.product.findMany({
      where: {
        id: { in: [...quantities.keys()] },
        available: true
      }
    });

    if (products.length !== quantities.size) {
      return NextResponse.json(
        { message: "Some products are unavailable." },
        { status: 400 }
      );
    }

    const subtotal = products.reduce(
      (sum, product) =>
        sum + Number(product.price) * quantities.get(product.id),
      0
    );

    const discount = 0;
    const gst = Number(((subtotal - discount) * 0.05).toFixed(2));
    const total = Number((subtotal - discount + gst).toFixed(2));

    const order = await prisma.$transaction(async (tx) => {
      return tx.order.create({
        data: {
          orderNumber: `DD-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`,
          customerId: customer.id,
          subtotal: subtotal.toFixed(2),
          gst: gst.toFixed(2),
          discount: discount.toFixed(2),
          total: total.toFixed(2),

          items: {
            create: products.map(product => ({
              productId: product.id,
              quantity: quantities.get(product.id),
              unitPrice: product.price
            }))
          },

          payment: {
            create: {
              amount: total.toFixed(2),
              method: "CASH_ON_DELIVERY",
              status: "PENDING"
            }
          }
        },
        include: {
          items: {
            include: { product: true }
          },
          payment: true
        }
      });
    });

    return NextResponse.json({
      success: true,
      message: "Order placed successfully!",
      order
    }, { status: 201 });

  } catch (error) {
    console.error("Order placement error:", error);

    return NextResponse.json(
      { message: "Unable to place order." },
      { status: 500 }
    );
  }
}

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

    const orders = await prisma.order.findMany({
      where: { customerId: decoded.userId },
      include: {
        items: { include: { product: true } },
        payment: true
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(orders);

  } catch (error) {
    return NextResponse.json(
      { message: "Unable to fetch orders." },
      { status: 401 }
    );
  }
}
