
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  categoryId: "",
  imageUrl: "",
};

export default function AdminMenuPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("ALL");

  async function loadMenu() {
    try {
      const response = await fetch("/api/admin/menu");
      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) throw new Error(data.message);

      setCategories(data.categories || []);
      setProducts(data.products || []);
    } catch (error) {
      setMessage(error.message || "Unable to load menu.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMenu();
  }, []);

  function changeField(e) {
    setForm((old) => ({ ...old, [e.target.name]: e.target.value }));
  }

  async function submitProduct(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/menu", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingId ? { ...form, id: editingId } : form
        ),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      setForm(emptyForm);
      setEditingId(null);
      await loadMenu();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function addCategory(e) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/admin/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "category", name: categoryName }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setCategoryName("");
      setMessage(data.message);
      await loadMenu();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function updateProduct(id, changes) {
    try {
      const response = await fetch("/api/admin/menu", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...changes }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      await loadMenu();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function removeProduct(id) {
    if (!window.confirm("Remove this item from the active menu?")) return;

    try {
      const response = await fetch("/api/admin/menu", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      await loadMenu();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function startEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      categoryId: product.categoryId,
      imageUrl: product.imageUrl || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const visibleProducts = products.filter((product) => {
    if (filter === "ALL") return true;
    if (filter === "AVAILABLE") return product.available;
    if (filter === "UNAVAILABLE") return !product.available;
    return product.categoryId === filter;
  });

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 text-gray-900 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Menu Management</h1>
            <p className="mt-2 text-gray-600">
              Manage food items, prices and categories.
            </p>
          </div>
          <Link href="/dashboard" className="rounded-lg bg-gray-900 px-5 py-3 text-white">
            Back to Dashboard
          </Link>
        </div>

        {message && (
          <div className="mb-5 rounded-lg border bg-white p-4">{message}</div>
        )}

        <section className="mb-7 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            {editingId ? "Edit Food Item" : "Add Food Item"}
          </h2>

          <form onSubmit={submitProduct} className="grid gap-4 sm:grid-cols-2">
            <input
              name="name"
              value={form.name}
              onChange={changeField}
              placeholder="Food name"
              required
              className="rounded-lg border p-3"
            />

            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={changeField}
              placeholder="Price (₹)"
              required
              className="rounded-lg border p-3"
            />

            <select
              name="categoryId"
              value={form.categoryId}
              onChange={changeField}
              required
              className="rounded-lg border p-3"
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <input
              name="imageUrl"
              value={form.imageUrl}
              onChange={changeField}
              placeholder="Image URL (optional)"
              className="rounded-lg border p-3"
            />

            <textarea
              name="description"
              value={form.description}
              onChange={changeField}
              placeholder="Food description"
              className="rounded-lg border p-3 sm:col-span-2"
              rows={3}
            />

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                disabled={saving}
                className="rounded-lg bg-amber-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : editingId ? "Update Item" : "Add Item"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                  className="rounded-lg border px-6 py-3"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="mb-7 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-bold">Add Food Category</h2>
          <form onSubmit={addCategory} className="flex flex-wrap gap-3">
            <input
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Example: Chinese"
              required
              className="min-w-0 flex-1 rounded-lg border p-3"
            />
            <button className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white">
              Add Category
            </button>
          </form>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Food Items ({products.length})</h2>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border bg-white p-3"
            >
              <option value="ALL">All Items</option>
              <option value="AVAILABLE">Available</option>
              <option value="UNAVAILABLE">Unavailable</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p className="p-8 text-center">Loading menu...</p>
          ) : visibleProducts.length === 0 ? (
            <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
              No food items found.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <article key={product.id} className="rounded-xl border bg-white p-5 shadow-sm">
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="mb-4 h-40 w-full rounded-lg object-cover"
                    />
                  )}

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold">{product.name}</h3>
                    <span className="font-bold text-amber-700">
                      ₹{Number(product.price).toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-gray-500">
                    {product.category?.name}
                  </p>
                  <p className="my-3 text-sm text-gray-600">
                    {product.description || "No description"}
                  </p>

                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                    product.available
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}>
                    {product.available ? "AVAILABLE" : "UNAVAILABLE"}
                  </span>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => startEdit(product)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => updateProduct(product.id, {
                        available: !product.available,
                      })}
                      className="rounded-lg bg-gray-800 px-4 py-2 text-white"
                    >
                      {product.available ? "Disable" : "Enable"}
                    </button>

                    {product.available && (
                      <button
                        onClick={() => removeProduct(product.id)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-white"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
