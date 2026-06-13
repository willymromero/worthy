---
name: changelog-milestone
description: Adds and maintains milestone entries in changelog.md using Keep a Changelog 1.1.0. Use when a plan or feature is marked done, before a tagged release, when the user mentions changelog or milestones, or when finishing work tracked in docs/execution-plan.md.
---

# Changelog Milestone

Record completed work in [changelog.md](../../../changelog.md) at the repo root. Format: [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/).

## When to update

| Trigger | Action |
| ------- | ------ |
| Execution **plan** reaches `done` (P01–P07) | Add milestone bullets under `[Unreleased]` |
| **Feature** AC all pass (F1–F10) | Same — one grouped entry per plan/feature |
| Notable bug fix mid-plan | Add under `### Fixed` immediately |
| **Tagged release** | Move `[Unreleased]` → `## [x.y.z] - YYYY-MM-DD`; leave `[Unreleased]` empty |

Plans and features map in [docs/execution-plan.md](../../../docs/execution-plan.md) and [docs/implementation-spec.md](../../../docs/implementation-spec.md).

## Key aspects every milestone entry must cover

Write for **humans** (users and contributors), not commit logs.

1. **What shipped** — user-visible capability or notable infra (one line, plain language)
2. **Plan / feature ID** — prefix when helpful: `P04 — Today core loop` or `F3 — Hour list`
3. **Correct category** — `Added` | `Changed` | `Deprecated` | `Removed` | `Fixed` | `Security`
4. **Breaking or migration notes** — call out DB migrations, backup format, or behavior breaks in the same bullet or a follow-up `### Changed` item
5. **No noise** — skip refactors, typos, internal renames unless they affect consumers

## Entry format

```markdown
### Added

- **P04 — Today core loop**: hour list (00:00 → now), swipe left/right ratings, daily hour grid, hourly swipe modal
```

Infrastructure example:

```markdown
### Added

- **P01 — Database**: Drizzle schema (`user_profile`, `hour_rating`), SQLite migrations on app launch, profile seed on first run
```

Fix example:

```markdown
### Fixed

- Hour ratings no longer lost when app restarts after background kill (P04)
```

## Workflow

1. Confirm milestone is **done** — plan status `done` and/or all linked AC checked in implementation spec
2. Read `changelog.md` `[Unreleased]` — avoid duplicate bullets
3. Add entries under the right `###` heading (create heading only if it has content)
4. Keep bullets reverse-chronological within a session (newest at bottom of section is fine)
5. If releasing: add version section at top (below `[Unreleased]`), use ISO date `YYYY-MM-DD`, move all unreleased items

## Release cut (tagged version)

```markdown
## [Unreleased]

## [0.2.0] - 2026-06-15

### Added

- (moved items from Unreleased)
```

Do not delete history. Do not dump raw git logs.

## Do not log

- Per-commit messages or PR titles pasted verbatim
- Empty sections (`### Removed` with no items)
- Implementation detail with no user or contributor impact

## Examples

See [examples.md](examples.md) for plan-by-plan samples.
