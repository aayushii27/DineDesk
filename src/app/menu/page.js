
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart, Search, Utensils } from "lucide-react";

const foodEmoji = {
  Pizza: "🍕",
  Burgers: "🍔",
  Pasta: "🍝",
  Desserts: "🍰"
};

export default function MenuPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState("");
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadMenu() {
    setLoading(true);

    try {
      const [productRes, categoryRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories")
      ]);

      if (!productRes.ok || !categoryRes.ok) {
        throw new Error("Unable to load menu");
      }

      setProducts(await productRes.json());
      setCategories(await categoryRes.json());
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMenu();

    const cart = JSON.parse(localStorage.getItem("dinedesk_cart") || "[]");
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
  }, []);

  function addToCart(product) {
    const cart = JSON.parse(localStorage.getItem("dinedesk_cart") || "[]");
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: 1,
        emoji: foodEmoji[product.category.name] || "🍽️"
      });
    }

    localStorage.setItem("dinedesk_cart", JSON.stringify(cart));
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
    setMessage(`${product.name} added to cart!`);

    setTimeout(() => setMessage(""), 2000);
  }

  const filtered = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.category.name.toLowerCase().includes(search.toLowerCase())
  );

  const displayed = selected
    ? filtered.filter(product => product.categoryId === selected)
    : filtered;

  return (
<main className="min-h-screen bg-[#fffaf3] text-[#29251f]">      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-16">
        <Link href="/" className="text-2xl font-bold text-orange-600">
          🍽️ DineDesk
        </Link>

        <Link href="/cart" className="flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-white">
          <ShoppingCart size={20} />
          Cart ({cartCount})
        </Link>
      </nav>

      <section className="mx-auto max-w-7xl px-6 py-12">
<h1 className="text-4xl font-extrabold text-[#29251f]">
  Our Food Menu
</h1>        <p className="mt-3 text-gray-500">
          Fresh, delicious food made just for you.
        </p>

        <div className="mt-8 flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
          <Search className="text-orange-600" />
         <input
  value={search}
  onChange={e => setSearch(e.target.value)}
  placeholder="Search food or category..."
  className="w-full text-gray-900 placeholder:text-gray-500 outline-none"
/>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            onClick={() => setSelected("")}
            className={`rounded-full px-6 py-3 ${!selected ? "bg-orange-600 text-white" : "bg-white"}`}
          >
            All Items
          </button>

          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelected(category.id)}
              className={`rounded-full px-6 py-3 ${selected === category.id ? "bg-orange-600 text-white" : "bg-white"}`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {message && (
          <p className="mt-5 text-green-700">{message}</p>
        )}

        {loading ? (
          <p className="mt-10">Loading delicious food...</p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayed.map(product => (
              <div key={product.id} className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="flex h-40 items-center justify-center rounded-xl bg-orange-50 text-7xl">
                  {foodEmoji[product.category.name] || "🍽️"}
                </div>

                <p className="mt-5 text-sm text-orange-600">
                  {product.category.name}
                </p>

<h2 className="mt-2 text-xl font-bold text-gray-900">
  {product.name}
</h2>               <p className="mt-2 min-h-10 text-sm text-gray-700">
  {product.description}
</p>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-lg font-bold">
                    ₹{Number(product.price).toFixed(2)}
                  </span>

                  <button
                    onClick={() => addToCart(product)}
                    className="rounded-lg bg-orange-600 px-4 py-2 text-white"
                  >
                    Add +
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && displayed.length === 0 && (
          <p className="mt-10 text-center text-gray-500">
            No food items found.
          </p>
        )}
      </section>
    </main>
  );
}
