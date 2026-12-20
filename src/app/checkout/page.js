
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const router = useRouter();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);

  useEffect(() => {
    setCart(
      JSON.parse(localStorage.getItem("dinedesk_cart") || "[]")
    );
  }, []);

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const gst = Number((subtotal * 0.05).toFixed(2));
  const total = subtotal + gst;

  async function placeOrder() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          items: cart.map(item => ({
            id: item.id,
            quantity: item.quantity
          }))
        })
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      localStorage.removeItem("dinedesk_cart");
      setCart([]);
      setOrder(data.order);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-orange-50 p-6">
        <div className="w-full max-w-lg rounded-3xl bg-white p-10 text-center shadow-xl">
          <div className="text-7xl">🎉</div>

          <h1 className="mt-5 text-3xl font-extrabold text-green-700">
            Order Placed!
          </h1>

          <p className="mt-3 text-gray-700">
            Thank you for ordering with DineDesk.
          </p>

          <div className="mt-7 rounded-xl bg-orange-50 p-5">
            <p className="text-gray-600">Your Order Number</p>
            <h2 className="mt-2 text-xl font-bold text-orange-700">
              {order.orderNumber}
            </h2>

            <p className="mt-4 font-semibold text-gray-900">
              Total: ₹{Number(order.total).toFixed(2)}
            </p>

            <p className="mt-2 text-sm text-gray-600">
              Payment: Cash on Delivery (Pending)
            </p>
          </div>

          <Link
            href="/orders"
            className="mt-7 inline-block rounded-xl bg-orange-600 px-8 py-4 font-bold text-white"
          >
            View My Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-orange-50 px-5 py-12 text-gray-900">
      <div className="mx-auto max-w-3xl">
        <Link href="/cart" className="font-semibold text-orange-700">
          ← Back to Cart
        </Link>

        <h1 className="mt-6 text-4xl font-extrabold">
          Checkout
        </h1>

        <div className="mt-8 rounded-2xl bg-white p-7 shadow-sm">
          <h2 className="text-2xl font-bold">
            Order Summary
          </h2>

          {cart.map(item => (
            <div
              key={item.id}
              className="mt-5 flex justify-between gap-3 border-b pb-4"
            >
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-gray-600">
                  Quantity: {item.quantity}
                </p>
              </div>

              <p className="font-bold">
                ₹{(item.price * item.quantity).toFixed(2)}
              </p>
            </div>
          ))}

          {cart.length > 0 && (
            <div className="mt-6 space-y-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>GST (5% demo rate)</span>
                <span>₹{gst.toFixed(2)}</span>
              </div>

              <div className="flex justify-between border-t pt-4 text-xl font-extrabold">
                <span>Total Amount</span>
                <span className="text-orange-700">
                  ₹{total.toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 rounded-2xl bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold">Payment Method</h2>

          <div className="mt-5 rounded-xl border border-orange-400 bg-orange-50 p-5">
            <p className="font-bold">💵 Cash on Delivery</p>
            <p className="mt-1 text-sm text-gray-600">
              Pay when your order is delivered or served.
            </p>
          </div>

          {error && (
            <p className="mt-5 text-red-600">{error}</p>
          )}

          <button
            onClick={placeOrder}
            disabled={loading || cart.length === 0}
            className="mt-7 w-full rounded-xl bg-orange-600 p-4 font-bold text-white hover:bg-orange-700 disabled:opacity-50"
          >
            {loading ? "Placing Order..." : "Confirm & Place Order"}
          </button>
        </div>
      </div>
    </main>
  );
}
