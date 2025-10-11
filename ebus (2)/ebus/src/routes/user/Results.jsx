// src/routes/user/Results.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { buses = [], source, destination } = location.state || {};

  const handleBook = (bus) => {
    // Navigate to booking confirmation page and pass bus info
    navigate("/booking/success", { state: { bus } });
  };

  if (!buses || buses.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 px-4">
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white/70 p-8 text-center shadow-sm dark:border-gray-700 dark:bg-gray-800/60">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            No buses found
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Try changing the source or destination and search again.
          </p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-white shadow hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 py-8 px-4">
      {/* Header */}
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 rounded-2xl bg-white/70 p-6 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800/60 dark:ring-gray-700">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white text-center">
            Buses from {source?.toUpperCase()} → {destination?.toUpperCase()}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-300">
            Live availability, indicative fares, and quick booking experience.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Badge color="blue">Live GPS</Badge>
            <Badge color="emerald">ETA</Badge>
            <Badge color="fuchsia">Smart Alerts</Badge>
          </div>
        </div>

        {/* Results grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {buses.map((bus) => (
            <article
              key={bus.id}
              className="group relative overflow-hidden rounded-2xl bg-white p-5 ring-1 ring-gray-200 shadow-sm transition hover:shadow-md dark:bg-gray-800 dark:ring-gray-700"
            >
              {/* Header row */}
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {bus.name}
                </h3>
                <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
                  {bus.busType || "Bus"}
                </span>
              </div>

              {/* Meta */}
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <Info label="Bus No." value={bus.busNumber} />
                <Info label="Fare" value={`₹${bus.fare}`} />
                <Info label="Seats" value={bus.seatsAvailable} />
                <Info label="Capacity" value={bus.capacity} />
              </div>

              {/* Route pill */}
              <div className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-700 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:ring-gray-700">
                {bus.from?.toUpperCase()} → {bus.to?.toUpperCase()}
              </div>

              {/* Book button (kept working as in original) */}
              <button
                onClick={() => handleBook(bus)}
                className="mt-4 w-full rounded-lg bg-emerald-600 py-2 text-white shadow hover:bg-emerald-700"
              >
                Book Ticket
              </button>

              {/* Decorative gradient */}
              <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br from-blue-500/20 to-emerald-500/20 blur-2xl" />
            </article>
          ))}
        </div>

        {/* Static extras (non-interactive) */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <StaticCard title="On‑time 92%" text="Based on last 30 days for this corridor." />
          <StaticCard title="Clean fleet" text="Electric and BS6-compliant partners." />
          <StaticCard title="Smart tips" text="Arrive 10 min early at boarding point." />
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 px-3 py-2 text-gray-800 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-700">
      <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-medium">{value ?? "-"}</p>
    </div>
  );
}

function Badge({ children, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100 dark:bg-blue-900/30 dark:text-blue-200 dark:ring-blue-800",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-200 dark:ring-emerald-800",
    fuchsia: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-100 dark:bg-fuchsia-900/30 dark:text-fuchsia-200 dark:ring-fuchsia-800",
  };
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${colors[color] || colors.blue}`}>
      {children}
    </span>
  );
}

function StaticCard({ title, text }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
      <p className="text-base font-semibold text-gray-900 dark:text-white">{title}</p>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{text}</p>
    </div>
  );
}
