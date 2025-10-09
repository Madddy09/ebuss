// src/routes/user/Search.jsx
import React, { useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useNavigate } from "react-router-dom";

export default function Search() {
  // WORKING: search bar state
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // WORKING: search handler (Firestore + navigate to /results)
  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const from = source.trim().toLowerCase();
      const to = destination.trim().toLowerCase();

      if (!from || !to) {
        setError("Please enter both source and destination.");
        setLoading(false);
        return;
      }

      const busesRef = collection(db, "buses");
      const snapshot = await getDocs(busesRef);

      const buses = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter(
          (bus) =>
            bus.from?.toLowerCase() === from &&
            bus.to?.toLowerCase() === to
        );

      if (buses.length === 0) {
        setError("No buses found for this route.");
      } else {
        navigate("/results", { state: { buses, source: from, destination: to } });
      }
    } catch (err) {
      console.error("Search error:", err);
      setError("Failed to fetch buses. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // NON-WORKING: showcase data (visual only, no actions)
  const highlights = [
    { title: "On‑time 92%", text: "Powered by live GPS & traffic blend" },
    { title: "Smart alerts", text: "Boarding, delays, platform hints" },
    { title: "Cleaner rides", text: "Electric + low‑emission partners" },
  ];

  const trending = [
    { route: "Pune → Mumbai", freq: "Every 30 min", type: "Express" },
    { route: "Nagpur → Nashik", freq: "Hourly", type: "AC Seater" },
    { route: "Aurangabad → Pune", freq: "06:00–22:00", type: "Sleeper" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
      {/* Hero + working search */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -left-16 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 pt-12 pb-8">
          <h1 className="text-center text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Search intercity buses
          </h1>
          <p className="mt-3 text-center text-gray-600 dark:text-gray-300">
            Enter source and destination to get live options and ETAs.
          </p>

          {/* WORKING: Search bar */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 grid w-full max-w-3xl grid-cols-1 gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-lg sm:grid-cols-[1fr_1fr_auto] dark:border-gray-800 dark:bg-gray-800"
          >
            <input
              type="text"
              placeholder="Source city"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="h-12 rounded-xl border border-transparent bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-blue-500/30"
              required
            />
            <input
              type="text"
              placeholder="Destination city"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="h-12 rounded-xl border border-transparent bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-blue-500/30"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className={`h-12 rounded-xl px-6 text-white transition ${loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                }`}
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </form>

          {/* Error message (working) */}
          {error && (
            <div className="mx-auto mt-3 max-w-3xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-900/20 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Helper tags (visual only) */}
          <div className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-100 dark:bg-blue-900/30 dark:text-blue-200 dark:ring-blue-800">
              Live tracking
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-200 dark:ring-emerald-800">
              Precise ETA
            </span>
            <span className="rounded-full bg-fuchsia-50 px-3 py-1 text-xs font-medium text-fuchsia-700 ring-1 ring-fuchsia-100 dark:bg-fuchsia-900/30 dark:text-fuchsia-200 dark:ring-fuchsia-800">
              Smart alerts
            </span>
          </div>
        </div>
      </section>

      {/* NON‑WORKING: Visual highlight cards */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {highlights.map((h) => (
            <div
              key={h.title}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-800"
            >
              <p className="text-base font-semibold text-gray-900 dark:text-white">{h.title}</p>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{h.text}</p>
            </div>
          ))}
        </div>

        {/* NON‑WORKING: Trending list */}
        <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white/60 p-4 dark:border-gray-700 dark:bg-gray-800/60">
          <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">Trending routes</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {trending.map((t) => (
              <div
                key={t.route}
                className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-800 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-700"
              >
                <div>
                  <p className="font-medium">{t.route}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{t.freq} · {t.type}</p>
                </div>
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">Preview</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            Cards are for design only. Tap actions are disabled.
          </p>
        </div>
      </section>
    </div>
  );
}
