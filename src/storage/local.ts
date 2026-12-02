import type { Attempt, Settings } from "../types";
import { DEFAULT_SETTINGS, type StorageProvider } from "./types";

const KEY_ATTEMPTS = "orzel:v1:attempts";
const KEY_SETTINGS = "orzel:v1:settings";

/** Reads JSON from localStorage; returns fallback when storage is unavailable or corrupted. */
function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or quota exceeded: the app keeps working, results just are not persisted.
  }
}

export class LocalStore implements StorageProvider {
  readonly name = "localStorage";

  async listAttempts(): Promise<Attempt[]> {
    return read<Attempt[]>(KEY_ATTEMPTS, []);
  }

  async saveAttempt(attempt: Attempt): Promise<void> {
    const all = read<Attempt[]>(KEY_ATTEMPTS, []);
    all.push(attempt);
    write(KEY_ATTEMPTS, all);
  }

  async clearAttempts(): Promise<void> {
    write(KEY_ATTEMPTS, []);
  }

  async getSettings(): Promise<Settings> {
    return { ...DEFAULT_SETTINGS, ...read<Partial<Settings>>(KEY_SETTINGS, {}) };
  }

  async saveSettings(settings: Settings): Promise<void> {
    write(KEY_SETTINGS, settings);
  }
}
