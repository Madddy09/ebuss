// src/routes/admin/Dashboard.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const tools = [
    { path: "drivers", label: "Manage Drivers", desc: "Add, edit, and verify driver accounts", color: "from-blue-600 to-indigo-600", icon: DriverIcon },
    { path: "buses", label: "Manage Buses", desc: "Create fleets, capacity, and assignments", color: "from-emerald-600 to-teal-600", icon: BusIcon },
    { path: "bookings", label: "View Bookings", desc: "Monitor, edit, and resolve tickets", color: "from-amber-500 to-orange-600", icon: TicketIcon },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-white/70 p-6 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800/60 dark:ring-gray-700">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            Quick access to operations, fleets, and tickets.
          </p>
        </div>

        {/* Tool grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(({ path, label, desc, color, icon: Icon }) => (
            <Link
              key={path}
              to={`/admin/${path}`}
              className="group relative overflow-hidden rounded-2xl bg-white p-5 ring-1 ring-gray-200 shadow-sm transition hover:shadow-md dark:bg-gray-800 dark:ring-gray-700"
            >
              <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${color} opacity-20 blur-2xl`} />
              <div className="flex items-start gap-4">
                <div className={`grid h-12 w-12 place-items-center rounded-xl text-white shadow bg-gradient-to-br ${color}`}>
                  <Icon />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {label}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                    {desc}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] text-gray-700 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:ring-gray-700">
                  Open tool
                </span>
                <span className="text-sm text-blue-700 group-hover:underline dark:text-blue-300">
                  Go →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Stats (static sample) */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat title="Active Drivers" value="42" />
          <Stat title="Buses Online" value="28" />
          <Stat title="Open Tickets" value="13" />
        </div>
      </div>
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 text-center shadow-sm dark:border-gray-800 dark:bg-gray-800">
      <p className="text-sm text-gray-600 dark:text-gray-300">{title}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  );
}

function DriverIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 12a5 5 0 100-10 5 5 0 000 10zM20 22a8 8 0 10-16 0" />
    </svg>
  );
}
function BusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="12" rx="2" />
      <path d="M6 17v2M18 17v2M3 13h18M7 9h2M11 9h2M15 9h2" />
    </svg>
  );
}
function TicketIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 7h18v4a2 2 0 110 4v4H3v-4a2 2 0 110-4V7z" />
      <path d="M8 7v10M16 7v10" />
    </svg>
  );
}
