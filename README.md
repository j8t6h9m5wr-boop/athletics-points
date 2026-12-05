# Athletics Points

A React + TypeScript web app where athletes log track & field performances and get them scored,
compared, and classified with the World Athletics scoring tables.

Points are the universal currency: every performance converts to a points score, which powers
cross-event comparison, event translation ("what is my 12.34 in 100m worth in long jump?"),
event ranking, and athlete levels.

## Features

- **Performance entry** — sprints (100m/200m/400m), middle distance (800m/1500m), hurdles
  (100mH/110mH/400mH), jumps (long/triple/high/pole vault) and throws (shot/discus/hammer/javelin),
  for men's and women's tables. Times accept `ss.xx` or `mm:ss.xx`; marks are metres (with `,`
  accepted as decimal separator). Wind, competition and date are stored per performance.
- **Points calculation** — official World Athletics formulas with points floored to an integer.
- **Event translation** — invert the formula to see any points score as an equivalent performance
  in another event, with the round-trip points shown.
- **Event ranking** — all performances ranked by points with bar visualisation, filterable by
  gender, category (sprints/middle/hurdles/jumps/throws) and date range.
- **Athlete level** — Beginner / Club / Regional / National / International / Elite bands based on
  your best event, with progress bar and coloured badge (also shown per event in the PBs view).
- **Extras** — PB view per event with automatic PB detection and "New PB!" highlight, SVG history
  chart of points per event over time, edit and delete.

## Getting started

```bash
npm install
npm run dev       # start dev server
npm test          # run unit tests
npm run build     # typecheck + production build
npm run preview   # serve the production build
```

Performances are stored in the browser's LocalStorage. The data layer is swappable: anything
implementing the `PerformanceRepository` interface in `src/lib/storage.ts` (getAll / save / remove /
replaceAll) can replace `LocalStorageRepository` — e.g. a REST-backed implementation for a future
backend — without touching the UI.

## How the scoring works

Formulas (from `src/data/scoringConstants.ts`):

| Event type | Formula                  | Mark unit        |
| ---------- | ------------------------ | ---------------- |
| Track      | `Points = A × (B − T)^C` | T in seconds     |
| Jumps      | `Points = A × (M − B)^C` | M in centimetres |
| Throws     | `Points = A × (M − B)^C` | M in metres      |

Points are always rounded **down** to the nearest integer, as World Athletics does.

### Where the constants come from

The constants are derived from the official
*World Athletics Scoring Tables of Athletics 2022* PDF (download it manually into `/tmp/wa2022.pdf`):

1. `node scripts/parse-tables.mjs` — extracts every (points, event, mark) row from the PDF into
   `/tmp/wa-rows.json`.
2. `node scripts/gen-constants.mjs` — for each event/gender, finds constants that reproduce the
   official table. Track events fit `A·(B−T)²` **exactly** (the 2022 outdoor track tables are
   exactly quadratic, max deviation 1 point in the sub-150-points tail for a few events).
   Jump/throw tables are hand-adjusted by World Athletics and don't follow the power law exactly,
   so they are least-squares fitted (maximum deviation 4 points).
3. `node scripts/emit-app-data.mjs` — writes `src/data/scoringConstants.ts` (constants + edition
   metadata) and `src/data/referencePerformances.ts` (official table rows used as test fixtures).

### Updating the scoring constants

- **New World Athletics edition:** replace `/tmp/wa2022.pdf` with the new edition, then re-run the
  three scripts above. Tests validate against the regenerated reference rows.
- **Manual tweak:** edit `src/data/scoringConstants.ts` directly. Each entry is
  `{ kind: 'track' | 'jump' | 'throw', a, b, c }`. Points recompute automatically on load — stored
  performances keep their raw performance, and points are re-derived with `calcPoints` whenever the
  app loads them, so constant updates propagate to all existing data.
- **Adding an event:** add it to `EVENTS` in `src/data/events.ts` (label, group, input type,
  genders, placeholder) and add constants for it in `scoringConstants.ts`.

## Updating the athlete level thresholds

Level bands live in `src/data/levels.ts` (`LEVELS`): an array of `{ min, label, description, badge,
bar }` entries. Adjust the `min` values to re-band, add or remove levels, or change the badge/bar
Tailwind classes. Nothing else needs to change — `src/lib/levels.ts` derives the current level,
next level, progress and remaining points from that array, and unit tests cover the boundaries.

## Project structure

```
src/
  data/
    scoringConstants.ts       A/B/C constants per event/gender (generated, editable)
    referencePerformances.ts  official table rows used in tests (generated)
    events.ts                 event metadata: labels, groups, input types, genders
    levels.ts                 level band config (thresholds, labels, colours)
  lib/
    scoring.ts                calcPoints: performance → points (pure)
    translate.ts              translatePoints: points → equivalent performance (pure)
    levels.ts                 level classification and progress (pure)
    format.ts                 performance input parsing and display formatting
    performances.ts           PB detection helpers
    storage.ts                PerformanceRepository interface + LocalStorage impl
    __tests__/                unit tests (scoring, translation, levels, format, PBs)
  components/                 UI (form, list, rankings, PBs, translate, level, chart)
  hooks/usePerformances.ts    React state over the repository
scripts/                      PDF parsing / constant fitting pipeline (dev tooling)
```

## Accuracy note

Track constants reproduce the official 2022 senior outdoor tables exactly across the scored range
(≥150 points; a handful of events deviate by ≤1 point only below 150 points). Jump and throw
constants are least-squares fits with a maximum deviation of 4 points from the published tables —
see the `report` output when running `gen-constants.mjs`.
