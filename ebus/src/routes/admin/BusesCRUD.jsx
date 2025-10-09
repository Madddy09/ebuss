// src/routes/admin/BusesCRUD.jsx
import React, { useEffect, useMemo, useState } from "react";
import { collection, addDoc, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function BusesCRUD() {
  const [buses, setBuses] = useState([]);
  const [form, setForm] = useState({
    name: "",
    from: "",
    to: "",
    type: "",
    capacity: "",
    time: "",
    fare: "",
  });
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const loadBuses = async () => {
    setLoading(true);
    const snap = await getDocs(collection(db, "buses"));
    setBuses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };
  useEffect(() => {
    loadBuses();
  }, []);

  const addBus = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, "buses"), {
      ...form,
      capacity: Number(form.capacity),
      fare: Number(form.fare),
      active: true,
    });
    setForm({
      name: "",
      from: "",
      to: "",
      type: "",
      capacity: "",
      time: "",
      fare: "",
    });
    loadBuses();
  };

  const removeBus = async (id) => {
    if (!window.confirm("Delete this bus?")) return;
    await deleteDoc(doc(db, "buses", id));
    loadBuses();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return buses.filter((b) => {
      const matchesType = typeFilter === "all" ? true : (b.type || "").toLowerCase() === typeFilter;
      const matchesQuery =
        !q ||
        (b.name || "").toLowerCase().includes(q) ||
        (b.from || "").toLowerCase().includes(q) ||
        (b.to || "").toLowerCase().includes(q) ||
        (b.busNumber || "").toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [buses, query, typeFilter]);

  const typeOptions = Array.from(
    new Set(buses.map((b) => (b.type || "").toLowerCase()).filter(Boolean))
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-white/70 p-6 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800/60 dark:ring-gray-700">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Manage Buses
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Add new buses, filter by type, and remove entries quickly.
          </p>
        </div>

        {/* Add form */}
        <form
          onSubmit={addBus}
          className="grid gap-3 rounded-2xl bg-white p-5 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800 dark:ring-gray-700 md:grid-cols-2 lg:grid-cols-4"
        >
          <Input
            placeholder="Bus Name"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
          />
          <Input
            placeholder="From (Start Destination)"
            value={form.from}
            onChange={(v) => setForm({ ...form, from: v })}
          />
          <Input
            placeholder="To (End Destination)"
            value={form.to}
            onChange={(v) => setForm({ ...form, to: v })}
          />
          <Input
            placeholder="Type (e.g., AC, Express)"
            value={form.type}
            onChange={(v) => setForm({ ...form, type: v })}
          />
          <Input
            placeholder="Capacity"
            type="number"
            value={form.capacity}
            onChange={(v) => setForm({ ...form, capacity: v })}
          />
          <Input
            placeholder="Departure Time (e.g. 09:00 AM)"
            value={form.time}
            onChange={(v) => setForm({ ...form, time: v })}
          />
          <Input
            placeholder="Fare (₹)"
            type="number"
            value={form.fare}
            onChange={(v) => setForm({ ...form, fare: v })}
          />
          <div className="flex items-end">
            <button className="w-full rounded-xl bg-emerald-600 px-4 py-2 text-white shadow hover:bg-emerald-700">
              Add Bus
            </button>
          </div>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, route or number"
            className="h-10 w-72 rounded-xl border border-gray-300 bg-white px-3 text-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-blue-500/30"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-10 rounded-xl border border-gray-300 bg-white px-3 text-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-blue-500/30"
          >
            <option value="all">All types</option>
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {t.toUpperCase()}
              </option>
            ))}
          </select>
          <button
            onClick={loadBuses}
            className="h-10 rounded-xl bg-blue-600 px-4 text-sm text-white shadow hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>

        {/* List */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <CardSkeleton />
          ) : filtered.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-gray-300 p-6 text-center text-gray-500 dark:border-gray-700 dark:text-gray-400">
              No buses found.
            </div>
          ) : (
            filtered.map((b) => (
              <article
                key={b.id}
                className="group relative overflow-hidden rounded-2xl bg-white p-5 ring-1 ring-gray-200 shadow-sm transition hover:shadow-md dark:bg-gray-800 dark:ring-gray-700"
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 opacity-20 blur-2xl" />
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {b.name}
                  </h3>
                  <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
                    {(b.type || "Bus").toString()}
                  </span>
                </div>

                <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                  {b.from} → {b.to}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <Meta label="Capacity" value={b.capacity} />
                  <Meta label="Departure" value={b.time || "—"} />
                  <Meta label="Fare" value={`₹${b.fare}`} />
                  <Meta label="Active" value={b.active ? "Yes" : "No"} />
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] text-gray-700 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:ring-gray-700">
                    ID: {b.id.slice(0, 8)}…
                  </span>
                  <button
                    onClick={() => removeBus(b.id)}
                    className="rounded-lg px-3 py-1 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50 dark:text-rose-300 dark:ring-rose-800 dark:hover:bg-rose-900/20"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function Input({ placeholder, value, onChange, type = "text" }) {
  return (
    <div>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-emerald-500/30"
        required={["Capacity", "Fare", "Bus Name", "From", "To", "Type", "Departure"].some((k) =>
          placeholder.startsWith(k)
        )}
      />
    </div>
  );
}

function Meta({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 px-3 py-2 text-gray-800 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-700">
      <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-medium">{value ?? "-"}</p>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="col-span-full grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl bg-white p-5 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800 dark:ring-gray-700"
        >
          <div className="h-5 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
          <div className="mt-3 h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="h-10 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-10 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-10 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-10 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
          <div className="mt-4 h-8 w-full rounded bg-gray-200 dark:bg-gray-700" />
        </div>
      ))}
    </div>
  );
}
