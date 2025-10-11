// src/routes/admin/BookingsList.jsx
import React, { useEffect, useMemo, useState } from "react";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function BookingsList() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ seats: "", status: "", totalFare: "" });
  const [filter, setFilter] = useState("all");
  const [queryText, setQueryText] = useState("");
  const [sortBy, setSortBy] = useState("bookedAt-desc");

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setLoading(true);
    const snap = await getDocs(collection(db, "bookings"));
    setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  const startEdit = (booking) => {
    setEditId(booking.id);
    setEditForm({
      seats: booking.seats,
      status: booking.status,
      totalFare: booking.totalFare,
    });
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditForm({ seats: "", status: "", totalFare: "" });
  };

  const saveEdit = async (id) => {
    await updateDoc(doc(db, "bookings", id), {
      seats: Number(editForm.seats),
      status: editForm.status,
      totalFare: Number(editForm.totalFare),
    });
    setEditId(null);
    await loadBookings();
  };

  const rejectBooking = async (id) => {
    if (window.confirm("Are you sure you want to reject (delete) this booking?")) {
      await deleteDoc(doc(db, "bookings", id));
      await loadBookings();
    }
  };

  // Format Firestore Timestamp to string
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "—";
    try {
      const date =
        typeof timestamp.seconds !== "undefined"
          ? new Date(timestamp.seconds * 1000)
          : new Date(timestamp);
      return date.toLocaleString();
    } catch {
      return String(timestamp);
    }
  };

  const sortedFiltered = useMemo(() => {
    const list = bookings
      .filter((b) => (filter === "all" ? true : b.status === filter))
      .filter((b) => {
        if (!queryText.trim()) return true;
        const q = queryText.toLowerCase();
        return (
          (b.busId || "").toLowerCase().includes(q) ||
          (b.routeId || "").toLowerCase().includes(q) ||
          (b.userId || "").toLowerCase().includes(q)
        );
      });

    const [key, dir] = sortBy.split("-");
    const cmpNum = (a, b) => (dir === "asc" ? a - b : b - a);
    const cmpStr = (a, b) =>
      dir === "asc" ? String(a).localeCompare(String(b)) : String(b).localeCompare(String(a));

    return [...list].sort((a, b) => {
      if (key === "bookedAt") {
        const av = a.bookedAt?.seconds || 0;
        const bv = b.bookedAt?.seconds || 0;
        return cmpNum(av, bv);
      }
      if (key === "fare") return cmpNum(Number(a.totalFare || 0), Number(b.totalFare || 0));
      if (key === "seats") return cmpNum(Number(a.seats || 0), Number(b.seats || 0));
      if (key === "status") return cmpStr(a.status, b.status);
      return 0;
    });
  }, [bookings, filter, queryText, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-5 rounded-2xl bg-white/70 p-6 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800/60 dark:ring-gray-700">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                All Bookings
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Search, sort, and manage booking records with inline editing.
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search Bus/Route/User"
                className="h-10 w-64 rounded-xl border border-gray-300 bg-white px-3 text-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-blue-500/30"
              />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="h-10 rounded-xl border border-gray-300 bg-white px-3 text-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-blue-500/30"
              >
                <option value="all">All</option>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 rounded-xl border border-gray-300 bg-white px-3 text-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-blue-500/30"
              >
                <option value="bookedAt-desc">Newest first</option>
                <option value="bookedAt-asc">Oldest first</option>
                <option value="fare-desc">Fare high → low</option>
                <option value="fare-asc">Fare low → high</option>
                <option value="seats-desc">Seats high → low</option>
                <option value="seats-asc">Seats low → high</option>
                <option value="status-asc">Status A → Z</option>
                <option value="status-desc">Status Z → A</option>
              </select>
              <button
                onClick={loadBookings}
                className="h-10 rounded-xl bg-blue-600 px-4 text-sm text-white shadow hover:bg-blue-700"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gray-200 shadow-sm dark:bg-gray-800 dark:ring-gray-700">
          {loading ? (
            <div className="p-6 text-sm text-gray-600 dark:text-gray-300">Loading...</div>
          ) : (
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                <tr>
                  <Th>Booked At</Th>
                  <Th>Bus ID</Th>
                  <Th>Route ID</Th>
                  <Th className="text-right">Seats</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Total Fare (₹)</Th>
                  <Th>User ID</Th>
                  <Th>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {sortedFiltered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-6 text-center text-gray-400">
                      No bookings found.
                    </td>
                  </tr>
                )}

                {sortedFiltered.map((b) =>
                  editId === b.id ? (
                    <tr key={b.id} className="bg-blue-50/40 dark:bg-blue-900/10">
                      <Td>{formatTimestamp(b.bookedAt)}</Td>
                      <Td mono>{b.busId}</Td>
                      <Td mono>{b.routeId}</Td>
                      <Td className="text-right">
                        <input
                          type="number"
                          value={editForm.seats}
                          onChange={(e) => setEditForm({ ...editForm, seats: e.target.value })}
                          className="w-20 rounded border border-gray-300 px-2 py-1 text-right dark:border-gray-700 dark:bg-gray-900"
                        />
                      </Td>
                      <Td>
                        <select
                          value={editForm.status}
                          onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                          className="rounded border border-gray-300 px-2 py-1 dark:border-gray-700 dark:bg-gray-900"
                        >
                          <option value="confirmed">confirmed</option>
                          <option value="pending">pending</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                      </Td>
                      <Td className="text-right">
                        <input
                          type="number"
                          value={editForm.totalFare}
                          onChange={(e) => setEditForm({ ...editForm, totalFare: e.target.value })}
                          className="w-24 rounded border border-gray-300 px-2 py-1 text-right dark:border-gray-700 dark:bg-gray-900"
                        />
                      </Td>
                      <Td mono>{b.userId}</Td>
                      <Td>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => saveEdit(b.id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-700"
                          >
                            Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="rounded-lg bg-gray-200 px-3 py-1 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600"
                          >
                            Cancel
                          </button>
                        </div>
                      </Td>
                    </tr>
                  ) : (
                    <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <Td>{formatTimestamp(b.bookedAt)}</Td>
                      <Td mono>{b.busId}</Td>
                      <Td mono>{b.routeId}</Td>
                      <Td className="text-right">{b.seats}</Td>
                      <Td>
                        <StatusBadge status={b.status} />
                      </Td>
                      <Td className="text-right">₹{b.totalFare}</Td>
                      <Td mono>{b.userId}</Td>
                      <Td>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => startEdit(b)}
                            className="rounded-lg px-3 py-1 text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50 dark:text-blue-300 dark:ring-blue-800 dark:hover:bg-blue-900/20"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => rejectBooking(b.id)}
                            className="rounded-lg px-3 py-1 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50 dark:text-rose-300 dark:ring-rose-800 dark:hover:bg-rose-900/20"
                          >
                            Reject
                          </button>
                        </div>
                      </Td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer summary */}
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <SummaryCard title="Total bookings" value={bookings.length} />
          <SummaryCard
            title="Confirmed"
            value={bookings.filter((b) => b.status === "confirmed").length}
          />
          <SummaryCard
            title="Pending"
            value={bookings.filter((b) => b.status === "pending").length}
          />
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 text-center shadow-sm dark:border-gray-800 dark:bg-gray-800">
      <p className="text-sm text-gray-600 dark:text-gray-300">{title}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  );
}

function Th({ children, className = "" }) {
  return (
    <th className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide ${className}`}>
      {children}
    </th>
  );
}

function Td({ children, className = "", mono = false }) {
  return (
    <td className={`px-4 py-3 align-middle ${mono ? "font-mono text-xs" : ""} ${className}`}>
      {children}
    </td>
  );
}

function StatusBadge({ status = "" }) {
  const map = {
    confirmed:
      "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:ring-emerald-800",
    pending:
      "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:ring-amber-800",
    cancelled:
      "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-900/30 dark:text-rose-200 dark:ring-rose-800",
  };
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${map[status] ||
        "bg-gray-100 text-gray-700 ring-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:ring-gray-700"
        }`}
    >
      {status}
    </span>
  );
}
