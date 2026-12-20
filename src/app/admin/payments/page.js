
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  async function loadPayments() {
    try {
      const response = await fetch("/api/admin/payments");
      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) throw new Error(data.message);
      setPayments(data.payments || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
  }, []);

  async function updatePayment(id, status) {
    if (
      status === "REFUNDED" &&
      !window.confirm("Confirm that this payment has actually been refunded?")
    ) return;

    try {
      const response = await fetch("/api/admin/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      await loadPayments();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const money = (value) => `₹${Number(value || 0).toFixed(2)}`;
  const filtered = payments.filter(
    (payment) => filter === "ALL" || payment.status === filter
  );

  const totalPaid = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Payments & Billing</h1>
            <p className="mt-1 text-gray-600">Manage payment records.</p>
          </div>
          <Link href="/dashboard" className="rounded-lg bg-gray-900 px-5 py-3 text-white">
            Dashboard
          </Link>
        </div>

        {message && <p className="mb-4 rounded-lg border bg-white p-3">{message}</p>}

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Total Payments</p>
            <p className="mt-2 text-2xl font-bold">{payments.length}</p>
          </div>
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Paid Amount</p>
            <p className="mt-2 text-2xl font-bold">{money(totalPaid)}</p>
          </div>
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Pending Payments</p>
            <p className="mt-2 text-2xl font-bold">
              {payments.filter((p) => p.status === "PENDING").length}
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {["ALL", "PENDING", "PAID", "FAILED", "REFUNDED"].map((status) => (
            <button key={status} onClick={() => setFilter(status)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                filter === status ? "bg-gray-900 text-white" : "bg-white"
              }`}>
              {status}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="p-8 text-center">Loading payments...</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Order</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((payment) => (
                  <tr key={payment.id}>
                    <td className="p-4 font-semibold">
                      {payment.order.orderNumber}
                    </td>
                    <td className="p-4">{payment.order.customer.name}</td>
                    <td className="p-4">{payment.method}</td>
                    <td className="p-4 font-semibold">{money(payment.amount)}</td>
                    <td className="p-4">
                      {new Date(payment.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="p-4">{payment.status}</td>
                    <td className="p-4">
                      {payment.status === "PENDING" && (
                        <button onClick={() => updatePayment(payment.id, "PAID")}
                          className="rounded-lg bg-green-600 px-3 py-2 text-white">
                          Mark Paid
                        </button>
                      )}
                      {payment.status === "PAID" && (
                        <button onClick={() => updatePayment(payment.id, "REFUNDED")}
                          className="rounded-lg bg-red-600 px-3 py-2 text-white">
                          Mark Refunded
                        </button>
                      )}
                      {["FAILED", "REFUNDED"].includes(payment.status) && "Closed"}
                    </td>
                    <td className="p-4">
                      <Link href={`/admin/orders/${payment.orderId}`}
                        className="font-semibold text-blue-700 underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && filtered.length === 0 && (
              <p className="p-6 text-center text-gray-500">No payment records found.</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
