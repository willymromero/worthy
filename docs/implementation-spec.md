# Worthy — Implementation Spec

> Progressive build plan with acceptance criteria and test strategy.  
> Product context: [product-plan.md](./product-plan.md)  
> **Execution grouping:** [execution-plan.md](./execution-plan.md) — which slices ship together per milestone.

---

## Table of Contents

1. [How to Use This Document](#1-how-to-use-this-document)
2. [Test Strategy Overview](#2-test-strategy-overview)
3. [Slice 0 — SQLite + Drizzle ORM (NFR)](#3-slice-0--sqlite--drizzle-orm-nfr)
4. [Slice 1 — Timezone Utilities](#4-slice-1--timezone-utilities)
5. [Slice 1b — i18n Foundation](#5-slice-1b--i18n-foundation)
6. [Slice 2 — App Shell & Navigation](#6-slice-2--app-shell--navigation)
7. [Slice 3 — Hour Ratings (Today Tab Core)](#7-slice-3--hour-ratings-today-tab-core)
8. [Slice 4 — Contribution Grid](#8-slice-4--contribution-grid)
9. [Slice 5 — Schedule Planner + Colors](#9-slice-5--schedule-planner--colors)
10. [Slice 6 — JSON Backup Export / Import](#10-slice-6--json-backup-export--import)
11. [Slice 7 — Polish (P1)](#11-slice-7--polish-p1)
12. [Pre-Implementation — Open Questions & Edge Cases](#12-pre-implementation--open-questions--edge-cases)

---

## 1. How to Use This Document

| Term | Meaning |
| ---- | ------- |
| **Slice** | A shippable vertical increment. Complete acceptance criteria before starting the next slice. |
| **AC** | Acceptance criteria — must all pass. |
| **Unit** | Pure logic, no DB/device. Fast, run on every commit. |
| **Integration** | DB, mappers, hooks with test doubles or in-memory SQLite. |
| **E2E** | Full user flow on simulator/device (or web for subset). |

**Dependency order:** Slice 0 → 1 → **1b** → 2 → 3 → 4 → 5 → 6 → 7. Slices 4 and 5 can run in parallel after Slice 3. Slice 1b must complete before Slice 2 (all UI strings use i18n from first screen).

**Execution plans:** Slices are grouped into plans P01–P07 in [execution-plan.md](./execution-plan.md). Work one plan at a time (plan → build → verify → done).

**Definition of done (every slice):**

- All AC checked
- Listed unit + integration tests green
- No new linter errors
- Manual smoke on iOS or Android simulator (web where applicable)
- Feature code lives under `src/features/<name>/` per project rules

---

## 2. Test Strategy Overview

### 2.1 Tooling (to add in Slice 0)

| Layer | Tool | Scope |
| ----- | ---- | ----- |
| Unit | `jest` + `jest-expo` | `timezone.ts`, `date.ts`, mappers, Zod schemas, i18n key parity, pure hooks |
| Integration | `jest` + `expo-sqlite` in-memory / temp DB | Drizzle schema, migrations, feature `api/` modules |
| E2E | **Maestro** (mobile) + manual checklist v1; **Playwright** optional for web | Critical user journeys |
| Coverage target | ≥ 80% on `src/common/` and `src/features/*/api/` | Not required on UI components in v1 |

### 2.2 Scripts (target)

```json
{
  "test": "jest",
  "test:watch": "jest --watch",
  "test:integration": "jest --testPathPattern=integration",
  "test:e2e": "maestro test e2e/"
}
```

### 2.3 E2E journeys (minimum v1)

| ID | Journey | Slices |
| -- | ------- | ------ |
| E2E-1 | Cold start → DB ready → Today tab renders | 0, 2, 3 |
| E2E-2 | Swipe hour right in list → progress updates | 3 |
| E2E-3 | Rate hours button → modal → swipe → list syncs | 3 |
| E2E-4 | Create schedule block with color → appears on hour row | 5 |
| E2E-5 | Export backup → clear app data → import → data restored | 6 |

### 2.4 Test file conventions

```
src/common/utils/__tests__/timezone.test.ts          # unit
src/common/db/__tests__/integration/                 # integration
src/features/today/api/__tests__/upsert-hour-rating.integration.test.ts
e2e/today-swipe.yaml                                 # Maestro
```

---

## 3. Slice 0 — SQLite + Drizzle ORM (NFR)

**Goal:** Local-first persistence layer ready before any feature UI. No screens except a dev-only DB health check (optional).

**References:** [product-plan.md §7.3](./product-plan.md#73-drizzle-orm-tables-sqlite-via-expo), [§8.3](./product-plan.md#83-drizzle-setup-outline)

### 3.1 Requirements

| ID | Requirement |
| -- | ----------- |
| NFR-0.1 | Add `expo-sqlite`, `drizzle-orm`, `drizzle-kit`, `zod`, `expo-localization`, `luxon`, `i18next`, `react-i18next` |
| NFR-0.2 | Define Drizzle schema: `user_profile`, `schedule_block`, `hour_rating` matching product plan |
| NFR-0.3 | Generate initial SQL migration via `drizzle-kit` |
| NFR-0.4 | `src/common/db/client.ts` exports Drizzle `db` singleton; migrations stay in `src/app/_layout.tsx` via `useMigrations` (see [execution-plan.md §6](./execution-plan.md#6-conventions-agreed)) |
| NFR-0.5 | Seed default `user_profile` row on first launch (UUID, device timezone, `week_starts_on: 1`, `locale: null`) |
| NFR-0.6 | All entity `id` fields are UUID v4 strings (`expo-crypto` `randomUUID`) |
| NFR-0.7 | Audit columns (`created_at`, `updated_at`) stored as UTC ISO `…Z` |
| NFR-0.8 | `hour_rating` has `UNIQUE(date, hour, timezone)` |
| NFR-0.9 | `drizzle.config.ts` at repo root; migrations in `src/common/db/migrations/` |
| NFR-0.10 | Jest + `jest-expo` configured; one passing smoke test |

### 3.2 Acceptance Criteria

- [ ] **AC-0.1** Fresh install: migrations apply without error; `user_profile` has exactly one row.
- [ ] **AC-0.2** Relaunch: migrations are idempotent (no error on second run).
- [ ] **AC-0.3** Insert + select `hour_rating` via Drizzle returns typed row.
- [ ] **AC-0.4** Duplicate `(date, hour, timezone)` insert fails with constraint error.
- [ ] **AC-0.5** `schedule_block.color` rejects insert when null (NOT NULL enforced).
- [ ] **AC-0.6** Schema matches product-plan field names (snake_case in DB, mappers for camelCase in TS domain types).

### 3.3 Unit Tests

| Test ID | Description |
| ------- | ----------- |
| U-0.1 | `toUtcIso()` returns string ending in `Z` |
| U-0.2 | UUID generator produces valid v4 format |
| U-0.3 | Zod (or schema) rejects invalid `hour` (24, -1) |

### 3.4 Integration Tests

| Test ID | Description |
| ------- | ----------- |
| I-0.1 | `runMigrations()` on empty DB creates all three tables |
| I-0.2 | `ensureProfile()` creates profile once; second call returns same id |
| I-0.3 | CRUD round-trip: insert `hour_rating`, update `worth`, `updated_at` changes |
| I-0.4 | `UNIQUE(date, hour, timezone)` violation on duplicate upsert |
| I-0.5 | Migration re-run on populated DB does not drop data |

### 3.5 E2E Tests

| Test ID | Description |
| ------- | ----------- |
| E2E-0.1 | App launches without red screen; no SQLite init error in logs |

### 3.6 Deliverables

```
src/common/db/schema.ts
src/common/db/client.ts
src/common/db/migrations/0000_initial.sql
drizzle.config.ts
jest.config.js
```

---

## 4. Slice 1 — Timezone Utilities

**Goal:** Correct local date/hour computation before any rating UI.

**References:** [product-plan.md §7.5](./product-plan.md#75-timezone-strategy), [§8.5](./product-plan.md#85-date--timezone-handling)

### 4.1 Requirements

| ID | Requirement |
| -- | ----------- |
| REQ-1.1 | `src/common/utils/timezone.ts` — IANA helpers per product plan |
| REQ-1.2 | `src/common/utils/date.ts` — visible hours, swipeable count |
| REQ-1.3 | `getDeviceTimezone()` via `expo-localization` |
| REQ-1.4 | Profile `timezone` synced from device on app launch |
| REQ-1.5 | No `Date.getHours()` or `toISOString().slice(0,10)` for domain logic |

### 4.2 Acceptance Criteria

- [ ] **AC-1.1** `getLocalDateInZone('America/New_York', instant)` returns correct `YYYY-MM-DD` for known instants (including near-midnight UTC).
- [ ] **AC-1.2** `getLocalHourInZone` returns 0–23 matching wall clock.
- [ ] **AC-1.3** `getVisibleHours(today, iana)` at 14:30 returns `[0..14]` (15 elements).
- [ ] **AC-1.4** `getVisibleHours(pastDate, iana)` returns `[0..23]` always.
- [ ] **AC-1.5** `formatHourRange(14)` → `"14:00 – 14:59"`.
- [ ] **AC-1.6** `isValidIanaTimezone('America/New_York')` true; `'UTC-5'` false.

### 4.3 Unit Tests

| Test ID | Description |
| ------- | ----------- |
| U-1.1 | NYC: `2026-06-12T03:30:00.000Z` → date `2026-06-11`, hour `23` (EDT) |
| U-1.2 | NYC: `2026-06-12T04:00:00.000Z` → date `2026-06-12`, hour `0` |
| U-1.3 | `getVisibleHours` today: length = `currentHour + 1` |
| U-1.4 | `getSwipeableHourCount` matches visible hours length |
| U-1.5 | `isHourVisible` false for future hour on today |
| U-1.6 | `isHourVisible` true for all hours on past date |
| U-1.7 | DST spring-forward day: no throw; hours bounded 0–23 |
| U-1.8 | `toUtcIso` always ends with `Z` |

### 4.4 Integration Tests

| Test ID | Description |
| ------- | ----------- |
| I-1.1 | App launch updates `user_profile.timezone` when mock device zone changes |

### 4.5 E2E Tests

_None — covered by unit tests; verified indirectly in Slice 3._

---

## 5. Slice 1b — i18n Foundation

**Goal:** Translation infrastructure ready before any user-facing UI. No hardcoded strings after this slice.

**References:** [product-plan.md §8.8](./product-plan.md#88-internationalization-i18n)

### 5b.1 Requirements

| ID | Requirement |
| -- | ----------- |
| REQ-1b.1 | `src/common/i18n/index.ts` — init `i18next` with `react-i18next` |
| REQ-1b.2 | Locale files: `locales/en.json`, `locales/es.json` |
| REQ-1b.3 | Resolve locale: `profile.locale` → device `expo-localization` → fallback `en` |
| REQ-1b.4 | `I18nProvider` in root layout (before tabs) |
| REQ-1b.5 | `user_profile.locale` column (nullable TEXT) in schema + migration |
| REQ-1b.6 | Key namespaces: `tabs`, `today`, `schedule`, `onboarding`, `errors` |
| REQ-1b.7 | `formatHourRange(hour, locale?)` — locale-aware time labels |
| REQ-1b.8 | Preset block seeds use `t('schedule.presets.workout')` etc. at insert time only |

### 5b.2 Acceptance Criteria

- [ ] **AC-1b.1** Device set to Spanish → `t('tabs.today')` returns Spanish string.
- [ ] **AC-1b.2** Unknown device locale (e.g. `fr`) → falls back to `en`.
- [ ] **AC-1b.3** `en.json` and `es.json` have identical key sets (CI check).
- [ ] **AC-1b.4** Interpolation: `t('today.progress', { rated: 8, total: 15 })` renders correctly in both locales.
- [ ] **AC-1b.5** i18n initializes without error on iOS, Android, and web.
- [ ] **AC-1b.6** Changing `profile.locale` in DB updates UI language on next launch.

### 5b.3 Unit Tests

| Test ID | Description |
| ------- | ----------- |
| U-1b.1 | `resolveLocale(null, 'es-MX')` → `es` |
| U-1b.2 | `resolveLocale('en', 'es')` → `en` (profile overrides device) |
| U-1b.3 | `resolveLocale(null, 'de')` → `en` (fallback) |
| U-1b.4 | Key parity: every key in `en.json` exists in `es.json` |
| U-1b.5 | Missing key returns key path (or fallback) without throw |
| U-1b.6 | Plural: `today.hoursLeft` with `count: 1` vs `count: 5` |

### 5b.4 Integration Tests

| Test ID | Description |
| ------- | ----------- |
| I-1b.1 | Profile with `locale: 'es'` → i18n loads `es.json` on init |

### 5b.5 E2E Tests

| Test ID | Description |
| ------- | ----------- |
| E2E-1b.1 | Device language Spanish → tab labels in Spanish (with Slice 2) |

### 5b.6 Deliverables

```
src/common/i18n/index.ts
src/common/i18n/locales/en.json
src/common/i18n/locales/es.json
src/common/i18n/resolve-locale.ts
src/common/i18n/__tests__/resolve-locale.test.ts
src/common/i18n/__tests__/locales-parity.test.ts
```

### 5b.7 Rule for all subsequent slices

Every UI string added in Slices 2–7 **must** use `useTranslation()` and add keys to **both** `en.json` and `es.json` in the same PR.

---

## 6. Slice 2 — App Shell & Navigation

**Goal:** Two-tab shell aligned with product; thin route files.

### 6.1 Requirements

| ID | Requirement |
| -- | ----------- |
| REQ-2.1 | Rename `explore` → `schedule` route; tab labels via `t('tabs.today')` / `t('tabs.schedule')` |
| REQ-2.2 | Scaffold `src/features/today/`, `schedule/`, `backup/` folder structure |
| REQ-2.3 | Today tab: placeholder with themed layout |
| REQ-2.4 | Schedule tab: placeholder with themed layout |
| REQ-2.5 | DB + profile init in root layout or provider before tabs render |
| REQ-2.6 | Named exports for components; default export only in `src/app/` |
| REQ-2.7 | **No hardcoded user-visible strings** — all copy from i18n keys |

### 6.2 Acceptance Criteria

- [ ] **AC-2.1** Two tabs visible; switching preserves state.
- [ ] **AC-2.2** Today tab shows `t('today.title')` and locale-formatted date.
- [ ] **AC-2.3** Schedule tab shows `t('schedule.title')`.
- [ ] **AC-2.4** Light and dark mode follow device preference: `ThemedText` / `ThemedView` / `ThemedTextInput` used on all primary surfaces (inputs, modals, tab bar, system chrome); no hardcoded UI colors.
- [ ] **AC-2.5** Web + iOS + Android compile without route errors.

### 6.3 Unit Tests

| Test ID | Description |
| ------- | ----------- |
| U-2.1 | Tab route names resolve (`index`, `schedule`) |

### 6.4 Integration Tests

| Test ID | Description |
| ------- | ----------- |
| I-2.1 | App provider initializes DB before rendering children |

### 6.5 E2E Tests

| Test ID | Description |
| ------- | ----------- |
| E2E-1 | Cold start → both tabs reachable |

---

## 7. Slice 3 — Hour Ratings (Today Tab Core)

**Goal:** Full swipe loop — hour list, in-situ swipe, hourly modal, progress.

**References:** [product-plan.md §6.1–6.3b](./product-plan.md#61-f1--hour-swipe-shared-behavior)

### 7.1 Requirements

| ID | Requirement |
| -- | ----------- |
| REQ-3.1 | `upsertHourRating` — insert or update by `(date, hour, timezone)` |
| REQ-3.2 | `getDayRatings(date, timezone)` — ratings for visible query |
| REQ-3.3 | `useTodayHours` — merge ratings + schedule blocks (schedule optional until Slice 5; stub empty) |
| REQ-3.4 | `HourList` + `HourListRow` — chronological, 00:00 → current hour |
| REQ-3.5 | In-situ swipe left/right + ✓/✗ buttons |
| REQ-3.6 | `DayProgress` — `X / Y` rated (Y = elapsed hours) |
| REQ-3.7 | `HourlySwipeModal` + `useHourlySwipeQueue` — unrated hours only |
| REQ-3.8 | `t('today.rateHoursLeft', { count })` button badge |
| REQ-3.9 | Auto-scroll to first unrated hour on open |
| REQ-3.10 | Live clock: new hour row appears when hour changes (interval or app foreground) |
| REQ-3.11 | Swipe right = `worth: true`; left = `worth: false` |
| REQ-3.12 | Rating stores `timezone` snapshot at swipe time |
| REQ-3.13 | `HourDayGrid` — one cell per visible hour: gray (unrated), green (worth), red (not worth); §6.2b |
| REQ-3.14 | Re-swipe same row updates rating (not deferred to Slice 7) |
| REQ-3.15 | During horizontal pan on `HourSwipeCard`, background tint interpolates from **current rest tint** toward the committed worth/not-worth tint for the swipe direction, proportional to `\|translateX\| / SWIPE_THRESHOLD`; on commit, tint snaps to the new rest color (no fade through neutral base) |

### 7.2 Acceptance Criteria

- [ ] **AC-3.1** At 10:00, list shows hours 0–10 (11 rows). Hour 11 not visible.
- [ ] **AC-3.2** Swipe right on hour 8 → row shows worth state; progress `X` increments.
- [ ] **AC-3.3** Swipe left on hour 9 → `worth: false` persisted; survives app restart.
- [ ] **AC-3.4** Re-swipe same hour updates `worth` and `updated_at`.
- [ ] **AC-3.5** "Rate hours" opens modal; swiping advances queue; closing modal reflects list.
- [ ] **AC-3.6** Modal completion state when all unrated hours done.
- [ ] **AC-3.7** Unrated rows visually distinct from rated.
- [ ] **AC-3.8** No rating created for future hours (UI prevents; API rejects if forced).
- [ ] **AC-3.9** `createdAt`/`updatedAt` in DB are UTC `…Z`.
- [ ] **AC-3.10** Hour grid: unrated → gray cell; worth → green; not worth → red; syncs with list on swipe.
- [ ] **AC-3.11** Hour grid shows 0..currentHour today; 24 cells for past day; future hours not shown.
- [x] **AC-3.12** Dragging right on unrated row shows progressively greener background before release; dragging left shows progressively redder background.
- [x] **AC-3.12** Tint resets to neutral on incomplete swipe (snap-back).
- [x] **AC-3.12** After committed rating, static worth/not-worth tint shows at rest; re-swipe morphs smoothly from current rest tint toward the opposite direction (no jump through neutral base).

### 7.3 Unit Tests

| Test ID | Description |
| ------- | ----------- |
| U-3.1 | `hour-to-view-model` maps `worth: 1` → worth state |
| U-3.2 | `useHourlySwipeQueue` returns only unrated visible hours, sorted |
| U-3.3 | Progress: 3 rated of 11 visible → `3/11` |
| U-3.4 | `getHourCellColor`: null → gray; worth → green; not worth → red |
| U-3.5 | `getSwipeTintProgress` / `getSwipeTintColor`: progress scales with distance; right → worth tint, left → not-worth tint; blends from `restColor` toward committed target (not always from neutral base); re-rate opposite direction morphs smoothly |

### 7.4 Integration Tests

| Test ID | Description |
| ------- | ----------- |
| I-3.1 | `upsertHourRating` creates row with UUID, timezone, UTC timestamps |
| I-3.2 | Upsert same `(date, hour, tz)` updates `worth` and `updated_at` |
| I-3.3 | `getDayRatings` filters by date + timezone |
| I-3.4 | Invalid hour 24 throws / returns error |

### 7.5 E2E Tests

| Test ID | Description |
| ------- | ----------- |
| E2E-2 | Swipe hour right in list → progress updates |
| E2E-3 | Rate hours modal → swipe → list shows rating |

### 7.6 Manual Test Checklist

- [ ] Swipe gesture feels responsive (Reanimated)
- [ ] Swipe halfway right → visible green fade; release below threshold → fades back to neutral
- [ ] VoiceOver: buttons announce "Worth" / "Not worth"
- [ ] Web: mouse/button fallback works without swipe

---

## 8. Slice 4 — Contribution Grid

**Goal:** GitHub-style heatmap for last 12 weeks — **green scale only** (0–24 `worthCount`). No red on grid cells.

**References:** [product-plan.md §6.2](./product-plan.md#62-f2--github-like-time-indicator-week--month), [§6.2b](./product-plan.md#62b-f2b--daily-hour-grid)

### 8.1 Requirements

| ID | Requirement |
| -- | ----------- |
| REQ-4.1 | `getWorthCount(date)` — count of hours with `worth: true` per day (for week/month cells) |
| REQ-4.2 | `getHeatmapColor(worthCount)` — gray + green scale: 0 = gray, 1–23 = gradient, 24 = full green |
| REQ-4.3 | `ContributionGrid` — week/month **day** cells: gray + green only; **never red** |
| REQ-4.4 | Today cell highlighted (border/ring) |
| REQ-4.5 | Tap day → select date on Today tab (P1 if date picker not ready: log only) |
| REQ-4.6 | Per-hour red/green/gray lives in `HourDayGrid` (Slice 3); not on week/month grid |

### 8.2 Acceptance Criteria

- [ ] **AC-4.1** Grid shows up to 12 weeks × 7 weekday rows (per `week_starts_on`); adaptive minimum 1 week with week-strip layout.
- [ ] **AC-4.2** 0 swipes → gray cell.
- [ ] **AC-4.3** 10 worth hours → step 10/24 green (not red despite any not-worth swipes).
- [ ] **AC-4.4** 24 worth hours → full green.
- [ ] **AC-4.5** Today has distinct border.
- [ ] **AC-4.6** Grid updates after swipe without full app restart.
- [ ] **AC-4.7** No red color used anywhere on heatmap cells.

### 8.3 Unit Tests

| Test ID | Description |
| ------- | ----------- |
| U-4.1 | `getWorthCount`: 10 worth, 5 not worth, 9 unrated → `10` |
| U-4.2 | `getHeatmapColor(0)` → gray |
| U-4.3 | `getHeatmapColor(1)` → lightest green; `getHeatmapColor(24)` → full green |
| U-4.4 | `getHeatmapColor` never returns red token |
| U-4.5 | 0 swipes → gray regardless of schedule blocks |

### 8.4 Integration Tests

| Test ID | Description |
| ------- | ----------- |
| I-4.1 | Query last 84 days returns correct `worthCount` per date |

### 8.5 E2E Tests

| Test ID | Description |
| ------- | ----------- |
| E2E-4.1 | Swipe hour worth → grid cell green intensity increases |
| E2E-4.2 | Swipe hour not worth → hour cell red in daily grid; week/month day cell unchanged (green scale only) |

---

## 9. Slice 5 — Schedule Planner + Colors

**Goal:** Weekly blocks with user-chosen colors; context on hour rows.

**References:** [product-plan.md §6.4](./product-plan.md#64-f4--weekly-schedule-planner)

### 8.1 Requirements

| ID | Requirement |
| -- | ----------- |
| REQ-5.1 | `schedule_block` CRUD API |
| REQ-5.2 | `WeekGrid` — 7 × 24 cells with block colors |
| REQ-5.3 | `BlockEditor` + `BlockColorPicker` — presets + custom |
| REQ-5.4 | `block-color-presets.ts` — default hex per preset; **labels** seeded via i18n keys |
| REQ-5.5 | `BlockChip` on hour list + hourly modal |
| REQ-5.6 | Midnight wrap-around: sleep 23→7 covers hours 23,0,1,2,3,4,5,6 |
| REQ-5.7 | `getBlocksForHour(weekday, hour)` handles wrap-around |
| REQ-5.8 | Schedule never auto-creates ratings (F5) |
| REQ-5.9 | Color required; `#RRGGBB` validation |

### 8.2 Acceptance Criteria

- [ ] **AC-5.1** Create block Mon 07–08 "Workout" green → visible on grid and Monday hour 7 row.
- [ ] **AC-5.2** Edit block color → grid + hour chip update.
- [ ] **AC-5.3** Delete block → removed from grid and hour rows.
- [ ] **AC-5.4** Sleep block 23→07 covers all overnight hours on that weekday.
- [ ] **AC-5.5** Swiping hour does not read or write schedule data.
- [ ] **AC-5.6** Invalid color `#GGG` rejected on save.
- [ ] **AC-5.7** Overlapping blocks: **all chips stacked** on hour row.

### 8.3 Unit Tests

| Test ID | Description |
| ------- | ----------- |
| U-5.1 | `getBlocksForHour` simple range 7–9 → hours 7,8 |
| U-5.2 | Wrap-around 23→7 → hours 23,0,1,2,3,4,5,6 |
| U-5.3 | Color regex accepts `#4CAF50`; rejects `red` |
| U-5.4 | Preset "Workout" seeds `#43A047` |

### 8.4 Integration Tests

| Test ID | Description |
| ------- | ----------- |
| I-5.1 | Create block → read back all fields including color |
| I-5.2 | Update block `updated_at` in UTC |
| I-5.3 | Delete block → hour list no longer shows chip |

### 8.5 E2E Tests

| Test ID | Description |
| ------- | ----------- |
| E2E-4 | Create schedule block with color → chip on Today hour row |

---

## 10. Slice 6 — JSON Backup Export / Import

**Goal:** Versioned backup v1; merge and replace flows.

**References:** [product-plan.md §7.4–7.7](./product-plan.md#74-json-backup-schema-v1)

### 9.1 Requirements

| ID | Requirement |
| -- | ----------- |
| REQ-6.1 | Zod schemas for backup v1 (mirror product plan JSON) |
| REQ-6.2 | `exportBackup()` → valid JSON file |
| REQ-6.3 | `importBackup(json, mode: 'merge' \| 'replace')` |
| REQ-6.4 | Merge: newer `updatedAt` wins per entity id |
| REQ-6.5 | Replace: wipe ratings + blocks; restore from file |
| REQ-6.6 | `migrate-backup.ts` stub (v1 passthrough) |
| REQ-6.7 | UI: Export + Import buttons on Schedule tab |
| REQ-6.8 | Reject invalid schema, duplicate `(date,hour,tz)`, bad UUID, bad color |
| REQ-6.9 | Backup includes `profile.locale`; restored on import |

### 9.2 Acceptance Criteria

- [x] **AC-6.1** Export produces `schemaVersion: 1`, `exportedAt` UTC, all ratings with `timezone`.
- [x] **AC-6.2** Import merge: existing newer rating kept; older backup rating skipped.
- [x] **AC-6.3** Import replace: DB matches backup exactly after import.
- [x] **AC-6.4** Invalid JSON shows user-facing error (no crash).
- [x] **AC-6.5** Round-trip: export → import replace → byte-equivalent domain data.
- [x] **AC-6.6** `profile.timezone` after import = device timezone (not backup stale zone).

### 9.3 Unit Tests

| Test ID | Description |
| ------- | ----------- |
| U-6.1 | Zod rejects `schemaVersion: 2` |
| U-6.2 | Zod rejects duplicate `(date, hour, timezone)` in same day |
| U-6.3 | `db-to-backup` / `backup-to-db` mapper round-trip |
| U-6.4 | Merge resolver: newer `updatedAt` wins |
| U-6.5 | UUID format validation |

### 9.4 Integration Tests

| Test ID | Description |
| ------- | ----------- |
| I-6.1 | Export from populated DB → import replace → row counts match |
| I-6.2 | Import merge with conflicting ids resolves by `updated_at` |
| I-6.3 | Import invalid color rolls back (transaction) |

### 9.5 E2E Tests

| Test ID | Description |
| ------- | ----------- |
| E2E-5 | Export → reinstall/clear → import → ratings visible on Today |

---

## 11. Slice 7 — Polish (P1)

**Goal:** Past days, edit ratings, onboarding, haptics.

### 10.1 Requirements

| ID | Requirement |
| -- | ----------- |
| REQ-7.1 | Date picker on Today tab — past days only |
| REQ-7.2 | Past day: 24 hours visible, all swipeable |
| REQ-7.3 | Edit existing rating (re-swipe or action sheet) |
| REQ-7.4 | First-launch onboarding — 4 screens, all `onboarding.*` i18n keys |
| REQ-7.5 | `expo-haptics` on successful swipe |
| REQ-7.6 | Grid tap → navigate Today with selected date |

### 10.2 Acceptance Criteria

- [ ] **AC-7.1** Select yesterday → 24 hours in list.
- [ ] **AC-7.2** Change rating on past hour → grid recalculates for that date.
- [ ] **AC-7.3** Future dates not selectable.
- [ ] **AC-7.4** Onboarding shown once; skippable.

### 10.3 Tests

| Test ID | Layer | Description |
| ------- | ----- | ----------- |
| U-7.1 | Unit | Past date `getVisibleHours` returns 24 elements |
| I-7.1 | Integration | Update rating changes `updated_at` only |
| E2E-7.1 | E2E | Pick yesterday → rate hour → grid updates |

---

## 12. Pre-Implementation — Open Questions & Edge Cases

> **Resolve or explicitly defer each item before Slice 3 code.**  
> Items marked **BLOCKING** must have a decision.

### 12.1 Product decisions (BLOCKING) — ✅ Resolved 2026-06-12

| # | Decision |
| - | -------- |
| **Q-A** | **All overlapping schedule chips stacked** on hour row |
| **Q-B** | **Re-swipe in Slice 3** updates rating |
| **Q-C** | **Week/month:** gray + green 0–24 per **day** (`worthCount`); no red. **Daily hour grid:** each **hour** gray / green / red |
| **Q-D** | DB `weekday` **0 = Sunday**; grid layout uses `weekStartsOn: Monday` |
| **Q-E** | Import merge tie → **existing wins** |
| **Q-F** | **Mobile-first**; web UI with documented SQLite limits |
| **Q-G** | **`en` + `es`** v1 locales |
| **Q-H** | **Device language only** v1; in-app picker P2 |

### 12.2 Timezone edge cases — ✅ Accepted

| # | Behavior |
| - | -------- |
| T-1 | Refresh `today` on foreground + hourly interval |
| T-2 | DST spring-forward: follow OS calendar |
| T-3 | DST fall-back: v1 does not split ambiguous hour |
| T-4 | Travel: per-rating `timezone`; query today by `profile.timezone` |
| T-5 | Missing IANA → fallback `UTC` + log warning |
| T-6 | Import: ratings keep `timezone`; profile → device |

### 12.3 Data integrity edge cases — ✅ Accepted

| # | Behavior |
| - | -------- |
| D-1 | Optimistic UI; rollback on write failure |
| D-2 | Transactional migrations; fail closed |
| D-3 | Large import: batch + progress (manual v1) |
| D-4 | Retry UUID on collision |
| D-5 | Empty backup (`days: []`) valid |
| D-6 | `endHour <= startHour` only for overnight blocks; daytime overlap allowed |

### 12.4 UI / gesture edge cases — ✅ Accepted

| # | Behavior |
| - | -------- |
| U-1 | Pan `activeOffsetX`; vertical scroll priority |
| U-2 | Idempotent upsert (no debounce) |
| U-3 | Hourly modal: explicit **Done** after queue empty |
| U-4 | First launch: onboarding + unrated rows emphasized |
| U-5 | Modal advance &lt; 100ms for 24-hour queue |
| U-6 | Swipe tint uses theme `ratingWorth` / `ratingNotWorth`; no hardcoded colors |

### 12.5 i18n edge cases — ✅ Accepted

| # | Behavior |
| - | -------- |
| I18N-1 | `es-MX` device → `es.json` |
| I18N-2 | Preset label copied at insert; user edits are literal |
| I18N-3 | Full `t()` phrases + plurals; no string concat |
| I18N-4 | Flex layouts; no fixed label widths |
| I18N-5 | After import: UI = device unless `profile.locale` in backup |

### 12.6 Platform edge cases — ✅ Accepted

| # | Decision |
| - | -------- |
| P-1 | **Dev build primary**; Expo Go smoke only |
| P-2 | Android back closes modal first |
| P-3 | `BottomTabInset` for safe area |
| P-4 | Web color picker: hex input fallback |
| P-5 | `expo-sharing` + document picker for backup |
| P-6 | **E2E:** manual checklist through Slice 3; **Maestro by Slice 6** |

### 12.7 Security & privacy (v1)

| # | Topic | v1 stance |
| - | ----- | --------- |
| S-1 | Backup file on disk | User responsibility; no encryption in v1 |
| S-2 | PII in backup | Only time data + labels; no account |
| S-3 | SQL injection | Drizzle parameterized queries only |

### 12.8 Resolved decisions (do not re-litigate)

| Topic | Decision |
| ----- | -------- |
| Unsure swipe direction | Left (not worth) |
| Hour list vs modal | List primary; modal optional |
| UTC usage | Audit timestamps only; `date`+`hour` local + IANA |
| IDs | UUID v4 |
| Schedule → rating | Never auto-fill |
| Future hours today | Hidden, not swipeable |
| Current hour | Swipeable as soon as it starts |
| i18n v1 | `en` + `es`; device locale; no in-app picker |
| RTL | LTR only v1 |
| Heatmap (week/month) | Per **day**: gray + green 0–24; no red |
| Daily hour grid | Per **hour**: gray / green / red |
| Overlapping blocks | All chips stacked |
| Re-swipe edit | Slice 3 |
| Import merge tie | Existing wins |
| Web v1 | Mobile-first |
| E2E | Manual → Maestro by Slice 6 |

### 12.9 Pre-flight checklist (before Slice 0 code)

- [x] All **BLOCKING** questions in §12.1 resolved (2026-06-12)
- [ ] Expo SDK 56 + `expo-sqlite` compatibility confirmed on target devices
- [ ] Jest runs in CI (GitHub Actions or local pre-push)
- [x] E2E: manual checklist through Slice 3; Maestro by Slice 6
- [ ] Folder structure agreed: `src/features/`, `src/common/db/`
- [ ] i18n key naming convention agreed (`feature.context.action`)
- [ ] `en.json` / `es.json` parity test in Jest

---

## Appendix A — Slice Dependency Graph

```mermaid
flowchart TD
  S0[Slice 0: SQLite + Drizzle]
  S1[Slice 1: Timezone utils]
  S1b[Slice 1b: i18n]
  S2[Slice 2: App shell]
  S3[Slice 3: Hour ratings]
  S4[Slice 4: Contribution grid]
  S5[Slice 5: Schedule + colors]
  S6[Slice 6: Backup]
  S7[Slice 7: Polish]

  S0 --> S1
  S0 --> S1b
  S1b --> S2
  S0 --> S2
  S1 --> S3
  S2 --> S3
  S3 --> S4
  S3 --> S5
  S0 --> S6
  S5 --> S6
  S4 --> S7
  S5 --> S7
  S6 --> S7
```

## Appendix B — Traceability Matrix

| Product feature | Slice | AC IDs |
| --------------- | ----- | ------ |
| F1 Hour swipe | 3 | AC-3.2, AC-3.3 |
| F2 Contribution grid | 4 | AC-4.1–4.7 |
| F2b Daily hour grid | 3 | AC-3.10, AC-3.11 |
| F3 Hour list | 3 | AC-3.1, AC-3.7 |
| F3b Hourly modal | 3 | AC-3.5, AC-3.6 |
| F4 Schedule + colors | 5 | AC-5.1–5.6 |
| F5 Schedule ≠ rating | 5 | AC-5.5 |
| F6 Backup | 6 | AC-6.1–6.6 |
| F10 i18n | 1b | AC-1b.1–1b.6 |
| F7 Past days / edit | 7 | AC-7.1–7.3 |
| NFR SQLite/Drizzle | 0 | AC-0.1–0.6 |

---

_Document version: 1.2 · Last updated: 2026-06-12 · Companion to [product-plan.md](./product-plan.md)_
