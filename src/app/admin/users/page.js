
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role: "STAFF",
};

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function loadUsers() {
    try {
      const response = await fetch("/api/admin/users");
      const data = await response.json();

      if (response.status === 403 || response.status === 401) {
        router.push("/dashboard");
        return;
      }

      if (!response.ok) throw new Error(data.message);
      setUsers(data.users || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function createUser(e) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      setForm(initialForm);
      await loadUsers();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function changeRole(id, role) {
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, role }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage(data.message);
      await loadUsers();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const filtered = users.filter((user) =>
    `${user.name} ${user.email} ${user.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const roles = ["CUSTOMER", "STAFF", "KITCHEN", "ADMIN"];

  return (
    <main className="min-h-screen bg-gray-100 p-4 text-gray-900 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Staff & User Management</h1>
            <p className="mt-1 text-gray-600">Create accounts and manage roles.</p>
          </div>
          <Link href="/dashboard" className="rounded-lg bg-gray-900 px-5 py-3 text-white">
            Dashboard
          </Link>
        </div>

        {message && <p className="mb-4 rounded-lg border bg-white p-3">{message}</p>}

        <form onSubmit={createUser} className="mb-8 grid gap-4 rounded-xl border bg-white p-6 sm:grid-cols-2">
          <h2 className="text-xl font-bold sm:col-span-2">Create New Account</h2>

          <input required placeholder="Full Name" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border p-3" />

          <input required type="email" placeholder="Email Address" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-lg border p-3" />

          <input placeholder="Phone Number" value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="rounded-lg border p-3" />

          <input required type="password" minLength={8} placeholder="Password (minimum 8 characters)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="rounded-lg border p-3" />

          <select value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded-lg border p-3">
            {roles.map((role) => <option key={role}>{role}</option>)}
          </select>

          <button className="rounded-lg bg-amber-600 p-3 font-semibold text-white">
            Create Account
          </button>
        </form>

        <section className="rounded-xl border bg-white p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Registered Users ({users.length})</h2>
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="rounded-lg border p-3" />
          </div>

          {loading ? (
            <p>Loading users...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Change Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map((user) => (
                    <tr key={user.id}>
                      <td className="p-3 font-medium">{user.name}</td>
                      <td className="p-3">{user.email}</td>
                      <td className="p-3">{user.phone || "—"}</td>
                      <td className="p-3">{user.role}</td>
                      <td className="p-3">
                        <select value={user.role}
                          onChange={(e) => changeRole(user.id, e.target.value)}
                          className="rounded-lg border p-2">
                          {roles.map((role) => <option key={role}>{role}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && <p className="p-5 text-center">No users found.</p>}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
