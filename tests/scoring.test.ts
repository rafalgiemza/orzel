import { describe, expect, it } from "vitest";
import { sets } from "../src/data";
import { areaStats, bestBySet, latestBySet, scoreAnswers } from "../src/domain/scoring";
import type { Attempt } from "../src/types";

const set = sets[0];
const allCorrect = set.questions.map((q) => q.correct);

const attempt = (over: Partial<Attempt>): Attempt => ({
  id: "x",
  setId: set.id,
  answers: allCorrect,
  score: 315,
  correctCount: 21,
  mode: "learn",
  startedAt: "2026-01-01T10:00:00Z",
  finishedAt: "2026-01-01T10:20:00Z",
  contentVersion: "1.0.0",
  ...over,
});

describe("scoring", () => {
  it("scores a perfect attempt", () => {
    expect(scoreAnswers(set, allCorrect)).toEqual({ score: 315, correctCount: 21 });
  });

  it("scores an empty attempt as zero", () => {
    expect(scoreAnswers(set, Array(21).fill(null))).toEqual({ score: 0, correctCount: 0 });
  });

  it("uses the latest attempt per set and the best score", () => {
    const older = attempt({ id: "a", score: 315, finishedAt: "2026-01-01T10:00:00Z" });
    const newer = attempt({ id: "b", score: 100, finishedAt: "2026-01-02T10:00:00Z" });
    expect(latestBySet([older, newer]).get(set.id)?.id).toBe("b");
    expect(bestBySet([older, newer]).get(set.id)).toBe(315);
  });

  it("computes 100% for every area of a perfect attempt", () => {
    const stats = areaStats(sets, [attempt({})]);
    for (const s of stats) {
      if (s.total > 0) expect(s.percent).toBe(100);
      else expect(s.percent).toBeNull();
    }
    expect(stats.reduce((n, s) => n + s.total, 0)).toBe(21);
  });
});
