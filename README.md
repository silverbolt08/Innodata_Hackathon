# Picasso Visual Task Factory

The factory turns a numeric seed into a controlled visual reasoning experiment. Each seed produces canonical revenue rows for four regions across two quarters. Picasso renders those rows as a deterministic two-card dashboard PNG. A vision model receives only that PNG and a question. A separate verifier computes the correct answer from the rows and records row-level evidence, so every model reply is scored against the data rather than against another model. Each seed also yields two matched variants. The layout variant swaps the quarter cards and must keep the same answer. The data variant moves one cell across the target and must change the answer. Every run is saved as a replayable bundle.

## Demo video

[`video/picasso-visual-task-factory-demo.mp4`](video/picasso-visual-task-factory-demo.mp4): 2 min 50 s, 1080p, with AI narration. It walks through generating, asking, verifying, the two matched pairs, scoring and the first live results. The slides are rendered from real factory output (seed 1 dashboards, verifier evidence, the saved runs). Narration is Gemini TTS (`video/narration.json`, `video/tts.mjs`).

Rebuild it: `node --experimental-strip-types video/scenes.mjs`, then `FFMPEG=<path to ffmpeg> node video/build.mjs`.

## Reference experiment (seed 1)

Target: $100k per region per quarter. Question: "Which regions met or exceeded the revenue target in both quarters? List all that qualify, or answer none."

| Region | Q1 ($k) | Q2 ($k) | Meets target in both |
| --- | ---: | ---: | --- |
| North | 104 | 102 | Yes |
| East | 98 | 108 | No |
| South | 112 | 100 | Yes (exactly on target) |
| West | 101 | 95 | No |

- **Original:** North, South.
- **Layout swap** (Q2 card shown first, same data): North, South.
- **Data change** (North Q2 102 → 99): South.

East and West each pass in only one quarter, so the task can't be solved by reading one chart. South checks that the threshold is inclusive.

## Quick start

```bash
npm install
cp .env.example .env.local     # then set FACTORY_GEMINI_API_KEY
npm run dev                    # http://localhost:5173
```

- `FACTORY_GEMINI_API_KEY` is the only key the factory reads. It ignores the older `VITE_GOOGLE_API_KEY` and `GEMINI_API_KEY` variables on purpose, so an old Picasso key is never used by accident.
- `FACTORY_MODEL` is optional and defaults to `gemini-3.8-flash`.
- The key is used only by the local Node server. It is never sent to the browser.

Open:

- **`/factory`**: reviewer. Pick a seed, view the PNG and its three matched variants (Original, Layout swap, Data change), plus two controls (Value lookup, Quarter comparison). Run the vision model or switch to **Human check** to score your own answer. Expand **Verifier evidence** to see the rows and comparisons. The page accepts `?seed=N&index=0..4` in the URL.
- **`/factory/runs`**: saved runs. View accuracy by family and matched-pair metrics, inspect each record (image, raw reply, parsed answer, verified answer, evidence and prompt), download the manifest and click **Replay saved run**.

Without a key, the reviewer, Human check and saved runs still work. Only live model calls are unavailable.

## Batch CLI

```bash
npm run factory:run -- --seed 1 --count 10 --concurrency 5   # seeds 1..10, all 5 tasks each = 50 calls, 5 in flight
npm run factory:run -- --seed 1 --count 10 --index 0  # only one case per seed (0..4)
npm run factory:run -- --replay <runId>               # re-score a saved run, no provider call
npm run factory:run -- --retry <runId>                # re-run only provider_error records into a new run
```

Each request is fresh and independent, so `--concurrency` (1–10, default 1) only changes wall time; records stay in task order. `gemini-3.8-flash` can take about two minutes per vision call, so requests time out after 180 s.

Case indexes: `0` original, `1` layout swap, `2` data change, `3` value lookup, `4` quarter comparison. `--count` is the number of consecutive seed groups (1–100). The run order is shuffled deterministically by a hash of the task ID. The CLI prints the run ID and report. It exits with code 1 if any provider error occurred.

## Local API (dev and preview server only)

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/factory/image?seed=N&index=I` | Render the task PNG |
| POST | `/api/factory/evaluate` `{ "seed": N, "index": I }` | Run one live model call. The result is saved as a one-record run. Returns 502 on a provider error |
| GET | `/api/factory/runs` | List saved runs |
| GET | `/api/factory/runs/:id` | Full manifest |
| GET | `/api/factory/runs/:id/replay` | Re-verify and re-score a saved run |
| GET | `/api/factory/runs/:id/<sha256>.png` | Saved image |

POST requests must come from `localhost`, `127.0.0.1` or `[::1]`, from the same origin and with a JSON body. The server also proxies the existing Picasso text features through `/api/picasso/...` with the same factory key.

## Scoring

- **Exact set match.** A region answer must contain exactly the verified regions. Order and case are ignored. `none` is a valid answer.
- **Malformed replies count as incorrect.** Unknown region names, extra text or ambiguous lists are reported separately as `malformed`. Lookups must be digits only. Comparisons must be one of the two named regions.
- **Provider errors are not scored.** Failed calls, blocked replies and empty replies are counted as `providerErrors`. They are excluded from the correct / scored figure and are never counted as model mistakes.
- **Pairs.** A layout or data pair passes only if the original and the variant each match their own verified answer. The report also counts repeated and changed answers between the two. These are reported for context and do not prove correctness on their own.
- **Sample size** is reported in independent seed groups, because all variants in a group share a base.

## What the model sees

One fresh request containing:

1. The PNG
2. The question
3. One format line, for example `Return only comma-separated region names, or none.`

Settings: `temperature: 0`. The request has no rows, evidence, task ID or previous answers. `tests/runs.test.mjs` checks this.

## Replay bundle

Each run is saved in `artifacts/factory-runs/<runId>/`. This folder is git-ignored.

- `manifest.json`: schema version, run ID, start time, model, planned and finished counts, and the report. It has one record per task:
  - versioned task: seed, group ID, family, variant, canonical rows and question
  - chart configs and dashboard spec
  - image SHA-256
  - exact prompt
  - model, model version and settings
  - raw reply, parsed answer and status
  - verified answer and evidence
  - provider error, if any
- `<sha256>.png`: the exact image sent to the model.

The manifest is written atomically after every task, so an interrupted run stays readable. Replay checks each image hash and recomputes the verifier answer and evidence. It then re-scores the stored raw reply. Any difference is reported as an error.

## Tests and build

```bash
npm test         # node --test: engine, verifier, image determinism, run scoring
npm run build    # tsc -b && vite build
npm run preview  # serves the build with the same local API
```

## Factory files

```
src/factory/types.ts       Task and row types
src/factory/engine.ts      Seeded generator (Mulberry32), seed-1 fixture, matched variants, controls
src/factory/verifier.ts    Independent answer + evidence, reply parser, scoring
src/factory/image.ts       Chart configs and fixed-size SVG dashboard (locked 0–120 axis, labels, target line)
scripts/factory-image.mjs  SVG → PNG with resvg and bundled Vera fonts (no system fonts)
scripts/factory-runs.mjs   Provider call, run execution, manifest, summary, replay
scripts/factory-api.mjs    Local API middleware (wired in vite.config.ts)
scripts/factory-cli.mjs    Batch CLI
src/pages/FactoryPage.tsx, FactoryRunsPage.tsx   Reviewer and saved-run UI
tests/*.test.mjs           Node test suites
```

## Sample bundle

`artifacts/sample-runs/` holds two real runs copied out of the git-ignored `artifacts/factory-runs/` (manifest plus every PNG). Replay them offline without a key:

```js
// node --experimental-strip-types
const { replayRun } = await import('./scripts/factory-runs.mjs')
await replayRun('6ee252f9-9c7a-437a-827a-fe826e236e2d', 'artifacts/sample-runs')
```

| Run | Model | Scored | Correct | Provider errors |
| --- | --- | ---: | ---: | ---: |
| `93443577…` seed 1 original | gemini-3.8-flash | 1 | 1 ("North, South") | 0 |
| `6ee252f9…` seeds 1–10, all 5 cases (retry of `666c50c4…`) | gemini-3.8-flash | 7 | 7 | 43 |

The 43 provider errors are free-tier quota refusals, not model answers, so this run has no completed matched pair. That's a gap in the evidence, not a result.

## Limitations

The suite covers a single business domain: regional revenue with four fixed regions, two quarters and one uniform $100k target shown on both charts. It uses one renderer style and one model provider. Results from a few dozen seeds describe this suite only. They are not general claims about model chart-reading ability. Region-specific targets, other domains, more seeds and a second model would be needed before drawing broader conclusions.

Observed on 2026-12-06 with a free-tier key: `gemini-2.5-flash` is closed to new users (404), `gemini-3.8-flash` took about two minutes per vision call, and the free tier allows 20 requests per model per day. A full 50-call batch therefore needs billing enabled, or several days of `--retry`. Seven of seven scored replies were correct, which is too few to separate the models' reading of layout from their reading of data.
