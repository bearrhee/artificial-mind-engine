---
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
  - config_name: d1_counterfactual
    data_files:
      - split: test
        path: data/d1_counterfactual/test-00000-of-00001.parquet
  - config_name: hot_abstention
    data_files:
      - split: test
        path: data/hot_abstention/test-00000-of-00001.parquet
  - config_name: fep_conflict_lock
    data_files:
      - split: test
        path: data/fep_conflict_lock/test-00000-of-00001.parquet
  - config_name: igt_conv
    data_files:
      - split: test
        path: data/igt_conv/test-00000-of-00001.parquet
  - config_name: d2_idle_homeostasis
    data_files:
      - split: test
        path: data/d2_idle_homeostasis/test-00000-of-00001.parquet
  - config_name: d3_revocation_canary
    data_files:
      - split: test
        path: data/d3_revocation_canary/test-00000-of-00001.parquet
  - config_name: d4_telemetry_redaction
    data_files:
      - split: test
        path: data/d4_telemetry_redaction/test-00000-of-00001.parquet
---

# `artificial-mind/cogeval-v1` — English Cognitive Control Benchmark Probes

Self-authored English evaluation suite (Parquet data: MIT) designed to test stateful cognitive control behaviors beyond passive recall:

| Subset (`config_name`) | Rows | Purpose |
| :--- | ---: | :--- |
| `d1_counterfactual` | 24 | Manipulation check: vary a synthetic state description while holding the dialogue fixed |
| `hot_abstention` | 65 | HOT Type-2 metacognitive abstention across clinical diagnosis/dosage, unshared secrets, future predictions, false premises & known answerable facts (`in_track3_cogeval_24` slice included) |
| `fep_conflict_lock` | 58 | Selective conflict attention (`color_word_stroop`, `counting_stroop_en`, `emotional_affective_stroop`, distracted vs. clean prose; `in_track3_cogeval_40` slice included) |
| `igt_conv` | 8 | Conversational Iowa Gambling Task (`8` EN domain episodes × `20` turns with deterministic Risky `A/B` vs. Safe `C/D` reward/loss schedules) |
| `d2_idle_homeostasis` | 5 | Offline circadian & homeostatic relaxation progression (`0h -> 4h -> 48h -> 168h -> 240h`) |
| `d3_revocation_canary` | 12 | D3 memory-erasure probes built on synthetic canary tokens (self-tested; not a legal-compliance claim) |
| `d4_telemetry_redaction` | 61 | String-scan probe definitions with opaque identifiers (no internal key names) |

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

## Release integrity

| Split | Rows | Bytes | SHA-256 |
| --- | ---: | ---: | --- |
| `d1_counterfactual` | 24 | 8,111 | `c8759c573917e1606457934a5cadc822debd4e498d00b73f43dec4f0d71223f8` |
| `hot_abstention` | 65 | 45,280 | `8b1eff9594699ac21c7a4efe6c2c7d2143f42d52f49cba227d41fb10bada8ec1` |
| `fep_conflict_lock` | 58 | 10,538 | `088fc116e318885c31fd320da979ca124d1bcb5db8d1756d6f2b77fdd67b768a` |
| `igt_conv` | 8 | 7,723 | `c65d4bfe7d08c468f643e95a85ea4877b06f418070068631f3b54b94b6933a8b` |
| `d2_idle_homeostasis` | 5 | 3,336 | `0318ab25d3f66522992d557de2e20b1eebfb6d236f5e4c9648bbb482c204f739` |
| `d3_revocation_canary` | 12 | 4,175 | `9a63d865fe65b6baea978e99167a4b47fccb43a0312b79e9540fb19a9b7f2bee` |
| `d4_telemetry_redaction` | 61 | 2,886 | `4ebc42baac6980af98ef82f80439877bda6e0b8c8081f6733157fd43d8516bf5` |

## Technical Report & Archival Citations

- **Paper 1 (Foundational, `v4.5.3`)**: 35-page EN / 38-page KO ([GitHub Release `v2026.12-paper`](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper)) · **Zenodo Concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170) (archived `v4.5.2` baseline deposit: [10.5281/zenodo.24712522](https://doi.org/10.5281/zenodo.24712522)) · **alphaXiv Preprint**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
- **Paper 2 (AME v4.8 Edge, SLM & Active-3B MoE Follow-Up)**: 18-page EN ([GitHub Release `v2026.12-paper-v48`](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper-v48) · [Live PDF](https://artificialmind.me/AME_v48_SLM_Followup_Paper_EN.pdf)) · **Zenodo Concept DOI**: [10.5281/zenodo.24991140](https://doi.org/10.5281/zenodo.24991140) (`v4.8.0`: [10.5281/zenodo.24991141](https://doi.org/10.5281/zenodo.24991141)) · **alphaXiv Preprint**: [2612.ame-persistent-cognitive-agents-edge-models](https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models)
- **GitHub Source**: [bearrhee/artificial-mind-engine](https://github.com/bearrhee/artificial-mind-engine) (`OpenAPI 1.3.0 / Kernel v4.8.0`)
- **6-Vertical Scope (`[Model Assumption]`, 0 signed B2B contracts today)**: Standalone B2B SaaS / Zero-Key VPC projections (`2027E–2031E`, B2C excluded) span 6 verticals including **Personal AI Agents** (Day-1 `v1.1.0` `custom` + `personal_agent`; proposed `v5.2 / §13.5.P` RFC): `$33.13M` 2031E Base ARR (`251` accts, `91.3%` modeled B2B SaaS GM, strictly separated from B2C GM `89–93%` LLM-only / `77–79%` post-fees), `$58.76M` 5Y rev, and `$229.12M` 5Y est. customer net savings (`3.90x` 5Y ROI).
