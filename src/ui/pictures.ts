import type { Question } from "../types";

const RED = "#d4213d";
const GOLD = "#e8b923";
const ACCENT = "#d7263d";

const DAYS = ["poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota", "niedziela"];
const MONTHS = [
  "styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec",
  "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień",
];

const strip = (list: string[], answer: string, start?: string) =>
  `<div class="pic"><div class="days">${list
    .map((d) => `<span class="${d === answer ? "a" : d === start ? "s" : ""}">${d}</span>`)
    .join("")}</div></div>`;

function clock(time: string): string {
  const [hh, mm] = time.split(":").map(Number);
  const hourAngle = ((hh % 12) + mm / 60) * 30;
  const minuteAngle = mm * 6;
  const hand = (deg: number, len: number, width: number, color: string) => {
    const r = (deg * Math.PI) / 180;
    return `<line x1="60" y1="60" x2="${(60 + len * Math.sin(r)).toFixed(1)}" y2="${(60 - len * Math.cos(r)).toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  };
  let digits = "";
  for (let k = 1; k <= 12; k++) {
    const r = (k * 30 * Math.PI) / 180;
    digits += `<text x="${(60 + 42 * Math.sin(r)).toFixed(1)}" y="${(60 - 42 * Math.cos(r) + 5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${k}</text>`;
  }
  return `<div class="pic"><svg width="150" height="150" viewBox="0 0 120 120" role="img" aria-label="Zegar pokazuje ${time}"><circle cx="60" cy="60" r="55" fill="none" stroke="currentColor" stroke-width="4"/>${digits}${hand(hourAngle, 26, 6, "currentColor")}${hand(minuteAngle, 40, 4, ACCENT)}<circle cx="60" cy="60" r="4" fill="currentColor"/></svg></div>`;
}

function godlo(): string {
  const wing = "M43 52 L30 30 L16 14 L18 25 L9 24 L14 34 L6 36 L13 44 L7 49 L16 54 L12 60 L23 61 L21 68 L42 65 Z";
  const feathers = "M40 50 L22 30 M36 55 L14 42 M36 60 L16 55";
  return `<div class="pic"><svg width="140" height="168" viewBox="0 0 100 120" role="img" aria-label="Godło Polski – uproszczony rysunek">
  <path d="M4 4 H96 V68 Q96 104 50 116 Q4 104 4 68 Z" fill="${RED}" stroke="#7a1020" stroke-width="1.5"/>
  <g fill="#fff" stroke="#bdbdbd" stroke-width=".6">
   <path d="${wing}"/><path d="${wing}" transform="translate(100 0) scale(-1 1)"/>
   <path d="M44 74 L38 90 L44.5 86 L50 94 L55.5 86 L62 90 L56 74 Z"/>
   <ellipse cx="50" cy="59" rx="8" ry="17"/><circle cx="51" cy="40" r="6.5"/>
  </g>
  <g stroke="#cfcfcf" stroke-width=".7" fill="none"><path d="${feathers}"/><path d="${feathers}" transform="translate(100 0) scale(-1 1)"/><path d="M46 52 Q50 55 54 52 M46 60 Q50 63 54 60 M46 68 Q50 71 54 68"/></g>
  <path d="M44.5 35 L45.2 27.5 L48.2 31 L51 25 L53.8 31 L56.8 27.5 L57.5 35 Z" fill="${GOLD}" stroke="#b8860b" stroke-width=".5"/>
  <path d="M56.5 38.5 Q63 38 63.5 41.5 L59.5 41 Q60 43 57 43 Z" fill="${GOLD}"/>
  <g stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M45 74 L38 80 M38 80 L34 79 M38 80 L36 84 M38 80 L40 84"/><path d="M55 74 L62 80 M62 80 L66 79 M62 80 L64 84 M62 80 L60 84"/></g>
  <circle cx="53.5" cy="39" r="1.1" fill="#333"/></svg></div>
  <p class="cap">Uproszczony rysunek godła: biały orzeł w złotej koronie na czerwonej tarczy.</p>`;
}

const flaga = () =>
  `<div class="pic"><svg width="180" height="114" viewBox="0 0 160 100" role="img" aria-label="Flaga Polski"><rect x="1" y="1" width="158" height="49" fill="#fff"/><rect x="1" y="50" width="158" height="49" fill="${RED}"/><rect x="1" y="1" width="158" height="98" fill="none" stroke="#999" stroke-width="1.5"/></svg></div>`;

function queue(n: number, pos: number, both?: number): string {
  const w = Math.min(34, 300 / n);
  const width = n * w + 10;
  let g = "";
  for (let k = 0; k < n; k++) {
    const x = 5 + k * w + w / 2;
    const me = k === pos - 1;
    const col = me ? ACCENT : "currentColor";
    const op = me ? 1 : 0.55;
    g += `<circle cx="${x}" cy="22" r="${w * 0.22}" fill="${col}" opacity="${op}"/><rect x="${x - w * 0.25}" y="${22 + w * 0.25}" width="${w * 0.5}" height="${w * 0.55}" rx="${w * 0.15}" fill="${col}" opacity="${op}"/>`;
    g += `<text x="${x}" y="${30 + w * 0.95}" text-anchor="middle" font-size="11" font-weight="700" fill="${col}">${k + 1}</text>`;
    if (both) g += `<text x="${x}" y="8" text-anchor="middle" font-size="10" fill="${col}" opacity="${me ? 1 : 0.6}">${n - k}</text>`;
  }
  const caption = both ? " Na dole numer od lewej, u góry od prawej." : " Numery liczymy od początku.";
  return `<div class="pic"><svg width="${width}" height="${44 + w}" viewBox="0 0 ${width} ${44 + w}" role="img" aria-label="Rząd ${n} osób">${g}</svg></div><p class="cap">Na czerwono wybrana osoba.${caption}</p>`;
}

function gaps(n: number, dist: string): string {
  const step = Math.min(56, 300 / (n - 1));
  const width = (n - 1) * step + 30;
  let g = "";
  for (let k = 0; k < n; k++) {
    const x = 15 + k * step;
    g += `<path d="M${x} 10 L${x - 9} 34 L${x + 9} 34 Z" fill="#2e9b4e"/><rect x="${x - 2}" y="34" width="4" height="8" fill="#8a5a2b"/>`;
    if (k < n - 1) {
      g += `<path d="M${x + 3} 50 Q${x + step / 2} 64 ${x + step - 3} 50" fill="none" stroke="${ACCENT}" stroke-width="2"/><text x="${x + step / 2}" y="74" text-anchor="middle" font-size="11" font-weight="700" fill="${ACCENT}">${dist}</text>`;
    }
  }
  return `<div class="pic"><svg width="${width}" height="80" viewBox="0 0 ${width} 80" role="img" aria-label="${n} drzewek i ${n - 1} odstępów">${g}</svg></div><p class="cap">${n} drzewek, ale tylko ${n - 1} odstępów (czerwone łuki).</p>`;
}

function cuts(parts: number): string {
  let g = `<rect x="10" y="20" width="240" height="34" rx="4" fill="#c8945a" stroke="#8a5a2b" stroke-width="2"/>`;
  for (let k = 1; k < parts; k++) {
    const x = 10 + (k * 240) / parts;
    g += `<line x1="${x}" y1="12" x2="${x}" y2="62" stroke="${ACCENT}" stroke-width="3" stroke-dasharray="5 3"/>`;
  }
  return `<div class="pic"><svg width="260" height="70" viewBox="0 0 260 70" role="img" aria-label="Deska">${g}</svg></div><p class="cap">${parts - 1} cięcia (czerwone linie) dają ${parts} części.</p>`;
}

function pizza(count: number): string {
  let g = `<circle cx="60" cy="60" r="52" fill="#f3c06b" stroke="#c0842f" stroke-width="5"/>`;
  for (let k = 0; k < count; k++) {
    const a = (k * Math.PI) / count;
    const dx = 54 * Math.cos(a);
    const dy = 54 * Math.sin(a);
    g += `<line x1="${(60 - dx).toFixed(1)}" y1="${(60 - dy).toFixed(1)}" x2="${(60 + dx).toFixed(1)}" y2="${(60 + dy).toFixed(1)}" stroke="${ACCENT}" stroke-width="3"/>`;
  }
  return `<div class="pic"><svg width="140" height="140" viewBox="0 0 120 120" role="img" aria-label="Pizza po ${count} cięciach">${g}</svg></div><p class="cap">${count} cięcia przez środek dają ${2 * count} kawałków.</p>`;
}

/** Returns an illustration for the hint, or an empty string when none fits. */
export function pictureFor(q: Question): string {
  const p = q.picture;
  if (p) {
    switch (p.t) {
      case "godlo": return godlo();
      case "flaga": return flaga();
      case "queue": return queue(p.n, p.pos, p.both);
      case "gaps": return gaps(p.n, p.d);
      case "cuts": return cuts(p.parts);
      case "pizza": return pizza(p.cuts);
    }
  }
  const answer = q.options[q.correct];
  if (/^\d{1,2}:\d{2}$/.test(answer)) return clock(answer);
  if (DAYS.includes(answer)) {
    const start = DAYS.find((d) => q.text.toLowerCase().includes(" " + d));
    return strip(DAYS, answer, start);
  }
  if (MONTHS.includes(answer)) return strip(MONTHS, answer);
  return "";
}
