
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function InvoicePage({ params }) {
  const router = useRouter();

  const [id, setId] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadInvoice() {
      try {
        const resolvedParams = await params;
        if (cancelled) return;

        const orderId = resolvedParams.id;
        setId(orderId);

        const response = await fetch(`/api/admin/orders/${orderId}`);
        const data = await response.json();

        if (response.status === 401) {
          router.push("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load invoice.");
        }

        if (!cancelled) setOrder(data.order);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }

    loadInvoice();

    return () => {
      cancelled = true;
    };
  }, [params, router]);

  const money = (value) => `₹${Number(value || 0).toFixed(2)}`;

  if (error) {
    return <main className="p-8 text-red-600">{error}</main>;
  }

  if (!order) {
    return <main className="p-8">Loading invoice...</main>;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900 sm:p-8">
      <div className="mx-auto max-w-3xl">

        <div className="mb-5 flex justify-between gap-3 print:hidden">
          <Link href="/admin/orders" className="rounded-lg border bg-white px-4 py-2">
            Back to Orders
          </Link>

          <button
            onClick={() => window.print()}
            className="rounded-lg bg-gray-900 px-5 py-2 text-white"
          >
            Print / Save PDF
          </button>
        </div>

        <section className="rounded-xl border bg-white p-6 shadow-sm sm:p-10 print:border-0 print:shadow-none">
          <div className="border-b pb-6 text-center">
            <h1 className="text-3xl font-bold">DineDesk</h1>
            <p className="mt-2 text-gray-500">Restaurant Order Invoice</p>
            <p className="mt-3 text-lg font-bold">INVOICE</p>
          </div>

          <div className="my-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Invoice / Order Number</p>
              <p className="font-bold">{order.orderNumber}</p>
              <p className="mt-2 text-sm text-gray-500">Order Date</p>
              <p>{new Date(order.createdAt).toLocaleString("en-IN")}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Customer Details</p>
              <p className="font-semibold">{order.customer.name}</p>
              <p>{order.customer.email}</p>
              <p>{order.customer.phone || "—"}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-y bg-gray-50">
                <tr>
                  <th className="py-3">Item</th>
                  <th className="py-3 text-center">Qty</th>
                  <th className="py-3 text-right">Price</th>
                  <th className="py-3 text-right">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3">{item.product.name}</td>
                    <td className="py-3 text-center">{item.quantity}</td>
                    <td className="py-3 text-right">{money(item.unitPrice)}</td>
                    <td className="py-3 text-right">
                      {money(Number(item.unitPrice) * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ml-auto mt-6 max-w-xs space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{money(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST</span>
              <span>{money(order.gst)}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount</span>
              <span>{money(order.discount)}</span>
            </div>
            <div className="flex justify-between border-t pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{money(order.total)}</span>
            </div>
          </div>

          <div className="mt-8 border-t pt-5 text-sm">
            <p>Order Status: <strong>{order.status}</strong></p>
            <p>Payment Method: <strong>{order.payment?.method || "—"}</strong></p>
            <p>Payment Status: <strong>{order.payment?.status || "PENDING"}</strong></p>
          </div>

          <p className="mt-10 text-center text-sm text-gray-500">
            Thank you for ordering with DineDesk!
          </p>
        </section>
      </div>

      <style jsx global>{`
        @media print {
          body { background: white !important; }
          @page { size: A4; margin: 15mm; }
        }
      `}</style>
    </main>
  );
}
