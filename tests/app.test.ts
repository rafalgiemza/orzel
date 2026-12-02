import { beforeEach, describe, expect, it } from "vitest";
import { sets } from "../src/data";
import { LocalStore } from "../src/storage/local";
import { App } from "../src/ui/app";
import html from "../index.html?raw";


const body = html.slice(html.indexOf("<body>") + 6, html.indexOf("<script"));

const $ = (sel: string) => document.querySelector<HTMLElement>(sel)!;
const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const visible = (id: string) => !$(`#${id}`).classList.contains("hide");

async function boot() {
  document.body.innerHTML = body;
  window.scrollTo = () => {};
  await new App(new LocalStore()).init();
}

describe("app (end to end in jsdom)", () => {
  beforeEach(async () => {
    localStorage.clear();
    await boot();
  });

  it("lists every set and starts with 0% progress", () => {
    expect($$(".tcard")).toHaveLength(sets.length);
    expect($("#donetxt").textContent).toContain(`0 z ${sets.length}`);
  });

  it("shows a hint with the correct answer after a wrong answer in learn mode", () => {
    $$(".tcard")[0].click();
    const q = sets[0].questions[0];
    $$(".opt")[(q.correct + 1) % 4].click();
    expect(visible("hint")).toBe(true);
    expect($("#hint").textContent).toContain(q.options[q.correct]);
    // answer is locked after the first click
    $$(".opt")[q.correct].click();
    expect($(".opt.wrong")).not.toBeNull();
  });

  it("runs the 'Sprawdź się' check on orthography questions", () => {
    $$(".tcard")[0].click();
    const idx = sets[0].questions.findIndex((q) => q.check);
    $(`#dots [data-d="${idx}"]`).click();
    const q = sets[0].questions[idx];
    $$(".opt")[(q.correct + 1) % 4].click();
    $$(".cb")[q.check!.correct].click();
    expect($(".cfb").textContent).toContain("Brawo!");
  });

  it("finishes a test, persists the attempt and updates analysis", async () => {
    $$(".tcard")[0].click();
    for (const q of sets[0].questions) {
      $$(".opt")[q.correct].click();
      $("#next").click();
    }
    await new Promise((r) => setTimeout(r, 0));
    expect(visible("result")).toBe(true);
    expect($("#rpts").textContent).toBe("315");
    expect(await new LocalStore().listAttempts()).toHaveLength(1);

    $("#home2").click();
    expect($("#donetxt").textContent).toContain(`1 z ${sets.length}`);
    $("#abtn").click();
    expect($("#atable").textContent).toContain("100%");
  });

  it("opens the logic comic and pages through it", () => {
    $("#cbtn").click();
    expect(visible("comics")).toBe(true);
    expect($$("#cstrip .panel").length).toBeGreaterThanOrEqual(3);
    const first = $("#ctitle").textContent;
    $("#cnext").click();
    expect($("#ctitle").textContent).not.toBe(first);
    $$("#ctoc .chip")[0].click();
    expect($("#ctitle").textContent).toBe(first);
    $("#cback").click();
    expect(visible("home")).toBe(true);
  });

  it("adds a comic to the hint after a wrong answer on a logic question", () => {
    const k = sets.findIndex((s) => s.id === "log1");
    $$(".tcard")[k].click();
    const q = sets[k].questions[0];
    $$(".opt")[(q.correct + 1) % 4].click();
    expect($("#hint .cdet")).not.toBeNull();
    expect($$("#hint .panel").length).toBeGreaterThanOrEqual(3);
  });

  it("asks before finishing with unanswered questions", () => {
    $$(".tcard")[0].click();
    $("#dots [data-d=\"20\"]").click();
    $("#next").click();
    expect(visible("modal")).toBe(true);
    $("#mno").click();
    expect(visible("modal")).toBe(false);
    expect(visible("quiz")).toBe(true);
  });

  it("contest mode hides hints and remembers the setting", async () => {
    $("#mode").click();
    expect((await new LocalStore().getSettings()).learnMode).toBe(false);
    $$(".tcard")[0].click();
    $$(".opt")[0].click();
    expect(visible("hint")).toBe(false);
  });
});
