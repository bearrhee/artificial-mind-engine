---
license: mit
language:
  - en
tags:
  - benchmarks
  - longmemeval
  - cognitive-os
  - kv-cache
  - d4-redacted
  - evaluation-traces
pretty_name: AME Verified EN Live Evaluation Traces (v4.2.0 – v4.5.0)
configs:
  - config_name: marathon_5000t_en
    data_files:
      - split: test
        path: data/marathon_5000t_en/test-00000-of-00001.parquet
  - config_name: marathon_5000t_checkpoints
    data_files:
      - split: test
        path: data/marathon_5000t_checkpoints/test-00000-of-00001.parquet
  - config_name: multi_llm_5models_en
    data_files:
      - split: test
        path: data/multi_llm_5models_en/test-00000-of-00001.parquet
  - config_name: cogeval_v1_4arms_en
    data_files:
      - split: test
        path: data/cogeval_v1_4arms_en/test-00000-of-00001.parquet
  - config_name: longmemeval_s_n70_v43_metrics
    data_files:
      - split: test
        path: data/longmemeval_s_n70_v43_metrics/test-00000-of-00001.parquet
  - config_name: v450_5llm_live_benchmarks
    data_files:
      - split: test
        path: data/v450_5llm_live_benchmarks/test-00000-of-00001.parquet
---

# `artificial-mind/ame-eval-traces` — Verified English Live Evaluation Metrics

D4-redacted per-turn, per-checkpoint, per-model, and per-item evaluation traces from verified 100% English live runs of **Artificial Mind Engine (`v4.2.0` – `v4.5.0`)**. Full v4.5.0 technical report files (`paper/AME_alphaXiv_Technical_Report_EN.*`) are bundled alongside the Parquet subsets.

| Subset (`config_name`) | Rows | Source Run & Key Outcome |
| :--- | ---: | :--- |
| `v450_5llm_live_benchmarks` | 42 | **AME Sealed Kernel `v4.5.0` 5-Model OpenRouter Live Suite (`$77.53`)**: Full LoCoMo Mode B (`68.58%` Sonnet / `68.23%` DeepSeek `-49.9%` tok `$0.60` / `65.81%` Neon / `58.71%` Opus / `57.60%` Gemma `$0.29`), Track 2 `68.09%` Humanness (`78.26%` Gemma, `80.13%` Awareness, `-57.8%` AI-Slop, `0.00%` D3), Track 3 `100%` Gemma D1 / `95.83%` DeepSeek D1 / `86.11%` Opus FANToM, Track 4 LME-S `n=70` (`54.29%–62.86%`, `_abs 80%–100%`, `KU 90%`), Track 1 `Gemma 5,000T` (`95.00%` recall, `0` amethyst, `0%` D3 leak, `97.96%` HOT F1, `96.67%` Stroop, `47.01%` AME KV) |
| `marathon_5000t_en` | 10000 | Continuous `5,000`-Turn EN Live Marathon (`gpt-4o-mini`, AME vs. Mind-OFF: `96.67%` vs. `0%` Recall, `58.95%` OpenAI `cached_tokens`, `0` D3/D4 leaks) |
| `marathon_5000t_checkpoints` | 10 | Checkpoint progression (`t=100, 500, 1000, 2500, 5000`) for AME vs. Mind-OFF |
| `multi_llm_5models_en` | 10 | 5-Frontier-Model EN Live (`1,000` turns, `750` blind votes across `Claude Sonnet 5.5`, `Gemini 2.5 Flash`, `DeepSeek V3.2`, `Gemma 4 26B A4B`, `GPT-4o mini`; pooled `85.21%` Awareness WR, `pHolm=8.45e-18`) |
| `cogeval_v1_4arms_en` | 4 | CogEval-v1 4-arm comparison (`bare`, `mind_off`, `ame_deepseek`, `ame_gemma`) across D1, HOT, FANToM, FEP Lock, IGT-Conv, D2, D3 & D4 |
| `longmemeval_s_n70_v43_metrics` | 210 | Stratified `LongMemEval-S (n=70)` numerical/judge telemetry across `ame_v4_3_0_pg_jina` (`60.00%`, `-92.67%` tokens), `ame_v4_2_0_lexical` (`38.57%`), and `bare_frontier_104k` (`62.86%`) |

## Quick Usage

```python
from datasets import load_dataset

v45 = load_dataset("artificial-mind/ame-eval-traces", "v450_5llm_live_benchmarks", split="test")
print(v45.to_pandas()[["track", "arm_or_model", "primary_metric_name", "primary_metric_pct", "cost_usd"]])
```

## Privacy, Copyright & Governance Guarantees

- **Strict `D4` Redaction**: Automated scan verified **`0` forbidden internal state keys** across all Parquet columns and values.
- **No Copyright Redistribution**: `longmemeval_s_n70_v43_metrics` stores question IDs, slice types, token counts, latencies, D4 audits, and judge verdicts only (upstream source: `xiaowu0162/longmemeval-cleaned`).
- **Evidence Discipline (`AACIM v2.5.2`)**: All empirical metrics reflect specific harness runs (`[관측·E3]`) and engineering contract telemetry (`[공학·E4]`), distinct from clinical or human cognitive claims.

## Enterprise Cost Savings & 5-Year B2B Forecast (`[Model Assumption]`)

| Standalone B2B Metric (`2027–2031`, B2C Excluded) | Conservative | **Base (Target)** | Upside |
| :--- | ---: | ---: | ---: |
| `5Y` Cumulative B2B Revenue | `$13.25M` | **`$45.77M`** (`$25.93M` 2031E ARR) | `$107.36M` |
| `5Y` Customer Net Savings (After ACV) | `$51.00M` | **`$174.56M`** (`$98.43M/yr` in 2031E) | `$406.57M` |
| Net Customer ROI (`2031E`) / Gross Margin | `3.83x` / `91.0%` | **`3.80x` (`3.5x–4.5x` by vertical)** / **`91.2%`** | `3.77x` / `91.2%` |

## Technical Report & Archival Citations

- **Zenodo `v4.5.2` Version DOI**: [10.5281/zenodo.24712522](https://doi.org/10.5281/zenodo.24712522) · **Concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170)
- **alphaXiv Preprint**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
- **GitHub Source**: [bearrhee/artificial-mind-engine](https://github.com/bearrhee/artificial-mind-engine)
