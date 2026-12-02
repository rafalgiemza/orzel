import type { Answer, AreaId, Attempt, QuestionSet } from "../types";

export const AREAS: { id: AreaId; name: string }[] = [
  { id: "mat", name: "Matematyka" },
  { id: "ort", name: "Ortografia" },
  { id: "prz", name: "Przyroda" },
  { id: "cz", name: "Czas i kalendarz" },
  { id: "geo", name: "Geografia" },
  { id: "kult", name: "Historia i kultura" },
  { id: "log", name: "Logika" },
  { id: "jez", name: "Język" },
];

export function scoreAnswers(set: QuestionSet, answers: Answer[]) {
  let score = 0;
  let correctCount = 0;
  set.questions.forEach((q, k) => {
    if (answers[k] === q.correct) {
      score += q.points;
      correctCount++;
    }
  });
  return { score, correctCount };
}

/** Correct answers per points tier (10 / 15 / 20). */
export function correctByTier(set: QuestionSet, answers: Answer[]): Record<number, number> {
  const out: Record<number, number> = { 10: 0, 15: 0, 20: 0 };
  set.questions.forEach((q, k) => {
    if (answers[k] === q.correct) out[q.points]++;
  });
  return out;
}

/** Most recent attempt for each set (by finishedAt). */
export function latestBySet(attempts: Attempt[]): Map<string, Attempt> {
  const map = new Map<string, Attempt>();
  for (const a of attempts) {
    const prev = map.get(a.setId);
    if (!prev || a.finishedAt > prev.finishedAt) map.set(a.setId, a);
  }
  return map;
}

export function bestBySet(attempts: Attempt[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const a of attempts) map.set(a.setId, Math.max(map.get(a.setId) ?? 0, a.score));
  return map;
}

export interface AreaStat {
  id: AreaId;
  name: string;
  ok: number;
  total: number;
  /** Percent correct, or null when no question from this area was answered yet. */
  percent: number | null;
}

/** Per-area accuracy based on the latest attempt of every completed set. */
export function areaStats(sets: QuestionSet[], attempts: Attempt[]): AreaStat[] {
  const latest = latestBySet(attempts);
  const acc = new Map<AreaId, { ok: number; total: number }>(AREAS.map((a) => [a.id, { ok: 0, total: 0 }]));
  for (const set of sets) {
    const attempt = latest.get(set.id);
    if (!attempt) continue;
    set.questions.forEach((q, k) => {
      const row = acc.get(q.area)!;
      row.total++;
      if (attempt.answers[k] === q.correct) row.ok++;
    });
  }
  return AREAS.map(({ id, name }) => {
    const { ok, total } = acc.get(id)!;
    return { id, name, ok, total, percent: total ? Math.round((100 * ok) / total) : null };
  });
}

export function resultMessage(score: number): string {
  if (score >= 280) return "Wspaniale! Jesteś mistrzem!";
  if (score >= 210) return "Bardzo dobrze! Tak trzymaj!";
  if (score >= 140) return "Dobra robota! Sprawdź, co jeszcze poćwiczyć.";
  return "Nie poddawaj się – spróbuj jeszcze raz!";
}
