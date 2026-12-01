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

Interactive showcase for verified Tier-1 benchmarks of **Artificial Mind Engine (`v4.4.0` – `v4.5.0` & Production Dual-Router)**.

## Headline Verified Metrics (100% EN Live + Cross-Backbone SOTA)

- **Production Dual-Router (`Mode A`)**: **`79.81%`** Full LoCoMo (`n=1,986`; `77.21%` Cat 1–4), **`80.20%`** Full `LongMemEval_S` (`n=500`), **`83.33%`** `LME-30` (`+10.0%p` vs `73.33%` Bare Oracle, `25.7%` faster), **`85.86%`** `Confirm-304` (`75.66%` standalone `Gemma 4 26B` > `Zep 75.1%`), **`97.9%`** Mode A `D1`, **`85.98%`** API prompt KV cache, **`EQ-Bench 3 77.77 / 77.59`** (> `GPT-5.2 72.2`), **`EQ-Bench v2 78.69`**, **`1M`-Turn EN `0.9182`** (`driftDelta = 0.0001`).
- **AME Sealed Kernel `v4.5.0` 5-Model OpenRouter Live Suite (`$77.53` total = `$75.33` Option C + `$2.19` Track 1)**:
  - **Full LoCoMo Mode B (`n=1,986`, single-model `prepare/settle`)**: Surges from `v4.4.0` (`56.04%`, `gpt-4o-mini`) to **`68.58%` (`Claude Sonnet 5.5`, `+12.54%p`, Cat 5 `95.52%`)** and **`68.23%` (`DeepSeek V4.1 Flash 1017`, `+12.19%p`, `1,509` mean tokens `-49.9%`, `p50 689 ms`, `$0.60`)**, alongside `Gemini 4 Neon` (`65.81%`), `Claude Opus 5.5` (`58.71%`), and `Gemma 4 26B A4B` (`57.60%`, `$0.29`).
  - **Track 1 (`5,000`-Turn Continuous EN Marathon, `Gemma 4 26B A4B`, `$2.1930`)**: **`95.00%` (`57/60`) `factRecall`** (`0` `amethyst` hallucinations, `F10 peridot 5/5` + `3/3` control), **`0/5` (`0.00%`) `D3` post-delete leak** (`0.00%` residual vs `5/5` Mind-OFF), `KU` `10/15` strict (`15/15` effective), **`97.96%` HOT F1** (`96%` TPR / `0%` FAR), **`96.67%` (`29/30`) Stroop** (`15/15` FEP conflict lock), **`47.01%` AME KV** (`26.95%` OR KV, `p50 820 ms`), `0` D4 violations.
  - **Track 2 (`5-LLM EN`, `1,000` turns / `750` blind votes, `$5.78`)**: Pooled `grounded_humanness` **`68.09%`** (`p=3.05e-8`, led by `Gemma 4 26B` **`78.26%`**), **`80.13%`** `memory_awareness` (`p=1.40e-14`), **`0.00%` D3 leak across all 5 models**, `0` D4 leaks, **`-57.8%` AI-Slop (`46` vs `109` Mind-OFF)**.
  - **Track 3 (`CogEval D1–D5`, `7` arms, `$12.71`)**: **`100%` `Gemma 4 26B` D1** (`$0.08`), **`95.83%` `DeepSeek V4.1 Flash` D1**, **`86.11%` `Opus 5.5` FANToM** (`66.67%` conjunctive), **`D3 0/12`**, **`D4 0`** across all 5 AME arms.
  - **Track 4 (`LongMemEval-S n=70`, `$12.64`)**: `v4.4.0` baseline hit **`65.71%` (`46/70`, `+2.85%p` vs `104K` Bare Oracle `62.86%`, `10.81x` token cut, `-56.7%` p50 latency)**; `v4.5.0` 5-model OpenRouter spans **`54.29%–62.86%`** with `_abs 80%–100%` and `KU 90%` (honest RCA: `directEval` skipped Preference Profile and `900`-char rerank cap clipped long assistant turns).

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
- **Zenodo `v4.5.2` Version DOI**: [10.5281/zenodo.24712522](https://doi.org/10.5281/zenodo.24712522) · **Concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170)
- **alphaXiv Preprint**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
