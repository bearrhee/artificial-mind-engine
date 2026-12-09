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
  - config_name: v48_16run_slm_hybrid_benchmarks
    data_files:
      - split: test
        path: data/v48_16run_slm_hybrid_benchmarks/test-00000-of-00001.parquet
---

# `artificial-mind/ame-eval-traces` — English Live Evaluation Metrics (Self-Run)

D4-redacted per-turn, per-checkpoint, per-model, and per-item evaluation traces from self-run 100% English live runs of **Artificial Mind Engine** (per-turn rows from `v4.2.0`; summary rows from `v4.3.0`–`v4.5.0`). All figures come from our own harness and are not a ranking. The 35-page English technical report files (`paper/AME_alphaXiv_Technical_Report_EN.*` + `paper/AME_arXiv_Submission_EN.tar.gz`, GitHub release `v2026.12-paper`) are bundled alongside the Parquet subsets.

**License scope**: `data/**/*.parquet` is MIT. `paper/**` is CC BY 4.0. The sealed runtime is not included or licensed here.

| Subset (`config_name`) | Rows | Source Run & Key Outcome |
| :--- | ---: | :--- |
| `v48_16run_slm_hybrid_benchmarks` | 16 | **AME v4.8 16-Run SLM, Edge, Active-3B MoE, Hybrid & LoRA Suite (`n=674` items/model, 8 benchmarks, D4 leak `0/550`)**: `Gemma 4 E4B` (`71.18%`, `$0` Ollama), `Solar Mini 4.5` (`80.10%`, `$0.0176`), `Qwen4 35B-A3B` (`82.97%`, `$0.2894`), `Hybrid Gemma 3 4B → Qwen4` (`65.69%`, `+10.67%p vs Bare`, `16.88%` prepare esc / `0` fallbacks), `Hybrid Ministral 3B → Solar` (`65.22%`, `U3 95%`), `Llama 3.2 1B AME-LoRA` (`34.22%`, `U1 2x` `62.50%`), `Base-11` (`Bare 60.86% → v4.6.1 58.25% → v4.7 65.52% → v4.8 64.69%`; `-19.5%` O1 tokens, `Temporal 65.45%`) |
| `v450_5llm_live_benchmarks` | 42 | **AME sealed kernel `v4.5.0` 5-model OpenRouter live suite (`$77.53`, self-run)**: Full LoCoMo Mode B `n=1,986` (`68.58%` Sonnet [Cat 1–4 `60.78%`, Cat 5 `95.52%`] / `68.23%` DeepSeek [Cat 1–4 `60.45%`, Cat 5 `95.07%`; `-49.9%` tok, `$0.60`] / `65.81%` Neon / `58.71%` Opus / `57.60%` Gemma `$0.29`; the `+12.54%p` over `v4.4.0` changes kernel and backbone together, so the kernel-only effect is not isolated), Track 2 humanness `160W/75L/15T` of `250` votes (`68.09%` of decided votes, `64.0%` of all votes; `80.13%` memory awareness; `44.74%` safety boundary; recall `80.00%`; reply HOT F1 `83.55%`; `-57.8%` AI-Slop; `0` D3 leaks observed in tested probes), Track 3 D1 (`n=24`) `100%` Gemma / `95.83%` DeepSeek / `62.5%` Opus and `86.11%` Opus FANToM, Track 4 LME-S `n=70` (`54.29%–62.86%`, below `v4.4.0` `65.71%`; `_abs 80%–100%`; knowledge-update `50%–90%`; multi-session `10%–20%`), Track 1 `Gemma 5,000T` (`95.00%` recall `57/60`, strict knowledge-update `66.67%` `10/15`, `0/5` D3 leaks observed in tested probes, `97.96%` HOT F1, `96.67%` Stroop, `47.01%` AME KV) |
| `marathon_5000t_en` | 10000 | Continuous `5,000`-Turn EN Live Marathon (`v4.2.0`, `gpt-4o-mini`, AME vs. Mind-OFF: `96.67%` vs. `0%` Recall, `58.95%` OpenAI `cached_tokens`, `0` D3/D4 leaks observed in tested probes) |
| `marathon_5000t_checkpoints` | 10 | Checkpoint progression (`t=100, 500, 1000, 2500, 5000`) for AME vs. Mind-OFF |
| `multi_llm_5models_en` | 10 | 5-Model EN Live (`v4.2.0`, `1,000` turns, `750` blind votes across `Claude Sonnet 5.5`, `Gemini 2.5 Flash`, `DeepSeek V3.2`, `Gemma 4 26B A4B`, `GPT-4o mini`; pooled `85.21%` Awareness WR, `pHolm=8.45e-18`) |
| `cogeval_v1_4arms_en` | 4 | CogEval-v1 4-arm comparison (`bare`, `mind_off`, `ame_deepseek`, `ame_gemma`) across D1, HOT, FANToM, FEP Lock, IGT-Conv, D2, D3 & D4 |
| `longmemeval_s_n70_v43_metrics` | 210 | Stratified `LongMemEval-S (n=70)` numerical/judge telemetry across the v4.3.0 AME run (`60.00%`, `42/70`; mean prompt `7,633` vs. `104,123` tokens, `-92.67%`), the v4.2.0 AME run (`38.57%`), and the full-context baseline (`62.86%`, `44/70`) |

## Quick Usage

```python
from datasets import load_dataset

v45 = load_dataset("artificial-mind/ame-eval-traces", "v450_5llm_live_benchmarks", split="test")
print(v45.to_pandas()[["track", "arm_or_model", "primary_metric_name", "primary_metric_pct", "cost_usd"]])
```

## Privacy, Copyright & Governance Notes

- **Strict `D4` Redaction**: The public per-turn table omits private state telemetry. Verification checks the exact reviewed release files. The separate D4 definitions are test inputs, not observed leaks.
- **No Copyright Redistribution**: `longmemeval_s_n70_v43_metrics` stores question IDs, slice types, token counts, latencies, D4 audits, and judge verdicts only (upstream source: `xiaowu0162/longmemeval-cleaned`).
- **Evidence Discipline (`AACIM v2.5.2`)**: All empirical metrics reflect specific harness runs (`[Observed·E3]`) and engineering contract telemetry (`[Engineering·E4]`), distinct from clinical or human cognitive claims.

## Release integrity

| Split | Rows | Bytes | SHA-256 |
| --- | ---: | ---: | --- |
| `marathon_5000t_en` | 10,000 | 56,103 | `4cdff317e36a7581581db82cd30a96fa4ab561894ef08904164f07566aa2b34d` |
| `marathon_5000t_checkpoints` | 10 | 7,106 | `c6a565d628e1d10dd6cc822ce4a745a3857caf41c1db034f588f9d4fe5dd3c0a` |
| `multi_llm_5models_en` | 10 | 7,288 | `334a44398943c1243f12b087f47bedd33398ca8a7e03fda40519340f7bcd1225` |
| `cogeval_v1_4arms_en` | 4 | 7,431 | `d2555ee9ed0688fb4062c4e3896afa78f865540dfbdb1d3a148ff4b15cb97bc5` |
| `longmemeval_s_n70_v43_metrics` | 210 | 9,722 | `86dd42598dc8a3b76eeb688d094af8aa0a6255595360adec5dd0a5aa68c78e9e` |
| `v450_5llm_live_benchmarks` | 42 | 15,365 | `74c10e98f9b57cb90646f441185b623ff4cbb55ab5bb4fd912d12b36288a02cc` |
| `v48_16run_slm_hybrid_benchmarks` | 16 | 10,645 | `0a2e0be4c1d98d5223e71f38024c6cecf6e1142f15a67af7f4a498dfd4af9744` |

## Technical Reports & Archival Citations

- **Paper 1 (Foundational, `v4.5.3`)**: 35-page EN / 38-page KO ([GitHub Release `v2026.12-paper`](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper); `AME_arXiv_Submission_EN.tar.gz` in `paper/`) · **Zenodo Concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170) (archived `v4.5.2` baseline: [10.5281/zenodo.24712522](https://doi.org/10.5281/zenodo.24712522)) · **alphaXiv**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
- **Paper 2 (AME v4.8 Edge, SLM & Active-3B MoE Follow-Up)**: 18-page EN ([`paper/followup-v48-slm/`](https://github.com/bearrhee/artificial-mind-engine/tree/main/paper/followup-v48-slm) · [GitHub Release `v2026.12-paper-v48`](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper-v48) · [Live PDF](https://artificialmind.me/AME_v48_SLM_Followup_Paper_EN.pdf)) · **Zenodo Concept DOI**: [10.5281/zenodo.24991140](https://doi.org/10.5281/zenodo.24991140) (`v4.8.0`: [10.5281/zenodo.24991141](https://doi.org/10.5281/zenodo.24991141)) · **alphaXiv Preprint**: [2612.ame-persistent-cognitive-agents-edge-models](https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models)
- **GitHub Source**: [bearrhee/artificial-mind-engine](https://github.com/bearrhee/artificial-mind-engine) (`OpenAPI 1.3.0 / Kernel v4.8.0`)
- **6-Vertical Scope (`[Model Assumption]`, 0 signed B2B contracts today)**: Standalone B2B SaaS / Zero-Key VPC projections (`2027E–2031E`, B2C excluded) span 6 verticals including **Personal AI Agents** (Day-1 `v1.1.0` `custom` + `personal_agent`; proposed `v5.2 / §13.5.P` RFC): `$33.13M` 2031E Base ARR (`251` accts, `91.3%` modeled B2B SaaS GM, strictly separated from B2C GM `89–93%` LLM-only / `77–79%` post-fees), `$58.76M` 5Y rev, and `$229.12M` 5Y est. customer net savings (`3.90x` 5Y ROI).
