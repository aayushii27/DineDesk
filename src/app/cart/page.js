
"use client";


import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Trash2, Plus, Minus } from "lucide-react";

export default function CartPage() {
  const [cart, setCart] = useState([]);

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem("dinedesk_cart") || "[]"));
  }, []);

  function updateCart(updated) {
    setCart(updated);
    localStorage.setItem("dinedesk_cart", JSON.stringify(updated));
  }

  function changeQuantity(id, amount) {
    const updated = cart
      .map(item =>
        item.id === id
          ? { ...item, quantity: item.quantity + amount }
          : item
      )
      .filter(item => item.quantity > 0);

    updateCart(updated);
  }

  function removeItem(id) {
    updateCart(cart.filter(item => item.id !== id));
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const gst = subtotal * 0.05;
  const total = subtotal + gst;

  return (
    <main className="min-h-screen bg-orange-50 px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <Link href="/menu" className="font-semibold text-orange-600">
          ← Continue Shopping
        </Link>

        <h1 className="mt-6 text-4xl font-extrabold">
          My Shopping Cart 🛒
        </h1>

        {cart.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-12 text-center">
            <ShoppingBag size={55} className="mx-auto text-orange-500" />
            <h2 className="mt-5 text-2xl font-bold">Your cart is empty</h2>
            <p className="mt-3 text-gray-500">
              Add your favourite dishes to get started.
            </p>
            <Link
              href="/menu"
              className="mt-6 inline-block rounded-xl bg-orange-600 px-6 py-3 text-white"
            >
              Explore Menu
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-7 md:grid-cols-3">
            <div className="space-y-4 md:col-span-2">
              {cart.map(item => (
                <div key={item.id} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
                  <div className="text-5xl">{item.emoji || "🍽️"}</div>

                  <div className="flex-1">
                    <h2 className="font-bold">{item.name}</h2>
                    <p className="mt-1 text-orange-600">
                      ₹{item.price.toFixed(2)}
                    </p>

                    <div className="mt-3 flex items-center gap-3">
                      <button
                        onClick={() => changeQuantity(item.id, -1)}
                        className="rounded-lg bg-orange-100 p-2"
                      >
                        <Minus size={15} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => changeQuantity(item.id, 1)}
                        className="rounded-lg bg-orange-100 p-2"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-red-500"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
            </div>

            <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">Bill Summary</h2>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span>GST (5%)</span>
                  <span>₹{gst.toFixed(2)}</span>
                </div>

                <hr />

                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-orange-600">
                    ₹{total.toFixed(2)}
                  </span>
                </div>
              </div>

              <Link
  href="/checkout"
  className="mt-7 block w-full rounded-xl bg-orange-600 p-4 text-center font-bold text-white hover:bg-orange-700"
>
  Proceed to Checkout
</Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
