import { bank, maxScore, sets } from "../data";
import { areaStats, bestBySet, correctByTier, latestBySet, resultMessage, scoreAnswers } from "../domain/scoring";
import type { StorageProvider } from "../storage";
import type { Answer, Attempt, Question, QuestionSet, Settings } from "../types";
import { $, esc, LETTERS } from "./dom";
import { comicHTML, comicHint, comics } from "./comics";
import { pictureFor } from "./pictures";

type View = "home" | "quiz" | "result" | "analysis" | "comics";

interface QuizState {
  set: QuestionSet;
  index: number;
  answers: Answer[];
  startedAt: string;
}

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export class App {
  private attempts: Attempt[] = [];
  private settings: Settings = { learnMode: true };
  private quiz: QuizState | null = null;
  private onConfirm: (() => void) | null = null;
  private comicIndex = 0;

  constructor(private readonly store: StorageProvider) {}

  async init(): Promise<void> {
    [this.attempts, this.settings] = await Promise.all([this.store.listAttempts(), this.store.getSettings()]);
    this.bindEvents();
    this.renderMode();
    this.home();
  }

  // ---------- navigation ----------

  private show(view: View): void {
    for (const v of ["home", "quiz", "result", "analysis", "comics"] as View[]) $(v).classList.toggle("hide", v !== view);
    window.scrollTo?.(0, 0);
  }

  private home(): void {
    const best = bestBySet(this.attempts);
    const done = latestBySet(this.attempts);
    const card = (s: QuestionSet) =>
      `<button class="tcard" data-set="${esc(s.id)}"><b>${esc(s.name)}</b><span>${
        best.has(s.id) ? `Najlepszy wynik: ${best.get(s.id)} pkt` : `${s.questions.length} zadań`
      }</span></button>`;
    $("tests").innerHTML = sets.filter((s) => s.group === "general").map(card).join("");
    $("topics").innerHTML = sets.filter((s) => s.group === "topic").map(card).join("");
    const doneCount = sets.filter((s) => done.has(s.id)).length;
    const pc = Math.round((doneCount / sets.length) * 100);
    $("donetxt").textContent = `Ukończone testy: ${doneCount} z ${sets.length} (${pc}%)`;
    $("donebar").style.width = `${pc}%`;
    this.show("home");
  }

  private renderMode(): void {
    const on = this.settings.learnMode;
    $("mode").setAttribute("aria-pressed", String(on));
    $("modetxt").textContent = on
      ? "Włączone: po każdej odpowiedzi widać, czy jest dobra, a przy złej pojawia się podpowiedź."
      : "Wyłączone: jak na konkursie, wynik i podpowiedzi dopiero na końcu.";
  }

  // ---------- quiz ----------

  private start(set: QuestionSet): void {
    this.quiz = { set, index: 0, answers: Array(set.questions.length).fill(null), startedAt: new Date().toISOString() };
    this.show("quiz");
    this.renderQuestion();
  }

  private get locked(): boolean {
    const q = this.quiz!;
    return this.settings.learnMode && q.answers[q.index] != null;
  }

  private renderQuestion(): void {
    const { set, index, answers } = this.quiz!;
    const q = set.questions[index];
    const total = set.questions.length;
    $("pts").textContent = `Zadanie za ${q.points} punktów`;
    $("cnt").textContent = `${set.name} · zadanie ${index + 1} z ${total}`;
    $("prog").style.width = `${((index + 1) / total) * 100}%`;
    $("qtext").textContent = `${index + 1}. ${q.text}`;
    $("words").innerHTML = (q.words ?? []).map((w) => `<span>${esc(w)}</span>`).join("");
    $("words").classList.toggle("hide", !q.words);

    const lock = this.locked;
    const chosen = answers[index];
    $("opts").classList.toggle("locked", lock);
    $("opts").innerHTML = q.options
      .map((o, k) => {
        const cls = lock ? (k === q.correct ? " right" : k === chosen ? " wrong" : "") : chosen === k ? " on" : "";
        return `<button class="opt${cls}" data-o="${k}" aria-pressed="${chosen === k}"${lock ? " disabled" : ""}><span class="l">${LETTERS[k]}</span><span>${esc(o)}</span></button>`;
      })
      .join("");

    const hint = $("hint");
    hint.classList.toggle("hide", !lock);
    if (lock) {
      hint.className = `hint ${chosen === q.correct ? "good" : "bad"}`;
      hint.innerHTML = this.hintHTML(q, chosen);
    }

    ($("prev") as HTMLButtonElement).disabled = index === 0;
    $("next").textContent = index === total - 1 ? "Sprawdź wynik" : "Dalej →";
    $("dots").innerHTML = answers
      .map((a, k) => `<button class="${a != null ? "done" : ""}${k === index ? " cur" : ""}" data-d="${k}" aria-label="Zadanie ${k + 1}">${k + 1}</button>`)
      .join("");
  }

  private hintHTML(q: Question, chosen: Answer): string {
    if (chosen === q.correct) return `<p class="t">Dobrze! +${q.points} pkt</p><p>${esc(q.explanation)}</p>`;
    const correct = `${LETTERS[q.correct]}) ${esc(q.options[q.correct])}`;
    const check = q.check
      ? `<div class="chk"><p><b>Sprawdź się:</b> ${esc(q.check.prompt)}</p><div class="cbtns">${q.check.options
          .map((x, k) => `<button class="btn cb" data-c="${k}">${esc(x)}</button>`)
          .join("")}</div><p class="cfb" aria-live="polite"></p></div>`
      : "";
    return `<p class="t">Prawie! Prawidłowa odpowiedź to ${correct}.</p><p>${esc(q.explanation)}</p>${pictureFor(q)}${comicHint(q)}${check}`;
  }

  private answer(k: number): void {
    if (!this.quiz || this.locked) return;
    this.quiz.answers[this.quiz.index] = k;
    this.renderQuestion();
  }

  private go(delta: number): void {
    const q = this.quiz!;
    const next = q.index + delta;
    if (next < 0 || next >= q.set.questions.length) return;
    q.index = next;
    this.renderQuestion();
  }

  private requestFinish(): void {
    const left = this.quiz!.answers.filter((a) => a == null).length;
    if (!left) return void this.finish();
    this.confirm(
      `Nie masz odpowiedzi w ${left} ${left === 1 ? "zadaniu" : "zadaniach"}. Chcesz już sprawdzić wynik?`,
      "Tak, sprawdź",
      () => void this.finish(),
    );
  }

  private async finish(): Promise<void> {
    const { set, answers, startedAt } = this.quiz!;
    const { score, correctCount } = scoreAnswers(set, answers);
    const attempt: Attempt = {
      id: newId(),
      setId: set.id,
      answers: answers.slice(),
      score,
      correctCount,
      mode: this.settings.learnMode ? "learn" : "contest",
      startedAt,
      finishedAt: new Date().toISOString(),
      contentVersion: bank.version,
    };
    this.attempts.push(attempt);
    await this.store.saveAttempt(attempt);
    this.renderResult(set, answers, score);
  }

  private renderResult(set: QuestionSet, answers: Answer[], score: number): void {
    $("rtitle").textContent = `${set.name} – Twój wynik`;
    $("rpts").textContent = String(score);
    $("rmax").textContent = `punktów na ${maxScore(set)}`;
    $("rmsg").textContent = resultMessage(score);
    const tiers = correctByTier(set, answers);
    const perTier = (p: number) => set.questions.filter((q) => q.points === p).length;
    $("rstats").innerHTML = [10, 15, 20]
      .map((p) => `<div><b>${tiers[p]} / ${perTier(p)}</b><span>dobrze za ${p} pkt</span></div>`)
      .join("");
    $("rev").innerHTML = set.questions
      .map((q, k) => {
        const ok = answers[k] === q.correct;
        const mine = answers[k] == null ? "brak odpowiedzi" : `${LETTERS[answers[k]!]}) ${esc(q.options[answers[k]!])}`;
        const line = ok
          ? `<span class="ok">Dobrze! +${q.points} pkt</span> · ${mine}`
          : `<span class="no">Twoja odpowiedź:</span> ${mine} · <span class="ok">Poprawna:</span> ${LETTERS[q.correct]}) ${esc(q.options[q.correct])}`;
        return `<li class="${ok ? "y" : "n"}"><div class="h">${k + 1}. ${esc(q.text)}</div><div class="a">${line}</div><div class="e">${esc(q.explanation)}</div>${ok ? "" : pictureFor(q) + comicHint(q)}</li>`;
      })
      .join("");
    this.show("result");
  }

  // ---------- comics ----------

  private comics(index = this.comicIndex): void {
    this.comicIndex = (index + comics.length) % comics.length;
    const c = comics[this.comicIndex];
    $("ctoc").innerHTML = comics
      .map((x, k) => `<button class="chip${k === this.comicIndex ? " cur" : ""}" data-cj="${k}" aria-pressed="${k === this.comicIndex}">${k + 1}. ${esc(x.title)}</button>`)
      .join("");
    $("ctitle").textContent = `${this.comicIndex + 1}. ${c.title}`;
    $("cstrip").innerHTML = comicHTML(c);
    this.show("comics");
  }

  // ---------- analysis ----------

  private analysis(): void {
    const stats = areaStats(sets, this.attempts);
    const latest = latestBySet(this.attempts);
    const done = sets.filter((s) => latest.has(s.id));
    $("anote").textContent = done.length
      ? `Na podstawie ${done.length} ${done.length === 1 ? "testu" : "testów"}: ${done.map((s) => s.name).join(", ")}. Liczy się ostatnie podejście do każdego testu.`
      : "Nie ma jeszcze ukończonych testów. Rozwiąż choć jeden test i wróć tutaj.";
    $("atable").innerHTML = stats
      .map((r) => {
        const cls = r.percent == null ? "" : r.percent < 60 ? "weak" : r.percent < 80 ? "mid" : "good";
        return `<tr class="${cls}"><td>${esc(r.name)}</td><td class="num">${r.percent == null ? "–" : `${r.percent}%`}</td><td class="barc"><div class="abar"><i style="width:${r.percent ?? 0}%"></i></div></td><td class="num cnt2">${r.ok}/${r.total}</td></tr>`;
      })
      .join("");
    const weak = stats.filter((r) => r.percent != null && r.percent < 60).map((r) => r.name);
    $("aweak").textContent = weak.length
      ? `Do poćwiczenia: ${weak.join(", ")}.`
      : done.length
        ? "Brak obszarów poniżej 60%. Świetnie!"
        : "";
    $("copymsg").textContent = "";
    $("copytxt").classList.add("hide");
    this.show("analysis");
  }

  private async copyResults(): Promise<void> {
    const stats = areaStats(sets, this.attempts);
    const latest = latestBySet(this.attempts);
    const text =
      "Obszar\tWynik\tDobrze/pytań\n" +
      stats.map((r) => `${r.name}\t${r.percent == null ? "–" : `${r.percent}%`}\t${r.ok}/${r.total}`).join("\n") +
      `\nUkończone testy: ${sets.filter((s) => latest.has(s.id)).map((s) => s.name).join(", ")}`;
    try {
      await navigator.clipboard.writeText(text);
      $("copymsg").textContent = "Skopiowano.";
    } catch {
      const area = $<HTMLTextAreaElement>("copytxt");
      area.value = text;
      area.classList.remove("hide");
      $("copymsg").textContent = "Zaznacz tekst poniżej i skopiuj go ręcznie.";
    }
  }

  // ---------- modal ----------

  private confirm(message: string, okLabel: string, onOk: () => void): void {
    $("mtext").textContent = message;
    $("myes").textContent = okLabel;
    this.onConfirm = onOk;
    $("modal").classList.remove("hide");
    $("mno").focus();
  }

  private closeModal(): void {
    $("modal").classList.add("hide");
    this.onConfirm = null;
  }

  // ---------- events ----------

  private bindEvents(): void {
    const pickSet = (e: Event) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>("[data-set]")?.dataset.set;
      const set = sets.find((s) => s.id === id);
      if (set) this.start(set);
    };
    $("tests").addEventListener("click", pickSet);
    $("topics").addEventListener("click", pickSet);

    $("opts").addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-o]");
      if (b) this.answer(Number(b.dataset.o));
    });

    $("hint").addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-c]");
      const q = this.quiz && this.quiz.set.questions[this.quiz.index];
      if (!b || !q?.check) return;
      const k = Number(b.dataset.c);
      const ok = k === q.check.correct;
      for (const x of $("hint").querySelectorAll<HTMLButtonElement>(".cb")) {
        x.disabled = true;
        x.classList.toggle("cok", Number(x.dataset.c) === q.check.correct);
        x.classList.toggle("cno", Number(x.dataset.c) === k && !ok);
      }
      const fb = $("hint").querySelector<HTMLElement>(".cfb")!;
      fb.className = `cfb ${ok ? "y" : "n"}`;
      fb.textContent = `${ok ? "Brawo! " : "Jeszcze nie. "}${q.check.feedback}`;
    });

    $("mode").addEventListener("click", () => {
      this.settings = { ...this.settings, learnMode: !this.settings.learnMode };
      void this.store.saveSettings(this.settings);
      this.renderMode();
    });

    $("dots").addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-d]");
      if (b && this.quiz) {
        this.quiz.index = Number(b.dataset.d);
        this.renderQuestion();
      }
    });
    $("prev").addEventListener("click", () => this.go(-1));
    $("next").addEventListener("click", () => {
      const q = this.quiz!;
      if (q.index < q.set.questions.length - 1) this.go(1);
      else this.requestFinish();
    });
    $("quit").addEventListener("click", () => this.home());
    $("again").addEventListener("click", () => this.quiz && this.start(this.quiz.set));
    $("home2").addEventListener("click", () => this.home());
    $("abtn").addEventListener("click", () => this.analysis());
    $("cbtn").addEventListener("click", () => this.comics());
    $("ctoc").addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-cj]");
      if (b) this.comics(Number(b.dataset.cj));
    });
    $("cprev").addEventListener("click", () => this.comics(this.comicIndex - 1));
    $("cnext").addEventListener("click", () => this.comics(this.comicIndex + 1));
    $("cback").addEventListener("click", () => this.home());
    $("aback").addEventListener("click", () => this.home());
    $("acopy").addEventListener("click", () => void this.copyResults());
    $("aclear").addEventListener("click", () =>
      this.confirm("Usunąć wszystkie zapisane wyniki z tego urządzenia? Tego nie da się cofnąć.", "Tak, usuń", async () => {
        await this.store.clearAttempts();
        this.attempts = [];
        this.analysis();
      }),
    );
    $("mno").addEventListener("click", () => this.closeModal());
    $("myes").addEventListener("click", () => {
      const fn = this.onConfirm;
      this.closeModal();
      fn?.();
    });

    document.addEventListener("keydown", (e) => {
      if ($("quiz").classList.contains("hide") || !$("modal").classList.contains("hide")) return;
      const k = LETTERS.indexOf(e.key.toLowerCase());
      if (k >= 0) this.answer(k);
      else if (e.key === "ArrowRight") this.go(1);
      else if (e.key === "ArrowLeft") this.go(-1);
    });
  }
}
