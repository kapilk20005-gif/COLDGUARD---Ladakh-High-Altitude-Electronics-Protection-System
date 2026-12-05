import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { FIREBASE_CONFIG } from "./config.js";

export function hasFirebaseConfig() {
  return Object.values(FIREBASE_CONFIG).every(value => typeof value === "string" && value.trim() !== "");
}
export function getFirebaseApp() {
  if (!hasFirebaseConfig()) throw new Error("Firebase is not configured. Check js/config.js.");
  return getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
}
export const auth = getAuth(getFirebaseApp());
