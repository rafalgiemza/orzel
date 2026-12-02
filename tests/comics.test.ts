import { describe, expect, it } from "vitest";
import { sets } from "../src/data";
import { comicByQuestion, comicHTML, comics } from "../src/ui/comics";

const allQuestions = sets.flatMap((s) => s.questions);

describe("logic comics", () => {
  it("has a comic for every logic question", () => {
    const missing = allQuestions.filter((q) => q.area === "log" && !comicByQuestion.has(q.id)).map((q) => q.id);
    expect(missing).toEqual([]);
  });

  it("maps only existing questions to existing comics", () => {
    const ids = new Set(allQuestions.map((q) => q.id));
    for (const [qid, comic] of comicByQuestion) {
      expect(ids.has(qid), qid).toBe(true);
      expect(comic, qid).toBeDefined();
    }
  });

  it("has unique ids and 3–5 panels per strip", () => {
    expect(new Set(comics.map((c) => c.id)).size).toBe(comics.length);
    for (const c of comics) {
      expect(c.panels.length, c.id).toBeGreaterThanOrEqual(3);
      expect(c.panels.length, c.id).toBeLessThanOrEqual(5);
      expect(comicHTML(c)).toContain(c.rule.slice(0, 10));
    }
  });
});
