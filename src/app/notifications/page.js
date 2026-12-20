
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [userRole, setUserRole] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadNotifications() {
    try {
      const response = await fetch("/api/notifications");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load notifications");
      }

      setNotifications(data.notifications || []);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function initialize() {
      try {
        const response = await fetch("/api/auth/me");
        if (response.ok) {
          const data = await response.json();
          setUserRole(data.user?.role || data.role || "");
        }
      } catch {
        // The notifications API will show an authentication error if needed.
      }

      await loadNotifications();
    }

    initialize();
  }, []);

  async function markAsRead(id) {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: id }),
    });

    if (response.ok) {
      setNotifications((items) =>
        items.map((item) =>
          item.id === id ? { ...item, isRead: true } : item
        )
      );
    } else {
      setStatus("Could not update notification.");
    }
  }

  async function sendAnnouncement(event) {
    event.preventDefault();
    setStatus("");

    try {
      const response = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Announcement failed");
      }

      setStatus(`Announcement sent to ${data.recipientCount} users.`);
      setTitle("");
      setMessage("");
      await loadNotifications();
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <main className="min-h-screen bg-orange-50 p-4 sm:p-8">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-6 shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-orange-700">
            🔔 Notifications
          </h1>
          <Link
            href="/dashboard"
            className="rounded-xl bg-gray-200 px-4 py-2 font-semibold"
          >
            Back to Dashboard
          </Link>
        </div>

        {status && (
          <p className="mt-5 rounded-xl bg-orange-100 p-3 text-gray-800">
            {status}
          </p>
        )}

        {userRole === "ADMIN" && (
          <form
            onSubmit={sendAnnouncement}
            className="mt-8 space-y-4 rounded-2xl border border-orange-100 bg-orange-50 p-5"
          >
            <h2 className="text-xl font-bold text-gray-800">
              Send Announcement to All Users
            </h2>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Announcement title"
              maxLength={100}
              required
              className="w-full rounded-xl border p-3"
            />

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your announcement..."
              maxLength={1000}
              required
              rows={4}
              className="w-full rounded-xl border p-3"
            />

            <button
              type="submit"
              className="rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
            >
              Send Announcement
            </button>
          </form>
        )}

        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-gray-800">
            Your Notifications
          </h2>

          {loading && <p>Loading notifications...</p>}

          {!loading && notifications.length === 0 && (
            <p className="rounded-xl bg-orange-50 p-5 text-gray-500">
              You have no notifications yet.
            </p>
          )}

          <div className="space-y-4">
            {notifications.map((item) => (
              <article
                key={item.id}
                className={`rounded-2xl border p-5 ${
                  item.isRead
                    ? "border-gray-200 bg-white"
                    : "border-orange-200 bg-orange-50"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-gray-800">{item.title}</h3>
                    <p className="mt-2 whitespace-pre-wrap text-gray-600">
                      {item.message}
                    </p>
                    <p className="mt-3 text-xs text-gray-400">
                      {new Date(item.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  {!item.isRead && (
                    <button
                      onClick={() => markAsRead(item.id)}
                      className="rounded-lg bg-orange-600 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                    >
                      Mark as Read
                    </button>
                  )}

                  {item.isRead && (
                    <span className="text-sm text-green-700">Read ✓</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
