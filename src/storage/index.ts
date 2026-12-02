import { LocalStore } from "./local";
import type { StorageProvider } from "./types";

export type { StorageProvider } from "./types";

/**
 * Single place that decides which backend the app uses.
 * v1.1: return a FirestoreStore when VITE_FIREBASE_CONFIG is set, LocalStore otherwise.
 */
export function createStorage(): StorageProvider {
  return new LocalStore();
}
