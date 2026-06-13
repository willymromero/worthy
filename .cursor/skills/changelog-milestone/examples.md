# Changelog milestone examples

## P01 — Foundation — Database

```markdown
### Added

- **P01 — Database**: `user_profile` and `hour_rating` Drizzle schema, SQLite migrations via `useMigrations`, default profile seed on first launch, Jest integration tests for CRUD and unique constraints
```

## P02 — Foundation — Platform

```markdown
### Added

- **P02 — Platform**: timezone utilities (`luxon`, IANA), i18n (`en` / `es`), `I18nProvider` — all UI strings translatable from first screen (F10)
```

## P04 — Today — Core Loop

```markdown
### Added

- **P04 — Today core loop (F1, F2b, F3, F3b)**: swipe hours worth / not worth, chronological hour list through current time, daily hour grid (gray / green / red), "Rate hours" modal queue, day progress counter
```

## P05b — Schedule — Planner

```markdown
### Added

- **P05b — Schedule (F4, F5)**: recurring weekly blocks with custom colors, schedule chips on Today hour rows; swiping always records actual usage, never auto-rated from plan
```

## P06 — Data — Backup

```markdown
### Added

- **P06 — Backup (F6)**: export / import versioned JSON backup v1, merge and replace modes on Schedule tab
```

## Breaking change

```markdown
### Changed

- **P05b**: new `schedule_block` table — existing installs migrate automatically on launch; no user action required
```

```markdown
### Changed

- **BREAKING — P06**: backup v1 requires `timezone` on every rating; backups from pre-0.3.0 builds are not supported
```

## Mid-plan fix

```markdown
### Fixed

- Duplicate hour ratings rejected at DB level instead of silent overwrite (P01)
```
