# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- **P04b — Swipe commit flash**: rating color no longer fades through neutral background when releasing a committed swipe

### Added

- **P06 — Backup (F6)**: export / import versioned JSON backup v1 with merge and replace modes on the Options tab
- **Today — Hour dayscape cards**: each hour swipe card shows its own sky scene (sun/moon arc, mountain right, pine by the hour) progressing through the day; rating tints overlay the scene
- **P04b — Swipe tint interpolation (F1)**: hour cards morph smoothly from current rest tint toward worth/not-worth while dragging; commit snap preserved on release
- **P09 — Visual redesign**: cream/pastel light theme and warm charcoal dark theme, Plus Jakarta Sans typography, terracotta accents, large card radii, floating dark tab dock

### Changed

- **P06 — Backup infrastructure**: `expo-sharing`, `expo-document-picker`, and `expo-file-system/legacy` for mobile export/import; Maestro E2E scaffold under `e2e/`
- **P04b — Swipe feedback**: drag tint interpolates from current rating color (not neutral base); stronger blend cap (0.55)
- **P09 — UI polish**: Today rate CTA, hour cards, contribution grid, schedule week grid, block editor, and tab bar restyled to soft neo-brutal pastel language
- `docs/execution-plan.md` — grouped build plans (P01–P07) with plan management workflow
- `docs/product-plan.md` — product specification (features, data model, architecture)
- `docs/implementation-spec.md` — slice requirements, acceptance criteria, and test strategy
- `changelog.md` — this file
- Drizzle ORM + `expo-sqlite` persistence layer
- `db/schema.ts` — `user_profile` and `hour_rating` tables
- Initial SQLite migration (`drizzle/0000_initial.sql`)
- `useMigrations` in `src/app/_layout.tsx` (Drizzle Expo pattern)
- `babel-plugin-inline-import` for bundling `.sql` migration files
- **P01 — Database**: Drizzle typed client (`src/common/db/client.ts`), profile seed on first launch (`ensureProfile`), hour validation (Zod), Jest test harness with unit and integration tests
- **P02 — Platform**: Luxon timezone/date utilities, profile timezone sync on launch, i18next with en/es locales, `I18nProvider` in app init gate
- **P03 — App Shell**: two-tab navigation (Today / Schedule), themed placeholder screens, locale-formatted date on Today tab
- **P04 — Today core loop**: hour list (00:00 → now), swipe left/right ratings with persistence, daily hour grid, progress counter, hourly swipe modal
- **P05a — Today heatmap**: 12-week contribution grid (gray → green by worth hours; no red)
- **P05b — Schedule planner**: `schedule_block` CRUD, weekly grid + color picker on Schedule tab, block chips on Today hour rows (F4, F5)
- Unit tests for `ScreenContentColumn`, `getScrollIndicatorStyle`, and `findFirstUnratedHourIndex` (Today scroll layout)
- **P08 — System dark mode**: device-driven light/dark across all primary surfaces; `ThemedTextInput`, `resolveColorScheme`, status bar and navigation theme sync

### Changed

- **Contribution grid UX (P05c)**: adaptive 1–12 week window, full-width scaled cells, week-strip mode for new users; `HourDayGrid` removed from Today header
- **Today scroll layout**: vertical scroll indicator sits at screen edge; content padding moved into `ScreenContentColumn` wrapper
- `schedule_block` Drizzle migration (`drizzle/0001_unknown_tomas.sql`); integration test helper applies all migrations
- **Swipe feedback**: hour cards fade green/red while dragging to preview worth/not-worth direction (P04a)
- `src/app/_layout.tsx` — migration → profile seed → timezone sync → i18n → tabs gate via `useAppDbReady`; `GestureHandlerRootView` for swipe gestures
- `src/app/explore.tsx` → `src/app/schedule.tsx`; tab labels via i18n (`tabs.today`, `tabs.schedule`)

- `docs/implementation-spec.md` — linked execution plan; clarified DB setup (migrations in `_layout.tsx`, thin `client.ts` for `db` export only)
