# Prototype Brief: Picasso Visual Task Factory

## One line

A test bench that generates business dashboards from a seed, asks a vision model a question about the image, and scores the reply against an answer computed independently from the data. Every score ships with its proof.

## Problem

Analysts are starting to ask vision models questions about charts and dashboards. When a model says "North and South met target", nobody can easily tell whether it read the chart or guessed. Existing chart benchmarks mostly use fixed, scraped images with hand-labelled answers. They can't show *why* a model failed, or whether it would hold up if the layout or one number changed.

## Who it's for

- **Teams deciding whether to trust a vision model** on internal dashboards: analytics, finance, operations.
- **Model evaluators and data-labelling teams** who need reproducible, auditable visual reasoning tasks instead of hand-labelled screenshots.
- **Model builders** who want targeted failure cases: reading values, combining charts, reacting to data changes.

## Solution

1. **Generate:** a seed produces regional revenue data, which is rendered as a two-chart dashboard with visible values, units and the target printed. The same seed always gives the same pixels.
2. **Ask:** the model receives only the PNG, the question and a one-line answer format. It never sees the data.
3. **Verify:** a separate verifier computes the answer and row-level evidence from the data.
4. **Vary:** two matched variants per seed:
   - **Layout swap:** the charts trade places, so the answer must stay the same.
   - **Data change:** exactly one value crosses the target, so the answer must change.
5. **Score:**
   - Correct, incorrect, malformed and unavailable replies are counted separately.
   - A pair passes only if both replies match their own verified answers.
   - Any saved run can be replayed and re-scored without calling the model.

## Reference case (seed 1)

"Which regions met or exceeded the revenue target in both quarters?" The target is $100k.

| Variant | Change | Verified answer |
| --- | --- | --- |
| Original | none | North, South |
| Layout swap | Q1 and Q2 charts swapped | North, South |
| Data change | North Q2: 102 → 99 | South |

East and West each miss one quarter, so reading one chart isn't enough. South sits exactly on target, which tests the inclusive threshold.

## What the prototype does today

- **Engine:** seeded task generation for three task families, with 5 tasks per seed: two-quarter reasoning in three variants, a value lookup and a quarter comparison.
- **Pair checks:** the system rejects any variant pair that doesn't change exactly what it should.
- **Images:** deterministic PNG rendering, with the SHA-256 hash recorded for every image.
- **Model runs:**
  - a Gemini vision runner with concurrency control, backoff on rate limits, and retry of only the failed calls;
  - replay that re-scores saved runs offline and detects tampered replies or images.
- **Reviewer web app:**
  - pick a seed and see the variants side by side, with the changed cell highlighted;
  - check the row-level evidence;
  - run the model live, or answer yourself in "Human check" mode;
  - browse saved runs with accuracy and pair metrics.
- **Testing:** 23 automated tests and a CLI for batch runs.
- **Demo assets:** a 2 min 50 s narrated demo video and two real sample runs in the repo.

## Evidence so far

Model: `gemini-3.8-flash`, 2026-12-06.

- 8 of 8 scored replies were correct, including seed 1 original ("North, South").
- 43 further calls were refused by the free-tier quota (20 requests per model per day). They are recorded as unavailable, not as mistakes.
- No matched pair has both replies scored yet. This is a gap in the evidence, not a result.

## Judging demo (3 minutes)

1. Open `/factory` at seed 1 and show the PNG and the question.
2. Expand the evidence and point out South at exactly 100.
3. Run the model, or show the saved reply and its Correct verdict.
4. Show the layout swap (same answer), then the data change (North Q2 102 → 99, answer South).
5. Open Saved runs and replay one.

The full script is in [demo-script.md](demo-script.md).

## Limitations

- **Narrow scope:** one domain (regional revenue), four regions, two quarters and a uniform target.
- **One renderer style and one provider so far.**
- **Small sample:** the first run says nothing yet about model accuracy in general.

## Next steps

1. Complete a full 10-seed batch on a paid key.
2. Run a second model on the identical seeds.
3. Add region-specific targets, more chart types and a second business domain.
4. Export task bundles as a labelled dataset.
