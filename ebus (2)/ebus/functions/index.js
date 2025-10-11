// functions/index.js
// Firebase Cloud Functions entry point (Node 20 runtime)
import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { logger } from "firebase-functions";
import admin from "firebase-admin";
import computeETA from "./eta.js";
import logEvent from "./logs.js";

admin.initializeApp();
const db = admin.firestore();

// Recalculate ETA whenever a location changes
export const computeETAOnLocation = onDocumentWritten(
  "locations/{locId}",
  async (event) => {
    const after = event.data.after?.data();
    if (!after) return;
    try {
      await computeETA(after, db);
    } catch (err) {
      logger.error("ETA computation failed", err);
    }
  }
);

// Callable log writer for client events
export const writeLog = logEvent;
