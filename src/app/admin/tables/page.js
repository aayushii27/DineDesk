
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function TableManagementPage() {
  const router = useRouter();
  const [tables, setTables] = useState([]);
  const [number, setNumber] = useState("");
  const [capacity, setCapacity] = useState("4");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadTables() {
    try {
      const response = await fetch("/api/admin/tables");
      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) throw new Error(data.message);

      setTables(data.tables || []);
    } catch (error) {
      setMessage(error.message || "Unable to load tables.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTables();
  }, []);

  async function addTable(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/admin/tables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: Number(number),
          capacity: Number(capacity),
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      setNumber("");
      setCapacity("4");
      await loadTables();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function updateTable(table, changes) {
    setMessage("");

    try {
      const response = await fetch("/api/admin/tables", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: table.id, ...changes }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      await loadTables();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 text-gray-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Restaurant Table Management</h1>
            <p className="mt-2 text-gray-600">
              Add tables and manage seating capacity.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="rounded-lg bg-gray-900 px-5 py-3 text-white"
          >
            Back to Dashboard
          </Link>
        </div>

        {message && (
          <p className="mb-5 rounded-lg border bg-white p-4">{message}</p>
        )}

        <form
          onSubmit={addTable}
          className="mb-8 grid gap-4 rounded-xl border bg-white p-6 shadow-sm sm:grid-cols-3"
        >
          <div>
            <label className="mb-2 block font-medium">Table Number</label>
            <input
              type="number"
              min="1"
              required
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Example: 11"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Seating Capacity</label>
            <input
              type="number"
              min="1"
              max="20"
              required
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <button className="self-end rounded-lg bg-amber-600 p-3 font-semibold text-white hover:bg-amber-700">
            + Add Table
          </button>
        </form>

        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Total Tables</p>
            <p className="mt-2 text-3xl font-bold">{tables.length}</p>
          </div>
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Active Tables</p>
            <p className="mt-2 text-3xl font-bold">
              {tables.filter((t) => t.isActive).length}
            </p>
          </div>
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Inactive Tables</p>
            <p className="mt-2 text-3xl font-bold">
              {tables.filter((t) => !t.isActive).length}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-center">Loading tables...</p>
        ) : tables.length === 0 ? (
          <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
            No tables added yet. Add your first restaurant table above.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tables.map((table) => (
              <div
                key={table.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-bold">
                    Table {table.number}
                  </h2>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      table.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {table.isActive ? "ACTIVE" : "INACTIVE"}
                  </span>
                </div>

                <p className="mb-5 text-gray-600">
                  Seating capacity: <strong>{table.capacity} guests</strong>
                </p>

                <label className="mb-2 block text-sm font-medium">
                  Update Capacity
                </label>
                <select
                  value={table.capacity}
                  onChange={(e) =>
                    updateTable(table, { capacity: Number(e.target.value) })
                  }
                  className="mb-4 w-full rounded-lg border p-3"
                >
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} guests
                    </option>
                  ))}
                </select>

                <button
                  onClick={() =>
                    updateTable(table, { isActive: !table.isActive })
                  }
                  className={`w-full rounded-lg px-4 py-3 font-semibold text-white ${
                    table.isActive
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {table.isActive ? "Deactivate Table" : "Activate Table"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
