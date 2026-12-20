
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/analytics");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not load analytics");
      }

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const cards = data
    ? [
        ["Total Users", data.totalUsers, "👥"],
        ["Total Orders", data.totalOrders, "📦"],
        ["Total Reservations", data.totalReservations, "📅"],
        ["Paid Revenue", money(data.totalRevenue), "💰"],
        ["Paid Payments", data.paidPayments, "✅"],
        ["Pending Payments", data.pendingPayments, "⏳"],
      ]
    : [];

  return (
    <main className="min-h-screen bg-orange-50 p-4 sm:p-8">
      <div className="mx-auto max-w-6xl rounded-3xl bg-white p-6 shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-orange-700">
              Analytics Dashboard
            </h1>
            <p className="mt-2 text-gray-500">
              Restaurant performance overview
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={loadAnalytics}
              className="rounded-xl bg-orange-600 px-4 py-2 font-semibold text-white hover:bg-orange-700"
            >
              Refresh
            </button>
            <Link
              href="/dashboard"
              className="rounded-xl bg-gray-200 px-4 py-2 font-semibold text-gray-800"
            >
              Back
            </Link>
          </div>
        </div>

        {loading && <p className="mt-8">Loading analytics...</p>}

        {error && (
          <p className="mt-8 rounded-xl bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {data && (
          <>
            <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map(([title, value, icon]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-orange-100 bg-orange-50 p-6"
                >
                  <p className="text-2xl">{icon}</p>
                  <p className="mt-3 text-sm font-medium text-gray-500">
                    {title}
                  </p>
                  <p className="mt-2 break-words text-2xl font-bold text-gray-800">
                    {value}
                  </p>
                </div>
              ))}
            </section>

            <section className="mt-10 grid gap-8 md:grid-cols-2">
              <div>
                <h2 className="mb-4 text-xl font-bold text-gray-800">
                  Order Status
                </h2>
                <div className="space-y-3">
                  {data.orderStatuses.map((item) => (
                    <div
                      key={item.status}
                      className="flex items-center justify-between rounded-xl bg-orange-50 p-4"
                    >
                      <span className="font-medium">{item.status}</span>
                      <span className="font-bold text-orange-700">
                        {item.count}
                      </span>
                    </div>
                  ))}
                  {data.orderStatuses.length === 0 && (
                    <p className="text-gray-500">No orders yet.</p>
                  )}
                </div>
              </div>

              <div>
                <h2 className="mb-4 text-xl font-bold text-gray-800">
                  Reservation Status
                </h2>
                <div className="space-y-3">
                  {data.reservationStatuses.map((item) => (
                    <div
                      key={item.status}
                      className="flex items-center justify-between rounded-xl bg-orange-50 p-4"
                    >
                      <span className="font-medium">{item.status}</span>
                      <span className="font-bold text-orange-700">
                        {item.count}
                      </span>
                    </div>
                  ))}
                  {data.reservationStatuses.length === 0 && (
                    <p className="text-gray-500">No reservations yet.</p>
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
