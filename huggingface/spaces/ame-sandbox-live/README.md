---
title: Artificial Mind Engine — Live Sandbox
emoji: 🧠
colorFrom: green
colorTo: indigo
sdk: static
app_file: index.html
license: mit
short_description: Interactive OpenAPI 3.1 Cognitive OS Sandbox (D2/D3/D4)
tags:
  - cognitive-os
  - agent-memory
  - memory-management
  - openapi
  - hot-abstention
  - memory-revocation
  - safety-governance
  - sandbox
---

# Artificial Mind Engine (AME) — Live Interactive Sandbox

Welcome to the **Hugging Face Static Space** for **Artificial Mind Engine (`MIT` Open Interface & Contract Sandbox)**, connected live via CORS (`https://artificialmind.me/ame-demo`) with zero API key and zero cold-start delay.

> **"LLMs are swappable stateless CPUs; Artificial Mind Engine is the proprietary stateful cognitive OS kernel responsible for persistence, adaptability, and emotional coherence."**

## What You Can Test Here (Zero API Key Required)

This Space renders the interactive **MIT Open Interface Console** (`packages/sandbox-server/src/demo-ui.html`) backed by the live public OpenAPI 3.1 contract sandbox (`https://artificialmind.me/ame-demo`). You can also self-host locally with the public demo deployment template:

1. **Pre-populated 1-Click Scenario Presets** — test deterministic cognitive invariants immediately:
   - **D3 memory erasure:** Seed a test canary, request deletion, then check whether it returns.
   - **HOT Type-2 Abstention (`FAR 0%`)**: Test unverifiable medical/future predictions vs. grounded recall.
   - **Conflict probes:** Compare answers to conflicting and ordinary inputs.
   - **Idle time:** Submit an `idle-tick` and compare the next reply.
   - **D4 internal-state scan:** Inspect request telemetry for forbidden internal keys.
2. **Domain Profiles (`5` Built-in), 5-Tier + 9 Purpose Presets (`GET /v1/presets`), & Multi-LLM Routing**: Domains `game_npc`, `companion_chat`, `counseling_coach`, `personal_agent`, and `custom`, 5 canonical SLM/Hybrid presets (`nano_on_device`, `edge_standalone`, `hybrid_edge_moe`, `mid_moe_standalone`, `frontier_full`), 9 live-benchmarked `purposePresets` (`ko/en/zh_tw/ja_character_chat`, `general_work_hybrid`, `ko_personal_agent_hybrid`, `coding_workbench_hybrid`, `reasoning_jev_hybrid`, `long_term_memory_sovereign`), dry-run `POST /v1/presets/resolve`, and Mode A `presetId` + direct 1–6 `llms` routing (`auto|cascade|failover|consensus`) on `OpenAPI v1.3.0` (100% backward-compatible with `v1.1.0`/`v1.2.0`; see [`docs/API_MANUAL_EN.md`](https://github.com/bearrhee/artificial-mind-engine/blob/main/docs/API_MANUAL_EN.md)).
3. **Full OpenAPI 3.1 Explorer (`v1.3.0`)**: Inspect schemas (`spec/openapi.yaml`) across `/v1/presets`, `/v1/presets/resolve`, `/v1/minds`, `/prepare`, `/settle`, `/turn`, `/turn/stream`, `/idle-tick` (`proactiveVerdict`), `/connectors/{connectorId}/revoke` (`D3` cascade), `/egress-check` (`D4` firewall), `/memories` (`GET`/`POST`/`DELETE`), `/memories/search`, `/telemetry`, and `/simulate-batch`.

## Provenance & Scope Disclosure

- **Contract Sandbox vs. Sealed Kernel**: This Space connects to the public **MIT Open Interface Contract Sandbox (`sandbox-contract`)** (`https://artificialmind.me/ame-demo`), illustrating the OpenAPI 3.1 endpoints, KV prefix hint structure, D2/D3/D4 contracts, and mock replies. It does not run the sealed production kernel (`sealed-kernel`), and mock outputs or cache estimates do not measure live benchmark performance.
- **Shared Demo Isolation**: The hosted sandbox isolates browser sessions via a per-visitor `X-AME-Visitor-Token` header; it is a shared public demo, so do not submit personal or confidential data.
- **Evidence & Scope Separation**: Contract schemas and telemetry checks here are engineering specifications (`[Engineering·E4]`); self-run empirical LLM benchmarks (`v4.5.0` on Mode B, `v4.5.1` live gateway) are reported separately in [`artificial-mind/ame-benchmarks`](https://huggingface.co/spaces/artificial-mind/ame-benchmarks) and [`artificial-mind/ame-eval-traces`](https://huggingface.co/datasets/artificial-mind/ame-eval-traces), kept distinct from unverified cognitive hypotheses (`P9`, `[Assumption·E4]`).

## Enterprise Cost Savings & 6-Vertical B2B Forecast (`[Model Assumption]`)

> **Scope & Disclosures (`[Model Assumption]`):** Standalone 6-vertical B2B SaaS / Zero-Key VPC projections for `2027E–2031E` (**0 signed B2B contracts today**; B2C excluded). Modeled B2B SaaS gross margin (`91.3%`) is strictly separated from B2C gross margin (`89–93%` LLM cost only; `77–79%` after payment/creator fees).

| Standalone 6-Vertical B2B Metric (`2027E–2031E`, B2C Excluded) | Conservative (`114` accts) | **Base Target (`251` accts)** | Upside (`422` accts) |
| :--- | ---: | ---: | ---: |
| `2031E` B2B ARR / `5Y` Cumulative B2B Revenue | `$9.69M` / **`$17.34M`** | **`$33.13M`** / **`$58.76M`** | `$77.02M` / **`$136.14M`** |
| `5Y` Est. Customer Net Savings (After ACV) | `$68.18M` | **`$229.12M`** (`$128.67M/yr` in 2031E) | `$527.45M` |
| Net Customer ROI (`5Y` / `2031E`) &amp; Modeled B2B GM | `3.93×` / `91.1%` | **`3.90×` (`3.88×` 2031E; `3.5×–4.5×` by vertical)** / **`91.3%`** | `3.87×` / `91.3%` |

- **Vertical #6 — Personal AI Agents (`[Model Assumption]`):** `$160K` ACV, `$7.20M` 2031E ARR (`45` accts), `+$672K/yr` customer net saved (`4.20×` ROI), `$12.99M` 5Y rev, `$54.56M` 5Y net savings.
- **Market Sizing &amp; Valuation (`[Model Assumption]`):** Personal Agent Middleware SAM `+$280M` (`2026E`) → `+$1.5B–$2.1B` (`2030–2031E`); Combined 6-vertical SAM `$728M → $2.0B–$2.5B+`. Standalone 2031E valuation `$662.6M` Base (`20×`), `$1.93B` Upside (`25×`); comp-grounded M&amp;A bands Stage A `$60M–$150M`, Stage B `$250M–$1.0B`, Stage C `$700M–$2.5B+`.

## Links

- **Hugging Face Organization**: [huggingface.co/artificial-mind](https://huggingface.co/artificial-mind)
- **GitHub Repository (MIT SDKs & Docs)**: [bearrhee/artificial-mind-engine](https://github.com/bearrhee/artificial-mind-engine)
- **Interactive Benchmark Explorer**: [huggingface.co/spaces/artificial-mind/ame-benchmarks](https://huggingface.co/spaces/artificial-mind/ame-benchmarks)
- **Parquet Datasets**: [`cogeval-v1`](https://huggingface.co/datasets/artificial-mind/cogeval-v1) · [`ame-eval-traces`](https://huggingface.co/datasets/artificial-mind/ame-eval-traces)
- **Technical Report (`v2026.12-paper` · 35-page EN / 38-page KO)**: [GitHub Release v2026.12-paper](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper) · **Zenodo Concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170) (archived `v4.5.2` baseline deposit: [10.5281/zenodo.24712522](https://doi.org/10.5281/zenodo.24712522))
- **alphaXiv Preprint**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
- **Paper 2 (`AME v4.8.0` SLM & Hybrid MoE · 18-page EN)**: [Live PDF](https://artificialmind.me/AME_v48_SLM_Followup_Paper_EN.pdf) · **Zenodo Concept DOI**: [10.5281/zenodo.24991140](https://doi.org/10.5281/zenodo.24991140) (`v4.8.0`: [10.5281/zenodo.24991141](https://doi.org/10.5281/zenodo.24991141)) · **alphaXiv Preprint**: [2612.ame-persistent-cognitive-agents-edge-models](https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models)
- **Website**: [artificialmind.me](https://artificialmind.me)
