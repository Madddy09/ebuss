// src/components/BusDetails.jsx
import { useNavigate } from "react-router-dom";

export default function BusDetails({ bus, route }) {
  const navigate = useNavigate();

  const handleBookTicket = () => {
    const seats = 2; // Example: selected seats
    const totalFare = seats * bus.fare; // Example: calculate fare

    navigate("/booking-success", {
      state: { bus, route, seats, totalFare },
    });
  };

  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-gray-200 shadow-sm dark:bg-gray-800 dark:ring-gray-700">
      {/* Bus & route details */}
      <div className="flex items-start justify-between">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{bus.name}</h2>
        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
          {bus.busType || "Bus"}
        </span>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Info label="Route" value={`${route.from} → ${route.to}`} />
        <Info label="Fare" value={`₹${bus.fare}`} />
        <Info label="Bus No." value={bus.busNumber} />
        <Info label="Seats" value={bus.seatsAvailable} />
      </div>

      {/* Book Ticket Button */}
      <button
        onClick={handleBookTicket}
        className="mt-4 w-full rounded-lg bg-blue-600 px-5 py-2 text-white shadow hover:bg-blue-700 transition"
      >
        Book Ticket
      </button>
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
