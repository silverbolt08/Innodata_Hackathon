# Picasso Visual Task Factory

## Hackathon outcome

A reviewer can generate a business dashboard from a seed, give a vision model its image and a question, inspect the model's answer against independently computed evidence, and replay the experiment after a controlled change. A batch report shows which tasks and changes affected accuracy.

Use the root Picasso app as the proposed base. Its `src/types/index.ts` defines single-series chart configs, `src/data/scenarioPlan.ts` shows how the same charts can have different compositions, and `src/App.tsx` provides a place for a factory route. There is also a separate app under `V4.1/adaptive-dashboard`. The first milestone needs one renderer. The proposed scope assumes one developer, one accessible vision model, local execution, and a two-day working budget. The phase order also works with a different time budget.

## Reference experiment

Display two equal-sized regional revenue charts, one per quarter. For the first scenario, all regions have the same quarterly target of $100k. Print that target on both charts and label each bar in whole thousands of dollars. Ask “Which regions met or exceeded the revenue target in both quarters? List all that qualify, or answer none.”

| Region | Q1 ($k) | Q2 ($k) | Meets target in both |
| --- | ---: | ---: | --- |
| North | 104 | 102 | Yes |
| East | 98 | 108 | No |
| South | 112 | 100 | Yes |
| West | 101 | 95 | No |

The original answer is North and South. Swapping the Q1 and Q2 cards should preserve that set. Starting again from the original, change North Q2 from 102 to 99. The answer becomes South. East and West make it impossible to solve the task correctly by looking at only one quarter. South tests the inclusive threshold. Keep the evidence table in the reviewer view.

## Build phases

| Phase | Work | Exit check |
| --- | --- | --- |
| 1. Establish ground truth | Add a small TypeScript factory module for canonical rows, question templates and seeded generation. Record seed, generator version, task family and group ID. Write a separate verifier that evaluates the question against rows and emits the answer plus operands and comparisons. Start with the hand-worked fixture above. | Hand-checked examples pass for an exact target, no qualifying regions and several qualifying regions. Replaying a seed and generator version gives the same rows and question. |
| 2. Produce a readable image | Map the rows into Picasso chart configs. Add a fixed-size capture view with equal card sizes, explicit units, persistent value labels and locked axis bounds. Capture a PNG in a headless browser after fonts and charts settle, with animation disabled. Keep the question separate from the pixels and save the image hash. | A reviewer can solve the fixture from the exported PNG alone. Check the displayed labels against the source rows. Repeated captures in the pinned environment produce the same image. |
| 3. Score one real response | Run the vision provider from a local Node process. Supply only the PNG, question and answer-format instructions in a fresh request. Save model ID, settings, raw reply and parsed answer. Compare region sets independently of order and case. Reject unknown regions and ambiguous replies. Log provider errors separately and support retrying by task ID. | One command produces an image, a real response, an exact-match verdict and inspectable evidence. Replaying a stored response reproduces the verdict without another provider call. |
| 4. Generate controlled pairs | Derive both variants independently from the base. For the layout variant, swap only chart positions. For the data variant, change one revenue cell across the target and recompute the answer. Hold the question, axes, sizes, theme, region order and all other cells fixed. Include both gains and losses across seeds. | Automated checks reject a layout pair with changed data or an altered answer. They also reject a data pair with more than one changed cell or an unchanged correct answer. All three images are evaluated independently. |
| 5. Measure model behavior | Add exact-value lookup and one-quarter comparison questions as controls for the two-quarter reasoning task. Define each family’s answer type and parser. Shuffle evaluation order and vary qualifying regions across seeds. Begin with 10 seeds. An illustrative run has 30 two-quarter tasks (10 groups of three) and 20 base-image control questions, for 50 calls per model. | Report numerator and denominator for accuracy by family, both-correct layout pairs, and both-correct data-change pairs. Separately count unchanged wrong answers, changed wrong answers, malformed responses and provider failures. Export a machine-readable run manifest. |
| 6. Package the judging demo | Add a reviewer view with an image, question, raw answer, verdict and expandable row-level proof. Link the base and its two variants side by side. Let the judge pick a seed, run one task live and inspect a labeled saved batch. Include run instructions, a sample bundle and one observed limitation. | A second person can reproduce a saved case and explain why its score is correct. Rehearse a three-minute walkthrough, including a saved run for provider downtime. |

## Scoring and evidence

Report scored responses over attempted tasks alongside accuracy. Count malformed model replies as incorrect and disclose exhausted provider errors separately. For each pair metric, show the number of pairs with both requests completed over the number attempted. A pair passes only if both answers match their respective verified answers. Also report how often the model repeated its answer after a layout swap or changed it after a data edit. Those two behaviors alone do not establish correctness. Report the sample size in independent seed groups because variants share a base. Treat small-run differences as observations about this suite.

Each replay bundle should contain the versioned task, canonical rows, chart configuration, image, exact question, raw prediction, model metadata, verifier evidence and score. A batch manifest links bundles by seed, task family and variant. Reuse a saved prediction only for the same image, question, model and settings. A judge can inspect all of these artifacts. The provider request contains only the image and prompt.

## Time budget and cuts

- **Day one:** finish phases 1–3. Prioritize one real, auditable model call. An exported case bundle is enough to demonstrate it.
- **Day two, first half:** finish phase 4, then run the small evaluation in phase 5. Inspect an incorrect case, or expand the test set if the first run is uniformly correct. Preserve and report the original run.
- **Day two, second half:** finish phase 6 and rehearse. If time runs short, keep one model, one scenario and both pair types. Reduce the seed count and present the saved images and evidence directly.
- **After the hackathon:** run a second model on the identical manifest, add region-specific targets or another business domain, and broaden the seed set before drawing broader performance conclusions.

## What the judges can inspect

| Criterion | Demo evidence |
| --- | --- |
| Working implementation · 25% | Generate a fresh task, capture its image, call a model and show the score. |
| Accuracy and validation · 25% | Open the source rows and comparisons, including the exact-target case. Replay the verdict. |
| Meaningful variation · 20% | Show the same question under a layout swap and a single threshold crossing. Inspect both model responses and expected answers. |
| Originality and engineering · 15% | Show how Picasso turns one dataset into a controlled visual experiment and how a seed reproduces it. |
| Practical impact and clarity · 15% | Show whether an analyst could rely on the model to identify regions that met target, and which evidence supports that conclusion on the tested cases. |
