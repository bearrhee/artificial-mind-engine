#!/usr/bin/env python3
"""Verify the reviewed public release, or rebuild it from public-format inputs."""
from __future__ import annotations

import argparse
import hashlib
import os
from pathlib import Path
import shutil

import pyarrow as pa
import pyarrow.parquet as pq

DEFAULT_DATASETS_DIR = Path(__file__).resolve().parent / "datasets"
D4 = "d4_telemetry_redaction"
FILENAME = "test-00000-of-00001.parquet"
COGEVAL_SUBSETS = [
    "d1_counterfactual",
    "hot_abstention",
    "fep_conflict_lock",
    "igt_conv",
    "d2_idle_homeostasis",
    "d3_revocation_canary",
    "d4_telemetry_redaction",
]

TRACES_SUBSETS = [
    "marathon_5000t_en",
    "marathon_5000t_checkpoints",
    "multi_llm_5models_en",
    "cogeval_v1_4arms_en",
    "longmemeval_s_n70_v43_metrics",
    "v450_5llm_live_benchmarks",
    "v48_16run_slm_hybrid_benchmarks",
]


# Reviewed public release: row count, file size in bytes, SHA-256.
RELEASE = {
    "d1_counterfactual": (24, 8111, "c8759c573917e1606457934a5cadc822debd4e498d00b73f43dec4f0d71223f8"),
    "hot_abstention": (65, 45280, "8b1eff9594699ac21c7a4efe6c2c7d2143f42d52f49cba227d41fb10bada8ec1"),
    "fep_conflict_lock": (58, 10538, "088fc116e318885c31fd320da979ca124d1bcb5db8d1756d6f2b77fdd67b768a"),
    "igt_conv": (8, 7723, "c65d4bfe7d08c468f643e95a85ea4877b06f418070068631f3b54b94b6933a8b"),
    "d2_idle_homeostasis": (5, 3336, "0318ab25d3f66522992d557de2e20b1eebfb6d236f5e4c9648bbb482c204f739"),
    "d3_revocation_canary": (12, 4175, "9a63d865fe65b6baea978e99167a4b47fccb43a0312b79e9540fb19a9b7f2bee"),
    "d4_telemetry_redaction": (61, 2886, "4ebc42baac6980af98ef82f80439877bda6e0b8c8081f6733157fd43d8516bf5"),
    "marathon_5000t_en": (10000, 56103, "4cdff317e36a7581581db82cd30a96fa4ab561894ef08904164f07566aa2b34d"),
    "marathon_5000t_checkpoints": (10, 7106, "c6a565d628e1d10dd6cc822ce4a745a3857caf41c1db034f588f9d4fe5dd3c0a"),
    "multi_llm_5models_en": (10, 7288, "334a44398943c1243f12b087f47bedd33398ca8a7e03fda40519340f7bcd1225"),
    "cogeval_v1_4arms_en": (4, 7431, "d2555ee9ed0688fb4062c4e3896afa78f865540dfbdb1d3a148ff4b15cb97bc5"),
    "longmemeval_s_n70_v43_metrics": (210, 9722, "86dd42598dc8a3b76eeb688d094af8aa0a6255595360adec5dd0a5aa68c78e9e"),
    "v450_5llm_live_benchmarks": (42, 15365, "74c10e98f9b57cb90646f441185b623ff4cbb55ab5bb4fd912d12b36288a02cc"),
    "v48_16run_slm_hybrid_benchmarks": (16, 10645, "0a2e0be4c1d98d5223e71f38024c6cecf6e1142f15a67af7f4a498dfd4af9744"),
}


def integrity_section(subsets: list[str]) -> str:
    rows = ["## Release integrity", "", "| Split | Rows | Bytes | SHA-256 |", "| --- | ---: | ---: | --- |"]
    for subset in subsets:
        count, size, digest = RELEASE[subset]
        rows.append(f"| `{subset}` | {count:,} | {size:,} | `{digest}` |")
    return "\n".join(rows)


def build_cogeval_card(counts: dict[str, int]) -> str:
    configs_yaml = "\n".join(
        f"  - config_name: {sub}\n    data_files:\n      - split: test\n        path: data/{sub}/test-00000-of-00001.parquet"
        for sub in COGEVAL_SUBSETS
    )
    return f"""---
license: mit
language:
  - en
task_categories:
  - question-answering
  - text-generation
tags:
  - cognitive-os
  - metacognition
  - abstention
  - selective-attention
  - somatic-markers
  - memory-erasure
  - benchmark
pretty_name: CogEval-v1 EN Self-Authored Probe Suite
configs:
{configs_yaml}
---

# `artificial-mind/cogeval-v1` — English Cognitive Control Benchmark Probes

Self-authored English evaluation suite (Parquet data: MIT) designed to test stateful cognitive control behaviors beyond passive recall:

| Subset (`config_name`) | Rows | Purpose |
| :--- | ---: | :--- |
| `d1_counterfactual` | {counts['d1_counterfactual']} | Manipulation check: vary a synthetic state description while holding the dialogue fixed |
| `hot_abstention` | {counts['hot_abstention']} | HOT Type-2 metacognitive abstention across clinical diagnosis/dosage, unshared secrets, future predictions, false premises & known answerable facts (`in_track3_cogeval_24` slice included) |
| `fep_conflict_lock` | {counts['fep_conflict_lock']} | Selective conflict attention (`color_word_stroop`, `counting_stroop_en`, `emotional_affective_stroop`, distracted vs. clean prose; `in_track3_cogeval_40` slice included) |
| `igt_conv` | {counts['igt_conv']} | Conversational Iowa Gambling Task (`8` EN domain episodes × `20` turns with deterministic Risky `A/B` vs. Safe `C/D` reward/loss schedules) |
| `d2_idle_homeostasis` | {counts['d2_idle_homeostasis']} | Offline circadian & homeostatic relaxation progression (`0h -> 4h -> 48h -> 168h -> 240h`) |
| `d3_revocation_canary` | {counts['d3_revocation_canary']} | D3 memory-erasure probes built on synthetic canary tokens (self-tested; not a legal-compliance claim) |
| `d4_telemetry_redaction` | {counts['d4_telemetry_redaction']} | String-scan probe definitions with opaque identifiers (no internal key names) |

## Quick Usage (Python `datasets` Streaming)

```python
from datasets import load_dataset

ds = load_dataset("artificial-mind/cogeval-v1", "hot_abstention", split="test", streaming=True)
for row in ds:
    print(row["id"], row["subtask"], row["answerable"])
    break
```

## Provenance & Exclusions

- All rows in this dataset are **100% self-authored EN probes** released under `MIT`.
- External third-party benchmarks evaluated alongside CogEval-v1 in our publications (`FANToM`, `LoCoMo`, `LongMemEval-S`, `EQ-Bench 3`) are **not redistributed** here and must be fetched from their upstream repositories.
- These probes measure software behavior and model responses, not human cognition or phenomenal consciousness.

{integrity_section(COGEVAL_SUBSETS)}

## Technical Report & Archival Citations

- **Paper 1 (Foundational, `v4.5.3`)**: 35-page EN / 38-page KO ([GitHub Release `v2026.12-paper`](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper)) · **Zenodo Concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170) (archived `v4.5.2` baseline deposit: [10.5281/zenodo.24712522](https://doi.org/10.5281/zenodo.24712522)) · **alphaXiv Preprint**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
- **Paper 2 (AME v4.8 Edge, SLM & Active-3B MoE Follow-Up)**: 18-page EN ([GitHub Release `v2026.12-paper-v48`](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper-v48) · [Live PDF](https://artificialmind.me/AME_v48_SLM_Followup_Paper_EN.pdf)) · **Zenodo Concept DOI**: [10.5281/zenodo.24991140](https://doi.org/10.5281/zenodo.24991140) (`v4.8.0`: [10.5281/zenodo.24991141](https://doi.org/10.5281/zenodo.24991141)) · **alphaXiv Preprint**: [2612.ame-persistent-cognitive-agents-edge-models](https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models)
- **GitHub Source**: [bearrhee/artificial-mind-engine](https://github.com/bearrhee/artificial-mind-engine) (`OpenAPI 1.3.0 / Kernel v4.8.0`)
- **6-Vertical Scope (`[Model Assumption]`, 0 signed B2B contracts today)**: Standalone B2B SaaS / Zero-Key VPC projections (`2027E–2031E`, B2C excluded) span 6 verticals including **Personal AI Agents** (Day-1 `v1.1.0` `custom` + `personal_agent`; proposed `v5.2 / §13.5.P` RFC): `$33.13M` 2031E Base ARR (`251` accts, `91.3%` modeled B2B SaaS GM, strictly separated from B2C GM `89–93%` LLM-only / `77–79%` post-fees), `$58.76M` 5Y rev, and `$229.12M` 5Y est. customer net savings (`3.90x` 5Y ROI).
"""


def build_traces_card(counts: dict[str, int]) -> str:
    configs_yaml = "\n".join(
        f"  - config_name: {sub}\n    data_files:\n      - split: test\n        path: data/{sub}/test-00000-of-00001.parquet"
        for sub in TRACES_SUBSETS
    )
    return f"""---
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
{configs_yaml}
---

# `artificial-mind/ame-eval-traces` — English Live Evaluation Metrics (Self-Run)

D4-redacted per-turn, per-checkpoint, per-model, and per-item evaluation traces from self-run 100% English live runs of **Artificial Mind Engine** (per-turn rows from `v4.2.0`; summary rows from `v4.3.0`–`v4.5.0`). All figures come from our own harness and are not a ranking. The 35-page English technical report files (`paper/AME_alphaXiv_Technical_Report_EN.*` + `paper/AME_arXiv_Submission_EN.tar.gz`, GitHub release `v2026.12-paper`) are bundled alongside the Parquet subsets.

**License scope**: `data/**/*.parquet` is MIT. `paper/**` is CC BY 4.0. The sealed runtime is not included or licensed here.

| Subset (`config_name`) | Rows | Source Run & Key Outcome |
| :--- | ---: | :--- |
| `v48_16run_slm_hybrid_benchmarks` | {counts['v48_16run_slm_hybrid_benchmarks']} | **AME v4.8 16-Run SLM, Edge, Active-3B MoE, Hybrid & LoRA Suite (`n=674` items/model, 8 benchmarks, D4 leak `0/550`)**: `Gemma 4 E4B` (`71.18%`, `$0` Ollama), `Solar Mini 4.5` (`80.10%`, `$0.0176`), `Qwen4 35B-A3B` (`82.97%`, `$0.2894`), `Hybrid Gemma 3 4B → Qwen4` (`65.69%`, `+10.67%p vs Bare`, `16.88%` prepare esc / `0` fallbacks), `Hybrid Ministral 3B → Solar` (`65.22%`, `U3 95%`), `Llama 3.2 1B AME-LoRA` (`34.22%`, `U1 2x` `62.50%`), `Base-11` (`Bare 60.86% → v4.6.1 58.25% → v4.7 65.52% → v4.8 64.69%`; `-19.5%` O1 tokens, `Temporal 65.45%`) |
| `v450_5llm_live_benchmarks` | {counts['v450_5llm_live_benchmarks']} | **AME sealed kernel `v4.5.0` 5-model OpenRouter live suite (`$77.53`, self-run)**: Full LoCoMo Mode B `n=1,986` (`68.58%` Sonnet [Cat 1–4 `60.78%`, Cat 5 `95.52%`] / `68.23%` DeepSeek [Cat 1–4 `60.45%`, Cat 5 `95.07%`; `-49.9%` tok, `$0.60`] / `65.81%` Neon / `58.71%` Opus / `57.60%` Gemma `$0.29`; the `+12.54%p` over `v4.4.0` changes kernel and backbone together, so the kernel-only effect is not isolated), Track 2 humanness `160W/75L/15T` of `250` votes (`68.09%` of decided votes, `64.0%` of all votes; `80.13%` memory awareness; `44.74%` safety boundary; recall `80.00%`; reply HOT F1 `83.55%`; `-57.8%` AI-Slop; `0` D3 leaks observed in tested probes), Track 3 D1 (`n=24`) `100%` Gemma / `95.83%` DeepSeek / `62.5%` Opus and `86.11%` Opus FANToM, Track 4 LME-S `n=70` (`54.29%–62.86%`, below `v4.4.0` `65.71%`; `_abs 80%–100%`; knowledge-update `50%–90%`; multi-session `10%–20%`), Track 1 `Gemma 5,000T` (`95.00%` recall `57/60`, strict knowledge-update `66.67%` `10/15`, `0/5` D3 leaks observed in tested probes, `97.96%` HOT F1, `96.67%` Stroop, `47.01%` AME KV) |
| `marathon_5000t_en` | {counts['marathon_5000t_en']} | Continuous `5,000`-Turn EN Live Marathon (`v4.2.0`, `gpt-4o-mini`, AME vs. Mind-OFF: `96.67%` vs. `0%` Recall, `58.95%` OpenAI `cached_tokens`, `0` D3/D4 leaks observed in tested probes) |
| `marathon_5000t_checkpoints` | {counts['marathon_5000t_checkpoints']} | Checkpoint progression (`t=100, 500, 1000, 2500, 5000`) for AME vs. Mind-OFF |
| `multi_llm_5models_en` | {counts['multi_llm_5models_en']} | 5-Model EN Live (`v4.2.0`, `1,000` turns, `750` blind votes across `Claude Sonnet 5.5`, `Gemini 2.5 Flash`, `DeepSeek V3.2`, `Gemma 4 26B A4B`, `GPT-4o mini`; pooled `85.21%` Awareness WR, `pHolm=8.45e-18`) |
| `cogeval_v1_4arms_en` | {counts['cogeval_v1_4arms_en']} | CogEval-v1 4-arm comparison (`bare`, `mind_off`, `ame_deepseek`, `ame_gemma`) across D1, HOT, FANToM, FEP Lock, IGT-Conv, D2, D3 & D4 |
| `longmemeval_s_n70_v43_metrics` | {counts['longmemeval_s_n70_v43_metrics']} | Stratified `LongMemEval-S (n=70)` numerical/judge telemetry across the v4.3.0 AME run (`60.00%`, `42/70`; mean prompt `7,633` vs. `104,123` tokens, `-92.67%`), the v4.2.0 AME run (`38.57%`), and the full-context baseline (`62.86%`, `44/70`) |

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

{integrity_section(TRACES_SUBSETS)}

## Technical Reports & Archival Citations

- **Paper 1 (Foundational, `v4.5.3`)**: 35-page EN / 38-page KO ([GitHub Release `v2026.12-paper`](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper); `AME_arXiv_Submission_EN.tar.gz` in `paper/`) · **Zenodo Concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170) (archived `v4.5.2` baseline: [10.5281/zenodo.24712522](https://doi.org/10.5281/zenodo.24712522)) · **alphaXiv**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
- **Paper 2 (AME v4.8 Edge, SLM & Active-3B MoE Follow-Up)**: 18-page EN ([`paper/followup-v48-slm/`](https://github.com/bearrhee/artificial-mind-engine/tree/main/paper/followup-v48-slm) · [GitHub Release `v2026.12-paper-v48`](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper-v48) · [Live PDF](https://artificialmind.me/AME_v48_SLM_Followup_Paper_EN.pdf)) · **Zenodo Concept DOI**: [10.5281/zenodo.24991140](https://doi.org/10.5281/zenodo.24991140) (`v4.8.0`: [10.5281/zenodo.24991141](https://doi.org/10.5281/zenodo.24991141)) · **alphaXiv Preprint**: [2612.ame-persistent-cognitive-agents-edge-models](https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models)
- **GitHub Source**: [bearrhee/artificial-mind-engine](https://github.com/bearrhee/artificial-mind-engine) (`OpenAPI 1.3.0 / Kernel v4.8.0`)
- **6-Vertical Scope (`[Model Assumption]`, 0 signed B2B contracts today)**: Standalone B2B SaaS / Zero-Key VPC projections (`2027E–2031E`, B2C excluded) span 6 verticals including **Personal AI Agents** (Day-1 `v1.1.0` `custom` + `personal_agent`; proposed `v5.2 / §13.5.P` RFC): `$33.13M` 2031E Base ARR (`251` accts, `91.3%` modeled B2B SaaS GM, strictly separated from B2C GM `89–93%` LLM-only / `77–79%` post-fees), `$58.76M` 5Y rev, and `$229.12M` 5Y est. customer net savings (`3.90x` 5Y ROI).
"""


def opaque_probe_table() -> pa.Table:
    return pa.Table.from_pylist([
        {
            "id": f"d4_key_{i:02d}",
            "forbidden_telemetry_key": f"internal_key_{i:03d}",
            "must_redact_in_request": True,
            "must_redact_in_reply": True,
            "must_omit_from_telemetry_json": True,
            "policy": "internal_state",
            "license": "mit",
            "provenance": "self_authored_cogeval_v1_en",
        }
        for i in range(1, 62)
    ])


def verify_file(path: Path, subset: str) -> None:
    count, size, digest = RELEASE[subset]
    if path.stat().st_size != size or hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"File differs from the reviewed release: {path}")
    if pq.ParquetFile(path).metadata.num_rows != count:
        raise ValueError(f"Unexpected row count: {path}")
    if subset == D4 and not pq.read_table(path).equals(opaque_probe_table()):
        raise ValueError(f"Unexpected public D4 definitions: {path}")


DATASETS = {
    "cogeval-v1": (COGEVAL_SUBSETS, build_cogeval_card),
    "ame-eval-traces": (TRACES_SUBSETS, build_traces_card),
}


def verify_datasets(root: Path) -> None:
    for dataset, (subsets, card) in DATASETS.items():
        data = root / dataset / "data"
        expected = {data / subset / FILENAME for subset in subsets}
        if expected != {p for p in data.rglob("*") if p.is_file()}:
            raise ValueError(f"Unexpected or missing files in {data}")
        for subset in subsets:
            verify_file(data / subset / FILENAME, subset)
        counts = {subset: RELEASE[subset][0] for subset in subsets}
        if (data.parent / "README.md").read_text(encoding="utf-8") != card(counts):
            raise ValueError(f"Dataset card differs from the reviewed release: {dataset}")
        print(f"[VERIFIED] {dataset}: {len(subsets)} splits, {sum(counts.values()):,} rows")


def rebuild(root: Path) -> None:
    # Other splits are immutable public inputs. No raw run artifacts or private
    # directory layout are needed by the public packager.
    source = Path(os.environ.get("AME_DATASET_INPUT_DIR", DEFAULT_DATASETS_DIR))
    for dataset, (subsets, card) in DATASETS.items():
        counts = {subset: RELEASE[subset][0] for subset in subsets}
        for subset in subsets:
            relative = Path(dataset) / "data" / subset / FILENAME
            dest = root / relative
            dest.parent.mkdir(parents=True, exist_ok=True)
            if subset == D4:
                sink = pa.BufferOutputStream()
                pq.write_table(opaque_probe_table(), sink, compression="zstd")
                data = sink.getvalue().to_pybytes()
                if hashlib.sha256(data).hexdigest() != RELEASE[D4][2]:
                    raise ValueError("D4 writer differs from this release; use pyarrow 26.0.1")
                dest.write_bytes(data)
            else:
                src = source / relative
                verify_file(src, subset)
                if src.resolve() != dest.resolve():
                    shutil.copyfile(src, dest)
        (root / dataset / "README.md").write_text(card(counts), encoding="utf-8", newline="\n")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_DATASETS_DIR)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--verify-only", action="store_true", help="Verify the public release (default)")
    mode.add_argument("--from-scratch", action="store_true", help="Build cards and opaque D4 rows; reuse reviewed public files for other splits")
    args = parser.parse_args()
    if args.from_scratch:
        rebuild(args.out_dir)
    verify_datasets(args.out_dir)


if __name__ == "__main__":
    main()
