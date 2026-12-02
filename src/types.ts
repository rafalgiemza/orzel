export type AreaId = "mat" | "ort" | "prz" | "cz" | "geo" | "kult" | "log" | "jez";

export type Picture =
  | { t: "godlo" }
  | { t: "flaga" }
  | { t: "queue"; n: number; pos: number; both?: number }
  | { t: "gaps"; n: number; d: string }
  | { t: "cuts"; parts: number }
  | { t: "pizza"; cuts: number };

export interface CheckQuestion {
  prompt: string;
  options: string[];
  correct: number;
  feedback: string;
}

export interface Question {
  /** Stable id, e.g. "t8.q19". Never reuse an id for a different question. */
  id: string;
  points: 10 | 15 | 20;
  area: AreaId;
  text: string;
  options: string[];
  correct: number;
  explanation: string;
  /** Word boxes shown under the question (e.g. "MO…E"). */
  words?: string[];
  /** Mini "Sprawdź się" exercise shown after a wrong answer. */
  check?: CheckQuestion;
  picture?: Picture;
}

export interface QuestionSet {
  id: string;
  name: string;
  group: "general" | "topic";
  grade: number;
  questions: Question[];
}

export interface QuestionBank {
  version: string;
  sets: QuestionSet[];
}

export type Answer = number | null;

export interface Attempt {
  id: string;
  setId: string;
  answers: Answer[];
  score: number;
  correctCount: number;
  mode: "learn" | "contest";
  startedAt: string;
  finishedAt: string;
  /** Question bank version the attempt was made against. */
  contentVersion: string;
}

export interface Settings {
  learnMode: boolean;
}
