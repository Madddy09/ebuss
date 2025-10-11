import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useGeo from "../../hooks/useGeo";
import { auth } from "../../lib/firebase";

export default function DriverDashboard() {
  const [busId, setBusId] = useState("");
  const [active, setActive] = useState(false);
  const navigate = useNavigate();

  const coords = useGeo(busId);

  useEffect(() => {
    console.debug("useGeo coords:", coords);
  }, [coords]);

  const hasValidCoords =
    coords &&
    Number.isFinite(Number(coords.lat)) &&
    Number.isFinite(Number(coords.lng));

  const latText = hasValidCoords ? Number(coords.lat).toFixed(5) : null;
  const lngText = hasValidCoords ? Number(coords.lng).toFixed(5) : null;

  const user = auth.currentUser;

  return (
    <div className="min-h-screen flex justify-center items-start bg-gradient-to-b from-gray-50 to-white text-gray-800 p-6">
      <div className="w-full max-w-3xl space-y-6">
        {/* Header */}
        <header className="border-b border-gray-200 pb-4">
          <h1 className="text-3xl font-bold tracking-tight">Driver Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage your bus, share your live location, and post details.
          </p>
        </header>

        {/* 🧑‍✈️ Driver Account Card (Now comes first) */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-md p-6 flex items-start gap-4">
          <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center font-semibold text-gray-600 text-xl">
            {user ? user.email?.[0]?.toUpperCase() : "?"}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold mb-1">Driver Account</h2>
            {user ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-700">
                <p>
                  <strong>Email:</strong> {user.email}
                </p>
                <p>
                  <strong>UID:</strong> {user.uid}
                </p>
                <p className="sm:col-span-2 text-green-600 font-medium mt-1">
                  ✅ Logged in successfully
                </p>
              </div>
            ) : (
              <p className="text-yellow-600 text-sm mt-1">
                ⚠️ Please log in to access full dashboard features.
              </p>
            )}
          </div>
        </div>

        {/* 🚍 Bus Location Controls (Now comes after Driver Account) */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold">Bus Location Controls</h2>
          <p className="text-sm text-gray-500">
            Enter your Bus ID to start or stop sharing your location.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mt-3">
            <input
              className="border border-gray-300 rounded-lg p-2 flex-grow focus:ring-2 focus:ring-gray-400 focus:outline-none"
              placeholder="Enter Bus ID"
              value={busId}
              onChange={(e) => setBusId(e.target.value)}
            />

            <button
              onClick={() => setActive(!active)}
              className={`px-5 py-2 rounded-lg font-medium text-white shadow transition ${
                active
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {active ? "Stop Sharing" : "Start Sharing"}
            </button>

            <button
              onClick={() => navigate("/driver/post-bus")}
              className="px-5 py-2 rounded-lg bg-neutral-800 text-white hover:bg-neutral-900 transition"
              title={user ? "Post your bus details" : "Please login to post a bus"}
            >
              Post Bus
            </button>
          </div>

          {active && (
            <div className="mt-4 border border-gray-200 rounded-lg bg-gray-50 p-4">
              {hasValidCoords ? (
                <p className="text-sm text-gray-700">
                  Current Location:{" "}
                  <span className="font-medium">{latText}</span>,{" "}
                  <span className="font-medium">{lngText}</span>
                </p>
              ) : (
                <p className="text-sm text-gray-500 italic">
                  Getting location... (make sure GPS is enabled and Bus ID is valid)
                </p>
              )}
            </div>
          )}
        </div>

        {/* 💡 Helpful Tips Card */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            Helpful Tips
          </h3>

          <div className="divide-y divide-gray-100">
            <div className="py-2 text-sm text-gray-700">
              ✅ <span className="font-medium">Match your Bus ID</span> — ensure it
              matches the registered system entry.
            </div>
            <div className="py-2 text-sm text-gray-700">
              📍 Keep your <span className="font-medium">GPS enabled</span> for
              accurate real-time tracking.
            </div>
            <div className="py-2 text-sm text-gray-700">
              📝 Use <strong>“Post Bus”</strong> to register new buses easily.
            </div>
            <div className="py-2 text-sm text-gray-700">
              🔄 Refresh the dashboard if data doesn’t update in real time.
            </div>
          </div>
        </div>

        {!user && (
          <p className="text-sm text-yellow-600 mt-4 text-center">
            Tip: Log in to post bus details and manage your fleet.
          </p>
        )}
      </div>
    </div>
  );
}
