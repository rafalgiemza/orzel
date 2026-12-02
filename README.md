# Testy próbne – Orzeł Edukacji Wczesnoszkolnej

Aplikacja do ćwiczeń przed konkursem „Orzeł Edukacji Wczesnoszkolnej”.
28 testów po 21 zadań (7 × 10 pkt, 7 × 15 pkt, 7 × 20 pkt, maks. 315 pkt):

- **Testy ogólne – klasa 2:** Test 1–10 (testy 7–10 mają proporcje tematów zbliżone do oryginału).
- **Testy tematyczne – klasa 3:** Logika 1–3, Matematyka 1–3, Język 1–3, Geografia 1–3, Historia 1–3, Przyroda 1–3.

Funkcje:

- tryb nauki (podpowiedź od razu po złej odpowiedzi, reguły ortograficzne, „Sprawdź się”, ilustracje) albo tryb konkursowy,
- wynik z podziałem na progi punktowe i przegląd odpowiedzi,
- „Komiks z logiki”: 13 historyjek (Orlik i Tosia) o sposobach na zagadki logiczne; pasujący komiks pojawia się też w podpowiedzi po złej odpowiedzi w zadaniu z logiki,
- analiza wyników w 8 obszarach z przyciskiem „Kopiuj wynik”,
- zapis wyników w przeglądarce (v1.0: `localStorage`).

## Uruchomienie

Wymagany Node.js 22+.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testy danych, logiki, zapisu i całej aplikacji (jsdom)
npm run build      # produkcyjny build do dist/
```

## Publikacja na GitHub Pages

1. Utwórz nowe repozytorium i wypchnij kod na gałąź `main`.
2. W repozytorium: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Każdy push na `main` uruchamia `.github/workflows/deploy.yml`: testy → build → publikacja.
   Strona będzie pod adresem `https://<użytkownik>.github.io/<repozytorium>/`.

Build używa względnej ścieżki (`base: "./"`), więc nazwa repozytorium nie ma znaczenia.

## Struktura

```
src/
  data/sets.json       # wszystkie pytania (stałe id, np. "t8.q19")
  data/index.ts        # typowany dostęp do pytań
  domain/scoring.ts    # punktacja, najlepsze/ostatnie podejścia, analiza obszarów
  storage/types.ts     # interfejs StorageProvider (async)
  storage/local.ts     # v1.0: localStorage
  storage/index.ts     # createStorage() – jedyne miejsce wyboru backendu
  ui/app.ts            # widoki i zdarzenia
  ui/pictures.ts       # ilustracje SVG do podpowiedzi
  ui/comics.ts         # komiksy z logiki i przypisanie ich do pytań (id → komiks)
  types.ts             # typy domenowe
tests/                 # vitest
```

## Edycja pytań

Pytania są w `src/data/sets.json`. Pole `area` to jeden z obszarów:
`mat`, `ort`, `prz`, `cz`, `geo`, `kult`, `log`, `jez`.

Zasady:

- **Nie zmieniaj `id` ani kolejności istniejących pytań** i nie używaj id ponownie dla innej treści – odpowiedzi są zapisywane według pozycji pytania w zestawie. Nowe pytania dodawaj jako nowy zestaw.
- Po zmianie treści podnieś `version` w `sets.json` (każde podejście zapisuje `contentVersion`).
- `npm test` sprawdza m.in. 21 pytań na zestaw, 4 unikalne odpowiedzi, poprawny indeks i obszar.

Nowe pytanie z obszaru `log` trzeba przypisać do komiksu w `src/ui/comics.ts` (`byComic`), inaczej `npm test` je zgłosi.

Opcjonalne pola pytania: `words` (ramki z wyrazami), `check` (mini-zadanie „Sprawdź się”), `picture` (`godlo`, `flaga`, `queue`, `gaps`, `cuts`, `pizza`). Zegar oraz paski dni i miesięcy dobierają się automatycznie, gdy prawidłowa odpowiedź to godzina, dzień tygodnia lub miesiąc.

## Model danych zapisu

```ts
interface Attempt {
  id: string;
  setId: string;            // np. "t3", "log2"
  answers: (number|null)[]; // indeks wybranej odpowiedzi dla każdego pytania
  score: number;
  correctCount: number;
  mode: "learn" | "contest";
  startedAt: string;        // ISO
  finishedAt: string;       // ISO
  contentVersion: string;
}
```

Analiza bierze **ostatnie** podejście do każdego zestawu, a kafelki pokazują **najlepszy** wynik.
Zapisywana jest pełna historia podejść, więc w v1.1 można pokazać postęp w czasie.

## Roadmapa

### v1.1 – Firebase (Firestore)

- `.env`: jedna linia `VITE_FIREBASE_CONFIG={...}` (patrz `.env.example`); w GitHub Actions jako zmienna repozytorium.
- `storage/firestore.ts` implementujący `StorageProvider`; `createStorage()` wybiera go, gdy konfiguracja jest ustawiona.
- Logowanie rodzica przez Google, profile dzieci (tylko pseudonim).
- Kolekcje: `users/{uid}/profiles/{profileId}`, `users/{uid}/profiles/{profileId}/attempts/{attemptId}`.
- Reguły: użytkownik czyta i zapisuje wyłącznie własne dokumenty.
- Jednorazowa migracja wyników z `localStorage` do Firestore.

Uwaga: GitHub Pages to hosting statyczny – konfiguracja Firebase trafia do publicznego JS. To jest oczekiwane dla web config Firebase; dane chronią reguły Firestore, nie tajność klucza.

:)