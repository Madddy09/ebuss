// src/routes/user/BookingSuccess.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function BookingSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const { bus } = location.state || {};

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white dark:from-gray-900 dark:to-gray-950 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        {/* Success banner */}
        <div className="relative overflow-hidden rounded-2xl bg-white ring-1 ring-emerald-200 shadow-lg dark:bg-gray-800 dark:ring-emerald-900/40">
          <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="px-6 pb-6 pt-8 sm:px-8">
            <div className="mx-auto grid max-w-md place-items-center text-center">
              <div className="grid h-14 w-14 place-items-center rounded-full bg-emerald-600 text-white shadow">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-emerald-700 dark:text-emerald-400">
                Booking Confirmed
              </h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                A copy of this ticket can be printed or saved as PDF for boarding.
              </p>
            </div>

            {/* Ticket */}
            <div className="mt-6 overflow-hidden rounded-xl bg-white ring-1 ring-gray-200 shadow-sm dark:bg-gray-900 dark:ring-gray-700 print:shadow-none print:ring-0">
              <div className="border-b border-dashed border-gray-300 p-5 dark:border-gray-700">
                {bus ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Info label="Passenger" value="Ebusx Traveller" />
                    <Info label="Ticket ID" value={`EBX-${(bus.busNumber || "0000")}-${new Date().getTime().toString().slice(-6)}`} />
                    <Info label="Bus" value={bus.name} />
                    <Info label="Bus No." value={bus.busNumber} />
                    <Info label="Type" value={bus.busType} />
                    <Info label="Fare" value={`₹${bus.fare}`} />
                    <Info label="Route" value={`${bus.from?.toUpperCase()} → ${bus.to?.toUpperCase()}`} />
                    <Info label="Seat status" value={`${bus.seatsAvailable} available / ${bus.capacity} total`} />
                  </div>
                ) : (
                  <p className="text-gray-600 dark:text-gray-300">No booking details available.</p>
                )}
              </div>

              {/* Boarding notes */}
              <div className="grid gap-4 p-5 sm:grid-cols-3">
                <Note title="Arrival">
                  Reach boarding point 15 minutes before departure to avoid last‑minute rush.
                </Note>
                <Note title="ID Proof">
                  Carry a valid government ID that matches the name on the ticket.
                </Note>
                <Note title="Helpdesk">
                  Show this ticket at counter if assistance is required during boarding.
                </Note>
              </div>
            </div>

            {/* Actions (working buttons preserved) */}
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                onClick={() => navigate("/")}
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-white shadow hover:bg-blue-700"
              >
                Back to Home
              </button>
              <button
                onClick={handlePrint}
                className="inline-flex items-center justify-center rounded-lg bg-gray-800 px-4 py-2 text-white shadow hover:bg-gray-900 print:hidden"
              >
                Print Ticket
              </button>
            </div>

            {/* Footer hint */}
            <p className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400 print:hidden">
              Tip: Use the Print button to save this ticket as PDF on mobile or desktop.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 px-3 py-2 text-gray-800 ring-1 ring-gray-200 dark:bg-gray-800/60 dark:text-gray-100 dark:ring-gray-700">
      <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-medium break-words">{value ?? "-"}</p>
    </div>
  );
}

function Note({ title, children }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
      <p className="font-medium text-gray-900 dark:text-white">{title}</p>
      <p className="mt-1 text-xs">{children}</p>
    </div>
  );
}
