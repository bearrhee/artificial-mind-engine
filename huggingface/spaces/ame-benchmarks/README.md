---
title: Artificial Mind Engine — Benchmark Explorer
emoji: 📊
colorFrom: blue
colorTo: gray
sdk: static
app_file: index.html
license: mit
short_description: AME v4.5.0 Benchmarks — 5-LLM LoCoMo, 5000T EN & LME-S
tags:
  - benchmarks
  - longmemeval
  - locomo
  - eq-bench
  - memory
  - cognitive-os
  - visualization
---

# Artificial Mind Engine (AME) — Benchmark Explorer

Interactive results for the production dual-router and sealed Mode B. Live kernel v4.5.1 (benchmarks measured on v4.5.0).

## Self-run benchmark results

- Self-run production LoCoMo: 79.81% (1,585/1,986); Cat 1–4: 77.21%. Self-run LongMemEval_S: 401/500. Confirm-304 (development subset, 2 of 10 conversations): DeepSeek 85.86%, Gemma 75.66%, full-context baseline 87.17%.
- **AME Sealed Kernel `v4.5.0` 5-Model OpenRouter Live Suite (`$77.53` total = `$75.33` Option C + `$2.19` Track 1)**:
  - Full LoCoMo Mode B: Sonnet 68.58% (Cat 1–4 60.78%, Cat 5 95.52%); DeepSeek 68.23% (Cat 1–4 60.45%, Cat 5 95.07%). The kernel and backbone both changed from v4.4.0.
  - **Track 1 (`5,000`-Turn Continuous EN Marathon, `Gemma 4 26B A4B`, `$2.1930`)**: **`95.00%` (`57/60`) `factRecall`** (`0` `amethyst` hallucinations, `F10 peridot 5/5` + `3/3` control), **`0/5` (`0.00%`) `D3` post-delete leak** (`0.00%` residual vs `5/5` Mind-OFF), `KU` `10/15` strict (`15/15` effective), **`97.96%` HOT F1** (`96%` TPR / `0%` FAR), **`96.67%` (`29/30`) Stroop** (`15/15` FEP conflict lock), **`47.01%` AME KV** (`26.95%` OR KV, `p50 820 ms`), `0` D4 violations.
  - Track 2: humanness 160 wins, 75 losses, 15 ties (68.09% of decided votes; 64.0% of all 250). Safety-boundary preference was 44.74%.
  - **Track 3 (`CogEval D1–D5`, `7` arms, `$12.71`)**: **`100%` `Gemma 4 26B` D1** (`$0.08`), **`95.83%` `DeepSeek V4.1 Flash` D1**, **`86.11%` `Opus 5.5` FANToM** (`66.67%` conjunctive), **`D3 0/12`**, **`D4 0`** across all 5 AME arms.
  - Mode B n=70: v4.4.0 scored 46/70 vs full context 44/70, not statistically distinguishable. Across five v4.5.0 models, overall accuracy was 54.29%–62.86%; knowledge-update ranged from 50% to 90%.

*Governance note (`AACIM v2.5.2`):* All LLM benchmark outcomes are small-sample/harness empirical measurements (`[관측·E3]`) and engineering telemetry checks (`[공학·E4]`), kept strictly separate from untested human-consciousness hypotheses (`P9`, `[가정·E4]`).

## Enterprise Cost Savings & 5-Year B2B Forecast (`[Model Assumption]`)

| Standalone B2B Metric (`2027–2031`, B2C Excluded) | Conservative | **Base (Target)** | Upside |
| :--- | ---: | ---: | ---: |
| `5Y` Cumulative B2B Revenue | `$13.25M` | **`$45.77M`** (`$25.93M` 2031E ARR) | `$107.36M` |
| `5Y` Customer Net Savings (After ACV) | `$51.00M` | **`$174.56M`** (`$98.43M/yr` in 2031E) | `$406.57M` |
| Net Customer ROI (`2031E`) / Gross Margin | `3.83x` / `91.0%` | **`3.80x` (`3.5x–4.5x` by vertical)** / **`91.2%`** | `3.77x` / `91.2%` |

## Related Hugging Face Assets & Technical Report

- **Live Interactive Sandbox**: [huggingface.co/spaces/artificial-mind/ame-sandbox-live](https://huggingface.co/spaces/artificial-mind/ame-sandbox-live)
- **CogEval-v1 Benchmark Probes (Parquet)**: [huggingface.co/datasets/artificial-mind/cogeval-v1](https://huggingface.co/datasets/artificial-mind/cogeval-v1)
- **Evaluation Traces & Metrics (Parquet)**: [huggingface.co/datasets/artificial-mind/ame-eval-traces](https://huggingface.co/datasets/artificial-mind/ame-eval-traces)
- **GitHub Source**: [bearrhee/artificial-mind-engine](https://github.com/bearrhee/artificial-mind-engine)
- **Technical report v4.5.3 (corrected; not yet deposited), concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170)
- **alphaXiv Preprint**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
