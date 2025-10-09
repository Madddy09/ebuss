// functions/eta.js
import { logger } from "firebase-functions";
import haversine from "haversine-distance"; // add to package.json

export default async function computeETA(location, db) {
  const { busId, lat, lng, speed } = location;
  if (!busId || !lat || !lng) return;

  const busSnap = await db.collection("buses").doc(busId).get();
  if (!busSnap.exists) return;
  const bus = busSnap.data();

  const routeSnap = await db.collection("routes").doc(bus.routeId).get();
  if (!routeSnap.exists) return;
  const route = routeSnap.data();

  const stops = route.stops || [];
  const batch = db.batch();

  for (const stop of stops) {
    const dist = haversine({ lat, lng }, { lat: stop.lat, lng: stop.lng });
    const etaSec = speed > 0 ? Math.round(dist / (speed * 0.27778)) : 9999;
    const ref = db.collection("etas").doc(`${route.id}_${stop.seq}_${busId}`);
    batch.set(ref, {
      routeId: route.id,
      stopSeq: stop.seq,
      busId,
      etaSeconds: etaSec,
      updatedAt: Date.now()
    }, { merge: true });
  }

  await batch.commit();
  logger.info(`ETA updated for bus ${busId}`);
}
