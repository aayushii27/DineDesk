
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const adminLinks = [
    { title: "Manage Food Menu", href: "/admin/menu", icon: "🍕" },
    { title: "Manage Restaurant Tables", href: "/admin/tables", icon: "🪑" },
    { title: "Manage Reservations", href: "/admin/reservations", icon: "📅" },
    { title: "Manage Orders", href: "/admin/orders", icon: "📦" },
    { title: "Staff & User Management", href: "/admin/users", icon: "👥" },
    { title: "Payments & Billing", href: "/admin/payments", icon: "💳" },
    { title: "Analytics Dashboard", href: "/admin/analytics", icon: "📊" },
    { title: "Notifications", href: "/notifications", icon: "🔔" },
  ];

  const customerLinks = [
    { title: "Explore Menu", href: "/menu", icon: "🍕" },
    { title: "My Cart", href: "/cart", icon: "🛒" },
    { title: "Book a Table", href: "/reservation", icon: "📅" },
    { title: "My Reservations", href: "/reservations", icon: "📋" },
    { title: "Notifications", href: "/notifications", icon: "🔔" },
  ];

  return (
    <main className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-3xl bg-white p-6 shadow-lg sm:p-8">

        {/* Header */}
        <header className="flex flex-col gap-4 border-b border-orange-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-orange-700 sm:text-4xl">
              DineDesk Dashboard
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage your restaurant experience in one place.
            </p>
          </div>

          <button
            onClick={logout}
            className="rounded-xl bg-red-500 px-6 py-3 font-semibold text-white transition hover:bg-red-600"
          >
            Logout
          </button>
        </header>

        {/* Admin Management */}
        <section className="mt-8">
          <h2 className="mb-5 text-2xl font-bold text-gray-800">
            Restaurant Management
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {adminLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-20 items-center gap-3 rounded-2xl bg-amber-600 p-5 font-semibold text-white shadow-sm transition hover:-translate-y-1 hover:bg-amber-700 hover:shadow-md"
              >
                <span className="text-2xl">{item.icon}</span>
                <span>{item.title}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Welcome Section */}
        <section className="mt-12 border-t border-orange-100 pt-8">
          <h2 className="text-3xl font-bold text-gray-800">
            Welcome to DineDesk! 🍽️
          </h2>

          <p className="mt-3 text-gray-500">
            Your restaurant experience starts here.
          </p>
        </section>

        {/* Customer Quick Links */}
        <section className="mt-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {customerLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-28 items-center justify-center gap-3 rounded-2xl bg-orange-100 p-6 text-center font-bold text-gray-800 transition hover:-translate-y-1 hover:bg-orange-200 hover:shadow-md"
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.title}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-orange-100 pt-5 text-center text-sm text-gray-400">
          © 2026 DineDesk. All rights reserved.
        </footer>

      </div>
    </main>
  );
}
