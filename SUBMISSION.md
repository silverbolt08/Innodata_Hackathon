# Picasso Visual Task Factory — Hackathon Submission

## What it is

A factory that generates business dashboards from a seed, asks a vision model a question about the rendered PNG, and scores the reply against an answer computed independently from the underlying data. Every score ships with the rows and comparisons behind it, so a reviewer can check it by hand. Matched pairs test what changes accuracy: a **layout swap** (the two quarter charts trade places, the answer must stay the same) and a **data change** (one value crosses the target, the answer must change).

It builds on Picasso, an app that turns business questions into structured dashboards.

## Reference experiment (seed 1)

"Which regions met or exceeded the revenue target in both quarters?" Target $100k.

| Region | Q1 ($k) | Q2 ($k) | Both quarters |
| --- | ---: | ---: | --- |
| North | 104 | 102 | Yes |
| East | 98 | 108 | No |
| South | 112 | 100 | Yes (exactly on target) |
| West | 101 | 95 | No |

Original: **North, South**. Layout swap: **North, South**. Data change (North Q2 102 → 99): **South**.

East and West each pass in only one quarter, so the task can't be solved from one chart. South tests the inclusive threshold.

## How it works

1. **Seeded generation** (`src/factory/engine.ts`): a 32-bit PRNG makes each seed replay identically. Each seed yields 5 tasks: original, layout swap, data change, a value-lookup control and a quarter-comparison control.
2. **Pair checks** (`src/factory/pairs.ts`): every suite is rejected unless the layout variant has identical data and answer, and the data variant changes exactly one cell, crosses the target and changes the answer.
3. **Independent verifier** (`src/factory/verifier.ts`): it computes the answer and the evidence from the rows, never from the image. A strict parser treats an ambiguous reply as malformed.
4. **Deterministic PNG** (`src/factory/image.ts`): one SVG is rendered by resvg with embedded fonts, with fixed axes, value labels and the printed target. The same inputs give the same bytes, and the image hash is recorded.
5. **Provider call** (`scripts/factory-runs.mjs`): the request holds only the PNG, the question and one formatting line. Rate-limit and overload errors are retried with backoff.
6. **Scoring and report**: wrong, malformed and unavailable replies are counted separately. A pair passes only if both members match their *own* verified answers. Sample size is reported in independent seed groups.
7. **Replay** (`--replay <runId>`): checks each image hash, recomputes the evidence and re-scores the stored reply without calling the model. Any tampering is detected.
8. **Reviewer UI** (`/factory`, `/factory/runs`):
   - pick a seed and see the three variants side by side;
   - the changed cell is highlighted, with row-level evidence;
   - run the model live, or use "Human check";
   - inspect saved runs and replay them.

## Results so far (honest)

Model: `gemini-3.8-flash`, free-tier key, 2026-12-06.

| Run | Scored | Correct | Provider errors |
| --- | ---: | ---: | ---: |
| Seed 1 original | 1 | 1 | 0 |
| Seeds 1–10, all 5 cases (50 calls) | 7 | 7 | 43 |

All 8 scored replies were correct. The 43 provider errors are free-tier quota refusals (20 requests per model per day). They are counted as unavailable, not as wrong answers, so this run has no completed matched pair yet. Both runs are in `artifacts/sample-runs/` and replay offline.

## Run it

```bash
npm install
cp .env.example .env.local        # set FACTORY_GEMINI_API_KEY
npm run dev                       # http://localhost:5173/factory
npm run factory:run -- --seed 1 --count 10 --concurrency 5
npm run factory:run -- --replay <runId>
npm test                          # 23 tests
npm run build
```

`--retry <runId>` re-runs only the provider errors of a saved run into a new run. The judging walkthrough is in `docs/demo-script.md`, and full details are in `README.md`.

## Limitations

- **One domain:** regional revenue with four regions, two quarters and a uniform $100k target.
- **One renderer style and one provider.**
- **Small sample:** results describe this suite only, not chart-reading ability in general.
- **Provider limits:** the free-tier quota and about 2 minutes per vision call limited how many replies could be scored.

## Next steps

- Run a complete batch with billing enabled.
- Run a second model on the identical seeds.
- Add region-specific targets and a second business domain.
