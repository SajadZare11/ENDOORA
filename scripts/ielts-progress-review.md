# IELTS readiness, practice and evaluation

## Learner experience

The complete mock page shows reviewed scores, a target selector stored in the current browser for each account, linked skill histories and a recommended drill. Results show the four bands together and keep missing reviews visibly pending. A learner can reopen the original Listening segments while reviewing. A withdrawn paper keeps its private score receipt without republishing the questions.

The readiness calculation is a local practice heuristic. It separates General Training and Academic, uses the latest attempt for each distinct test in the last 90 days and keeps at most five. A retake still waiting for review replaces the older entry for that paper. The overall estimate requires at least three reviewed attempts with both Writing tasks, three recordings and some answers in each objective skill. It uses the median of the reported overall bands rounded to a half band. The displayed range and target count describe those attempts. No model infers an official pass probability. Missing scores never become zeroes.

The practice planner separately groups mistakes by question type and skill for submitted single-skill papers in the current browser. A type must recur on at least two distinct papers. Blank answers are excluded from the pattern calculation and remain available in the mistake notebook. The most recent submission replaces earlier submissions even when an older report was restored from the account. Focused review uses the existing spaced review schedule.

## Evidence behind practice estimates

Speaking checks each transcript against its question and the other two responses. It flags exact runs of at least eight words if together they cover at least 12 words and at least half of a response. Matching words count once, even for overlapping runs. This is a conservative coaching rule. A flag asks for a transcript review and makes no finding about intent.

Pronunciation uses a phone-count-weighted mean of the three signed scores, calculated in decimal so exact thresholds stay in the right band. The aligner's bottom bucket returns 4.5 for every input below 38. For that bucket the coach withholds pronunciation and the combined Speaking band. It retains language feedback and the acoustic evidence. This rule cannot correct systematic overestimation of weaker speech. On the stored read-sentence measurements, 0 of 201 development sentences and 1 of 183 test sentences scored below 38. No observation was removed from the reported benchmark.

For a scored attempt, the coach recalculates pronunciation with each of the three recordings omitted in turn. A spread of one band or more triggers a warning. The two-recording comparisons describe sensitivity to recording selection. They do not estimate examiner disagreement. All three recordings still contribute to the displayed estimate.

Writing and Speaking report missing advanced grammar or semantic checks. The UI warns when a pass was unavailable and suppresses comparisons with full-model results. Rehearsals with a virtual microphone and simulated API responses cover these display states. The local model check separately processes technical clips through Django. None of these exercises establishes examiner equivalence.

The latest Windows model run used the repository's Python environment with local weights and offline Hugging Face settings. Run `python scripts/check-ielts-local-models.py <audit-directory>` in that environment with the existing private `full` and `source` folders. Transcript matches were 97%, 100% and 99% for 181, 194 and 300 aligned phones. Combined scoring, copied-question rejection, a mismatched transcript, and the Writing letter and essay passed. The checks require both grammar and semantic analysis. Transformers reported different weights for the shared embedding and output layer and left them untied. Docker Desktop was paused, so this run did not replace the container image.

## Additional acoustic comparison

This comparison uses the same [SpeechOcean762](https://www.openslr.org/101/) release by Zhang and colleagues under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It remeasures 201 development sentences and holds out ranks 8 through 10 by utterance ID hash for the 61 adult test speakers. These 183 sentences have not appeared in the earlier comparisons. Speakers repeat across studies, with no speaker overlap between training and evaluation. The aligner uses en-US, reference text and the project's quantized ONNX weights. Both methods receive the same Windows inference results. Acoustic values can differ slightly from earlier Linux runs.

The sentence candidate learns a correction to the current estimate from confidence, mean negative log probability, relative edit distance between observed and expected sound sequences, pairs of adjacent weak sounds, very low confidence frequency, competing phone probability and alignment margin. Coefficients are sign-constrained with a fixed ridge penalty. The correction is capped at eight points in either direction. Development predictions exclude one speaker at a time. Adoption requires lower mean absolute error in both groups, no increase in absolute bias, no loss in the count within ten points, better error and absolute bias below a human score of 60, and a paired 95% interval below zero on the reserved sentences.

For word suggestions the [corpus rubric](https://github.com/jimbozhang/speechocean762#word-level) places errors and omissions in the 0–6 range. Scores above that range can include accented pronunciation. The comparison counts a replay suggestion as a hit if the word rating is at most six. It uses only exact word-sequence matches, drops the first and last word as a proxy for the clip-edge guard and keeps up to five candidates per sentence in ascending order of mean sound score. It searches for minimum and mean phone-score thresholds on development sentences only. Among settings retaining at least 85% of baseline hits, it maximizes precision. A rollout requires at least 85% retention and a positive lower bound on the paired change in precision on the reserved set. Both intervals use 5,000 paired speaker resamples. Neither test measures IELTS interview accuracy.

**Decision.** Keep the sentence score. On the reserved set the correction lowered mean absolute error from 10.299 to 10.211 and reduced overestimation for 28 lower-rated recordings from 20.154 to 16.639 points. However, the 95% interval for the mean absolute error change was −0.526 to +0.346. Bias worsened from −0.743 to −1.352 and the count within ten fell from 106 to 102.

For en-US, prioritize replay suggestions when a word has a phone score below 10 and a mean score of at most 85. This selection retained 77 of 89 baseline hits on 943 interior words. We then ran all 183 held-out recordings again through the application's actual 80 ms edge filter and replay selector. That second pass checks the implementation on the same audio.

| Selection with actual timestamps | Suggested | Rated 0–6 | Rated 7–10 | Share rated 0–6 |
| --- | ---: | ---: | ---: | ---: |
| Previous | 619 | 105 | 514 | 17.0% |
| Priority | 364 | 96 | 268 | 26.4% |
| Additional optional | 264 | 17 | 247 | 6.4% |

Of 1,293 eligible words, 131 were rated 0–6. The 95% paired interval for improvement in precision was 5.8 to 12.9 percentage points. The optional group preserves all prior suggestions displaced from the priority group. The majority of priority suggestions still concern words rated 7 or above. Treat them as listening prompts. This study evaluated single sentences with reference text, without automatic speech recognition or long-recording segmentation. The result does not establish performance for spontaneous speech, Persian speakers or a British reference. The British selector stays unchanged.

Run this comparison directly from stored numeric data with NumPy.

```powershell
python scripts/check-ielts-acoustic-evidence.py scripts/ielts-acoustic-dev.jsonl --test scripts/ielts-acoustic-test.jsonl --replays scripts/ielts-replays.jsonl
```

The derived measurements contain integer phone scores, aggregate acoustic features, word lengths, numeric human ratings and replay decisions. Keep the underlying recordings, transcripts and score files outside version control. To regenerate these rows, use the model environment and an audit folder containing the recursive Git tree as `tree.json` from the pinned revision. Prepare the original split first to populate the development manifest. The second preparation downloads just the extra sentences when the original files are cached.

```powershell
python scripts/measure-ielts-phones.py prepare $folder
python scripts/measure-ielts-phones.py prepare $folder --acoustic
foreach ($split in @("dev","test")) {
    python scripts/measure-ielts-phones.py measure $folder --acoustic --split $split > "$folder/measured-$split.jsonl"
    python scripts/derive-ielts-acoustics.py $folder "$folder/measured-$split.jsonl" $split > "$folder/derived-$split.jsonl"
}
python scripts/measure-ielts-phones.py measure $folder --acoustic --split test --replays > "$folder/replays.jsonl"
python scripts/check-ielts-acoustic-evidence.py "$folder/derived-dev.jsonl" --test "$folder/derived-test.jsonl" --replays "$folder/replays.jsonl"
```

## Reproduction

Run from the repository root with the Next.js rehearsal in a separate terminal. The browser checks use synthetic histories and a virtual microphone.

```powershell
npm run dev:ielts -- 3381
node --experimental-strip-types scripts/test-ielts-progress.mjs
npm run test:ielts
python scripts/check-ielts-progress.py http://127.0.0.1:3381
python scripts/check-ielts-mock-ui.py http://127.0.0.1:3381
python scripts/run-ielts-staging.py --http-clients 8
python scripts/run-ielts-staging.py --http-clients 16 --warm
```

The isolated HTTP test uses PostgreSQL, Redis, two Gunicorn workers and four threads per worker. It mounts the current IELTS package read-only in the local model image. It creates 50 synthetic learners and 50 disposable fixtures and issues 19 HTTP requests per attempt. These include unauthorized access by a different account, a revision conflict, save, resume and advance in each of four sections, and the final account history. It checks 100 perfect-key objective results. Login sessions are created by the harness. CSRF and session checks run on the HTTP requests. The test uses Django test settings, internal HTTP and simulated answers. It excludes public network latency, the external proxy, sign-in, production throttles, real audio uploads, payment and neural worker capacity.

On PostgreSQL the shared cache holds only the eligible catalog. A query across the five content tables checks row IDs and row versions before reuse. Content edits, including bulk edits, invalidate the listing. There is a 120-second expiry. Non-PostgreSQL deployments and open transactions read the catalog directly. Learner history is always fetched for the signed-in user. Starting a mock and grading continue to validate the selected paper.

## Measured results

When a repeated cold development run timed out, Webpack logged a memory allocation failure serializing its persistent cache. The isolated launcher now uses a one-generation memory cache. After a restart the mock, progress and all 200 catalog room checks passed, including 100 full and 100 focused scores. The three 100-request scoring rounds each had p95 94 ms. The log recorded one Fast Refresh reload and no cache allocation error in this run. Startup is sensitive to other work on the machine. These local development timings are separate from the Django HTTP results below.

The engine test passed 4,000 question references and 4,777 accepted answer forms. Chromium checks passed at 390 and 1,360 pixels for the four skill rooms in a simulated mock, microphone interactions, expired feedback retry, recurring sounds, score results, pending reviews, repeated mistakes, target changes, account changes and links to Listening audio. The account history API was checked independently with the Django test suite and the HTTP rehearsal. TypeScript and targeted ESLint passed.

| Eight-client HTTP run | Requests | Request median | Request p95 | Slowest request | Attempt median | Attempt p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original catalog | 950 | 0.363 s | 3.638 s | 12.131 s | 14.25 s | 31.15 s |
| Versioned listing | 950 | 0.318 s | 0.784 s | 23.700 s | 7.99 s | 39.36 s |
| One catalog builder per worker | 950 | 0.325 s | 0.718 s | 14.653 s | 7.97 s | 33.52 s |

The third run's request p95 was 0.726 s for the catalog, 0.663 s for saving, 0.639 s for resuming, 0.659 s for stale revisions and 0.694 s for advancing. Test starts reached 14.559 s at p95. The slowest request was in the first group of starts. Initial worker and model loading and other concurrent jobs can affect these figures. This was not a controlled production benchmark. In each optimized run a cached catalog needed one version query, a bulk change to an invalid answer removed the affected paper immediately, and restoring the valid key returned the catalog to 50 papers.

In the 16-client run, 16 initial authenticated catalog requests took 17.252 seconds in all. The following 950 calls had a 0.555 s median, 1.192 s p95 and 9.525 s maximum. Catalog p95 was 0.938 s and start p95 was 9.438 s. All 50 attempts completed. Their median duration was 12.79 s, p95 23.48 s and maximum 23.71 s. Initial page and start latency still need attention. These numbers do not establish real production capacity.

The isolated `endoora-ielts-local:progress` image was built by overlaying the current IELTS module on the existing phase9 CPU image. Its ID prefix was `4b74584d60c7`. It passed 66 Django tests without a bind mount. The HTTP script uses the working package as a read-only mount to avoid accidentally testing an older checkout. The original CPU and phase9 tags remain unchanged.

## Independent data

The offline secondary Writing run scored 64 unique responses. Task 1 MAE was 0.844 bands and mean signed error was −0.250. Task 2 MAE was 0.797 and mean signed error was +0.016. Each task had 18 of 32 estimates within half a band. Overall MAE was 0.820 and signed error was −0.117. Fourteen estimates differed by more than one band. Replaying the previous alternative fitted on the original 23 responses raised MAE to 0.859 and reduced agreement within half a band from 36 to 34 responses. The current formula remains in place. The runs used the frozen CPU model with neural grammar correction enabled and networking disabled. Transformers emitted automatic documentation warnings during model startup. They were filtered out of the numeric records.

Reproduce the numeric comparisons on a machine with Python and NumPy using the commands below.

```powershell
python scripts/check-ielts-phone-calibration.py scripts/ielts-phoneme-scores.jsonl
python scripts/measure-ielts-writing-audit.py summarize scripts/ielts-writing-audit.jsonl
```

The phoneme experiment used 201 development sentences from 67 speakers. The first monotonic fit reduced grouped mean absolute error from 9.696 to 9.512, but increased absolute bias to 1.769. Centering the fit alone produced MAE 9.778. Testing mixtures in increments of one tenth on the development group selected 10% of the centered mapping and 90% of the current estimate. That was the only nonzero proportion that improved MAE and absolute bias while preserving the number within ten points. The resulting grouped development MAE was 9.677. These exploratory results informed selection.

On 183 new recordings from 61 other adults, mean absolute error changed from 10.851 to 10.849. The 95% interval for the paired change, clustered by speaker, was −0.042 to +0.038. Absolute bias increased from 0.386 to 0.469, and the number within ten fell from 105 to 103. Among the 24 recordings from 12 speakers rated below 60, mean overestimation was 23.008 points with the existing method and 22.700 with the candidate. Keep the current calculation. The learner panel reports the limitation and shows the following reliability figures only for the same reference accent.

| Model estimate | Within ten of the human score | Recorded sentences |
| --- | ---: | ---: |
| Below 70 | 22 | 56 |
| 70 to below 80 | 33 | 65 |
| 80 or above | 50 | 62 |

The 24 low-rated examples above were grouped by **human score**. The table groups by **model estimate**, which is all that is available when a learner submits an answer. These recordings contain read sentences by Mandarin speakers. The evidence does not establish a full IELTS pronunciation band or the error rate for an individual learner.

For the earlier official responses and scope of the Speaking assessment see [the independent review](ielts-independent-review.md). Full three-part interviews with independent criterion marks are still needed to estimate actual Speaking band accuracy.

The supplementary Writing test uses version 1 of [Mazlumi's IELTS Writing Scored Essays Dataset](https://www.kaggle.com/datasets/mazlumi/ielts-writing-scored-essays-dataset). The selection procedure fixes 32 unique Academic-style graph or process responses and 32 essays before scoring, with one response per normalized prompt. It excludes duplicate texts, obvious label leakage and some topics used in the earlier review. The model receives only prompt and text. Original graphs and assessor credentials were unavailable. This is a secondary comparison with dataset labels. Keep source files outside version control.

The phoneme experiment uses [SpeechOcean762](https://www.openslr.org/101/) by Zhang and colleagues under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) at [the pinned revision](https://github.com/jimbozhang/speechocean762/tree/613968e3b0b789fc33936fb5eba1973176ba7d11). It uses three development utterances per adult speaker and three previously unused test utterances, ranks 5 through 7 by SHA-256 of utterance ID, for each adult test speaker. The groups contain different speakers. Test speakers also appeared in earlier reviews. The aligner receives reference text. The derived numeric measurements exclude recordings, transcripts and examiner comments. The comparison uses accuracy times ten on a 100-point scale. The experimental mapping interpolates each phone score between monotonic knots with a bounded correction. Evaluation groups by speaker, including a paired bootstrap that resamples speakers.
