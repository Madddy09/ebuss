import React, { useEffect, useRef, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function MapView() {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [markers, setMarkers] = useState({});

  useEffect(() => {
    // Load Mappls SDK script
    const script = document.createElement("script");
    script.src = `https://apis.mappls.com/advancedmaps/api/${import.meta.env.VITE_MAPPLS_API_KEY}/map_sdk?layer=vector&v=3.0&callback=initMap`;
    script.async = true;

    window.initMap = () => {
      const mapInstance = new window.mappls.Map(mapRef.current, {
        center: [19.076, 72.8777], // Mumbai as default
        zoom: 12,
      });
      setMap(mapInstance);
    };

    document.body.appendChild(script);
  }, []);

  // Firestore listener for bus locations
  useEffect(() => {
    if (!map) return;

    const unsub = onSnapshot(collection(db, "locations"), (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        const data = change.doc.data();
        const { busId, lat, lng } = data;

        // Add or update markers
        if (change.type === "added" || change.type === "modified") {
          if (markers[busId]) {
            markers[busId].setLatLng([lat, lng]);
          } else {
            const marker = new window.mappls.Marker({
              map,
              position: { lat, lng },
              popupHtml: `<b>Bus ${busId}</b>`,
              icon: "https://cdn-icons-png.flaticon.com/512/61/61205.png",
            });
            setMarkers((prev) => ({ ...prev, [busId]: marker }));
          }
        }

        // Remove markers when bus is removed
        if (change.type === "removed" && markers[busId]) {
          markers[busId].remove();
          const updated = { ...markers };
          delete updated[busId];
          setMarkers(updated);
        }
      });
    });

    return () => unsub();
  }, [map, markers]);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Live Bus Map</h2>
      <div
        ref={mapRef}
        id="map"
        className="w-full h-[500px] rounded-lg shadow border border-gray-200"
      />
    </div>
  );
}
