
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const statuses = ["ALL", "PENDING", "CONFIRMED", "PREPARING", "READY", "SERVED", "CANCELLED"];

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");

  async function loadOrders() {
    try {
      const response = await fetch("/api/admin/orders");
      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) throw new Error(data.message);
      setOrders(data.orders || []);
    } catch (error) {
      setMessage(error.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function updateStatus(id, status) {
    setUpdating(id);
    setMessage("");

    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      await loadOrders();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUpdating("");
    }
  }

  const filtered = orders.filter(
    (order) => filter === "ALL" || order.status === filter
  );

  const money = (value) => `₹${Number(value || 0).toFixed(2)}`;

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Order Management</h1>
            <p className="mt-1 text-gray-600">Manage customer and kitchen orders.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={loadOrders} className="rounded-lg border bg-white px-4 py-2">
              Refresh
            </button>
            <Link href="/dashboard" className="rounded-lg bg-gray-900 px-4 py-2 text-white">
              Dashboard
            </Link>
          </div>
        </div>

        {message && <p className="mb-4 rounded-lg border bg-white p-3">{message}</p>}

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {["PENDING", "PREPARING", "READY", "SERVED"].map((status) => (
            <div key={status} className="rounded-xl border bg-white p-4">
              <p className="text-sm text-gray-500">{status}</p>
              <p className="mt-1 text-2xl font-bold">
                {orders.filter((o) => o.status === status).length}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                filter === status ? "bg-gray-900 text-white" : "bg-white text-gray-700"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="p-8 text-center">Loading orders...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border bg-white p-8 text-center">No orders found.</div>
        ) : (
          <div className="space-y-5">
            {filtered.map((order) => (
              <article key={order.id} className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Order #{order.orderNumber}</h2>
                    <p className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleString("en-IN")}
                    </p>
                    <p className="mt-2 font-medium">{order.customer.name}</p>
                    <p className="text-sm text-gray-500">{order.customer.email}</p>
                    <p className="text-sm text-gray-500">{order.customer.phone || "No phone"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold">{money(order.total)}</p>
                    <p className="mt-1 text-sm font-semibold">{order.status}</p>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="mt-2 inline-block rounded-lg border px-3 py-2 text-sm"
                    >
                      View Invoice
                    </Link>
                  </div>
                </div>

                <div className="my-4 border-t pt-3">
                  <p className="mb-2 font-semibold">Ordered Items</p>
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-3 py-1 text-sm">
                      <span>{item.product.name} × {item.quantity}</span>
                      <span>{money(Number(item.unitPrice) * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="mt-3 flex justify-between border-t pt-3 text-sm">
                    <span>Subtotal: {money(order.subtotal)}</span>
                    <span>GST: {money(order.gst)}</span>
                    <strong>Total: {money(order.total)}</strong>
                  </div>
                </div>

                {order.payment && (
                  <p className="mb-3 text-sm text-gray-600">
                    Payment: {order.payment.method} — {order.payment.status}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {order.status === "PENDING" && (
                    <button disabled={updating === order.id}
                      onClick={() => updateStatus(order.id, "CONFIRMED")}
                      className="rounded-lg bg-green-600 px-4 py-2 text-white">
                      Confirm
                    </button>
                  )}
                  {order.status === "CONFIRMED" && (
                    <button disabled={updating === order.id}
                      onClick={() => updateStatus(order.id, "PREPARING")}
                      className="rounded-lg bg-amber-600 px-4 py-2 text-white">
                      Start Preparing
                    </button>
                  )}
                  {order.status === "PREPARING" && (
                    <button disabled={updating === order.id}
                      onClick={() => updateStatus(order.id, "READY")}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-white">
                      Mark Ready
                    </button>
                  )}
                  {order.status === "READY" && (
                    <button disabled={updating === order.id}
                      onClick={() => updateStatus(order.id, "SERVED")}
                      className="rounded-lg bg-green-700 px-4 py-2 text-white">
                      Mark Served
                    </button>
                  )}
                  {!["SERVED", "CANCELLED"].includes(order.status) && (
                    <button disabled={updating === order.id}
                      onClick={() => {
                        if (window.confirm("Cancel this order?")) {
                          updateStatus(order.id, "CANCELLED");
                        }
                      }}
                      className="rounded-lg bg-red-600 px-4 py-2 text-white">
                      Cancel Order
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
