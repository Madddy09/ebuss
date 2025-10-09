// src/routes/user/BookBus.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db, auth } from "../../lib/firebase";
import { doc, getDoc, addDoc, collection, Timestamp, updateDoc } from "firebase/firestore";

export default function BookBus() {
  const { busId } = useParams();
  const navigate = useNavigate();

  const [bus, setBus] = useState(null);
  const [route, setRoute] = useState(null);
  const [seats, setSeats] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  const user = auth.currentUser;

  // Fetch bus and route info
  useEffect(() => {
    const fetchBusAndRoute = async () => {
      try {
        if (!busId) return;

        const busSnap = await getDoc(doc(db, "buses", busId));
        if (!busSnap.exists()) {
          console.warn("Bus not found");
          setLoading(false);
          return;
        }

        const busData = busSnap.data();
        setBus(busData);

        if (busData.routeId) {
          const routeSnap = await getDoc(doc(db, "routes", busData.routeId));
          if (routeSnap.exists()) {
            setRoute(routeSnap.data());
          } else {
            console.warn("Route not found for bus");
          }
        }
      } catch (err) {
        console.error("Error fetching bus/route:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBusAndRoute();
  }, [busId]);

  // Handle booking
  const handleBooking = async () => {
    if (!user) {
      alert("Please login first!");
      return;
    }

    if (!bus || !route) {
      alert("Bus or route not found.");
      return;
    }

    if (seats < 1 || seats > bus.seatsAvailable) {
      alert(`Please select between 1 and ${bus.seatsAvailable} seats.`);
      return;
    }

    setBookingLoading(true);
    const totalFare = (route.fare || 0) * seats;

    try {
      // 1️⃣ Add booking
      await addDoc(collection(db, "bookings"), {
        userId: user.uid,
        busId,
        routeId: bus.routeId,
        seats,
        totalFare,
        status: "confirmed",
        bookedAt: Timestamp.now(),
      });

      // 2️⃣ Update available seats
      await updateDoc(doc(db, "buses", busId), {
        seatsAvailable: bus.seatsAvailable - seats,
      });

      // 3️⃣ Navigate to Booking Success page with booking data
      navigate("/booking/success", {
        state: { bus, route, seats, totalFare },
      });

    } catch (err) {
      console.error("Booking failed:", err);
      alert("Failed to book ticket. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (!bus || !route) return <p className="text-center mt-10 text-red-600">Bus not found.</p>;

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-50 dark:bg-gray-900 p-6 text-gray-800 dark:text-gray-100">
      <h2 className="text-2xl font-bold mb-4">Book Ticket - {bus.name}</h2>

      <div className="text-center space-y-1">
        <p><strong>Route:</strong> {route.from} → {route.to}</p>
        <p>
          <strong>Departure:</strong>{" "}
          {route.departureTime ? new Date(route.departureTime).toLocaleString() : "N/A"}
        </p>
        <p>
          <strong>Arrival:</strong>{" "}
          {route.arrivalTime ? new Date(route.arrivalTime).toLocaleString() : "N/A"}
        </p>
        <p><strong>Fare per seat:</strong> ₹{route.fare}</p>
        <p><strong>Seats available:</strong> {bus.seatsAvailable}</p>
      </div>

      <input
        type="number"
        min="1"
        max={bus.seatsAvailable}
        value={seats}
        onChange={(e) =>
          setSeats(Math.min(Math.max(Number(e.target.value), 1), bus.seatsAvailable))
        }
        className="border p-2 my-4 rounded w-24 text-center"
      />

      <button
        onClick={handleBooking}
        disabled={bookingLoading}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
      >
        {bookingLoading ? "Booking..." : "Confirm Booking"}
      </button>
    </div>
  );
}
