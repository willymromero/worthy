# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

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

### Changed

- `src/app/_layout.tsx` — migration → profile seed → timezone sync → i18n → tabs gate via `useAppDbReady`

- `docs/implementation-spec.md` — linked execution plan; clarified DB setup (migrations in `_layout.tsx`, thin `client.ts` for `db` export only)
