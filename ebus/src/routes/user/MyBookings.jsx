// src/routes/user/MyBookings.jsx
import React, { useEffect, useState } from "react";
import { db, auth } from "../../lib/firebase";
import { collection, query, where, getDocs, doc, getDoc, orderBy } from "firebase/firestore";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) {
        setBookings([]);
        setLoading(false);
        return;
      }

      try {
        const q = query(
          collection(db, "bookings"),
          where("userId", "==", user.uid),
          orderBy("bookedAt", "desc")
        );

        const querySnap = await getDocs(q);
        const results = [];

        for (const docSnap of querySnap.docs) {
          const booking = docSnap.data();
          const busSnap = await getDoc(doc(db, "buses", booking.busId));
          const routeSnap = await getDoc(doc(db, "routes", booking.routeId));

          results.push({
            id: docSnap.id,
            ...booking,
            bus: busSnap.exists() ? busSnap.data() : null,
            route: routeSnap.exists() ? routeSnap.data() : null,
          });
        }

        setBookings(results);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

  if (loading) return <p className="text-center mt-10">Loading bookings...</p>;
  if (!user) return <p className="text-center mt-10">Please log in to view your bookings.</p>;
  if (bookings.length === 0)
    return <p className="text-center mt-10">You haven’t booked any tickets yet.</p>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-gray-100">
        🚌 My Bookings
      </h2>

      <div className="max-w-4xl mx-auto grid gap-4">
        {bookings.map((b) => (
          <div
            key={b.id}
            className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-5 border border-gray-200 dark:border-gray-700"
          >
            <h3 className="text-xl font-semibold text-blue-600 dark:text-blue-400 mb-1">
              {b.bus?.name || "Unknown Bus"}
            </h3>

            <p className="text-gray-700 dark:text-gray-300 text-sm">
              Route: {b.route?.from || "N/A"} → {b.route?.to || "N/A"}
            </p>
            <p className="text-gray-700 dark:text-gray-300 text-sm">
              Departure:{" "}
              {b.route?.departureTime
                ? new Date(b.route.departureTime).toLocaleString()
                : "N/A"}
            </p>
            <p className="text-gray-700 dark:text-gray-300 text-sm">
              Arrival:{" "}
              {b.route?.arrivalTime
                ? new Date(b.route.arrivalTime).toLocaleString()
                : "N/A"}
            </p>
            <p className="text-gray-700 dark:text-gray-300 text-sm">Seats: {b.seats}</p>
            <p className="font-semibold mt-2 text-gray-900 dark:text-white">
              Total Fare: ₹{b.totalFare}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Booked on: {b.bookedAt?.toDate().toLocaleString() || "N/A"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
