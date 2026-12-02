import type { Question } from "../types";
import { esc } from "./dom";

/**
 * Logic comics: short strips in which Orlik (the eagle) and Tosia show a way of thinking
 * for one kind of logic puzzle. The examples are deliberately different from the test
 * questions, so a strip teaches the method without giving away an answer.
 */

type Who = "orlik" | "tosia";
type Mood = "talk" | "happy" | "think" | "wow";

interface Panel {
  who: Who;
  mood?: Mood;
  say: string;
  /** Optional "chalkboard" with a worked example; newlines are kept. */
  board?: string;
}

export interface Comic {
  id: string;
  title: string;
  /** One-sentence rule to remember, shown under the strip. */
  rule: string;
  panels: Panel[];
}

export const comics: Comic[] = [
  {
    id: "ciagi",
    title: "Ciągi: szukam reguły",
    rule: "Zapisz skoki między liczbami. Sprawdź regułę na każdej liczbie, zanim podasz następną.",
    panels: [
      { who: "tosia", mood: "think", say: "Co będzie dalej: 3, 7, 11, 15, …? Nie wiem, od czego zacząć!" },
      { who: "orlik", say: "Sprawdź, o ile skacze każda liczba. Zapisz skoki pod spodem.", board: "3 → 7 → 11 → 15\n  +4  +4   +4" },
      { who: "tosia", mood: "wow", say: "Zawsze +4! Czyli dalej będzie 15 + 4 = 19.", board: "15 + 4 = 19" },
      {
        who: "orlik",
        mood: "happy",
        say: "Gdy skoki są różne, popatrz na same skoki: może rosną +1, +2, +3? A może liczba się podwaja albo dzielimy ją na pół? Z figurami tak samo: szukaj kawałka, który się powtarza.",
        board: "1, 2, 4, 7, 11\n +1 +2 +3 +4",
      },
    ],
  },
  {
    id: "analogie",
    title: "„… jest do …, jak …”: zdanie-klucz",
    rule: "Powiedz zdanie o pierwszej parze, a potem wstaw do niego drugą parę.",
    panels: [
      { who: "tosia", mood: "think", say: "Pszczoła jest do ula, jak krowa do… mleka? łąki? obory?" },
      { who: "orlik", say: "Najpierw ułóż zdanie o pierwszej parze. Co łączy pszczołę i ul?", board: "pszczoła — ul" },
      { who: "tosia", mood: "wow", say: "Pszczoła MIESZKA w ulu!" },
      {
        who: "orlik",
        mood: "happy",
        say: "To samo zdanie wstaw do drugiej pary. Krowa daje mleko i pasie się na łące, ale mieszka w oborze.",
        board: "krowa MIESZKA w … oborze ✓",
      },
    ],
  },
  {
    id: "intruz",
    title: "Co nie pasuje? Szukam wspólnej cechy",
    rule: "Znajdź cechę, którą mają dokładnie trzy rzeczy. Czwarta to intruz.",
    panels: [
      { who: "tosia", mood: "think", say: "Marchewka, banan, ogórek, cebula. Co tu nie pasuje?" },
      { who: "orlik", say: "Zadawaj pytania: Co to jest? Gdzie rośnie albo żyje? Ile ma boków, nóg, kółek?" },
      { who: "tosia", mood: "wow", say: "Marchewka, ogórek i cebula to warzywa. Banan to owoc!", board: "warzywa: marchewka, ogórek, cebula\nowoc:    banan" },
      { who: "orlik", mood: "happy", say: "Brawo! Kolor to często pułapka. Wybierz cechę, która pasuje do trzech rzeczy, a do czwartej nie." },
    ],
  },
  {
    id: "wnioski",
    title: "„Każdy” i „wszystkie”: rysuję koło",
    rule: "„Każdy” znaczy: bez wyjątków. Jeden wyjątek wystarczy, żeby zdanie z „każdy” było fałszywe.",
    panels: [
      { who: "orlik", say: "Każdy smok z tej bajki zieje ogniem. Bartek jest smokiem z tej bajki. Co wiemy o Bartku?" },
      { who: "tosia", mood: "think", say: "Hmm… Przecież ja nie znam Bartka!" },
      {
        who: "orlik",
        say: "Nie musisz! Narysuj koło: w środku są wszystkie smoki, które zieją ogniem. Bartek jest smokiem, więc stoi w kole.",
        board: "( smoki ziejące ogniem:\n   …  Bartek  … )",
      },
      { who: "tosia", mood: "happy", say: "Czyli Bartek zieje ogniem! Ze zdań z „każdy” wynika coś na pewno." },
      { who: "orlik", mood: "happy", say: "A gdy pytają, które zdanie jest ZAWSZE prawdziwe, szukaj wyjątku. Pingwin to ptak, który nie lata, więc zdanie „każdy ptak lata” jest fałszywe." },
    ],
  },
  {
    id: "porzadek",
    title: "Kto wyższy, kto starszy? Drabinka",
    rule: "Ustaw osoby na drabince, jedną po drugiej. „Młodszy”, „niższy”, „lżejszy” znaczy: niżej.",
    panels: [
      { who: "tosia", mood: "think", say: "Kasia biega szybciej niż Ewa, a Zosia wolniej niż Ewa. Kto jest najwolniejszy? Plączą mi się imiona!" },
      { who: "orlik", say: "Narysuj drabinkę. Na górze najszybszy. Wstawiaj osoby po kolei, zdanie po zdaniu.", board: "  Kasia   ↑ szybciej\n  Ewa\n  Zosia   ↓ wolniej" },
      { who: "tosia", mood: "wow", say: "Zosia jest na samym dole. To ona jest najwolniejsza!" },
      { who: "orlik", mood: "happy", say: "Uważaj na słowa, które odwracają drabinkę: „młodszy”, „niższy”, „wolniej”, „przed”. A „tyle samo” stawia dwie osoby na tym samym szczebelku. Liczby też możesz ustawić na drabince: między 5 a 7 jest tylko 6." },
    ],
  },
  {
    id: "wykluczanie",
    title: "Kto co ma? Tabelka z krzyżykami",
    rule: "Każde „nie” to krzyżyk. Gdzie zostało jedno wolne pole, tam jest odpowiedź.",
    panels: [
      { who: "tosia", mood: "think", say: "Jaś, Piotr i Ula mają rower, hulajnogę i rolki, każde co innego. Jaś nie ma roweru ani rolek. Ula nie ma roweru. Kto ma rower?" },
      { who: "orlik", say: "Zrób tabelkę. Każde „nie” zaznacz krzyżykiem.", board: "        rower  hulaj.  rolki\nJaś       ✗              ✗\nPiotr\nUla       ✗" },
      { who: "tosia", mood: "wow", say: "W kolumnie „rower” zostało jedno wolne pole: Piotr! A Jaś może mieć już tylko hulajnogę, więc Uli zostają rolki.", board: "Jaś   → hulajnoga\nPiotr → rower\nUla   → rolki" },
      { who: "orlik", mood: "happy", say: "Tak samo z miejscami w kolejce i na półce: wypisz miejsca 1, 2, 3… i skreślaj te, które się nie da." },
    ],
  },
  {
    id: "kolejka",
    title: "Kolejka i rząd: rysuję kropki",
    rule: "Narysuj kropki i nie zapomnij o osobie, o którą pytają: ona też stoi w kolejce.",
    panels: [
      { who: "tosia", mood: "happy", say: "Przed Michałem stoją 3 osoby, a za nim 5. Ile osób w kolejce? 3 + 5 = 8!" },
      { who: "orlik", mood: "wow", say: "Stop! A gdzie jest Michał? Narysuj kropki.", board: "● ● ●  M  ● ● ● ● ●\n3 przed     5 za" },
      { who: "tosia", mood: "wow", say: "Ojej, zapomniałam o nim! 3 + 1 + 5 = 9." },
      {
        who: "orlik",
        mood: "happy",
        say: "Gdy ktoś jest 2. od lewej i 4. od prawej, policz kropki: wszystkich jest 2 + 4 − 1 = 5, bo ta osoba liczy się w obie strony tylko raz.",
        board: "od lewej:  1 2 3 4 5\n             ●\nod prawej: 5 4 3 2 1",
      },
    ],
  },
  {
    id: "kalendarz",
    title: "Dni tygodnia: najpierw ustalam DZIŚ",
    rule: "Najpierw znajdź dzisiejszy dzień. Dni wracają co 7, więc za 7 dni jest ten sam dzień.",
    panels: [
      { who: "tosia", mood: "think", say: "Przedwczoraj była niedziela. Jaki dzień będzie jutro?" },
      { who: "orlik", say: "Najpierw ustal, jaki dzień jest DZIŚ. Przedwczoraj to 2 dni temu.", board: "niedz. → pon. → WTOREK (dziś)" },
      { who: "tosia", mood: "happy", say: "Dziś jest wtorek, więc jutro będzie środa!" },
      {
        who: "orlik",
        mood: "happy",
        say: "Dni chodzą w kółko. Za 7 dni jest ten sam dzień, za 14 też. Za 9 dni to tydzień i jeszcze 2 dni. A gdy liczysz dni „razem z pierwszym i ostatnim”, wypisz je i policz palcem.",
        board: "pon wt śr czw pt sob niedz → pon …",
      },
    ],
  },
  {
    id: "prawda",
    title: "Tylko jedno zdanie jest prawdziwe: sprawdzam po kolei",
    rule: "Nie zgaduj. Sprawdź każdą możliwość i policz prawdziwe zdania.",
    panels: [
      { who: "tosia", mood: "think", say: "Kto schował klucz? Kot: „To Pies”. Pies: „Kot kłamie”. Mysz: „To nie ja”. Tylko jedno zdanie jest prawdziwe. Ufff…" },
      { who: "orlik", say: "Załóż po kolei: to Kot, to Pies, to Mysz. Za każdym razem policz, ile zdań jest prawdziwych.", board: "            Kot Pies Mysz\njeśli Kot:   ✗   ✓    ✓   → 2\njeśli Pies:  ✓   ✗    ✓   → 2\njeśli Mysz:  ✗   ✓    ✗   → 1" },
      { who: "tosia", mood: "wow", say: "Tylko gdy to Mysz, prawdziwe jest jedno zdanie. To Mysz!" },
      { who: "orlik", mood: "happy", say: "Ta sama sztuczka działa z kubkami i pudełkami: sprawdź każde miejsce i wybierz to, które pasuje do warunku." },
    ],
  },
  {
    id: "pech",
    title: "„Na pewno”: myślę o największym pechu",
    rule: "„Na pewno” znaczy: nawet przy największym pechu. Policz pechowe ruchy i dodaj jeden.",
    panels: [
      { who: "tosia", mood: "happy", say: "W worku są 3 zielone i 6 żółtych kulek. Ile wyjąć bez patrzenia, żeby NA PEWNO mieć zieloną? Może 1, jak będę mieć szczęście?" },
      { who: "orlik", say: "„Na pewno” znaczy: nawet gdy masz największego pecha. Jaki to pech?" },
      { who: "tosia", mood: "think", say: "Że najpierw wyciągnę wszystkie żółte…", board: "ż ż ż ż ż ż → teraz już tylko zielone!" },
      { who: "orlik", mood: "happy", say: "Właśnie! 6 pechowych + 1 = 7. Przy parach w tym samym kolorze pech to po jednej kulce z każdego koloru. Następna na pewno zrobi parę." },
    ],
  },
  {
    id: "krok",
    title: "Krok po kroku i od końca",
    rule: "Gdy znasz koniec, idź od końca i rób wszystko na odwrót. Na koniec sprawdź wynik.",
    panels: [
      { who: "tosia", mood: "think", say: "Bartek dał bratu połowę naklejek, a potem zgubił 2. Zostało mu 6. Ile miał na początku?" },
      { who: "orlik", say: "Idź od końca i rób na odwrót: zgubił, więc dodaj. Oddał połowę, więc pomnóż razy 2.", board: "6 + 2 = 8\n8 × 2 = 16" },
      { who: "tosia", mood: "happy", say: "Na początku miał 16! Sprawdzam: połowa z 16 to 8, minus 2 to 6. Zgadza się!" },
      {
        who: "orlik",
        mood: "happy",
        say: "Gdy coś zmienia się co dzień albo co godzinę (ślimak, zegar, orzechy), zrób tabelkę dzień po dniu. Uważaj: kto doszedł na szczyt, już się nie zsuwa. A gdy masz odpowiedzi do wyboru, możesz każdą po prostu sprawdzić.",
        board: "dzień 1: …\ndzień 2: …\ndzień 3: …",
      },
    ],
  },
  {
    id: "liczenie",
    title: "Liczę po kolei, żeby nic nie zgubić",
    rule: "Wypisuj po kolei, od najmniejszych do największych, i nie licz niczego dwa razy.",
    panels: [
      { who: "tosia", mood: "happy", say: "Ala, Bolek i Celina zagrali w warcaby, każdy z każdym jeden raz. Ile było partii? 3 × 3 = 9?" },
      { who: "orlik", say: "Wypisz pary po kolei: najpierw wszystkie z Alą, potem z Bolkiem, ale tylko nowe.", board: "Ala–Bolek, Ala–Celina\nBolek–Celina\nrazem: 2 + 1 = 3" },
      { who: "tosia", mood: "wow", say: "Tylko 3! Para Ala–Bolek to ta sama partia co Bolek–Ala." },
      {
        who: "orlik",
        mood: "happy",
        say: "Tak samo liczysz kwadraty i prostokąty: najpierw najmniejsze, potem większe, na końcu cały. Liczby z jakąś cyfrą po prostu wypisz. A w kółku każde dziecko podaje rękę sąsiadowi z prawej, więc par jest tyle, ile dzieci.",
        board: "□□  →  2 małe + 1 duży = 3",
      },
    ],
  },
  {
    id: "rodzina",
    title: "Podchwytliwe rodziny: rysuję drzewko",
    rule: "Narysuj drzewko rodziny. Jedna osoba może mieć dwie role, ale liczysz ją tylko raz.",
    panels: [
      { who: "tosia", mood: "happy", say: "Tata ma 2 synów. Każdy syn ma 1 siostrę. Ile dzieci ma tata? 2 + 2 = 4?" },
      { who: "orlik", say: "Narysuj to! Każdy syn ma siostrę, ale czy to różne siostry?", board: "      tata\n   /   |   \\\nsyn  syn  córka" },
      { who: "tosia", mood: "wow", say: "To ta sama siostra! Dzieci jest 3." },
      { who: "orlik", mood: "happy", say: "Jedna osoba może mieć dwie role: tata jest też synem dziadka. Mama mamy to babcia. Rysuj od góry: najstarsi na górze, dzieci pod spodem." },
    ],
  },
];

const ids = (prefix: string, nums: number[]) => nums.map((n) => `${prefix}.q${n}`);

/** Which comic helps with which question. Every logic question has one (checked in tests). */
const byComic: Record<string, string[]> = {
  ciagi: [...ids("log1", [1, 2, 5, 8, 9, 16]), ...ids("log2", [1, 4, 8, 9, 15]), ...ids("log3", [1, 4, 8, 9, 15])],
  analogie: [...ids("log1", [3, 12]), ...ids("log2", [3, 11]), ...ids("log3", [3, 11])],
  intruz: ["log1.q4", "log2.q2", "log3.q2"],
  wnioski: ["log1.q6", "log2.q5", "log3.q6"],
  porzadek: ["log1.q14", "log2.q7", "log3.q5", ...Array.from({ length: 10 }, (_, k) => `t${k + 1}.q10`)],
  wykluczanie: ["log1.q10", "log2.q10", "log3.q12"],
  kolejka: ["log1.q18", "log3.q18", "log3.q19", "t1.q21", "t2.q21"],
  kalendarz: [...ids("log1", [7, 13]), ...ids("log2", [6, 12, 19]), "log3.q7"],
  prawda: ["log1.q20", "log2.q20", "log3.q20"],
  pech: ["log1.q11", "log2.q13"],
  krok: [...ids("log1", [15, 19]), ...ids("log2", [16, 17]), ...ids("log3", [16, 17])],
  liczenie: ["log1.q21", ...ids("log2", [14, 18, 21]), ...ids("log3", [14, 21])],
  rodzina: ["log1.q17", "log3.q10", "log3.q13"],
};

export const comicByQuestion = new Map<string, Comic>(
  Object.entries(byComic).flatMap(([cid, qids]) => qids.map((q) => [q, comics.find((c) => c.id === cid)!] as const)),
);

export const comicFor = (q: Question): Comic | undefined => comicByQuestion.get(q.id);

// ---------- drawing ----------

const NAMES: Record<Who, string> = { orlik: "Orlik", tosia: "Tosia" };

function orlik(mood: Mood): string {
  const eyes =
    mood === "happy"
      ? `<path d="M23 24q4-5 8 0M33 24q4-5 8 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
      : `<circle cx="27" cy="23" r="${mood === "wow" ? 5 : 4}" fill="#fff"/><circle cx="37" cy="23" r="${mood === "wow" ? 5 : 4}" fill="#fff"/>` +
        (mood === "think"
          ? `<circle cx="28.5" cy="21.5" r="2" fill="#13253f"/><circle cx="38.5" cy="21.5" r="2" fill="#13253f"/><path d="M33 16l8-2" stroke="#7a1020" stroke-width="2" stroke-linecap="round"/>`
          : `<circle cx="27.5" cy="23.5" r="2.2" fill="#13253f"/><circle cx="37.5" cy="23.5" r="2.2" fill="#13253f"/>`);
  return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
<circle cx="32" cy="32" r="30" fill="#ffd23f"/>
<path d="M8 44c6-10 15-13 24-13s18 3 24 13c-7-3-13-3-16 0l-8 9-8-9c-3-3-9-3-16 0z" fill="#d7263d"/>
<circle cx="32" cy="26" r="13" fill="#d7263d"/>
<path d="M25 14l1.5-6 3.5 3.5 2-5 2 5 3.5-3.5 1.5 6z" fill="#e8b923" stroke="#b8860b" stroke-width=".6"/>
${eyes}
<path d="M28.5 29h7l-3.5 ${mood === "wow" ? 9 : 7}z" fill="#f0a500"/>
</svg>`;
}

function tosia(mood: Mood): string {
  const mouth =
    mood === "happy"
      ? `<path d="M26 42q6 6 12 0" stroke="#7a2e2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
      : mood === "wow"
        ? `<ellipse cx="32" cy="44" rx="3" ry="3.6" fill="#7a2e2e"/>`
        : `<path d="M28 44q4-2 8 0" stroke="#7a2e2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const py = mood === "think" ? 33 : 35;
  const px = mood === "think" ? 1 : 0;
  return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
<circle cx="32" cy="32" r="30" fill="#bfe3ff"/>
<circle cx="11" cy="34" r="7" fill="#7a4a22"/><circle cx="53" cy="34" r="7" fill="#7a4a22"/>
<circle cx="15" cy="31" r="2.4" fill="#d7263d"/><circle cx="49" cy="31" r="2.4" fill="#d7263d"/>
<circle cx="32" cy="35" r="18" fill="#ffd9b8"/>
<path d="M14 33q0-20 18-20t18 20q-6-11-18-11t-18 11z" fill="#7a4a22"/>
<circle cx="${26 + px}" cy="${py}" r="2.4" fill="#13253f"/><circle cx="${38 + px}" cy="${py}" r="2.4" fill="#13253f"/>
<circle cx="22" cy="41" r="3" fill="#ff9aa8" opacity=".6"/><circle cx="42" cy="41" r="3" fill="#ff9aa8" opacity=".6"/>
${mouth}
</svg>`;
}

const face = (who: Who, mood: Mood) => (who === "orlik" ? orlik(mood) : tosia(mood));

function panelHTML(p: Panel, k: number): string {
  const board = p.board ? `<div class="board">${esc(p.board)}</div>` : "";
  return `<div class="panel ${p.who}"><span class="pn">${k + 1}</span>${board}<p class="bubble">${esc(p.say)}</p><div class="who">${face(p.who, p.mood ?? "talk")}<b>${NAMES[p.who]}</b></div></div>`;
}

/** The strip itself: panels plus the rule to remember. */
export function comicHTML(c: Comic): string {
  return `<div class="comic">${c.panels.map(panelHTML).join("")}</div><p class="rule"><b>Zapamiętaj:</b> ${esc(c.rule)}</p>`;
}

/** Collapsible strip for a hint after a wrong answer, or "" when the question has no comic. */
export function comicHint(q: Question): string {
  const c = comicFor(q);
  return c
    ? `<details class="cdet"><summary>Komiks z podpowiedzią: ${esc(c.title)}</summary>${comicHTML(c)}</details>`
    : "";
}
