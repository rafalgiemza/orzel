import raw from "./sets.json";
import type { QuestionBank, QuestionSet } from "../types";

export const bank = raw as QuestionBank;

export const sets: QuestionSet[] = bank.sets;

export const setById = (id: string): QuestionSet | undefined => sets.find((s) => s.id === id);

export const maxScore = (set: QuestionSet): number =>
  set.questions.reduce((sum, q) => sum + q.points, 0);
