# Maestro E2E tests

Requires [Maestro CLI](https://maestro.mobile.dev/docs/getting-started/installation).

```bash
maestro test e2e/
```

**E2E-5 (backup round-trip):** manual fallback until dev build + Maestro are configured:

1. Rate at least one hour on Today
2. Options → Export backup → save/share JSON
3. Options → Clear all data
4. Options → Import backup → Replace all → pick file
5. Today → confirm ratings and heatmap reflect imported data
