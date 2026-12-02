import { describe, expect, it } from "vitest";
import { bank, maxScore, sets } from "../src/data";
import { AREAS } from "../src/domain/scoring";

const areaIds = new Set(AREAS.map((a) => a.id));

describe("question bank", () => {
  it("has unique set ids and question ids", () => {
    const setIds = sets.map((s) => s.id);
    expect(new Set(setIds).size).toBe(setIds.length);
    const qIds = sets.flatMap((s) => s.questions.map((q) => q.id));
    expect(new Set(qIds).size).toBe(qIds.length);
  });

  it("has a semantic version", () => {
    expect(bank.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  for (const set of sets) {
    describe(set.id, () => {
      it("has 21 questions worth 315 points", () => {
        expect(set.questions).toHaveLength(21);
        expect(maxScore(set)).toBe(315);
      });

      it("has valid questions", () => {
        for (const q of set.questions) {
          expect(q.id.startsWith(`${set.id}.`), q.id).toBe(true);
          expect(q.options, q.id).toHaveLength(4);
          expect(new Set(q.options).size, `${q.id} duplicate options`).toBe(4);
          expect(q.correct, q.id).toBeGreaterThanOrEqual(0);
          expect(q.correct, q.id).toBeLessThan(4);
          expect(areaIds.has(q.area), `${q.id} area ${q.area}`).toBe(true);
          expect(q.explanation.length, q.id).toBeGreaterThan(5);
          if (q.check) {
            expect(q.check.correct, q.id).toBeLessThan(q.check.options.length);
          }
        }
      });
    });
  }
});
