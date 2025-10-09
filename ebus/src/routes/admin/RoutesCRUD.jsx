import React, { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../../lib/firebase";

export default function RoutesCRUD() {
  const [routes, setRoutes] = useState([]);
  const [routeName, setRouteName] = useState("");
  const [stops, setStops] = useState([{ name: "", lat: "", lng: "" }]);

  const loadRoutes = async () => {
    const snap = await getDocs(collection(db, "routes"));
    setRoutes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  };
  useEffect(() => {
    loadRoutes();
  }, []);

  const addStop = () => setStops([...stops, { name: "", lat: "", lng: "" }]);

  const addRoute = async (e) => {
    e.preventDefault();
    const stopsWithSeq = stops.map((s, i) => ({
      name: s.name,
      lat: Number(s.lat),
      lng: Number(s.lng),
      seq: i + 1,
    }));
    await addDoc(collection(db, "routes"), {
      name: routeName,
      stops: stopsWithSeq,
    });
    setRouteName("");
    setStops([{ name: "", lat: "", lng: "" }]);
    loadRoutes();
  };

  const removeRoute = async (id) => {
    await deleteDoc(doc(db, "routes", id));
    loadRoutes();
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Manage Routes</h2>

      <form onSubmit={addRoute} className="space-y-2 mb-4">
        <input
          placeholder="Route Name"
          className="border p-2 rounded w-full"
          value={routeName}
          onChange={(e) => setRouteName(e.target.value)}
        />
        {stops.map((stop, i) => (
          <div key={i} className="flex gap-2">
            <input
              placeholder={`Stop ${i + 1} Name`}
              className="border p-2 rounded flex-1"
              value={stop.name}
              onChange={(e) =>
                setStops(
                  stops.map((s, idx) =>
                    idx === i ? { ...s, name: e.target.value } : s
                  )
                )
              }
            />
            <input
              placeholder="Lat"
              className="border p-2 rounded w-28"
              value={stop.lat}
              onChange={(e) =>
                setStops(
                  stops.map((s, idx) =>
                    idx === i ? { ...s, lat: e.target.value } : s
                  )
                )
              }
            />
            <input
              placeholder="Lng"
              className="border p-2 rounded w-28"
              value={stop.lng}
              onChange={(e) =>
                setStops(
                  stops.map((s, idx) =>
                    idx === i ? { ...s, lng: e.target.value } : s
                  )
                )
              }
            />
          </div>
        ))}
        <button
          type="button"
          onClick={addStop}
          className="bg-gray-300 px-2 py-1 rounded"
        >
          + Add Stop
        </button>
        <button className="bg-green-600 text-white px-3 py-2 rounded block">
          Save Route
        </button>
      </form>

      <ul className="space-y-1">
        {routes.map((r) => (
          <li
            key={r.id}
            className="border p-2 rounded flex justify-between items-center"
          >
            <span>
              {r.name} ({r.stops.length} stops)
            </span>
            <button
              onClick={() => removeRoute(r.id)}
              className="text-red-600 hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
