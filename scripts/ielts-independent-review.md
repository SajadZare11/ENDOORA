# IELTS independent scoring review and development checks

See the [later readiness, scoring and HTTP review](ielts-progress-review.md) for the four-skill dashboard and the supplementary benchmarks.

**Decision** Keep the current learner scores. The Writing adjustment increased mean absolute error on fresh responses. The pronunciation adjustment increased systematic over-scoring. The Persian feedback panel explains what was measured.

## Independent checks

The offline Docker image `endoora-ielts-local:phase9` (ID prefix `961dc22d4035`) ran the neural grammar and semantic layers and the local phoneme aligner with networking disabled. The repository stores derived measurements in [ielts-independent.jsonl](ielts-independent.jsonl). The alternative adjustments were fitted on earlier data only. Preserve these rows as a historical comparison. Any future tuning informed by this review needs new evaluation data.

| Evaluation | Count | Current MAE | Alternative MAE | Current bias | Alternative bias | Within tolerance, current / alternative |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Writing, earlier data grouped by prompt | 23 | 0.804 | 0.587 | +0.283 | +0.065 | 11 / 14 |
| Writing, fresh responses | 4 | 0.250 | 0.375 | +0.250 | −0.125 | 3 / 4 |
| Read speech, earlier data grouped by speaker | 201 | 9.696 | 9.597 | +0.993 | +2.581 | 135 / 134 |
| Read speech, fresh recordings | 61 | 10.326 | 10.251 | +0.690 | +2.811 | 34 / 36 |

MAE means mean absolute error. Bias is the average estimate minus the human rating. Tolerances are half a band for Writing and 10 points out of 100 for read speech. The earlier data were used during development. The grouped checks refit only the alternative after omitting each group in turn. Local screening requires a lower MAE, no increase in absolute bias and at least as many results within tolerance on both comparisons. A minimum of 30 fresh observations is an additional review threshold. These are project decisions and carry no official IELTS endorsement.

### Writing

The [official IELTS Academic booklet](https://ielts.org/cdn/computer-delivered-sample-tests-academic-writing/ielts-academic-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf) provides two responses each for a school transport chart and an essay on future health. Neither topic appeared in the previous sample. The booklet omits the question wording. The measurement script supplies fixed paraphrases and excludes comments and scores from evaluator input. The results concern individual Academic tasks only. Four responses across two topics cannot establish accuracy for a complete Writing test or General Training letters.

| Page | Task | Words | Examiner | Current | Alternative |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 | 1 | 230 | 6 | 6 | 5.5 |
| 3 | 1 | 125 | 4 | 5 | 4.5 |
| 4 | 2 | 200 | 5.5 | 5.5 | 5 |
| 5 | 2 | 381 | 7.5 | 7.5 | 7.5 |

The alternative uses regularized linear correction with a maximum change of half a band. It improved the short Task 1 response while moving two previously correct estimates away from their reference scores.

### Pronunciation and Speaking

[SpeechOcean762](https://www.openslr.org/101/) by Zhang et al. is distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The derived data use adult test speakers' sentence accuracy ratings scaled to 100 and model measurements. Each of 61 test speakers provided one previously unused recording, selected as the fourth utterance ordered by SHA-256 of the utterance ID. The same speakers appeared in earlier test runs. None of the 67 development speakers appeared here. The alternative interpolates regularized median corrections across raw score intervals.

| Human score | Count | Current mean error | Alternative mean error |
| --- | ---: | ---: | ---: |
| Below 60 | 9 | +22.400 | +22.544 |
| 60 to 79 | 15 | +3.833 | +5.520 |
| 80 to 100 | 37 | −5.865 | −3.086 |

Across the 61 speakers the alternative changed MAE by −0.075 points. A paired bootstrap with 10,000 resamples by speaker produced a 95% percentile interval from −0.759 to +0.616. These data are consistent with either a small gain or a small loss. There are too few independent Writing topics for a comparable interval.

The US English aligner received reference text for read sentences. This bypasses recognition errors. The low-rated subgroup remains a concern, and these Mandarin speakers cannot establish accuracy for Persian-speaking learners. Full IELTS Speaking accuracy remains unknown. The [interview test](check-ielts-interviews.py) needs [three-part recordings with independent criterion ratings](ielts-phase9.md#full-interview-calibration-input). Sentence accuracy cannot supply these labels.

### Reproduction

Run `npm run test:ielts:calibration` from the repository root to replay both comparisons without private source files. This uses stored model outputs. Use the following workflow to measure the model again.

1. Set PowerShell variable `$d` to an absolute private input directory. Save the official booklet as `new.pdf` and the recursive Git tree response for the [pinned speech revision](https://github.com/jimbozhang/speechocean762/tree/613968e3b0b789fc33936fb5eba1973176ba7d11) as `tree.json`.
2. Place the revision's `test/spk2age`, `test/spk2utt`, `resource/scores.json` and the selected WAV files in that directory using just their basenames. The script checks the PDF digest and verifies the inputs against the pinned tree. Install PyMuPDF in the host Python environment for extraction.
3. Run the commands below. Compare the 65 JSON measurement lines starting with `{"id"` against the saved measurements. Keep model startup logs separate.

```powershell
python scripts/measure-ielts-holdout.py extract "$d"
python scripts/measure-ielts-holdout.py prepare-audio "$d"
Copy-Item scripts/measure-ielts-holdout.py "$d"
docker run --rm --network none --memory=4200m --cpus=3 -e PYTHONPATH=/opt/endoora/apps/api:/opt/ielts/api:/opt/ielts/models --mount "type=bind,source=$d,target=/lab,readonly" endoora-ielts-local:phase9 python -u /lab/measure-ielts-holdout.py score /lab
```

## Local development

Run `npm run dev:ielts -- 3380` in a separate terminal. This loopback-only Next.js workspace keeps its manifests and type generation separate from the normal web server. It inherits shell environment variables. Restart it after changes under `apps/web/app`, configuration edits or marking data regeneration. Components, data, libraries and public assets are linked to the source tree. Use one rehearsal process per checkout.

```powershell
node scripts/test-ielts-dev-routes.mjs
npm run test:ielts
python scripts/check-ielts-dev-stability.py http://127.0.0.1:3380
python scripts/check-ielts-catalog.py http://127.0.0.1:3380 --standalone
python scripts/check-ielts-mock-ui.py http://127.0.0.1:3380
```

The launcher checks the Next.js process lock before changing the snapshot. When a page disappears or moves, it preserves obsolete files under `.cache/ielts-retired-*` outside the running project. The rehearsal keeps up to eight recent routes warm with a ten-minute inactivity setting to reduce recompilation during long checks.

The server combines the candidate catalog with a compact marking file keyed by question ID. Run `node --experimental-strip-types scripts/export-ielts-candidates.mjs --write` after changing papers and repeat the engine test. This regenerates the candidate catalog, Django keys and server marking data. Reviewed papers skip legacy prediction files that describe different questions.

The final stress run sent 300 complete answer sheets in three rounds with four simultaneous clients. All returned 40/40 and band 9. The 95th percentile was 94, 109 and 78 ms by round. The first mock and scoring requests took 67.59 and 6.28 seconds respectively, including startup and compilation work. The earlier run took 9.67 and 2.95 seconds for those requests. Cold-start times remain variable. These timings measure the local Next.js routes only.

An earlier run recorded Fast Refresh full reloads during navigation and scoring. After the configuration change, two concurrent browser sessions covered exams 1–25 and 26–50. Each reused its session across fresh tabs at alternating 390 and 1,360 pixel widths. All 200 room checks and 200 real same-origin grading requests passed with no full reloads in the Next.js log. They covered the first sheet of each room, first-section question counts and audio links where applicable, 100 complete answer keys, and 100 single-question responses. The engine check also verified 4,000 objective positions and 4,777 accepted answer forms against the stored catalog. No new manual audio transcription was performed.

Standalone mode simulates account, CMS and draft responses. The mock UI test uses fixture responses and a virtual microphone. These checks exclude live authentication, database writes, neural worker capacity and production traffic.
