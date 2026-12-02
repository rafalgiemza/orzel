import { beforeEach, describe, expect, it } from "vitest";
import { LocalStore } from "../src/storage/local";
import type { Attempt } from "../src/types";

const sample: Attempt = {
  id: "1",
  setId: "t1",
  answers: [0, null],
  score: 10,
  correctCount: 1,
  mode: "contest",
  startedAt: "2026-01-01T10:00:00Z",
  finishedAt: "2026-01-01T10:10:00Z",
  contentVersion: "1.0.0",
};

describe("LocalStore", () => {
  beforeEach(() => localStorage.clear());

  it("saves and lists attempts", async () => {
    const store = new LocalStore();
    await store.saveAttempt(sample);
    expect(await store.listAttempts()).toEqual([sample]);
  });

  it("clears attempts", async () => {
    const store = new LocalStore();
    await store.saveAttempt(sample);
    await store.clearAttempts();
    expect(await store.listAttempts()).toEqual([]);
  });

  it("returns default settings and persists changes", async () => {
    const store = new LocalStore();
    expect(await store.getSettings()).toEqual({ learnMode: true });
    await store.saveSettings({ learnMode: false });
    expect(await store.getSettings()).toEqual({ learnMode: false });
  });

  it("survives corrupted storage", async () => {
    localStorage.setItem("orzel:v1:attempts", "{not json");
    expect(await new LocalStore().listAttempts()).toEqual([]);
  });
});
