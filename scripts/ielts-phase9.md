# IELTS practice evaluation and local release rehearsal

See the [independent scoring review and development checks](ielts-independent-review.md) for later results on fresh responses and the isolated browser rehearsal.

## What the learner sees

- All 40 Academic Task 1 graphics have a manually checked comparison or process step. The 10 General Training letters have a recipient or purpose check. Matching uses the full normalized prompt. Unknown prompts receive general coaching. A comparison point is a self-check. It cannot certify every figure in the learner’s answer.
- The coach shows the longest matching prompt excerpt, counts shared words once and checks for extensive reuse between answers. A phrase match cannot establish memorization. A missing greeting, an unusual year or a missing figure only triggers guidance.
- When the local grammar model finds at least 10 grammar or word-choice issues and at least six per 100 words, the estimate can be lowered if the text is also substantially short or shares substantial prompt language. See [the thresholds](../apps/api/ielts/task_guidance.py). These are experimental practice rules. The two-task weighting and earlier safeguards remain in place.
- Speaking reports include long gaps, mean run length, pitch range and an example of a louder word when evidence is sufficient. A run ends at a gap of 0.6 seconds. Long gaps are at least 1.2 seconds. Pitch span uses the 10th and 90th percentiles over periodic frames. Energy and timing can be affected by recording conditions and recognition errors. They cannot establish correct stress or linking. They have no direct band weight.
- Original examples illustrate goals for bands 7 through 9. They are teaching examples without examiner scores. Practice estimates never override the reviewed result.
- The full mock adds section navigation, the first unanswered item, saved recording counts, a final-minute warning, word counts and a confirmation with missing responses. Speaking Part 2 offers a minute to prepare and stops recording after two minutes. Recording requires an explicit user action.

## Evidence and limits

| Measurement | Cases | Earlier MAE | Current MAE | Current coverage |
| --- | ---: | ---: | ---: | ---: |
| Writing, exploratory replay on previously inspected test rows | 11 | 0.955 | 0.818 | 6 within 0.5 band |
| Writing, development rows | 12 | 0.792 | 0.792 | 5 within 0.5 band |
| New read sentences, test speakers, raw vs adjusted | 122 | 11.106 | 11.104 | 66 within 10 points |
| All read sentences, test speakers, raw vs adjusted | 183 | 10.763 | 10.727 | 101 within 10 points |

MAE is mean absolute error. The revised Writing rules were designed after inspecting earlier errors. This comparison reuses frozen model features and includes no fresh holdout. Two General Training estimates changed. Page 10 moved from 6 to 5 against a reference of 3. Page 20 moved from 6 to 5.5 against 4. A new blind sample is required before claiming wider improvement.

The [original review](ielts-examiner-review.md) links to the IELTS samples and details the previous split. The [additional 256 measurements](ielts-pronunciation-extra.csv) use [SpeechOcean762](https://www.openslr.org/101/) by Zhang and colleagues under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [source revision](https://github.com/jimbozhang/speechocean762/tree/613968e3b0b789fc33936fb5eba1973176ba7d11). Each of the same 128 adult speakers contributed the second and third utterances in SHA-256 order of utterance ID. Reference accuracy was multiplied by 10. The full set has 201 development utterances and 183 test utterances with disjoint speakers. These are repeated measurements on Mandarin-speaking adults reading prepared sentences. The previous adjustment reduced pooled test bias from +2.624 to +0.208 points, but the count within 10 points declined from 107 to 101. No new conversion to an IELTS band was fitted.

The near-zero pooled bias hides substantial errors at the ends of the scale. In an exploratory breakdown by reference score, the 28 sentences below 60 averaged +22.379 points, the 44 between 60 and 79 averaged +2.620 and the 111 at 80 or above averaged −6.341. These groups are based on the human score. They cannot be used to adjust a new learner’s prediction by that amount.

The 12 IELTS Speaking excerpts have published overall ratings. The earlier language-only proxy on six test excerpts had 0.958 band error. They lack the full independent criterion ratings required to validate the pronunciation band and overall three-part interview. The three technical clips in the model smoke test have no examiner ratings and are excluded from accuracy estimates.

## Repeatable checks

From the repository root, use the same local build inputs as in the [previous rehearsal](ielts-eight-phase-review.md). Keep the 160 private transcript JSON files in the ignored local directory `.cache/ielts-private/full`. To seed review drafts with transcripts, set `ENDOORA_IELTS_TRANSCRIPTS` to the absolute path of that directory for the seed process. Existing locked or published exams remain unchanged. Backfilling an empty script requires an editable matching draft with the same author, source identifier, title and four ordered track URLs.

```sh
python scripts/check-ielts-examiner-benchmark.py
python scripts/check-ielts-expanded.py
python scripts/check-ielts-key-review.py "$IELTS_AUDIT_DIRECTORY/review"
python scripts/run-ielts-staging.py --check-inputs
python scripts/run-ielts-staging.py --image endoora-ielts-local:phase9
python scripts/check-ielts-catalog.py http://127.0.0.1:3379
python scripts/check-ielts-mock-ui.py http://127.0.0.1:3379
```

The two browser checks need a local Next.js server and Chromium. The catalog check visits 200 rooms across alternating mobile and desktop widths and tests both full and focused scoring for 100 objective sections. The mock check uses fixture responses and a virtual microphone at both widths. The API rehearsal uses four concurrent Django test clients with PostgreSQL and Redis on an isolated Docker network. It uses synthetic users, simulated editorial approvals and fixture responses. It does not publish to the live catalog.

Each run completed 50 attempts, 200 save, stale-revision and reconnect checks, and 100 perfect-key scores of 40/40 and band 9. With a fresh database the median time per four-section attempt was 3.34 seconds, the 95th percentile 13.76 seconds and the maximum 13.89 seconds. The final image repeat with the same database took 1.96, 5.34 and 5.35 seconds respectively. The API process peaked at 173.6 and 173.1 MiB with neural evaluation disabled. This excludes browser, proxy, database, Redis and neural worker memory. Production capacity requires a separate load test.

The final local image is `endoora-ielts-local:phase9` with image ID prefix `961dc22d4035`. It passed 66 Django tests. The catalog check passed all 200 rooms, and the key check matched 4,000 answer positions and 4,777 accepted forms to the saved review and verified the source PDF hashes. This verifies consistency with the prior review. It does not constitute a new manual transcription of every recording.

The final offline smoke run exited successfully with networking disabled. Transcript match rates on the three technical recordings were 97%, 100% and 99% across 181, 194 and 300 scored phones. Signed evidence, pitch and timing measurements, combined Speaking, mismatched transcript rejection, semantic Writing and weighted Writing checks passed. The Transformers package logged auto-documentation and tied-weight configuration messages during model loading. No model weights were modified. The local CPU image tag points to the verified phase9 image. The former image remains available as `endoora-ielts-local:backup-6685a1e7d06c`. Production was unchanged.

An interrupted run showed that a pending job could expire during a long pause. A Chromium component check verified the explicit retry, unchanged answers and absence of automatic resubmission. The earlier full mock checks passed at 390 and 1,360 pixels. The repeat after the retry-message update timed out before page load on the existing local Next.js server, which had logged allocation errors. The isolated component test passed, as did TypeScript and ESLint.

## Full interview calibration input

The interview report counts unscored cases in the coverage denominator. It also breaks coverage and half-band agreement down by examiner pronunciation and overall rating below 5, from 5 to 6.5, and from 7 upwards. The bias calculation uses scored cases only. These groups are diagnostic. An unavailable audio service or missing advanced language check stops the benchmark to avoid mixing fallback runs into the comparison. Run `python scripts/test-ielts-interview-input.py` for the synthetic input and coverage tests.

Before running inference, use `python scripts/check-ielts-interviews.py --check-inputs /private/interviews.jsonl` on the host. This check needs only Python. It validates the input structure, checks recording sizes and detects duplicate speakers and duplicate audio files. It does not decode audio or verify the credentials of the examiner. The offline run reports the share of interviews scored, the reasons for exclusion, and counts of large errors in each direction alongside the criterion results.

Run `python scripts/check-ielts-interviews.py /private/interviews.jsonl` in the offline model environment. Keep audio and transcripts outside the public app and source control. Each JSON line needs a unique pseudonymous `speaker`, `permission` and `examiner_rated` set to true, a `reference` object with independent numeric `fc`, `lr`, `gra`, `pr` and `band` values, and three ordered `parts`. Each part needs its number in `part`, a relative audio `file`, the examiner’s `prompt` and the candidate-only transcript in `text`. The optional accent reference defaults to en-GB. Duplicate speakers or identical recordings invalidate the batch. The output shows rejection counts, criterion errors, bias and agreement within half a band. The input flags are declarations. The dataset owner must establish permissions and examiner provenance.
