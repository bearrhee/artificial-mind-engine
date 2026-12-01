---
license: mit
language:
  - en
task_categories:
  - question-answering
size_categories:
  - 10K<n<100K
tags:
  - benchmarks
  - longmemeval
  - cognitive-os
  - kv-cache
  - d4-redacted
  - evaluation-traces
pretty_name: AME EN Live Evaluation Traces (per-turn v4.2.0; summaries v4.3.0–v4.5.0)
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

# `artificial-mind/ame-eval-traces` — English Live Evaluation Metrics (Self-Run)

D4-redacted per-turn, per-checkpoint, per-model, and per-item evaluation traces from self-run 100% English live runs of **Artificial Mind Engine** (per-turn rows from `v4.2.0`; summary rows from `v4.3.0`–`v4.5.0`). All figures come from our own harness and are not a ranking. The technical report files (`paper/AME_alphaXiv_Technical_Report_EN.*`, `v4.5.3`, corrected; not yet deposited) are bundled alongside the Parquet subsets.

**License scope**: `data/**/*.parquet` is MIT. `paper/**` is CC BY 4.0. The sealed runtime is not included or licensed here.

| Subset (`config_name`) | Rows | Source Run & Key Outcome |
| :--- | ---: | :--- |
| `v450_5llm_live_benchmarks` | 42 | **AME sealed kernel `v4.5.0` 5-model OpenRouter live suite (`$77.53`, self-run)**: Full LoCoMo Mode B `n=1,986` (`68.58%` Sonnet [Cat 1–4 `60.78%`, Cat 5 `95.52%`] / `68.23%` DeepSeek [Cat 1–4 `60.45%`, Cat 5 `95.07%`; `-49.9%` tok, `$0.60`] / `65.81%` Neon / `58.71%` Opus / `57.60%` Gemma `$0.29`; the `+12.54%p` over `v4.4.0` changes kernel and backbone together, so the kernel-only effect is not isolated), Track 2 humanness `160W/75L/15T` of `250` votes (`68.09%` of decided votes, `64.0%` of all votes; `80.13%` memory awareness; `44.74%` safety boundary; recall `80.00%`; reply HOT F1 `83.55%`; `-57.8%` AI-Slop; `0` D3 leaks observed in tested probes), Track 3 D1 (`n=24`) `100%` Gemma / `95.83%` DeepSeek / `62.5%` Opus and `86.11%` Opus FANToM, Track 4 LME-S `n=70` (`54.29%–62.86%`, below `v4.4.0` `65.71%`; `_abs 80%–100%`; knowledge-update `50%–90%`; multi-session `10%–20%`), Track 1 `Gemma 5,000T` (`95.00%` recall `57/60`, strict knowledge-update `66.67%` `10/15`, `0/5` D3 leaks observed in tested probes, `97.96%` HOT F1, `96.67%` Stroop, `47.01%` AME KV) |
| `marathon_5000t_en` | 10000 | Continuous `5,000`-Turn EN Live Marathon (`v4.2.0`, `gpt-4o-mini`, AME vs. Mind-OFF: `96.67%` vs. `0%` Recall, `58.95%` OpenAI `cached_tokens`, `0` D3/D4 leaks observed in tested probes) |
| `marathon_5000t_checkpoints` | 10 | Checkpoint progression (`t=100, 500, 1000, 2500, 5000`) for AME vs. Mind-OFF |
| `multi_llm_5models_en` | 10 | 5-Model EN Live (`v4.2.0`, `1,000` turns, `750` blind votes across `Claude Sonnet 5.5`, `Gemini 2.5 Flash`, `DeepSeek V3.2`, `Gemma 4 26B A4B`, `GPT-4o mini`; pooled `85.21%` Awareness WR, `pHolm=8.45e-18`) |
| `cogeval_v1_4arms_en` | 4 | CogEval-v1 4-arm comparison (`bare`, `mind_off`, `ame_deepseek`, `ame_gemma`) across D1, HOT, FANToM, FEP Lock, IGT-Conv, D2, D3 & D4 |
| `longmemeval_s_n70_v43_metrics` | 210 | Stratified `LongMemEval-S (n=70)` numerical/judge telemetry across `ame_v4_3_0_pg_jina` (`60.00%`, `42/70`; mean prompt `7,633` vs. `104,123` tokens, `-92.67%`), `ame_v4_2_0_lexical` (`38.57%`), and the full-context baseline `bare_frontier_104k` (`62.86%`, `44/70`) |

## Quick Usage

```python
from datasets import load_dataset

v45 = load_dataset("artificial-mind/ame-eval-traces", "v450_5llm_live_benchmarks", split="test")
print(v45.to_pandas()[["track", "arm_or_model", "primary_metric_name", "primary_metric_pct", "cost_usd"]])
```

## Privacy, Copyright & Governance Notes

- **Strict `D4` Redaction**: Automated scan found **`0` forbidden internal state keys** across all Parquet columns and values.
- **No Copyright Redistribution**: `longmemeval_s_n70_v43_metrics` stores question IDs, slice types, token counts, latencies, D4 audits, and judge verdicts only (upstream source: `xiaowu0162/longmemeval-cleaned`).
- **Evidence Discipline (`AACIM v2.5.2`)**: All empirical metrics reflect specific harness runs (`[관측·E3]`) and engineering contract telemetry (`[공학·E4]`), distinct from clinical or human cognitive claims.

## Technical Report & Archival Citations

- **Technical report**: `v4.5.3` (corrected; not yet deposited) · **Concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170)
- **alphaXiv Preprint**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
- **GitHub Source**: [bearrhee/artificial-mind-engine](https://github.com/bearrhee/artificial-mind-engine)
