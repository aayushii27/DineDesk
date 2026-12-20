
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminReservationsPage() {
  const router = useRouter();

  const [reservations, setReservations] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");
  const [message, setMessage] = useState("");

  async function loadReservations() {
    try {
      setLoading(true);

      const response = await fetch("/api/admin/reservations");
      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Failed to load reservations.");
      }

      setReservations(data.reservations || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReservations();
  }, []);

  async function updateStatus(id, status) {
    try {
      setUpdating(id);
      setMessage("");

      const response = await fetch("/api/admin/reservations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed.");
      }

      setMessage(data.message);
      await loadReservations();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUpdating("");
    }
  }

  const filteredReservations = useMemo(() => {
    if (filter === "ALL") return reservations;
    return reservations.filter((item) => item.status === filter);
  }, [reservations, filter]);

  const counts = {
    ALL: reservations.length,
    PENDING: reservations.filter((r) => r.status === "PENDING").length,
    CONFIRMED: reservations.filter((r) => r.status === "CONFIRMED").length,
    CANCELLED: reservations.filter((r) => r.status === "CANCELLED").length,
    COMPLETED: reservations.filter((r) => r.status === "COMPLETED").length,
  };

  function formatDate(value) {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const statusColors = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    COMPLETED: "bg-blue-100 text-blue-800",
  };

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 text-gray-900 sm:px-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Reservation Management</h1>
            <p className="mt-2 text-gray-600">
              Manage customer restaurant bookings.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={loadReservations}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium hover:bg-gray-50"
            >
              Refresh
            </button>

            <Link
              href="/dashboard"
              className="rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        {message && (
          <div className="mb-5 rounded-lg border border-gray-200 bg-white p-4">
            {message}
          </div>
        )}

        <div className="mb-7 grid grid-cols-2 gap-4 md:grid-cols-5">
          {Object.entries(counts).map(([status, count]) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-xl border p-5 text-left shadow-sm ${
                filter === status
                  ? "border-amber-500 bg-amber-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <p className="text-sm text-gray-500">{status}</p>
              <p className="mt-2 text-3xl font-bold">{count}</p>
            </button>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {["ALL", "PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"].map(
            (status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  filter === status
                    ? "bg-gray-900 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-200"
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          {loading ? (
            <p className="p-8 text-center">Loading reservations...</p>
          ) : filteredReservations.length === 0 ? (
            <p className="p-8 text-center text-gray-500">
              No reservations found.
            </p>
          ) : (
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Time</th>
                  <th className="p-4">Guests</th>
                  <th className="p-4">Table</th>
                  <th className="p-4">Special Request</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {filteredReservations.map((reservation) => (
                  <tr key={reservation.id} className="hover:bg-gray-50">
                    <td className="p-4">
                      <p className="font-semibold">{reservation.user.name}</p>
                      <p className="text-xs text-gray-500">
                        {reservation.user.email}
                      </p>
                    </td>

                    <td className="p-4">
                      {reservation.user.phone || "—"}
                    </td>

                    <td className="p-4">
                      {formatDate(reservation.date)}
                    </td>

                    <td className="p-4">{reservation.time}</td>
                    <td className="p-4">{reservation.guests}</td>
                    <td className="p-4">
                      {reservation.tableNumber ?? "—"}
                    </td>
                    <td className="max-w-40 p-4">
                      {reservation.specialRequest || "—"}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          statusColors[reservation.status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {reservation.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-2">
                        {reservation.status === "PENDING" && (
                          <>
                            <button
                              disabled={updating === reservation.id}
                              onClick={() =>
                                updateStatus(reservation.id, "CONFIRMED")
                              }
                              className="rounded bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              Confirm
                            </button>

                            <button
                              disabled={updating === reservation.id}
                              onClick={() =>
                                updateStatus(reservation.id, "CANCELLED")
                              }
                              className="rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {reservation.status === "CONFIRMED" && (
                          <>
                            <button
                              disabled={updating === reservation.id}
                              onClick={() =>
                                updateStatus(reservation.id, "COMPLETED")
                              }
                              className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                              Complete
                            </button>

                            <button
                              disabled={updating === reservation.id}
                              onClick={() =>
                                updateStatus(reservation.id, "CANCELLED")
                              }
                              className="rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {["CANCELLED", "COMPLETED"].includes(
                          reservation.status
                        ) && (
                          <span className="text-gray-500">No actions</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
