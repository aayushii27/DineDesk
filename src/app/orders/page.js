
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await fetch("/api/orders");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  return (
    <main className="min-h-screen bg-orange-50 p-6 text-gray-900 md:p-12">
      <div className="mx-auto max-w-5xl">

        <Link href="/dashboard" className="font-semibold text-orange-700">
          ← Dashboard
        </Link>

        <h1 className="mt-6 text-4xl font-extrabold">
          My Orders 📦
        </h1>

        <p className="mt-3 text-gray-600">
          View your restaurant order history.
        </p>

        {loading && (
          <p className="mt-10">Loading your orders...</p>
        )}

        {error && (
          <div className="mt-8 rounded-xl bg-white p-6 text-red-600">
            {error}
            <Link href="/login" className="ml-2 font-bold text-orange-700">
              Login
            </Link>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="mt-10 rounded-2xl bg-white p-10 text-center">
            <div className="text-6xl">🍽️</div>
            <h2 className="mt-5 text-2xl font-bold">
              No Orders Yet
            </h2>
            <Link
              href="/menu"
              className="mt-6 inline-block rounded-xl bg-orange-600 px-6 py-3 text-white"
            >
              Explore Menu
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-6">
          {orders.map(order => (
            <div key={order.id} className="rounded-2xl bg-white p-6 shadow-sm">

              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-500">Order Number</p>
                  <h2 className="mt-1 font-bold text-orange-700">
                    {order.orderNumber}
                  </h2>
                  <p className="mt-2 text-sm text-gray-600">
                    {new Date(order.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    ₹{Number(order.total).toFixed(2)}
                  </p>
                  <span className="mt-2 inline-block rounded-full bg-orange-100 px-4 py-1 text-sm font-semibold text-orange-800">
                    {order.status}
                  </span>
                </div>
              </div>

              <hr className="my-5" />

              {order.items.map(item => (
                <div key={item.id} className="flex justify-between py-2 text-sm">
                  <span>{item.product.name} × {item.quantity}</span>
                  <span>
                    ₹{(Number(item.unitPrice) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}

              <div className="mt-4 border-t pt-4 text-sm text-gray-600">
                Payment: {order.payment?.method} – {order.payment?.status}
              </div>

            </div>
          ))}
        </div>

      </div>
    </main>
  );
}
