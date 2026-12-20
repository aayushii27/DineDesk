
"use client";
import { useEffect, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

const slots = [
  "11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM",
  "06:00 PM", "07:00 PM", "08:00 PM", "09:00 PM"
];

export default function ReservationPage() {
  const router = useRouter();

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState("2");
  const [specialRequest, setSpecialRequest] = useState("");
  const [available, setAvailable] = useState([]);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const [minDate, setMinDate] = useState("");

useEffect(() => {
  const today = new Date();

  const formattedDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  setMinDate(formattedDate);
}, []);

  async function checkAvailability() {
    setError("");
    setChecked(false);
    setAvailable([]);

    if (!date || !time) {
      setError("Please select a date and time.");
      return;
    }

    try {
      const response = await fetch(
        `/api/reservations?date=${date}&time=${encodeURIComponent(time)}`
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setAvailable(data.availableTables);
      setChecked(true);
    } catch (err) {
      setError(err.message);
    }
  }

  async function bookTable(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time,
          guests: Number(guests),
          specialRequest
        })
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) throw new Error(data.message);

      setSuccess(data.reservation);
    } catch (err) {
      setError(err.message);
      setChecked(false);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <main className="min-h-screen bg-orange-50 flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-3xl bg-white p-10 text-center shadow-xl">
          <div className="text-7xl">🎉</div>
          <h1 className="mt-5 text-3xl font-extrabold text-green-700">
            Reservation Confirmed!
          </h1>
          <p className="mt-3 text-gray-700">
            Your table has been successfully booked.
          </p>

          <div className="mt-7 rounded-2xl bg-orange-50 p-6 text-left text-gray-900 space-y-3">
            <p><strong>Date:</strong> {date}</p>
            <p><strong>Time:</strong> {time}</p>
            <p><strong>Guests:</strong> {guests}</p>
            <p><strong>Table:</strong> {success.tableNumber}</p>
            <p><strong>Status:</strong> {success.status}</p>
          </div>

          <Link href="/reservations"
            className="mt-7 inline-block rounded-xl bg-orange-600 px-7 py-4 font-bold text-white">
            My Reservations
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf3] px-5 py-12 text-gray-900">
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard" className="font-semibold text-orange-700">
          ← Dashboard
        </Link>

        <h1 className="mt-7 text-4xl font-extrabold">
          Book Your Table 🍽️
        </h1>
        <p className="mt-3 text-gray-700">
          Reserve your favourite table at DineDesk.
        </p>

        <form onSubmit={bookTable}
          className="mt-8 space-y-6 rounded-3xl bg-white p-7 shadow-lg">

          <div>
            <label className="mb-2 block font-bold">Reservation Date</label>
            <input
              type="date"
              min={minDate}
              value={date}
              onChange={e => {
                setDate(e.target.value);
                setChecked(false);
              }}
              required
              className="w-full rounded-xl border p-4 text-gray-900"
            />
          </div>

          <div>
            <label className="mb-2 block font-bold">Select Time</label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {slots.map(slot => (
                <button
                  type="button"
                  key={slot}
                  onClick={() => {
                    setTime(slot);
                    setChecked(false);
                  }}
                  className={`rounded-xl border p-3 font-semibold ${
                    time === slot
                      ? "border-orange-600 bg-orange-600 text-white"
                      : "border-gray-300 bg-white text-gray-800"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block font-bold">Number of Guests</label>
            <select
              value={guests}
              onChange={e => setGuests(e.target.value)}
              className="w-full rounded-xl border p-4 text-gray-900"
            >
              {[1, 2, 3, 4, 5, 6].map(n => (
                <option key={n} value={n}>{n} {n === 1 ? "Guest" : "Guests"}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-bold">
              Special Request (Optional)
            </label>
            <textarea
              value={specialRequest}
              onChange={e => setSpecialRequest(e.target.value)}
              maxLength={500}
              placeholder="Birthday decoration, window seat, etc."
              className="w-full rounded-xl border p-4 text-gray-900 placeholder:text-gray-500"
              rows={3}
            />
          </div>

          <button
            type="button"
            onClick={checkAvailability}
            className="w-full rounded-xl border-2 border-orange-600 p-4 font-bold text-orange-700"
          >
            Check Table Availability
          </button>

          {checked && (
            <div className="rounded-xl bg-green-50 p-5">
              <p className="font-bold text-green-800">
                {available.length} tables available
              </p>
              <p className="mt-2 text-sm text-green-700">
                {available.length
                  ? "You can proceed with your reservation."
                  : "Sorry, all tables are booked for this time."}
              </p>
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !checked || available.length === 0}
            className="w-full rounded-xl bg-orange-600 p-4 font-bold text-white hover:bg-orange-700 disabled:opacity-50"
          >
            {loading ? "Booking..." : "Confirm Reservation"}
          </button>
        </form>
      </div>
    </main>
  );
}
