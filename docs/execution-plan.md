# Worthy — Execution Plan

> **How we build:** group related slices and features into **Plans**, finish one plan at a time (plan → build → verify), then move to the next.  
> **Detail per slice:** [implementation-spec.md](./implementation-spec.md) · **Product context:** [product-plan.md](./product-plan.md)

---

## Table of Contents

1. [Concepts](#1-concepts)
2. [Plan management](#2-plan-management)
3. [Plan registry](#3-plan-registry)
4. [Dependency graph](#4-dependency-graph)
5. [Plan details](#5-plan-details)
6. [Conventions (agreed)](#6-conventions-agreed)
7. [Changelog](#7-changelog)

---

## 1. Concepts

| Term | Meaning |
| ---- | ------- |
| **Feature** | User-visible capability (F1–F10 in product plan). |
| **Slice** | Technical vertical increment with AC + tests (Slice 0–7 in implementation spec). |
| **Plan** | A **build group** — one or more slices/features shipped together as a single milestone. |
| **Attack** | Complete the full cycle for one plan: **Plan → Build → Verify → Done**. |

**Why plans?** Slices are granular for requirements; plans are coarse enough to focus execution. You always work on **one active plan** at a time (except noted parallel tracks).

---

## 2. Plan management

### 2.1 Plan statuses

| Status | Meaning |
| ------ | ------- |
| `backlog` | Not started; dependencies may be open. |
| `planning` | Reading spec, breaking tasks, no feature code yet. |
| `building` | Implementation in progress. |
| `review` | AC + tests + manual smoke; PR ready. |
| `done` | All exit criteria met; merged/shipped. |
| `blocked` | Waiting on decision, dependency, or external issue. |

Update the **Plan registry** (§3) when status changes.

### 2.2 Attack workflow (per plan)

```
1. PLAN     Read plan detail (§5) + linked implementation-spec slices
            List tasks in PR/issue checklist
            Confirm entry criteria met
2. BUILD    Implement; one plan per branch when possible
            Follow conventions (§6)
3. VERIFY   All AC for grouped slices ✓
            Unit + integration tests green
            Manual smoke (iOS or Android; web where applicable)
4. DONE     Update registry status → done
            Update [changelog.md](../changelog.md) under `[Unreleased]` (§7)
            Start next plan in dependency order
```

### 2.3 Definition of done (every plan)

- [ ] Every **exit criterion** for the plan is checked
- [ ] All **AC** for included slices pass (see implementation spec)
- [ ] Listed **unit + integration** tests green
- [ ] No new linter errors
- [ ] Manual smoke on at least one mobile target
- [ ] Feature code under `src/features/<name>/` where applicable
- [ ] i18n keys added to **both** `en.json` and `es.json` (from Plan 02 onward for UI)
- [ ] [changelog.md](../changelog.md) updated under `[Unreleased]` for user-visible or notable technical changes

### 2.4 Active plan rule

- **One primary plan** in `building` at a time.
- **Exception:** Plan 05a and Plan 05b may run in parallel **after** Plan 04 is `done` (no shared files if scoped correctly).

---

## 3. Plan registry

| Plan | Name | Slices | Features | Status | Depends on |
| ---- | ---- | ------ | -------- | ------ | ---------- |
| **P01** | [Foundation — Database](#p01--foundation--database) | 0 | NFR | `done` | — |
| **P02** | [Foundation — Platform](#p02--foundation--platform) | 1, 1b | F10 (infra) | `done` | P01 |
| **P03** | [App Shell](#p03--app-shell) | 2 | — | `done` | P02 |
| **P04** | [Today — Core Loop](#p04--today--core-loop) | 3 | F1, F2b, F3, F3b, F5† | `done` | P03 |
| **P04a** | [Swipe Direction Fade](#p04a--swipe-direction-fade) | 3 | F1 | `done` | P04 |
| **P04b** | [Swipe Tint Interpolation](#p04b--swipe-tint-interpolation) | 3 | F1 | `done` | P04a |
| **P09** | [Visual Redesign — Soft Neo-Brutal Pastel](#p09--visual-redesign--soft-neo-brutal-pastel) | theme | NFR | `done` | P04b |
| **P05a** | [Today — Heatmap](#p05a--today--heatmap) | 4 | F2 | `done` | P04 |
| **P05b** | [Schedule — Planner](#p05b--schedule--planner) | 5 | F4, F5 | `done` | P04 |
| **P05c** | [Contribution Grid UX](#p05c--contribution-grid-ux) | 4 | F2 | `done` | P05a |
| **P06** | [Data — Backup](#p06--data--backup) | 6 | F6 | `done` | P05b, P09 |
| **P08** | [System Dark Mode](#p08--system-dark-mode) | 2 | NFR | `done` | P03 |
| **P07** | [Polish — P1](#p07--polish--p1) | 7 | F7, F8‡ | `backlog` | P05a, P05b, P06 |

† F5 fully realized once schedule blocks exist (P05b); swipe-vs-schedule behavior starts in P04 with empty schedule stub.  
‡ F8 week-at-a-glance is P1; include in P07 only if scoped; otherwise defer post-v1.

### Current focus

**Active:** P07 — Polish — P1 (`backlog`)

**Next up:** P07 (P06 backup complete)

---

## 4. Dependency graph

```mermaid
flowchart TD
  P01[P01: Database]
  P02[P02: Platform — tz + i18n]
  P03[P03: App shell]
  P04[P04: Today core loop]
  P04a[P04a: Swipe fade]
  P04b[P04b: Tint interpolation]
  P09[P09: UI redesign]
  P05a[P05a: Heatmap]
  P05b[P05b: Schedule planner]
  P06[P06: Backup]
  P07[P07: Polish P1]

  P01 --> P02
  P02 --> P03
  P03 --> P04
  P04 --> P04a
  P04a --> P04b
  P04b --> P09
  P04 --> P05a
  P04 --> P05b
  P09 --> P06
  P05b --> P06
  P05a --> P07
  P05b --> P07
  P06 --> P07
```

---

## 5. Plan details

### P01 — Foundation — Database

| | |
| --- | --- |
| **Slices** | [Slice 0](./implementation-spec.md#3-slice-0--sqlite--drizzle-orm-nfr) |
| **Features** | NFR persistence only |
| **Goal** | Local SQLite + Drizzle ready; migrations on launch; profile seed; test harness |
| **User value** | None visible — unlocks all features |

**Includes**

- Drizzle schema: `user_profile`, `hour_rating` (v1); `schedule_block` deferred to P05b or added here if backup tests need it
- Migrations via `useMigrations` in `src/app/_layout.tsx` (keep current Drizzle Expo pattern)
- Thin `src/common/db/client.ts` — export `db` singleton + schema only (migrations stay in layout)
- `ensureProfile()` after migrations succeed
- Utils: `uuid`, `toUtcIso`
- Jest + `jest-expo` + one smoke test
- Remaining deps: `zod`, `expo-localization`, `luxon`, `expo-crypto` (i18n packages in P02)

**Entry criteria**

- Expo SDK 56 project runs
- `db/schema.ts` + `drizzle/0000_initial.sql` exist

**Exit criteria**

- [x] AC-0.1 through AC-0.4, AC-0.6 (see implementation spec)
- [x] AC-0.5 (`schedule_block.color` NOT NULL — completed in P05b)
- [x] I-0.1–I-0.5 integration tests pass
- [x] U-0.1–U-0.3 unit tests pass
- [x] E2E-0.1 app launches without SQLite error

**Current gaps (2026-06-12)** — all resolved

- [x] Schema + migration generated
- [x] `useMigrations` in `_layout.tsx`
- [x] `src/common/db/client.ts` (export `db` with schema)
- [x] `ensureProfile()` seeding
- [x] Jest setup + tests
- [x] Missing utilities (`uuid`, `toUtcIso`)
- [x] Remaining Slice 0 dependencies installed

**Spec reference:** implementation-spec §3

---

### P02 — Foundation — Platform

| | |
| --- | --- |
| **Slices** | [Slice 1](./implementation-spec.md#4-slice-1--timezone-utilities), [Slice 1b](./implementation-spec.md#5-slice-1b--i18n-foundation) |
| **Features** | F10 (infrastructure only) |
| **Goal** | Correct timezone math + i18n before any user-facing UI |
| **User value** | None visible — correct dates/hours and translatable UI from first screen |

**Includes**

- `src/common/utils/timezone.ts`, `date.ts`
- Profile timezone sync on launch
- `src/common/i18n/` — `i18next`, `en.json`, `es.json`, `I18nProvider`
- Locale resolution: profile → device → `en`
- `user_profile.locale` already in schema (P01)

**Entry criteria**

- P01 `done`
- `user_profile` row exists after first launch

**Exit criteria**

- [x] AC-1.1–AC-1.6, AC-1b.1–AC-1b.6
- [x] U-1.x, U-1b.x, I-1.1, I-1b.1 pass
- [x] Rule locked: no hardcoded UI strings after this plan

**Can parallelize within plan:** Slice 1 and 1b may be built in parallel by different tasks, but both must finish before P03.

**Spec reference:** implementation-spec §4, §5

---

### P03 — App Shell

| | |
| --- | --- |
| **Slices** | [Slice 2](./implementation-spec.md#6-slice-2--app-shell--navigation) |
| **Features** | — (navigation scaffold) |
| **Goal** | Two-tab shell (Today / Schedule); themed placeholders; DB gate before tabs |
| **User value** | App structure matches product; ready for feature tabs |

**Includes**

- Rename `explore` → `schedule` route
- Tab labels via i18n
- Scaffold `src/features/today/`, `schedule/`, `backup/`
- Placeholder screens with `ThemedText` / `ThemedView`
- Root layout: migrations → `ensureProfile()` → i18n → tabs

**Entry criteria**

- P02 `done`

**Exit criteria**

- [x] AC-2.1–AC-2.5, E2E-1 cold start → both tabs

**Spec reference:** implementation-spec §6

---

### P04 — Today — Core Loop

| | |
| --- | --- |
| **Slices** | [Slice 3](./implementation-spec.md#7-slice-3--hour-ratings-today-tab-core) |
| **Features** | F1, F2b, F3, F3b, F5 (partial) |
| **Goal** | **MVP:** swipe hours, list, modal, daily hour grid, progress |
| **User value** | Core product — honest hour-by-hour time tracking |

**Includes**

| Feature | Deliverable |
| ------- | ----------- |
| F1 | Swipe left/right semantics + persistence |
| F3 | `HourList` / `HourListRow` (00:00 → now) |
| F3b | `HourlySwipeModal` + queue |
| F2b | `HourDayGrid` (gray / green / red per hour) |
| F5 | Ratings independent of schedule (schedule stub empty until P05b) |

- `src/features/today/` — api, components, hooks, mappers
- `upsertHourRating`, `getDayRatings`
- Re-swipe updates rating (not deferred)

**Entry criteria**

- P03 `done`
- Timezone utils + i18n active

**Exit criteria**

- [x] AC-3.1–AC-3.11
- [x] E2E-2, E2E-3 pass (manual checklist OK for v1)
- [x] **First user-demo milestone** — app is usable daily without schedule or heatmap

**Spec reference:** implementation-spec §7 · product-plan §6.1–6.3b

---

### P04a — Swipe Direction Fade

| | |
| --- | --- |
| **Slices** | [Slice 3](./implementation-spec.md#7-slice-3--hour-ratings-today-tab-core) (REQ-3.15) |
| **Features** | F1 (visual feedback) |
| **Goal** | Progressive green/red background tint during horizontal pan on `HourSwipeCard` |
| **User value** | Clearer swipe affordance before release |

**Includes**

- `get-swipe-tint-color.ts` pure helper + U-3.5 unit tests
- Animated tint in `HourSwipeCard` (list + modal)
- Doc sync: product-plan §6.1, implementation-spec REQ-3.15 / AC-3.12

**Entry criteria**

- P04 `done`

**Exit criteria**

- [x] AC-3.12
- [x] U-3.5 pass
- [x] Manual: list + modal cards show directional fade
- [x] `pnpm test` + `pnpm lint` green

**Spec reference:** implementation-spec §7 · product-plan §6.1

---

### P04b — Swipe Tint Interpolation

| | |
| --- | --- |
| **Slices** | [Slice 3](./implementation-spec.md#7-slice-3--hour-ratings-today-tab-core) (extend REQ-3.15) |
| **Features** | F1 |
| **Goal** | During pan, interpolate background from **current rest tint** to directional target; keep commit-snap (no fade through base) |
| **Priority** | Urgent — before P06 / P09 / other features |
| **User value** | Smooth color morph on first rate and when changing an existing rating |

**Includes**

- `getSwipeTintColor` blends `restColor → committedTarget` (not always `baseColor → target`)
- Committed target = full-blend worth/not-worth tint (same as `getCommittedTintColor`)
- `MAX_TINT_BLEND` raised from `0.35` → `0.55` for stronger drag feedback
- Keep `isDragging` / `restColorSV` snap-on-commit in `HourSwipeCard`
- Extend U-3.5: unrated path; re-rate opposite direction morphs from current rest; same-direction stays near current tint
- Doc sync: product-plan §6.1, implementation-spec REQ-3.15 / AC-3.12

**Entry criteria**

- P04a `done`

**Exit criteria**

- [x] AC-3.12 (rest→target interpolation + commit snap)
- [x] U-3.5 extended tests pass
- [x] Manual: list + modal — first rate + flip rating show smooth morph
- [x] `npm test` + lint green

**Spec reference:** implementation-spec §7 · product-plan §6.1

---

### P09 — Visual Redesign — Soft Neo-Brutal Pastel

| | |
| --- | --- |
| **Slices** | Theme / shell NFR (no new product feature ID) |
| **Features** | Visual system |
| **Goal** | Apply soft neo-brutal pastel language (cream background, terracotta/mint/gold accents, large radii, floating dark dock) across Today + Schedule |
| **User value** | Warmer, more polished app feel without changing UX structure |

**Defaults (locked)**

- Scope: full surface polish — tokens, typography, tab chrome, Today/Schedule cards, modals, heatmap, week grid, CTAs (layouts unchanged)
- Appearance: keep system light/dark; light = cream/pastels; dark = warm charcoal + muted pastels
- Semantic rating greens/reds stay distinct from schedule block colors
- No geometric splash/onboarding art (defer to P07 onboarding if desired)

**Includes**

- Tokens in `src/constants/colors.ts`, radius/shadow in metrics/theme
- Geometric sans via `expo-font`; update `ThemedText` / web `global.css`
- Floating dark dock polish on web; native tabs themed to match
- Restyle hour cards, rate CTA, contribution grid, schedule week grid / chips / editor chrome

**Entry criteria**

- P04b `done`

**Exit criteria**

- [x] Light + dark smoke on Today and Schedule tabs
- [x] Themed-components rule still holds (no hardcoded UI colors)
- [x] Changelog updated under `[Unreleased]`

**Spec reference:** product-plan §9 · `.cursor/rules/themed-components.mdc`

---

### P05a — Today — Heatmap

| | |
| --- | --- |
| **Slices** | [Slice 4](./implementation-spec.md#8-slice-4--contribution-grid) |
| **Features** | F2 |
| **Goal** | Week/month GitHub-style grid — gray → green (0–24 worth hours); **no red** |
| **User value** | Long-range visual habit feedback on Today tab |

**Includes**

- `ContributionGrid`, `getWorthCount`, `getHeatmapColor`
- 12 weeks × 7 columns per `week_starts_on`
- Today cell highlight

**Entry criteria**

- P04 `done`

**Exit criteria**

- [x] AC-4.1–AC-4.7
- [x] E2E-4.1 (grid updates after swipe)

**Parallel:** May run alongside P05b after P04.

**Spec reference:** implementation-spec §8 · product-plan §6.2

---

### P05b — Schedule — Planner

| | |
| --- | --- |
| **Slices** | [Slice 5](./implementation-spec.md#9-slice-5--schedule-planner--colors) |
| **Features** | F4, F5 |
| **Goal** | Recurring weekly blocks with user colors; chips on Today hour rows |
| **User value** | Plan sleep/work/study; still swipe to reflect reality |

**Includes**

- `schedule_block` Drizzle table + migration
- Schedule tab CRUD UI + color picker
- `useTodayHours` merges blocks into hour rows
- F5 complete: schedule never auto-rates

**Entry criteria**

- P04 `done`

**Exit criteria**

- [x] AC-5.1–AC-5.6
- [x] E2E-4 (block with color → chip on hour row)
- [x] AC-0.5 if `schedule_block` was deferred from P01

**Parallel:** May run alongside P05a after P04.

**Spec reference:** implementation-spec §9 · product-plan §6.4–6.5

---

### P05c — Contribution Grid UX

| | |
| --- | --- |
| **Slices** | [Slice 4](./implementation-spec.md#8-slice-4--contribution-grid) (UX refinement) |
| **Features** | F2 |
| **Goal** | Adaptive 1–12 week heatmap with full-width cells; week-strip mode for new users |
| **User value** | Meaningful history at a glance without a sea of empty cells; swipe cards appear sooner |

**Includes**

- `getAdaptiveWeekCount` — window grows with rating history (min 1, max 12 weeks)
- `buildWeekStrip` — single-row “This week” layout when `weekCount === 1`
- `computeContributionCellSize` — cells scale to content width (18–36px clamp)
- Dynamic heatmap titles (`This week` / `Last N weeks`)
- `HourDayGrid` removed from Today header (component retained for F11)

**Entry criteria**

- P05a `done`

**Exit criteria**

- [x] New user sees full-width week strip, not 12×7 gray grid
- [x] History grows to max 12 weeks; today anchored bottom-right in heatmap mode
- [x] Padding cells hidden; horizontal scroll only when grid exceeds viewport
- [x] Unit tests for adaptive mapper, week strip, cell sizing

**Parallel:** May run alongside P06 after P05a.

**Spec reference:** implementation-spec §8 · product-plan §6.2

---

### P06 — Data — Backup

| | |
| --- | --- |
| **Slices** | [Slice 6](./implementation-spec.md#10-slice-6--json-backup-export--import) |
| **Features** | F6 |
| **Goal** | Versioned JSON export/import; merge + replace |
| **User value** | Users can leave and return without losing data |

**Includes**

- Zod backup v1 schemas
- Export / import API + Options tab UI
- `migrate-backup.ts` stub (v1 passthrough)
- Maestro E2E setup begins here (E2E-5)

**Entry criteria**

- P05b `done` (needs `schedule_block` in backup)
- P09 `done` (visual system stable before backup UI)
- P01 `done` (ratings + profile)

**Exit criteria**

- [x] AC-6.1–AC-6.6
- [x] E2E-5 export → clear → import → data restored (Maestro scaffold + manual checklist in `e2e/README.md`)

**Spec reference:** implementation-spec §10 · product-plan §6.6, §7.4

---

### P08 — System Dark Mode

| | |
| --- | --- |
| **Slices** | [Slice 2](./implementation-spec.md#6-slice-2--app-shell--navigation) (appearance NFR) |
| **Features** | NFR |
| **Goal** | Device light/dark preference applied across all primary surfaces — no in-app toggle |
| **User value** | Comfortable reading in dark environments; matches OS appearance |

**Includes**

- `resolveColorScheme` helper; unified `@/hooks/use-color-scheme` usage
- `StatusBar` + `expo-system-ui` background sync; customized navigation theme
- `linkPrimary` / `destructive` tokens; `ThemedTextInput` component
- Themed fixes: block editor, week grid, native tab bar icons/labels

**Entry criteria**

- P03 `done` (themed shell exists)

**Exit criteria**

- [x] No settings UI or persisted theme preference
- [x] Inputs, modals, tab bar, and system chrome follow device scheme
- [x] Unit tests for `resolveColorScheme` and palette key parity

**Parallel:** May run alongside P06 after P03.

**Spec reference:** implementation-spec §6 AC-2.4 · product-plan §9

---

### P07 — Polish — P1

| | |
| --- | --- |
| **Slices** | [Slice 7](./implementation-spec.md#11-slice-7--polish-p1) |
| **Features** | F7 (+ optional F8) |
| **Goal** | Past-day review, onboarding, haptics, grid → date navigation |
| **User value** | Edit history; smoother first-run and interaction feel |

**Includes**

- Date picker (past days only)
- 24 swipeable hours on past days
- Onboarding flow (`onboarding.*` i18n)
- `expo-haptics` on swipe
- Grid tap → Today with selected date

**Entry criteria**

- P05a, P05b, P06 `done`

**Exit criteria**

- [ ] AC-7.1–AC-7.6
- [ ] Maestro flows for critical journeys (if not already in P06)

**Spec reference:** implementation-spec §11 · product-plan F7, F8

---

## 6. Conventions (agreed)

| Topic | Decision |
| ----- | -------- |
| **Migrations** | Stay in `src/app/_layout.tsx` via `useMigrations` (Drizzle Expo pattern) |
| **DB singleton** | `src/common/db/client.ts` exports `db` only — no migration logic there |
| **Schema location** | `db/schema.ts` at repo root (drizzle-kit `schema` path) |
| **Migrations output** | `drizzle/` at repo root (not `src/common/db/migrations/`) |
| **Feature folders** | `src/features/<name>/` per `.cursor/rules/feature-structure.mdc` |
| **UI strings** | `useTranslation()` + `en.json` / `es.json` from P02 onward |
| **Branching** | Prefer one plan per branch: `plan/p04-today-core` |

---

## 7. Project changelog

Maintain **[changelog.md](../changelog.md)** at the repo root using [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/).

### When to update

| Event | Action |
| ----- | ------ |
| Plan reaches `done` | Add entries under `[Unreleased]` — group by `Added` / `Changed` / `Fixed` / `Removed` |
| Notable fix or regression during a plan | Add under `Fixed` in `[Unreleased]` immediately |
| App store / tagged release | Move `[Unreleased]` items into a new `## [x.y.z] - YYYY-MM-DD` section; leave `[Unreleased]` empty |

### What to log

- User-visible features and fixes
- Breaking changes, deprecations, migrations users must run
- Significant infrastructure (DB schema, backup format, i18n)

Skip: refactors, internal-only chores, commit-level noise.

### Execution plan history

| Date | Change |
| ---- | ------ |
| 2026-06-12 | v1.0 — Initial execution plan; 8 plans (P01–P07 with P05 split); P01 marked `building` |
| 2026-06-12 | Documented DB convention: migrations in `_layout.tsx`, thin `client.ts` for `db` export |
| 2026-06-12 | P02 marked `done` — timezone utilities, i18n foundation, profile timezone sync |
| 2026-06-12 | P03 marked `done` — two-tab app shell, themed placeholders, locale-formatted date |
| 2026-06-12 | P04 marked `done` — hour list swipe loop, daily hour grid, progress counter, hourly swipe modal |
| 2026-06-12 | P04a marked `done` — progressive swipe direction tint on hour cards |
| 2026-06-12 | P05b marked `done` — weekly schedule blocks, color picker, Today hour chips (F4, F5) |
| 2026-06-13 | P05c marked `done` — adaptive contribution grid, full-width cells, week-strip mode |
| 2026-06-13 | P08 marked `done` — system dark mode (device preference only) |
| 2026-07-25 | v1.2 — P04b (urgent swipe tint interpolation) + P09 (UI redesign) inserted before P06; focus reordered |
| 2026-07-25 | P04b marked `done` — rest→target swipe tint interpolation |
| 2026-07-30 | P06 marked `done` — JSON backup v1 export/import (merge + replace) on Options tab |

---

_Document version: 1.2 · Companion to [implementation-spec.md](./implementation-spec.md), [product-plan.md](./product-plan.md), and [changelog.md](../changelog.md)_
