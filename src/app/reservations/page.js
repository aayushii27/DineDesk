
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReservations() {
      try {
        const response = await fetch("/api/reservations/my");
        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        setReservations(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadReservations();
  }, []);

  return (
    <main className="min-h-screen bg-orange-50 p-6 text-gray-900 md:p-12">
      <div className="mx-auto max-w-5xl">

        <Link href="/dashboard" className="font-semibold text-orange-700">
          ← Dashboard
        </Link>

        <h1 className="mt-7 text-4xl font-extrabold">
          My Reservations 📅
        </h1>

        {loading && <p className="mt-8">Loading reservations...</p>}

        {error && <p className="mt-8 text-red-600">{error}</p>}

        {!loading && !error && reservations.length === 0 && (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center">
            <p className="text-6xl">🍽️</p>
            <h2 className="mt-4 text-2xl font-bold">
              No Reservations Yet
            </h2>
            <Link href="/reservation"
              className="mt-6 inline-block rounded-xl bg-orange-600 px-6 py-3 font-bold text-white">
              Book a Table
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-5">
          {reservations.map(item => (
            <div key={item.id} className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">
                    Table #{item.tableNumber}
                  </h2>
                  <p className="mt-2 text-gray-700">
                    {new Date(item.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC"
                    })}
                  </p>
                  <p className="mt-1 text-gray-700">{item.time}</p>
                  <p className="mt-1 text-gray-700">
                    Guests: {item.guests}
                  </p>
                </div>

                <span className="h-fit rounded-full bg-orange-100 px-4 py-2 font-bold text-orange-800">
                  {item.status}
                </span>
              </div>

              {item.specialRequest && (
                <p className="mt-4 border-t pt-4 text-gray-700">
                  <strong>Special Request:</strong> {item.specialRequest}
                </p>
              )}
            </div>
          ))}
        </div>

        <Link href="/reservation"
          className="mt-8 inline-block rounded-xl bg-orange-600 px-7 py-4 font-bold text-white">
          + New Reservation
        </Link>

      </div>
    </main>
  );
}
