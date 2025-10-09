// functions/logs.js
import { onCall } from "firebase-functions/v2/https";
import { logger } from "firebase-functions";
import admin from "firebase-admin";

export default onCall(async (request) => {
  const { actorUid, action, entity, before, after, level, context } = request.data || {};
  if (!actorUid || !action) return { success: false, error: "Missing required fields" };

  const db = admin.firestore();
  await db.collection("logs").add({
    actorUid,
    action,
    entity,
    before: before || null,
    after: after || null,
    ts: Date.now(),
    level: level || "info",
    context: context || {}
  });

  logger.info(`Log saved: ${action} by ${actorUid}`);
  return { success: true };
});
