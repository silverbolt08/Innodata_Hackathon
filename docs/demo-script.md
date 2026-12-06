# Visual Task Factory: 3-minute judging demo

## Before the judges arrive (T-15 min)

1. In `.env.local`, set `FACTORY_GEMINI_API_KEY` and, optionally, `FACTORY_MODEL`. Don't show this file on screen.
2. Run `npm test` and `npm run build`. Both must pass.
3. Record a saved batch to use as a fallback:
   ```bash
   npm run factory:run -- --seed 1 --count 10 --concurrency 5
   ```
   Note the printed run ID. If it reports provider errors, run `npm run factory:run -- --retry <runId>`, or rerun later. Check that `/factory/runs` lists a run with scored records, not only provider errors.
4. Start `npm run dev`. Open two tabs:
   - `http://localhost:5173/factory?seed=1&index=0`
   - `http://localhost:5173/factory/runs?run=<runId>`
5. Rehearse once with a stopwatch.

## Walkthrough

| Time | Rubric | Do | Say |
| --- | --- | --- | --- |
| 0:00–0:20 | Originality 15% | On `/factory`, point at **Experiment seed #1**. | "One seed generates canonical rows. Picasso renders them as a fixed-size dashboard. A separate verifier computes the answer from the rows. The same seed always produces the same rows, question and PNG bytes." |
| 0:20–0:45 | Working implementation 25% | Click **PNG** above the image to open it full size, then come back. | "This PNG is exactly what the model receives: two quarter cards, the $100k target on both, labeled values and a locked 0–120 axis. The question is not in the image." |
| 0:45–1:10 | Accuracy & validation 25% | Expand **Verifier evidence**. Point at the rows. | "North 104/102, East 98/108, South 112/100, West 101/95. East and West pass only one quarter each, so one chart isn't enough. South is exactly 100, which tests the inclusive threshold. Verified answer: North, South." |
| 1:10–1:35 | Working implementation 25% | Leave **Vision model** selected. Click **Run vision model**. | "The request contains only the PNG, the question and one format line. The reply is parsed as a set of regions and compared exactly. Order and case don't matter, and unknown or ambiguous text counts as malformed." Read out the verdict, the raw reply and the model. |
| 1:35–1:55 | Meaningful variation 20% | Click the **Layout swap** thumbnail, then **Run vision model**. | "Same data, with the Q2 card now on the left. The verified answer is still North, South. The pair passes only if both answers are correct." |
| 1:55–2:20 | Meaningful variation 20% | Click **Data change**, expand **Verifier evidence**, then **Run vision model**. | "One cell changed: North Q2 102 → 99. Everything else is held fixed. North now fails Q2, so the answer becomes South. The model has to notice a 3k change at the threshold." |
| 2:20–2:50 | Accuracy & validation 25% · Impact 15% | Click **Saved runs**. Pick the prepared batch. Show **Accuracy by task family** and **Matched pairs**. Choose a record in **Inspect a saved response**. Click **Replay saved run**. | "50 calls over 10 independent seed groups. Malformed replies count as misses. Provider errors are counted separately, not as model mistakes. Replay rechecks the image hash, recomputes the evidence and re-scores the stored reply without calling the model. An analyst can see exactly which cases support trusting the model and which don't." |
| 2:50–3:00 | Impact 15% | Stay on the runs page. | "Limitation: this is one domain, four regions and one uniform target. These numbers describe this suite, not the model in general. Next steps: per-region targets, more seeds and a second model on the same manifest." |

## Fallback: provider down or slow

Prepared runs on this machine (2026-12-06): `93443577-0a2e-4654-be2b-a0de821924a9` (seed 1 original, correct) and `6ee252f9-9c7a-437a-827a-fe826e236e2d` (10 seeds, 7/7 scored replies correct, 43 free-tier quota errors). If no complete batch exists by judging time, show `6ee252f9…`, point at the **Provider errors** count as proof that outages aren't scored as mistakes, and use **Human check** to demonstrate the layout and data pairs. A live call takes about two minutes, so start it before you begin talking.

If **Run vision model** shows **Model run failed**, or takes more than about 10 seconds:

1. Say: "The provider is unavailable. That's recorded as a provider error, not a wrong answer." If shown, click **Inspect saved run** to prove the error is counted separately.
2. Click **Human check**. Type `north, south` and click **Check my answer**. It shows Correct. Switch to **Data change**, type `North, South` and click **Check my answer**. It shows Incorrect against the verified answer South. This demonstrates the same scorer the model uses.
3. Click **Saved runs**, open the prepared batch and continue from step 2:20 using the saved model replies and **Replay saved run**.

If the dev server itself fails, run this in a terminal:

```bash
npm run factory:run -- --replay <runId>
```

It prints the replayed report from the saved bundle, with no network needed.
