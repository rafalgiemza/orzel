import type { Attempt, Settings } from "../types";

/**
 * Persistence contract used by the whole app.
 * v1.0 ships LocalStore (browser localStorage).
 * v1.1 adds a Firestore implementation behind the same interface.
 * All methods are async so remote backends can be dropped in without UI changes.
 */
export interface StorageProvider {
  readonly name: string;
  listAttempts(): Promise<Attempt[]>;
  saveAttempt(attempt: Attempt): Promise<void>;
  clearAttempts(): Promise<void>;
  getSettings(): Promise<Settings>;
  saveSettings(settings: Settings): Promise<void>;
}

export const DEFAULT_SETTINGS: Settings = { learnMode: true };
