# Worthy — Product Plan

> **Worthy** helps people track how they actually spend their time. The app is built on one principle: **brutal honesty**. You cannot improve what you refuse to see. Every hour of the day must be judged — worth it or not — so users become conscious of where their focus really goes.

---

## Table of Contents

1. [Product Vision](#1-product-vision)
2. [Core Philosophy](#2-core-philosophy)
3. [User Personas & Jobs-to-be-Done](#3-user-personas--jobs-to-be-done)
4. [Feature Overview](#4-feature-overview)
5. [Tab Architecture](#5-tab-architecture)
6. [Feature Specifications](#6-feature-specifications)
7. [Data Model & JSON Backup Format](#7-data-model--json-backup-format)
   - [7.5 Timezone Strategy](#75-timezone-strategy)
8. [Technical Architecture](#8-technical-architecture)
   - [8.8 Internationalization (i18n)](#88-internationalization-i18n)
9. [UI/UX Guidelines](#9-uiux-guidelines)
10. [Implementation Phases](#10-implementation-phases)
11. [Open Questions & Future Work](#11-open-questions--future-work)

---

## 1. Product Vision

**One-liner:** A daily hour-by-hour honesty tracker that turns time awareness into a habit.

**Problem:** People feel busy but cannot explain where their hours went. Generic time trackers log activities but do not force a value judgment. Without judgment, there is no accountability.

**Solution:** Worthy splits each day into 24 one-hour blocks. For every block, the user swipes **right** if the hour was worth it, **left** if it was not. A GitHub-style contribution grid shows patterns over weeks and months. Users can plan ideal schedules (sleep, workouts, study), but reality always wins — they still swipe every hour because plans break and honesty matters more than intention.

**Success metrics (v1):**

| Metric                      | Target                                                    |
| --------------------------- | --------------------------------------------------------- |
| Daily swipe completion rate | ≥ 80% of **elapsed** hours rated within 24h     |
| 7-day retention             | ≥ 40%                                                     |
| Backup export usage         | Measurable (users who export ≥ 1 backup in first 30 days) |

---

## 2. Core Philosophy

### 2.1 Brutal Honesty

- There is no neutral state. An hour is **worth** or **not worth**.
- **If you are unsure, swipe left.** Uncertainty means you were not moving forward — you were drifting. This is a deliberate product decision, not a UX compromise.
- The app never auto-fills ratings from the schedule. A planned "study" block that became scrolling still gets swiped left by the user.

### 2.2 One Hour = One Unit

- Time is tracked in **whole hours** (00:00–00:59, 01:00–01:59, … 23:00–23:59).
- Partial hours are not split in v1. Simplicity keeps the swipe loop fast.
- **Every elapsed hour must be swiped.** There is no skip, no auto-fill, no "I'll do it later" without the hour staying unrated in the list.
- On **today**, the list shows hours **from 00:00 through the current hour** (inclusive). Future hours are hidden — they do not exist in the UI until their clock hour begins.
- The **current hour** is visible and swipeable as soon as it starts (e.g. at 14:00, the 14:00–14:59 row appears and can be rated).

### 2.3 Plan vs. Reality

- Schedules are **intentions**, not scores.
- Swipes are **truth**.
- Comparing plan vs. swipe is a future insight feature; v1 only stores both independently.

---

## 3. User Personas & Jobs-to-be-Done

### Persona A — "The Optimizer"

- Wants structured days: sleep 23:00–07:00, gym 07:00–08:00, deep work 09:00–12:00.
- **Job:** Define a weekly template, then honestly rate whether each hour matched the plan.

### Persona B — "The Awakening"

- No fixed schedule yet. Just wants to see how bad (or good) things really are.
- **Job:** Swipe through yesterday's hours and watch the contribution grid fill in.

### Persona C — "The Migrator"

- Tried Worthy before, uninstalled, coming back months later.
- **Job:** Import a JSON backup and continue from where they left off without data loss.

---

## 4. Feature Overview

| #   | Feature                                      | Tab                      | Priority |
| --- | -------------------------------------------- | ------------------------ | -------- |
| F1  | Hour swipe (left = not worth, right = worth) | Today                    | P0       |
| F2  | GitHub-like week/month heatmap (green 0–24)  | Today                    | P0       |
| F2b | Daily hour grid (per hour: gray / green / red) | Today                    | P0       |
| F3  | Hour list (00:00 → now) with in-list swipe   | Today                    | P0       |
| F3b | Hourly swipe mode (button → one hour at a time) | Today                 | P0       |
| F4  | Weekly schedule planner (recurring blocks + colors) | Schedule            | P0       |
| F5  | Swipe overrides schedule (no auto-rating)    | Today                    | P0       |
| F6  | Versioned JSON export/import backup          | Schedule (settings area) | P0       |
| F10 | Internationalization (i18n)                | Global                   | P0       |
| F7  | Past-day review & edit swipes                | Today                    | P1       |
| F8  | Week-at-a-glance schedule view               | Schedule                 | P1       |
| F11 | Today header parallax (collapsing heatmap)    | Today                    | P1       |
| F9  | Streak & stats summary                       | Schedule                 | P2       |

---

## 5. Tab Architecture

The app uses **two bottom tabs**, matching the existing Expo Router shell (`src/app/index.tsx`, `src/app/explore.tsx` → rename/repurpose).

```
┌─────────────────────────────────────┐
│            Worthy Header            │
├─────────────────────────────────────┤
│                                     │
│         [ Tab Content ]             │
│                                     │
├─────────────────────────────────────┤
│   Today          │    Schedule      │
│   (swipe)        │    (plan)        │
└─────────────────────────────────────┘
```

### Tab 1 — **Today** (`src/app/index.tsx`)

Primary daily loop:

1. GitHub-style **week/month heatmap** (per **day**: gray + green scale 0–24; no red).
2. **Daily hour grid** on Today tab — each **hour** is gray, green, or red (red **only** here, not on week/month).
3. Progress for today: `X / Y hours rated` where **Y = current hour + 1`.
3. **Hour list** — scrollable, chronological, showing every elapsed hour for the selected day. Each row is swipeable **in situ** (left = not worth, right = worth).
4. **"Rate hours" button** — opens **hourly swipe mode**: a focused, one-card-at-a-time flow for users who prefer batch rating instead of scrolling the list.
5. Quick date picker to review past days (P1). Past days show all 24 hours; every hour must be swiped.

### Tab 2 — **Schedule** (`src/app/explore.tsx` → rename route to `schedule.tsx`)

Planning and secondary features:

1. Weekly schedule editor (sleep, workout, study, custom labels).
2. Week calendar preview showing planned blocks.
3. Data management: **Export backup**, **Import backup**, schema version info.
4. Future: stats, streaks, settings.

**Route rename plan:**

| Current   | New        | Label    |
| --------- | ---------- | -------- |
| `index`   | `index`    | Today    |
| `explore` | `schedule` | Schedule |

Update `src/components/app-tabs.tsx` labels and icons accordingly.

---

## 6. Feature Specifications

### 6.1 F1 — Hour Swipe (shared behavior)

Rating an hour always means the same thing, whether the user swipes **in the list** or in **hourly swipe mode**:

| Gesture / action        | Meaning                              | Visual                |
| ----------------------- | ------------------------------------ | --------------------- |
| Swipe right             | Hour was **worth it**                | Green / positive tint |
| Swipe left              | Hour was **not worth it**            | Red / muted tint      |
| Swipe right *(during drag)* | Heading toward worth            | Green tint **ramps up** with swipe distance |
| Swipe left *(during drag)*  | Heading toward not worth        | Red tint **ramps up** with swipe distance |
| Tap ✓ / ✗ buttons       | Worth / Not worth                    | Accessibility & web   |

**Rules**

- Default stance when unsure: **not worth** (left). Onboarding copy must state this explicitly.
- Once swiped, the hour updates immediately in the list, progress counter, and contribution grid.
- User may **change** a rating (P1) via tap → re-swipe or action sheet.
- Swipe uses `react-native-gesture-handler` + `react-native-reanimated` (already in `package.json`).
- During pan, background color interpolates from **current rest tint** → directional committed tint proportional to swipe distance; at rest, committed state uses static worth/not-worth tint. On commit release, tint snaps to the new rest color (position may spring back without fading through neutral base).
- **No hour is optional.** Every visible row must eventually receive a swipe. Unrated rows stay visually prominent until rated.

**Edge cases**

| Case              | Behavior                                                  |
| ----------------- | --------------------------------------------------------- |
| Future hours      | **Hidden** on today; not shown until that hour starts   |
| Current hour      | Visible and swipeable as soon as the hour begins          |
| Past days         | All 24 hours visible; all 24 must be swipeable            |
| Hour with no plan | Show time range only                                      |
| Midnight boundary | Day/hour from `profile.timezone` (IANA), not UTC |

---

### 6.2 F2 — GitHub-like Time Indicator (week / month)

**Purpose:** At-a-glance history of **worth hours** over weeks and months. One cell = one **calendar day**. **Gray and green only** — no red on this view.

**Layout (v1)**

- **Adaptive window:** 1–12 weeks based on rating history (min = current week only; max = 12 weeks).
- **Week-strip mode:** when only one week is shown, render a single row of 7 weekday columns with short labels (`This week`).
- **Heatmap mode:** when 2+ weeks, use GitHub-style 7 weekday rows × N week columns (oldest → newest, left to right).
- **Cell sizing:** cells scale to fill available content width (clamped 18–36px); horizontal scroll only when the grid exceeds viewport width.
- **Padding:** future days and out-of-range cells are not rendered (no empty gray placeholders).
- **Cells:** one calendar day each.
- **Metric:** `worthCount` = number of hours swiped **worth** (`worth: true`) that day.

**Week / month color scale (gray + green, 25 steps)**

| `worthCount` | Cell color |
| ------------ | ---------- |
| No swipes yet | **Gray** |
| 1 | Lightest green |
| 2 – 22 | Gradient green (step = `worthCount`) |
| 23 | Strong green |
| **24** | **Full green** |

- Not-worth swipes do **not** add to `worthCount` and do **not** turn the day cell red.
- Unrated hours do **not** affect `worthCount` until swiped.
- Scale always caps at **24** so week/month patterns are comparable.

**Interactions**

- Tap a day → navigate Today tab with that date selected (P1).
- Tooltip (P1): `10 worth hours · 14/24 rated`.

**Today highlight**

- Today's cell has a distinct border or ring.

**Scroll & parallax (P1 — F11)**

- Today tab uses a **single scroll surface**: header, heatmap, daily hour grid, progress, and rate button live in the list header; hour rows scroll beneath.
- As the user scrolls down into the hour list, the header zone **collapses with parallax** — title/date and heatmap shrink or fade so the primary swipe surface gains space.
- Collapsed state keeps a **compact heatmap strip** (or title + today cell indicator) visible; full heatmap expands again on scroll to top.
- Implemented with `react-native-reanimated` (already in stack); respect **Reduce Motion** / `prefers-reduced-motion` (skip or minimize animation).

---

### 6.2b F2b — Daily Hour Grid

**Purpose:** Compact **hour-by-hour** picture of the selected day on the Today tab. Each hour is its own cell. This is where **red** appears — **never** on the week/month heatmap (§6.2).

**Layout**

- **24 cells** for a past day; **0 → current hour** for today (future hours hidden, same as hour list).
- One row or wrapped grid of small squares/chips, labeled or hoverable with time range.

**Per-hour colors**

| Hour state | Cell color |
| ---------- | ---------- |
| **Unrated** | **Gray** |
| Swiped **worth** | **Green** |
| Swiped **not worth** | **Red** |

- No day-level “full red” or “full green” banner — the **grid of hours** is the daily truth.
- Week/month heatmap still uses only gray + green by `worthCount`; it does not show red for not-worth hours.

**Relationship to hour list (F3)**

| Surface | Role |
| ------- | ---- |
| **Hour grid (F2b)** | At-a-glance scan: which hours are gray / green / red |
| **Hour list (F3)** | Primary interaction: swipe in situ, labels, schedule chips |

Both stay in sync after every swipe.

**UI placement**

- v1: primary hour visualization is the scrollable hour list (F3); compact `HourDayGrid` is deferred to F11 parallax collapsed strip.
- i18n: `today.hourGrid.unrated`, `.worth`, `.notWorth`.

---

### 6.3 F3 — Hour List (primary view)

**Purpose:** The main surface on the Today tab. Users see every elapsed hour of the day in one scrollable list and rate each hour **in situ** without leaving the screen.

#### Visibility rules

| Selected day | Hours shown in list | Denominator for progress |
| ------------ | ------------------- | ------------------------ |
| **Today**    | `00:00` → current hour (inclusive) | `currentHour + 1` |
| **Past day** | All 24 hours (`00:00` → `23:00`)   | `24`              |
| **Future day** | Not selectable in v1 (P1 date picker excludes future) | — |

At 14:30 on Friday, the list shows 15 rows: hours 0–14. Hour 14 (14:00–14:59) is the current hour and is included. Hour 15 (15:00–15:59) does **not** appear until 15:00.

When the clock advances to a new hour, the list appends one row and the progress denominator increases by 1.

#### In-list swipe (in situ)

Each row is a self-contained swipe target:

```
┌──────────────────────────────────────────────┐
│  08:00 – 08:59                    [unrated]  │
│  ● Workout  (colored chip)                   │
│  ← swipe left          swipe right →         │
│  [ ✗ Not worth ]              [ Worth ✓ ]    │
└──────────────────────────────────────────────┘
```

- **Horizontal swipe** on the row: left = not worth, right = worth.
- Row animates to its rated state (background tint + icon); no navigation away from the list.
- **Button fallback** on each row for accessibility and web.
- Rated rows remain in place (chronological order is never re-sorted); they collapse visually but stay tappable for edits (P1).

**List item states**

| State         | Appearance                                                |
| ------------- | --------------------------------------------------------- |
| Unrated       | Full emphasis, border or glow, swipe arrows visible       |
| Worth         | Green tint, ✓ icon, reduced opacity                       |
| Not worth     | Red/muted tint, ✗ icon, reduced opacity                   |
| Planned block | Colored chip (dot or pill) + label using `block.color`    |
| Current hour  | Subtle "now" badge on the active row                      |

**Sorting:** chronological, `00:00` → last visible hour. No separate "Needs rating" section — unrated rows stand out inline.

**Scroll behavior**

- **v1:** Single `FlatList` on Today tab — `ListHeaderComponent` holds title, heatmap, hour grid, progress, and rate button; hour rows are list items (no nested scroll).
- On open, auto-scroll to the **first unrated hour** (or current hour if all prior are rated).
- **P1 (F11):** Parallax collapse of header/heatmap while scrolling hour list (see §6.2, F11).
- Pull-to-refresh not needed (local DB); list reacts to live clock for new hour rows.

---

### 6.3b F3b — Hourly Swipe Mode

**Purpose:** A focused, one-hour-at-a-time flow for users who want to batch-rate without scrolling the list. Triggered by a prominent button on the Today tab.

**Entry**

- **Button label:** `Rate hours` (or icon + label in header).
- Shows a badge when unrated hours exist: `Rate hours · 4 left`.
- Placed below the progress counter, above the hour list.

**Flow**

```
┌──────────────────────────────────────────────┐
│  ✕ Close          Rate hours    3 of 8     │
├──────────────────────────────────────────────┤
│                                              │
│         ┌────────────────────────┐           │
│         │  09:00 – 09:59         │           │
│         │  ● Deep Work           │           │
│         │                        │           │
│         │  ← Not worth  Worth →  │           │
│         └────────────────────────┘           │
│                                              │
│         [ ✗ Not worth ]  [ Worth ✓ ]         │
└──────────────────────────────────────────────┘
```

1. Opens as a **modal / full-screen overlay** (not a new tab).
2. Queue = unrated elapsed hours for the selected day, in chronological order.
3. User swipes the card (or taps buttons) → rating saved → **auto-advance** to next unrated hour.
4. When the queue is empty, show completion state: "All hours rated" + dismiss.
5. **Close** at any time returns to the list; already-saved ratings are reflected in the list immediately.

**Relationship to the list**

| Aspect | Hour list | Hourly swipe mode |
| ------ | --------- | ----------------- |
| Primary? | Yes — always visible on Today tab | Optional — entered via button |
| Rating | In situ per row | One card at a time |
| Best for | Glancing, correcting one hour, seeing full day context | End-of-day batch, focused session |
| Data | Same `hour_rating` record | Same `hour_rating` record |

Both modes read and write the same data. Rating in one mode updates the other instantly.

---

### 6.3c F11 — Today Header Parallax

**Purpose:** Keep the Today tab focused on hour swiping while preserving at-a-glance history. The heatmap and header **yield space** as the user scrolls into the hour list instead of permanently occupying the top half of the screen.

**Prerequisites (v1 baseline — shipped)**

- Single scroll surface: one `FlatList` with `ListHeaderComponent` (title, heatmap, hour grid, progress, rate button) + hour rows as items.
- No nested `ScrollView` / `FlatList` on Today tab.

**Parallax behavior (P1)**

| Scroll position | Header / heatmap | Hour list |
| --------------- | ---------------- | --------- |
| Top (offset ≈ 0) | Full size — title, date, 7×12 heatmap, hour grid, progress, rate button | First rows visible below header |
| Scrolling down | Title + heatmap **shrink and fade** with parallax (Reanimated `useAnimatedScrollHandler` or equivalent) | Gains vertical space; primary interaction |
| Collapsed | **Compact strip** — e.g. section title + mini heatmap or today-only indicator; progress + rate button may pin or stay in header | Dominant viewport |

**Rules**

- Parallax is **visual only** — no data or rating logic changes.
- Hour list swipe targets remain fully interactive while header animates.
- **Reduce Motion:** when system accessibility setting is on, use instant collapse (no parallax interpolation) or disable collapse animation.
- Heatmap horizontal scroll still works when header is expanded; collapsed strip may tap-through to expand (optional P1).

**UI placement**

- Applies to Today tab only (`TodayScreen`); Schedule tab unchanged.

**Deferred**

- Tab bar scroll-edge blur coordination (native `NativeTabs` transparency) — separate from F11; optional polish.

---

### 6.4 F4 — Weekly Schedule Planner

**Purpose:** Define recurring intentions per weekday without auto-scoring. Each activity has a **user-chosen color** so the week grid and hour list are scannable at a glance.

**Concepts**

- **Block:** a labeled, colored time range on a specific weekday (e.g. Monday 07:00–08:00 "Workout" in green).
- **Template:** the full set of blocks across Mon–Sun.
- Blocks may overlap (user responsibility); v1 does not validate overlaps.

**Block fields**

| Field       | Type   | Required | Notes                                                    |
| ----------- | ------ | -------- | -------------------------------------------------------- |
| `id`        | UUID   | yes      | Stable across edits                                      |
| `weekday`   | 0–6    | yes      | 0 = Sunday (configurable convention, document in schema) |
| `startHour` | 0–23   | yes      | Inclusive                                                |
| `endHour`   | 1–24   | yes      | Exclusive (07–08 means 07:00–07:59)                      |
| `label`     | string | yes      | e.g. "Sleep", "Study", "Work"                            |
| `color`     | string | yes      | `#RRGGBB` hex — user picks via color picker (see below)  |

**Color picker**

Every block has a color. Users set it when creating or editing a block.

```
┌─────────────────────────────────────┐
│  Edit block                         │
├─────────────────────────────────────┤
│  Label: [ Workout            ]      │
│  Time:  07:00 – 08:00               │
│                                     │
│  Color                              │
│  ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐     │
│  │██│ │██│ │██│ │██│ │██│ │██│ ... │  ← preset swatches
│  └──┘ └──┘ └──┘ └──┘ └──┘ └──┘     │
│  [ Custom color… ]                  │  ← opens full picker / hex input
│                                     │
│  [ Delete ]            [ Save ]     │
└─────────────────────────────────────┘
```

| Picker element | Behavior |
| -------------- | -------- |
| **Preset swatches** | 12 curated colors (accessible contrast on light and dark backgrounds) |
| **Selected swatch** | Ring/border on current `block.color` |
| **Custom color** | Platform color picker (iOS/Android) or hex input on web |
| **Default on create** | First unused preset, or last color user picked in session |

**Preset default colors (quick-add)**

| Preset   | Default hex | Use |
| -------- | ----------- | --- |
| Sleep    | `#5C6BC0`   | Indigo |
| Workout  | `#43A047`   | Green |
| Study    | `#1E88E5`   | Blue |
| Work     | `#FB8C00`   | Orange |
| Meals    | `#FDD835`   | Yellow |
| Free     | `#8E24AA`   | Purple |

User can change any preset's color before saving; presets only seed label + default color.

**Where block colors appear**

| Surface | Usage |
| ------- | ----- |
| **Week grid** (Schedule tab) | Block cells filled with `block.color` at reduced opacity; label text on top |
| **Hour list** (Today tab) | Colored chip/dot + label next to each hour that falls inside a block |
| **Hourly swipe modal** | Planned activity shown as colored chip under the time range |
| **Block editor** | Live preview swatch updates as user picks |

Colors are **informational only** — they never imply worth/not-worth. Swipe colors (green/red) stay separate from schedule colors.

**UI flows**

1. **Week grid** — 7 columns, 24 rows (or compressed sleep rows P2). Cells render in block color.
2. Tap empty slot → create block → label, time, **color picker** (required before save).
3. Tap block → edit label, hours, **color**, delete.
4. Presets: "Sleep", "Workout", "Study", "Meals", "Free" — each inserts label + default color; user may change color immediately.

**Validation**

- `color` must match `/^#[0-9A-Fa-f]{6}$/`.
- Reject save if color is missing (no colorless blocks in v1).

**Relationship to swipes**

- Blocks appear as **colored context** on hour rows and swipe cards.
- They never set `rating`. User always swipes manually.

---

### 6.5 F5 — Schedule ≠ Rating

Enforced at the data layer:

- `schedule_blocks` and `hour_ratings` are separate tables/collections.
- No trigger, hook, or migration copies schedule into ratings.
- If the user never swipes, the day stays unrated in the indicator regardless of a perfect plan.

---

### 6.6 F6 — JSON Backup (Export / Import)

See [Section 7](#7-data-model--json-backup-format) for the full schema.

**UX**

- **Export:** Share sheet / save file → `worthy-backup-YYYY-MM-DD.json`.
- **Import:** File picker → validate schema version → merge or replace (user chooses).
- **Merge policy (default):** newer `updatedAt` wins per entity; document conflict rules in import dialog.

---

## 7. Data Model & JSON Backup Format

### 7.1 Design Principles

1. **Schema version in every export** — enables forward-compatible migrations.
2. **Stable IDs** — UUIDs for blocks and ratings; never re-key on edit.
3. **Two time representations** (see [§7.5 Timezone Strategy](#75-timezone-strategy)):
   - **UTC instants** (`…Z` ISO 8601) for audit timestamps (`createdAt`, `updatedAt`, `exportedAt`).
   - **Local wall-clock** (`YYYY-MM-DD` + hour `0–23`) for domain data users think in.
4. **Explicit nulls** — unrated hours are omitted from `ratings` array, not stored as `null`.
5. **IANA timezone on every rating** — export and DB store which timezone gave meaning to `date` + `hour`.

### 7.2 Entity Relationship (logical)

```
UserProfile (1)
    ├── ScheduleTemplate (1)
    │       └── ScheduleBlock (*)
    └── DayRecord (*)
            └── HourRating (*)
```

### 7.3 Drizzle ORM Tables (SQLite via Expo)

```typescript
// Conceptual — implement under src/features/*/models/

user_profile
  id            TEXT PK
  created_at    TEXT NOT NULL  -- UTC ISO 8601, e.g. 2026-01-15T10:00:00.000Z
  timezone      TEXT NOT NULL  -- IANA, e.g. America/New_York (device timezone, kept in sync)
  locale        TEXT NULL      -- BCP 47, e.g. en, es; null = follow device
  week_starts_on INTEGER  -- 0 Sun, 1 Mon
  updated_at    TEXT NOT NULL  -- UTC ISO 8601

schedule_block
  id            TEXT PK
  weekday       INTEGER   -- 0-6 (local weekday; schedule is wall-clock, not UTC)
  start_hour    INTEGER   -- 0-23 local
  end_hour      INTEGER   -- 1-24 exclusive local
  label         TEXT
  color         TEXT NOT NULL  -- #RRGGBB hex
  created_at    TEXT NOT NULL  -- UTC ISO 8601
  updated_at    TEXT NOT NULL  -- UTC ISO 8601

hour_rating
  id            TEXT PK
  date          TEXT NOT NULL  -- local calendar YYYY-MM-DD (wall-clock, not UTC date)
  hour          INTEGER NOT NULL  -- 0-23 local wall-clock hour
  worth         INTEGER NOT NULL  -- 1 = worth, 0 = not worth
  timezone      TEXT NOT NULL  -- IANA at swipe time, e.g. America/New_York
  created_at    TEXT NOT NULL  -- UTC ISO 8601
  updated_at    TEXT NOT NULL  -- UTC ISO 8601
  UNIQUE(date, hour, timezone)  -- same wall-clock slot in same zone = one rating
```

> **Why not store everything in UTC?** Hour 14 must mean "2–3 pm on my clock," not a fixed UTC offset. Users live in local time; UTC is for *when a record was written*, not *which hour of the day it describes*.

### 7.4 JSON Backup Schema v1

File name convention: `worthy-backup-v1-YYYY-MM-DD.json`

```json
{
  "$schema": "https://worthy.app/schemas/backup-v1.json",
  "schemaVersion": 1,
  "exportedAt": "2026-06-12T18:30:00.000Z",
  "appVersion": "1.0.0",
  "profile": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "timezone": "America/New_York",
    "locale": "en",
    "weekStartsOn": 1,
    "createdAt": "2026-01-15T10:00:00.000Z"
  },
  "schedule": {
    "blocks": [
      {
        "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        "weekday": 1,
        "startHour": 7,
        "endHour": 8,
        "label": "Workout",
        "color": "#4CAF50",
        "createdAt": "2026-02-01T08:00:00.000Z",
        "updatedAt": "2026-02-01T08:00:00.000Z"
      },
      {
        "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
        "weekday": 0,
        "startHour": 23,
        "endHour": 7,
        "label": "Sleep",
        "color": "#3F51B5",
        "createdAt": "2026-02-01T08:00:00.000Z",
        "updatedAt": "2026-02-01T08:00:00.000Z"
      }
    ]
  },
  "days": [
    {
      "date": "2026-06-12",
      "ratings": [
        {
          "id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
          "hour": 6,
          "worth": true,
          "timezone": "America/New_York",
          "createdAt": "2026-06-12T11:05:00.000Z",
          "updatedAt": "2026-06-12T11:05:00.000Z"
        },
        {
          "id": "d4e5f6a7-b8c9-0123-def0-234567890123",
          "hour": 7,
          "worth": false,
          "timezone": "America/New_York",
          "createdAt": "2026-06-12T12:10:00.000Z",
          "updatedAt": "2026-06-12T12:10:00.000Z"
        }
      ]
    }
  ],
  "meta": {
    "totalDays": 1,
    "totalRatings": 2,
    "totalScheduleBlocks": 2,
    "dateRange": {
      "earliest": "2026-06-12",
      "latest": "2026-06-12"
    }
  }
}
```

### 7.5 Field Reference

#### Root

| Field             | Type         | Description                                            |
| ----------------- | ------------ | ------------------------------------------------------ |
| `schemaVersion`   | integer      | Backup format version; importers must check this first |
| `exportedAt`      | ISO datetime (UTC) | When the file was generated — always `…Z`                |
| `appVersion`      | string       | Semver of the Worthy app build                         |
| `profile`         | object       | User preferences                                       |
| `schedule.blocks` | array        | All recurring schedule blocks                          |
| `days`            | array        | Sparse list of days that have ≥1 rating                |
| `meta`            | object       | Summary stats for import UI                            |

#### `profile`

| Field          | Type         | Description                              |
| -------------- | ------------ | ---------------------------------------- |
| `id`           | UUID         | Profile identifier                       |
| `timezone`     | string       | IANA timezone — profile default; synced from device on launch |
| `locale`       | string?      | BCP 47 language tag; `null` = follow device |
| `weekStartsOn` | 0 \| 1       | 0 = Sunday, 1 = Monday (for grid layout) |
| `createdAt`    | ISO datetime (UTC) | Profile creation — always `…Z`       |

#### `schedule.blocks[]`

| Field                     | Type         | Description                                                                                              |
| ------------------------- | ------------ | -------------------------------------------------------------------------------------------------------- |
| `id`                      | UUID         | Stable block id                                                                                          |
| `weekday`                 | 0–6          | Day of week                                                                                              |
| `startHour`               | 0–23         | Inclusive start hour                                                                                     |
| `endHour`                 | 1–24         | Exclusive end hour. **Wrap-around:** if `endHour <= startHour`, block crosses midnight (e.g. sleep 23→7) |
| `label`                   | string       | Display name                                                                                             |
| `color`                   | string       | `#RRGGBB` hex — required; set by user via color picker                                                   |
| `createdAt` / `updatedAt` | ISO datetime (UTC) | Audit — always `…Z`                                                                      |

#### `days[]`

| Field     | Type         | Description                    |
| --------- | ------------ | ------------------------------ |
| `date`    | `YYYY-MM-DD` | Local calendar date (wall-clock, not derived from UTC) |
| `ratings` | array        | Only rated hours; omit unrated |

#### `days[].ratings[]`

| Field                     | Type         | Description                                                    |
| ------------------------- | ------------ | -------------------------------------------------------------- |
| `id`                      | UUID         | Stable rating id                                               |
| `hour`                    | 0–23         | Local wall-clock hour slot                                                     |
| `worth`                   | boolean      | `true` = worth (swipe right), `false` = not worth (swipe left)                 |
| `timezone`                | string       | IANA timezone that defines what `date` + `hour` mean (captured at swipe time)  |
| `createdAt` / `updatedAt` | ISO datetime (UTC) | Audit — always `…Z` |

### 7.5 Timezone Strategy

Worthy uses the **industry-standard split**: UTC for machine instants, local wall-clock for human hours. Do **not** store hour slots as UTC offsets — that breaks "hour 14 = 2 pm where I live."

#### What uses UTC

| Field | Format | Example |
| ----- | ------ | ------- |
| `createdAt`, `updatedAt` | ISO 8601 with `Z` suffix | `2026-06-12T18:30:00.000Z` |
| `exportedAt` | Same | Always serialize with `.toISOString()` |
| Internal comparisons | Epoch ms / UTC instant | `updatedAt` merge conflicts, audit log |

UTC answers: **"When was this record written?"**

#### What uses local wall-clock

| Field | Format | Example |
| ----- | ------ | ------- |
| `hour_rating.date` | `YYYY-MM-DD` | `2026-06-12` — calendar day in user's zone |
| `hour_rating.hour` | `0–23` | `14` = 14:00–14:59 on that calendar day |
| `schedule_block.weekday` | `0–6` | Monday gym = weekday `1`, hours `7–8` local |
| UI labels | Display only | `14:00 – 14:59` formatted from local hour index |

Local wall-clock answers: **"Which hour of which day am I judging?"**

#### What uses IANA timezone

| Field | Format | Example |
| ----- | ------ | ------- |
| `user_profile.timezone` | IANA identifier | `America/New_York` |
| `hour_rating.timezone` | IANA at swipe time | `America/New_York` |

**Always IANA, never fixed offsets** (`UTC-5`, `GMT+1`). Offsets break across DST. Use identifiers from the [IANA Time Zone Database](https://www.iana.org/time-zones).

IANA answers: **"In which timezone does this date + hour make sense?"**

#### Runtime rules

1. **Read device timezone** on app launch via `expo-localization` → `Localization.getCalendars()[0].timeZone`.
2. **Sync `profile.timezone`** when device zone changes (no prompt in v1; log silently).
3. **Compute "today"** and `currentHour` in `profile.timezone`, not `Date.getHours()` in the system default without context.
4. **On swipe**, persist:
   - `date` = local calendar date in active timezone
   - `hour` = local hour index `0–23`
   - `timezone` = active IANA zone (snapshot)
   - `createdAt` / `updatedAt` = `new Date().toISOString()` (UTC)
5. **Query today's ratings:** `WHERE date = :todayLocal AND timezone = :profileTimezone`.
6. **Never convert hour slots to UTC for storage.** Conversion is only for display/debug if needed.

#### DST & edge cases

| Scenario | Behavior |
| -------- | -------- |
| **Spring forward** (23-hour day) | Local hours still `0–22` or `0–23` per OS calendar; UI follows device |
| **Fall back** (25-hour day) | Ambiguous hour handled by OS; v1 does not split duplicate local hours |
| **User travels** | New swipes use new `timezone`; old ratings keep original `timezone` + `date` + `hour` |
| **Timezone change mid-day** | Hours before change keep old zone; hours after use new zone (same `date` string possible — rare, acceptable in v1) |
| **Backup import** | Restore ratings with stored `timezone`; update `profile.timezone` from device after import |

#### Libraries

| Package | Role |
| ------- | ---- |
| `expo-localization` | Device IANA timezone |
| `luxon` (recommended) | `DateTime.now().setZone(iana).toISODate()`, hour extraction, formatting |
| Native `Intl.DateTimeFormat` | Fallback formatting with `{ timeZone: iana }` |

Utility module: `src/common/utils/timezone.ts`

```typescript
getDeviceTimezone(): string                    // IANA via expo-localization
toUtcIso(date: Date): string                   // always …Z
getLocalDateInZone(iana: string, instant?: Date): string  // YYYY-MM-DD
getLocalHourInZone(iana: string, instant?: Date): number // 0–23
formatHourRange(hour: number): string         // "14:00 – 14:59"
isValidIanaTimezone(tz: string): boolean
```

#### Anti-patterns (do not use)

| ❌ Avoid | ✅ Instead |
| -------- | ---------- |
| `date.toISOString().slice(0, 10)` for "today" | `getLocalDateInZone(iana)` — UTC date can differ from local date near midnight |
| `new Date().getHours()` without zone | `getLocalHourInZone(profile.timezone)` |
| `UTC-5` / `GMT+1` offsets | `America/New_York`, `Europe/London` |
| Storing hour as UTC hour `0–23` | Store local hour + IANA timezone |
| `timestamp` as sole key for day/hour | `date` + `hour` + `timezone` |

### 7.6 Schema Evolution Strategy

| Version     | Changes                      | Migration                                             |
| ----------- | ---------------------------- | ----------------------------------------------------- |
| v1          | Initial format               | —                                                     |
| v2 (future) | Add `notes` per hour, `tags` | Importer upgrades v1 → v2: `notes` defaults to absent |
| v3 (future) | Add `goals` entity           | New array optional; old clients ignore                |

**Migration module:** `src/features/backup/mappers/migrate-backup.ts`

```typescript
function migrateBackup(raw: unknown): BackupVCurrent {
  const version = detectVersion(raw);
  switch (version) {
    case 1:
      return raw as BackupV1; // or chain migrations
    default:
      throw new UnsupportedSchemaError(version);
  }
}
```

**Rules for future versions**

- Never remove fields without a major version bump.
- Never change meaning of existing fields; add new fields instead.
- Keep `meta` optional so old exports still parse.

### 7.7 Validation

On import, reject files that fail:

- `schemaVersion` missing or unsupported.
- Duplicate `(date, hour, timezone)` in ratings.
- `hour` outside 0–23.
- `weekday` outside 0–6.
- Invalid or missing `timezone` (must be valid IANA).
- Invalid `color` format (must be `#RRGGBB`).
- `endHour` invalid (must be 1–24, and block must span ≥1 hour).
- Timestamps not valid UTC ISO 8601 (must end with `Z` or include explicit offset).

Use **Zod** schemas mirroring the JSON structure under `src/features/backup/types/`.

---

## 8. Technical Architecture

### 8.1 Stack

| Layer      | Choice                                          | Notes                                                                               |
| ---------- | ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| Framework  | **Expo SDK 56** + React Native 0.85             | Already configured; follow [Expo v56 docs](https://docs.expo.dev/versions/v56.0.0/) |
| Routing    | **Expo Router** (file-based)                    | `src/app/`                                                                          |
| Database   | **SQLite** via `expo-sqlite`                    | Local-first, offline                                                                |
| ORM        | **Drizzle ORM** (`drizzle-orm` + `drizzle-kit`) | Type-safe queries, migrations                                                       |
| Gestures   | `react-native-gesture-handler`                  | Swipe cards                                                                         |
| Animation  | `react-native-reanimated`                       | Swipe feedback, grid                                                                |
| Validation | `zod`                                           | Backup import + API boundaries                                                      |
| Timezone   | `expo-localization` + `luxon`                   | IANA zones, local date/hour, UTC instants                                           |
| i18n       | `i18next` + `react-i18next` + `expo-localization` | UI strings, locale detection, pluralization                                       |
| IDs        | `expo-crypto` randomUUID or `uuid`              | Stable entity ids                                                                   |

### 8.2 Project Structure (feature-based)

Align with `.cursor/rules/feature-structure.mdc`:

```
src/
  app/
    _layout.tsx              # Tab shell
    index.tsx                # Today tab (thin route)
    schedule.tsx             # Schedule tab (thin route)
  features/
    today/
      components/
        contribution-grid.tsx
        hour-day-grid.tsx
        hour-list.tsx
        hour-list-row.tsx
        hourly-swipe-modal.tsx
        hour-swipe-card.tsx
        day-progress.tsx
      hooks/
        use-today-hours.ts
        use-swipe-rating.ts
        use-hourly-swipe-queue.ts
      api/
        get-day-ratings.ts
        upsert-hour-rating.ts
      types/
        hour-rating.ts
      mappers/
        hour-to-view-model.ts
    schedule/
      components/
        week-grid.tsx
        block-editor.tsx
        block-chip.tsx
        block-color-picker.tsx
      constants/
        block-color-presets.ts   # default hex per preset label + swatch palette
      hooks/
        use-schedule-blocks.ts
      api/
        crud-schedule-block.ts
      types/
        schedule-block.ts
    backup/
      components/
        export-backup-button.tsx
        import-backup-button.tsx
      api/
        export-backup.ts
        import-backup.ts
      types/
        backup-v1.ts
      mappers/
        db-to-backup.ts
        backup-to-db.ts
        migrate-backup.ts
    stats/                     # P2
      ...
  common/
    db/
      client.ts              # Drizzle + expo-sqlite instance
      schema.ts              # Drizzle table definitions
      migrations/            # drizzle-kit output
    i18n/
      index.ts               # i18next init, locale from device/profile
      locales/
        en.json              # English (default / fallback)
        es.json              # Spanish (v1 second locale)
    utils/
      date.ts                # Visible hours, swipeable range (uses timezone.ts)
      timezone.ts            # IANA, local date/hour, UTC ISO helpers
      uuid.ts
  components/                # Existing themed primitives
  constants/
  hooks/
```

### 8.3 Drizzle Setup (outline)

**Dependencies to add:**

```bash
pnpm add drizzle-orm expo-sqlite zod
pnpm add -D drizzle-kit
```

**`src/common/db/schema.ts`** — Drizzle table defs matching Section 7.3.

**`src/common/db/client.ts`** — Open SQLite, run migrations on app start.

**`drizzle.config.ts`** — Point at schema, migrations folder.

**Migrations workflow:**

1. Change schema → `pnpm drizzle-kit generate`
2. App startup runs pending migrations via `migrate()`.

### 8.4 Key Hooks & Data Flow

```
                    ┌─────────────────────────────────────┐
                    │           Today Tab                 │
                    ├─────────────────┬───────────────────┤
                    │   HourList      │ HourlySwipeModal  │
                    │ (in-situ swipe) │ (button → queue)  │
                    └────────┬────────┴─────────┬─────────┘
                             │                  │
                             └────────┬─────────┘
                                      │ swipe / tap
                                      ▼
                             ┌──────────────────┐
                             │ useSwipeRating   │
                             └────────┬─────────┘
                                      ▼
                             ┌──────────────────┐
                             │ upsertHourRating │ (Drizzle)
                             └────────┬─────────┘
                    ┌─────────────────┼─────────────────┐
                    ▼                 ▼                 ▼
            ContributionGrid    HourList (live)    SQLite DB
```

`useTodayHours` derives the visible hour range:

- **Today:** `hours.filter(h => h <= currentHour)`
- **Past day:** `hours 0..23`

`useHourlySwipeQueue` filters the same set to `rating === null` for the modal queue.

### 8.5 Date & Timezone Handling

See [§7.5 Timezone Strategy](#75-timezone-strategy) for the full model. Implementation summary:

| Concern | Approach |
| ------- | -------- |
| Audit timestamps | UTC ISO 8601 (`toISOString()`) |
| Calendar `date` + `hour` | Local wall-clock in IANA timezone |
| "Today" / current hour | Computed in `profile.timezone` via `luxon` |
| Device travel / DST | IANA on each rating; profile syncs on launch |
| Backup | Every rating includes `timezone`; `exportedAt` is UTC |

Utility: `src/common/utils/date.ts` (hour visibility) + `src/common/utils/timezone.ts` (IANA/UTC)

```typescript
// timezone.ts
getDeviceTimezone(): string
toUtcIso(date: Date): string
getLocalDateInZone(iana: string, instant?: Date): string
getLocalHourInZone(iana: string, instant?: Date): number
formatHourRange(hour: number): string

// date.ts — all functions take active IANA zone
getTodayLocal(iana: string): string
getCurrentHour(iana: string): number
getVisibleHours(date: string, iana: string): number[]
getSwipeableHourCount(date: string, iana: string): number
isHourVisible(date: string, hour: number, iana: string): boolean
getBlocksForHour(weekday: number, hour: number, blocks: ScheduleBlock[]): ScheduleBlock[]
```

### 8.6 Performance Notes

- Contribution grid: load last 12–16 weeks in one query (`date >= ?`).
- Hour list: single day query, 24 rows max.
- Schedule blocks: ≤ 100 rows typical; load all into memory.

### 8.8 Internationalization (i18n)

**Goal:** All system UI is translatable from day one. Users see the app in their device language when a translation exists.

#### Scope

| In scope (translate) | Out of scope (v1) |
| -------------------- | ----------------- |
| Tab labels, buttons, onboarding | User-created schedule block `label` values |
| Swipe affordances ("Worth", "Not worth") | Backup JSON field keys |
| Progress text, empty states, errors | UUIDs, IANA timezones, hex colors |
| Date/time **labels** via `Intl` / `luxon` with active locale | |
| Preset block names on **first insert** only (seeded i18n string; user may rename) | |

User content stays as typed. System chrome uses translation keys.

#### Libraries

| Package | Role |
| ------- | ---- |
| `i18next` | Core translation engine, namespaces, pluralization |
| `react-i18next` | `useTranslation()` hook, `Trans` component |
| `expo-localization` | `getLocales()` — device language + region |

#### Locale resolution (priority order)

1. `user_profile.locale` if set (user override — P2 settings UI; v1 follows device only)
2. Device preferred language from `expo-localization`
3. Fallback: `en`

Match best available: e.g. device `es-MX` → load `es.json`; if missing, fall back to `en`.

#### Translation file structure

```
src/common/i18n/locales/
  en.json
  es.json
```

Namespaces in v1 (single file per locale is fine):

```json
{
  "tabs": { "today": "Today", "schedule": "Schedule" },
  "today": {
    "title": "Today",
    "progress": "{{rated}} / {{total}} hours rated",
    "rateHours": "Rate hours",
    "rateHoursLeft": "Rate hours · {{count}} left",
    "worth": "Worth it",
    "notWorth": "Not worth",
    "now": "now"
  },
  "schedule": { "title": "Weekly Schedule", "export": "Export backup", "import": "Import backup" },
  "onboarding": { ... },
  "errors": { ... }
}
```

#### Usage rules (code)

```tsx
// ✅ GOOD
const { t } = useTranslation();
<ThemedText>{t('today.progress', { rated: 8, total: 15 })}</ThemedText>

// ❌ BAD — hardcoded UI string in components
<ThemedText>8 / 15 hours rated</ThemedText>
```

- Every new UI string in a slice must add keys to **all** locale files (en + es minimum).
- Hour range formatting: `formatHourRange(hour, locale)` — use locale-aware time formatting where applicable.
- Calendar headers: `Intl.DateTimeFormat(locale, { weekday: 'short', month: 'short', day: 'numeric' })`.

#### Profile & backup

Add to `user_profile`:

```
locale  TEXT NULL  -- BCP 47, e.g. en, es, es-MX; null = follow device
```

Include in backup `profile.locale`. On import, restore locale preference.

#### v1 locales

| Locale | Code | Priority |
| ------ | ---- | -------- |
| English | `en` | Default, fallback |
| Spanish | `es` | Ship with v1 |

Additional locales post-v1 without code changes — add JSON files only.

#### RTL (right-to-left)

- v1: **LTR only** (en, es). Structure code with `I18nManager` in mind; full Arabic/Hebrew support is P2.
- Use `start`/`end` layout where possible instead of `left`/`right`.

#### Testing

- Unit: `t()` returns key fallback when missing; interpolation works.
- Manual: switch device language to Spanish → tab labels and Today strings in Spanish.
- CI: script or test that `en.json` and `es.json` have identical key sets.

---

## 9. UI/UX Guidelines

Follow `.cursor/rules/themed-components.mdc`:

- Use `ThemedText`, `ThemedView`, `useTheme()` — no hardcoded colors.
- Use `Spacing`, `MaxContentWidth`, `BottomTabInset` from `@/constants/theme`.

**Appearance (v1):** The app follows the **device light/dark setting** (`userInterfaceStyle: automatic` in `app.json`). There is no in-app theme toggle or `user_profile` theme field.

### 9.1 Today Tab Layout (wireframe)

**Expanded (scroll at top)**

```
┌─────────────────────────────────────┐
│  Today · Fri Jun 12                 │
├─────────────────────────────────────┤
│  Last 12 weeks                      │
│  [Heatmap 7 rows × 12 cols →]       │  ← gray+green; horizontal scroll
├─────────────────────────────────────┤
│  [Daily hour grid: 24 cells]        │  ← each hour gray/green/red
│   ░ ░ ▓ ▓ ░ ▓ ▓ ▓ ░ ░ ▓ ░ ▓ ▓ ░   │     ░=gray ▓=green ▒=red
├─────────────────────────────────────┤
│  8 / 15 hours rated today           │
│  [ Rate hours · 7 left ]            │  ← opens hourly swipe mode
├─────────────────────────────────────┤
│  06:00 – 06:59  Workout      ✓      │
│  07:00 – 07:59  Workout      ✓      │
│  ...                                │  ← single FlatList scroll
│  14:00 – 14:59  now           ← →   │
└─────────────────────────────────────┘
```

**Collapsed (P1 — F11 parallax, user scrolled into hour list)**

```
┌─────────────────────────────────────┐
│  Today · [mini heatmap strip]       │  ← parallax-shrunk header
├─────────────────────────────────────┤
│  09:00 – 09:59  ● Deep Work  ← →   │
│  10:00 – 10:59               ← →   │
│  ...                                │  ← hour list uses most of screen
└─────────────────────────────────────┘
```

The list is always present. The **Rate hours** button is optional — it opens the focused one-at-a-time modal for batch rating.

### 9.2 Schedule Tab Layout (wireframe)

```
┌─────────────────────────────────────┐
│  Weekly Schedule                    │
├─────────────────────────────────────┤
│  Mon Tue Wed Thu Fri Sat Sun        │
│  [ week grid — cells in block      │
│    colors: blue Study, green Gym,  │
│    indigo Sleep, etc. ]            │
├─────────────────────────────────────┤
│  Tap block → editor + color picker  │
├─────────────────────────────────────┤
│  Backup                             │
│  [ Export JSON ]  [ Import JSON ]   │
└─────────────────────────────────────┘
```

### 9.3 Onboarding Copy (first launch)

All copy lives in `onboarding` i18n keys (not hardcoded). English examples:

1. `onboarding.honest1` — "Every hour counts. Swipe **right** if it was worth it."
2. `onboarding.honest2` — "Swipe **left** if it wasn't. **Not sure? Swipe left.** Honesty starts here."
3. `onboarding.rateModes` — "Rate hours in the list — or tap **Rate hours** to go one by one."
4. `onboarding.planVsTruth` — "Plans guide you. Swipes tell the truth."

### 9.4 Accessibility

- Swipe actions duplicated with buttons for VoiceOver / TalkBack.
- Schedule block colors supplemented with text labels (not color-only).
- Minimum touch target 44×44 pt.
- Translated strings are screen-reader accessible; do not concatenate sentences from fragments in a way that breaks grammar in other locales — use full `t()` phrases with interpolation.

### 9.5 i18n checklist (per feature)

- [ ] No hardcoded user-visible strings in components
- [ ] Keys added to `en.json` and `es.json`
- [ ] Pluralization uses i18next plural keys where needed (`count`)
- [ ] Date/number formatting respects active locale

---

## 10. Implementation Phases

### Phase 0 — Foundation (Week 1)

- [ ] Add `expo-sqlite`, `drizzle-orm`, `drizzle-kit`, `zod`, `expo-localization`, `luxon`, `i18next`, `react-i18next`
- [ ] Create `src/common/utils/timezone.ts` (IANA, UTC instants, local date/hour)
- [ ] Create `src/common/i18n/` — init, `en.json`, `es.json`, wire into root layout
- [ ] Create `src/common/db/schema.ts` and initial migration
- [ ] DB client + migrate on app launch
- [ ] Rename Explore tab → Schedule; update `app-tabs.tsx` (tab labels via i18n)
- [ ] Scaffold `src/features/today`, `schedule`, `backup` folders

### Phase 1 — Core Swipe Loop (Week 2)

- [ ] `hour_rating` CRUD API
- [ ] `use-today-hours` hook (visible hours 0..now, merge ratings + schedule context)
- [ ] `hour-list` + `hour-list-row` with in-situ left/right swipe
- [ ] `hourly-swipe-modal` + `use-hourly-swipe-queue` (button-triggered, one card at a time)
- [ ] Day progress counter (`X / Y` where Y = elapsed hours today)
- [ ] Live clock tick: append new hour row when the hour changes
- [ ] Basic contribution grid (last 12 weeks; `worthCount` green scale)
- [ ] `hour-day-grid` — per hour gray / green / red

### Phase 2 — Schedule Planner (Week 3)

- [ ] `schedule_block` CRUD API (including required `color`)
- [ ] Week grid UI with block colors on cells
- [ ] Block editor + `block-color-picker` (preset swatches + custom picker)
- [ ] `block-color-presets.ts` defaults for Sleep, Workout, Study, etc.
- [ ] Colored `block-chip` on hour list rows and hourly swipe cards
- [ ] Midnight wrap-around blocks (sleep)

### Phase 3 — Backup (Week 4)

- [ ] Zod schemas for backup v1
- [ ] Export to JSON (share sheet via `expo-sharing` or file API)
- [ ] Import with validation + merge/replace dialog
- [ ] `migrate-backup.ts` stub for future versions

### Phase 4 — Polish (Week 5+)

- [ ] Past-day picker on Today tab
- [ ] Edit existing ratings
- [ ] **Today header parallax (F11)** — collapsing heatmap/title on hour-list scroll; Reduce Motion support
- [ ] Empty states, onboarding
- [ ] Haptics on swipe ( `expo-haptics` )
- [ ] Stats / streaks (P2)

---

## 11. Open Questions & Future Work

| #   | Question                                         | Default for v1                             |
| --- | ------------------------------------------------ | ------------------------------------------ |
| Q1  | Can users swipe the current hour before it ends? | **Resolved:** yes — current hour appears and is swipeable as soon as it starts |
| Q6  | List vs. swipe deck?                             | **Resolved:** list is primary (in-situ swipe); button opens hourly swipe modal |
| Q2  | Week starts Sunday or Monday?                    | Monday; stored in `profile.weekStartsOn`   |
| Q3  | Import merge vs. replace?                        | User chooses; default merge by `updatedAt` |
| Q4  | Sub-hour tracking?                               | No — v2+ if requested                      |
| Q5  | Cloud sync?                                      | No — local + JSON backup only in v1        |
| Q7  | Store times in UTC?                              | **Resolved:** UTC for audit instants only; `date`+`hour` stay local wall-clock with IANA |
| Q8  | i18n v1 locales?                                 | **Resolved:** `en` (fallback) + `es`; device locale detection; user override P2 |
| Q9  | RTL support?                                     | **Resolved:** LTR only in v1; use start/end layout where practical |
| Q10 | Week/month vs daily hour colors?                 | **Resolved:** week/month = gray + green 0–24 per **day**; daily **hour grid** = gray / green / red per **hour**; no red on week/month |
| Q11 | Overlapping schedule blocks?                     | **Resolved:** show all chips stacked |
| Q12 | Re-swipe to edit rating?                         | **Resolved:** Slice 3 (re-swipe updates rating) |
| Q13 | Import merge tie?                                | **Resolved:** existing wins |
| Q14 | Web SQLite v1?                                   | **Resolved:** mobile-first; web UI with documented limits |
| Q15 | E2E tooling v1?                                  | **Resolved:** manual checklist through Slice 3; Maestro by Slice 6 |
| Q16 | Build target?                                    | **Resolved:** dev build primary; Expo Go smoke only |

**Future features (post-v1)**

- Hour notes and tags
- Weekly email / notification reminders to rate hours
- Plan vs. actual diff view
- Widget showing today's worth ratio
- Apple Watch / quick-rate complication
- Optional encrypted cloud backup

---

## Appendix A — Glossary

| Term                  | Definition                                                    |
| --------------------- | ------------------------------------------------------------- |
| **Hour**              | One local wall-clock hour, index 0–23 in an IANA timezone     |
| **IANA timezone**     | e.g. `America/New_York` — defines local date/hour meaning (not UTC offset) |
| **UTC instant**       | `createdAt` / `updatedAt` — when a record was saved, always `…Z` ISO 8601 |
| **Elapsed hour**      | An hour that has already started today; visible and must be rated |
| **Hour list**         | Primary Today view: rows from 00:00 through current hour (today) or all 24 (past days) |
| **In-situ swipe**     | Rating an hour by swiping its list row left/right              |
| **Hourly swipe mode** | Optional modal via **Rate hours** button; one unrated hour card at a time |
| **Rating / Swipe**    | User judgment: worth (`true`) or not worth (`false`)          |
| **Block**             | Recurring planned activity on a weekday + hour range, with user-chosen color |
| **Block color**       | `#RRGGBB` hex set via color picker; shown on week grid and hour list chips   |
| **Contribution grid** | Week/month: one cell per **day** — gray (no swipes) → green 1–24 by `worthCount`; no red; 7 weekday rows × horizontal week columns |
| **Header parallax**   | P1 (F11): Today tab header/heatmap collapses with scroll so hour list gains space |
| **Daily hour grid**   | One cell per **hour** — gray (unrated), green (worth), red (not worth) |
| **Backup**            | Versioned JSON file containing profile, schedule, and ratings |
| **Locale**            | BCP 47 language tag (e.g. `en`, `es`) for UI translations       |

## Appendix B — Related Repo Conventions

- Route files in `src/app/`: default export, keep thin.
- Feature components: named exports (`export function HourSwipeCard`).
- Themed UI per `themed-components.mdc`.
- Feature layout per `feature-structure.mdc`.

---

_Document version: 1.2 · Last updated: 2026-06-12_
