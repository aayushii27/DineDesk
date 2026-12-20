
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      router.push("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-orange-50 p-5">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-orange-600">DineDesk</h1>
        <h2 className="mt-4 text-2xl font-bold">Create Account</h2>
        <p className="mb-6 text-gray-500">Join us for a delicious experience.</p>

        {["name", "email", "phone", "password"].map(field => (
          <input
            key={field}
            required={field !== "phone"}
            type={field === "password" ? "password" : field === "email" ? "email" : "text"}
            placeholder={field === "name" ? "Full Name" : field === "email" ? "Email Address" : field === "phone" ? "Phone Number" : "Password (8 characters minimum)"}
            value={form[field]}
            onChange={e => setForm({ ...form, [field]: e.target.value })}
            className="mb-4 w-full rounded-xl border p-4 outline-orange-500"
          />
        ))}

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        <button disabled={loading} className="w-full rounded-xl bg-orange-600 p-4 font-bold text-white">
          {loading ? "Creating..." : "Create Account"}
        </button>

        <p className="mt-6 text-center text-gray-600">
          Already registered? <Link href="/login" className="font-bold text-orange-600">Login</Link>
        </p>
      </form>
    </main>
  );
}
