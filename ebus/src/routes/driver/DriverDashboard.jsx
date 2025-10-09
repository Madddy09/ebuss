// src/routes/driver/DriverDashboard.jsx
import React, { useState } from "react";
import useGeo from "../../hooks/useGeo";

export default function DriverDashboard() {
  const [busId, setBusId] = useState("");
  const [active, setActive] = useState(false);

  // Always call the hook
  const coords = useGeo(busId);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950 px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Header */}
        <div className="rounded-2xl bg-white/70 p-6 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800/60 dark:ring-gray-700">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Driver Dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            Share live location for passengers to track the bus.
          </p>
        </div>

        {/* Controls card */}
        <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800 dark:ring-gray-700">
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Bus ID
          </label>
          <input
            className="w-72 rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-blue-500/30"
            placeholder="Enter Bus ID"
            value={busId}
            onChange={(e) => setBusId(e.target.value)}
          />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActive(!active)}
              className={`rounded-xl px-4 py-2 text-white shadow transition ${active ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
                }`}
            >
              {active ? "Stop Sharing" : "Start Sharing"}
            </button>

            <span className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${active
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:ring-emerald-800"
                : "bg-gray-50 text-gray-700 ring-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:ring-gray-700"
              }`}>
              Status: {active ? "Active" : "Idle"}
            </span>
          </div>

          {/* Only show coordinates when active */}
          {active && coords && (
            <p className="mt-4 text-sm text-gray-700 dark:text-gray-300">
              Current Location: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </p>
          )}
        </div>

        {/* Static info tiles */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Tile title="Battery" value="Good" />
          <Tile title="GPS" value="Locked" />
          <Tile title="Network" value="Stable" />
        </div>
      </div>
    </div>
  );
}

function Tile({ title, value }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 text-sm shadow-sm dark:border-gray-800 dark:bg-gray-800">
      <p className="font-medium text-gray-900 dark:text-white">{title}</p>
      <p className="mt-1 text-gray-600 dark:text-gray-300">{value}</p>
    </div>
  );
}
