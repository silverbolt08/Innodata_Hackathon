# Picasso Visual Task Factory

This file is the shared progress tracker. Update the status, verification evidence and next action when a workstream changes hands. Work in the root Picasso app. The sibling V4.1 app is a separate checkout of the product.

## Current build

| Workstream | Owner | Status |
| --- | --- | --- |
| Seeded tasks, matched variants and independent scoring | Engine agent | Done: `checkPairs` runs inside `generateSuite`; parser tolerates trailing period/quotes |
| Deterministic PNG creation and capture checks | Rendering agent | Done |
| Interactive case reviewer and evidence | Reviewer UI agent | Done: pair panel, changed-cell highlight, "Run all three" saves one grouped run |
| Provider, batch runner, replay, integration and tests | Integration lead | Live calls work; **blocked by free-tier quota** (20 requests/day/model) |

## Credential

The factory uses only `FACTORY_GEMINI_API_KEY` (optional `FACTORY_MODEL`, default `gemini-3.8-flash`) from `.env.local`. The old `VITE_GOOGLE_API_KEY` / `GEMINI_API_KEY` are ignored on purpose (user will supply a new key). See `.env.example`.

## Acceptance

- Verify seed 1 by hand. North and South meet the target in both quarters. Moving panels preserves that answer. Lowering North Q2 to 99 leaves South.
- Score each fresh provider response against canonical rows. Keep the model request limited to the PNG, question and formatting instructions.
- Count wrong, malformed and unavailable replies distinctly. Check matched pairs against both verified answers.
- Run the tests, build the app, and check the reviewer, saved runs and PNG endpoints. Record actual results here.

## Verification evidence (2026-12-06)

- `npm test`: 23 tests, 23 pass (engine, pairs, parser, image, runs, offline run+replay+tamper e2e, retry, concurrency, provider backoff).
- `npm run build`: passes with no warnings. Routes and the langchain pipeline load lazily; `chunkSizeWarningLimit` is 600 kB for the home page's ~520 kB chart/motion chunk.
- `npx eslint src/pages src/App.tsx scripts`: clean.
- Browser (dev server): `/factory?seed=1&index=2` shows answers North, South / North, South / South, and "North Q2: 102 → 99, crosses $100k target" with the cell highlighted in evidence. "Run all three" without a key shows "Unavailable · not scored" for every variant and saves one 3-record run (pairs attempted 1, providerErrors 3). Replay reproduced the stored report. `/api/factory/image` and the saved-run PNG return 200 image/png; a bad index returns 400.
- Saved runs present: two old-key provider-error runs; `93443577` (seed 1 original, gemini-3.8-flash, correct "North, South"); `666c50c4` (10 seeds, 50/50 provider errors: 503 then 429 burst); `6ee252f9` (retry of 666c50c4: 7/7 scored replies correct, 43 provider errors). Replay of 6ee252f9 reproduces its report.
- Live provider facts (2026-12-06): `gemini-2.5-flash` returns 404 for new users. `gemini-3.8-flash` answers but takes ~2 min per vision call (timeout raised to 180 s). The key is free tier: `GenerateRequestsPerDayPerProjectPerModel-FreeTier limit=20` for gemini-3.8-flash, exhausted for today. `gemini-3.5-flash-lite` still answers.
- Runner changes: `--concurrency N` (records kept in task order), transient 429/500/503 retried up to 4 attempts honouring `retryDelay`. "Run all three" in the reviewer evaluates its three cases in parallel. `npm test`: 23/23 pass.
- Sample bundle: `artifacts/sample-runs/` (not git-ignored) holds `93443577` and `6ee252f9`; both replay offline from there. README records the sample table and the observed provider limitation; demo script fallback names both runs.
- Model testing paused at the user's request (2026-12-06); no further provider calls made after the quota finding.

## Next action

1. Choose: enable billing on the key's project, run a smaller complete batch on another model, or wait for the daily reset and `--retry 6ee252f9-9c7a-437a-827a-fe826e236e2d`.
2. Record the complete batch report here.
3. Rehearse `docs/demo-script.md`.

The [phased roadmap](docs/superpowers/plans/2026-12-06-visual-task-factory.md) contains the acceptance criteria and judging demo.
