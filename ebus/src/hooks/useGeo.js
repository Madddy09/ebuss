// src/hooks/useGeo.js
import { useEffect, useState, useRef } from "react";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../lib/firebase";

export default function useGeo(busId) {
  const [coords, setCoords] = useState(null);
  const watchId = useRef(null);

  // Publish location to Firestore
  const publishLocation = async (pos) => {
    const { latitude, longitude, speed, heading } = pos.coords;
    const driver = auth.currentUser;
    if (!driver || !busId) return;

    await setDoc(doc(db, "locations", busId), {
      busId,
      driverId: driver.uid,
      lat: latitude,
      lng: longitude,
      speed: speed || 0,
      heading: heading || 0,
      timestamp: serverTimestamp(),
    });
  };

  // Start watching position
  useEffect(() => {
    if (!navigator.geolocation) return;
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          speed: pos.coords.speed || 0,
        });
        publishLocation(pos);
      },
      (err) => console.error("Geolocation error:", err),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId.current);
  }, [busId]);

  return coords;
}
