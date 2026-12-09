import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";
import { db, firebaseReady } from "./firebase";
import { defaultWedding, Wedding } from "./types";

const weddingRef = () => {
  if (!db) throw new Error("Firebase is not configured. Add your .env.local values.");
  return doc(db, "weddings", "main");
};

export async function loadWedding(): Promise<Wedding> {
  if (!firebaseReady || !db) return defaultWedding;
  const snap = await getDoc(weddingRef());
  return snap.exists() ? ({ ...defaultWedding, ...snap.data() } as Wedding) : defaultWedding;
}

export function subscribeWedding(callback: (w: Wedding) => void) {
  if (!firebaseReady || !db) {
    callback(defaultWedding);
    return () => {};
  }
  return onSnapshot(weddingRef(), snap => {
    callback(snap.exists() ? ({ ...defaultWedding, ...snap.data() } as Wedding) : defaultWedding);
  });
}

export async function saveWedding(wedding: Wedding) {
  await setDoc(weddingRef(), wedding, { merge: true });
}
