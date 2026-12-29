---
title: Artificial Mind Engine — Benchmark Explorer
emoji: 📊
colorFrom: blue
colorTo: gray
sdk: static
app_file: index.html
license: mit
short_description: AME AMB 11/11 Self-Run (6x #1, 21.6K Q) & v4.8 Benchmarks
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

Interactive results for **AME AMB (`agentmemorybenchmark.ai`) 11/11 Active Self-Run (`21,612` queries, `AME + Qwen3 Embedding + Rerank`, self-hosted local GPU `API $0`)** and **AME v4.8 (18-Model Post-Migration & 16-Run Edge/SLM/MoE)** alongside **Paper 1 (v4.5.3)** production dual-router and Mode B runs.

## AMB (`agentmemorybenchmark.ai`) 11/11 Active Self-Run (`21,612` Queries · Self-Hosted GPU `API $0`)

> **Transparent Disclosures:** Self-run on locally patched AMB harness (resume/budget cap, Windows filename handling; zero changes to AMB dataset prompts or scoring formulas — locally patched `openai.py` routed OpenRouter with global `reasoning=low` on both answer & judge LLMs and JSON-parse retry) with opt-in AME adapter flags; compared against published AMB tables (not a third-party audit; independent verification pending). Retrieval stack: `Qwen/Qwen3-Embedding-4B` + `Qwen/Qwen3-VL-Embedding-2B` + `BAAI/bge-reranker-v2-m3` / `Qwen3-Reranker-0.6B` (self-hosted local GPU `API $0`; hosted `https://artificialmind.me/ame-api` currently runs CPU `BM25+` + `FastEmbed` visual sidecar without GPU sidecars); answer LLM `google/gemini-3.1-pro-preview` (`reasoning=low`), judge `google/gemini-2.5-flash-lite`. **Retraction:** SupportBench Nextcloud (prior 76.32%) was voluntarily withdrawn pending clean re-evaluation after an internal 3-model audit detected prompt-example overlap in the evaluation adapter. **Excluded scope:** 4 remaining `Recall-Eval` splits (`funes-memory`, `swe-chat-pt`, `swe-chat-zh`, `thomasmustier-pi-sessions`) were not run on `Qwen3-4B+BGE` (earlier AME stacks scored `53.8%–86.0%`), and `BEAM 10M` is unrun. **`0` signed/paid B2B contracts today.**
>
> **Track A vs. Track B:**
> - **Track A (`Self-Hosted Local GPU Qwen3 · AMB 11/11 · API $0`):** Open-weight self-hosted GPU retrieval & reranking (`21,612` queries · `6× #1` · `1× #2` · `1× #3` · `8/11 Top-3`, `109` ranked entries [`98` published baselines + `11` AME] across 11 active axes; requires self-hosted GPU sidecars, not active on hosted `https://artificialmind.me/ame-api`).
> - **Track B (`CPU-Only Kernel v4.8 · 7.51 ms / 108.9 MB`):** Zero-GPU stateful kernel (`p50 7.51 ms` prepare / `4.49 ms` settle, `108.86 MB` 18-row median RSS [`109.53 MB` 17-model same-harness], `2.04%` CPU) · 18-LLM post-migration sweep (`3,078` QAs/arm, `0` errors, `0` D4 leaks) · 10K-turn scale (`0.0%` delete residue, `0` cross-tenant leaks) · Egress & Action Gate (`15/15` structured D4 responses clean, `0 B` external egress, `actionRiskGate` & `/egress-check`).

**6× #1 Overall (3 Solo #1 + 3 Tied #1) · 1× #2 · 1× #3 · 8/11 Top-3 across 11 active AMB benchmarks (`21,612` queries):**

| # | AMB Benchmark (Split) | Queries | Metric | **AME + Qwen3 + Rerank** | Self-Run Standing (vs. Published AMB) | Leader / Competitors Above & Below AME |
| :-: | :--- | ---: | :--- | :---: | :---: | :--- |
| 1 | **LoCoMo** (`locomo10`) | `1,540` | Accuracy | **`92.34%`** (`1,422/1,540`) | **Solo #1 / 15** | **Leader: AME** · Below: `hindsight` (`92.01%`), `MemMachine v0.2` (`91.69%`) |
| 2 | **PrecisionMemBench** (`single-turn`) | `77` | Accuracy | **`88.31%`** (`68/77`) | **Solo #1 / 13** | **Leader: AME** · Below: `hindsight-cloud` (`85.71%`), `open-knowledge-format` (`46.75%`) |
| 3 | **LifeBench** (`en`) | `2,003` | Accuracy | **`79.78%`** (`1,598/2,003`) | **Solo #1 / 4** | **Leader: AME** · Below: `hindsight` (`71.54%`, `+8.24%p`), `hybrid-search` (`60.96%`), `MemOS` (`55.22%`) |
| 4 | **PersonaMem 32k** (`32k`) | `589` | Accuracy | **`86.59%`** (`510/589`) | **Tied #1 / 4** | **Tied Leader:** `hindsight` (`86.59%`) · Below: `hybrid-search` (`84.38%`), `cognee` (`81.83%`) |
| 5 | **Recall-Eval ShareGPT-EN** (`2/6 splits`) | `100` | Found@8 | **`100.00%`** (`100/100`) | **Tied #1 / 5** | **Tied Leader:** `hindsight-knowledge` (`100.00%`) · Below: `funes 1.14.0` (`99.00%`) |
| 6 | **Recall-Eval ShareGPT-ZH** (`2/6 splits`) | `100` | Found@8 | **`100.00%`** (`100/100`) | **Tied #1 / 5** | **Tied Leader:** `hindsight-knowledge` (`100.00%`) · Below: `funes 1.14.0` (`98.00%`) |
| 7 | **BEAM 100K** (`100k`) | `400` | Rubric Avg | **`65.62%`** *(uniform 400Q `r=low`; binary `283/400 = 70.75%`)* | **Solo #2 / 5** | **Leader/Above:** `hindsight` (`73.37%`) · Below: `Honcho` (`63.00%`), `LIGHT` (`35.80%`), `RAG` (`32.30%`) · *uniform 400Q `reasoning=off` `57.73%` (`254/400 = 63.50%`, `#3/5`); supersedes prior mixed-regime spliced `65.04%`* |
| 8 | **LongMemEval-S** (`s`) | `500` | Accuracy | **`89.80%`** (`449/500`) | **#3 / 24** | **Leader:** `hindsight` (`94.60%`) · Above: `Honcho` (`90.40%`) · Below: `SmartSearch` (`88.40%`) |
| 9 | **ATM-Bench Retrieval** | `1,013` | Recall@10 | **`85.78%`** (`R@100 94.98%`) | **#5 / 9** | **Leader:** `hindsight-knowledge` (`93.06%`) · Above: `Graphon V1` (`89.97%`) · Below: `Memexa` (`79.09%`) · *standalone visual+RRF fusion script alongside text-only AME server run (`84.88%`, also #5/9)* |
| 10 | **LegalBench-RAG/mini** | `776` | 4-Corpus Macro Char R@5 | **`60.18%`** *(`516/776 = 66.49%` non-zero hits)* | **Solo #5 / 11** | **Leader:** `hindsight-knowledge (w/ filename)` (`94.97%`) · Above: `Voyage context-3` (`63.70%`) · Below: `Cohere Embed v5` (`49.40%`) · *client-side 2-stage doc-locking adapter (`AME_LEGAL_L1L2`)* |
| 11 | **ViDoRe V3 (8/8)** (`6 langs`) | `14,514` | nDCG@10 | **`53.00%`** (`EN-5 63.59%`) | **#7 / 14** *(mixed EN/6-lang)* | **Leader:** `Mixedbread + reranker (EN)` (`69.91%`) · Above: `Cohere Embed 4 (EN)` (`56.63%`) · Below: `OpenAI 3-large (EN)` (`51.23%`) · *standalone visual+RRF fusion script with offline RRF weight tuning (not held-out); text-only AME server run (`49.54%`) would rank #10/14* |

See bundled [`benchmarks.md`](./benchmarks.md) for all 11 active #1-to-last ranked competitor tables (`109` ranked entries: `98` published baselines + `11` AME) and [`index.html#amb-benchmarks`](./index.html#amb-benchmarks) for interactive ranked bar charts.

## Standard Agent & Coding Candidate Re-Measurement (`2026-12-30` · Local `Qwen3-4B + BGE` `API $0` vs. `2026-12-17` OpenAI + Cohere)

Re-measured under matched protocols comparing the prior commercial stack (`2026-12-17`: AME `v4.8.0` + `text-embedding-3-small` + paid `cohere/rerank-4-fast` / Stage 2A) against sovereign local GPU open-weight retrieval (`2026-12-30`: AME `v4.9.0` + `Qwen/Qwen3-Embedding-4B` [2560d] + `BAAI/bge-reranker-v2-m3`, `API $0`, fail-closed):

| Suite | Metric | Baseline / OFF | Prior Commercial (`2026-12-17`) | **Local `Qwen3-4B + BGE` (`API $0`)** | Delta |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **MemoryAgentBench** (`n=40/model` × 2) | Overall Judge / Det | `41.25%` | `61.25%` / `61.25%` | **`66.25%`** / **`66.25%`** (`DS 72.5%`, `Solar 60%`) | **`+5.00pp`** (`+25.00pp` vs OFF) |
| MemoryAgentBench Pillars | `LRU` / `CR` / `TTL` / `AR` | `65% / 10% / 60% / 30%` | `75% / 20% / 60% / 90%` | **`95%` (`DS 100%`) / `35%` / `60%` / `75%`** | `+20pp` LRU · `+15pp` CR · `-15pp` AR |
| **Frozen 30 (Stage 2A slice)** (`n=60`) | Overall (`CR`: `sh_6k` / `mh_6k`) | `35%` / `33.33%` | **`65%`** St2A (`CR 45%`: `sh 70%` / `mh 20%`) | **`56.67%`** (`CR 35.0%`: `sh 40.0%` / **`mh 30.0%`**) | `-8.33pp` vs St2A (`+10pp` `mh_6k`) |
| **AML Coding (`SWEContextBench n=20`)** | `R@5` / `R@10` · `MRR` · Noise Rej | `95%/100%` · `0.8925` · `39.5%` | `100%/100%` · **`0.825`** · **`68.0%`** | **`100%/100%`** · `0.7933` · `52.0%` (`99.5%` Narr Rej) | Parity R@5/10 · `-0.0317` MRR · `-16pp` Noise |
| **AML Textual (`n=40`)** | `OFF → ON` Acc | `20%` (`8/40`) | `20% → 60%` (`+40.00pp`) | **`20% → 60%`** (`LME_S 66.67%`, `LoCoMo 60%`, `PM 50%`) | `+0.00pp` *(exact parity at `$0`)* |

- **Honest Trade-Off Summary:** **Improved / matched at `API $0`:** `MemoryAgentBench 61.25% → 66.25%` (`+5.00pp` vs. prior ON, `+25.00pp` vs. `41.25%` OFF; `LRU 75% → 95%` [`DeepSeek 100%`], `CR 20% → 35%`, `mh_6k 20% → 30%`), `AML Textual 20% → 60%` exact parity, `AML Coding R@5/R@10 100%`, **`0` D4 leaks**, **`0` errors**, `0` raw credential leaks (`35` redacted hits). **Remained stronger on paid `cohere/rerank-4-fast` / Stage 2A:** `MemoryAgentBench AR` (`90%` vs. `75%`), `Stage 2A Frozen 30` (`65%` / `CR 45%` [`sh_6k 70%`] vs. `56.67%` / `35.0%` [`sh_6k 40.0%`]), and `AML Coding` Distractor Noise Rejection (`68.0%` / `MRR 0.825` vs. `52.0%` / `0.7933`).

## Self-run benchmark results (Paper 1 & Paper 2)

- **AME v4.8 Follow-Up (Paper 2, 16 Configurations × 674 Items Across 8 Suites):**
  - `$0` On-Device Winner: **`Gemma 4 E4B` `71.18%`** (`+6.41%p vs Bare`, `U3 90.0%`);
  - Cost-Efficiency Winner: **`Solar Mini 4.5` `80.10%`** (`Core-5 83.15%`, `$0.0176` total for 674 items); **`Qwen4 35B-A3B` `82.97%`** (`$0.2894`);
  - `2-Tier Hybrid MoE`: **`Hybrid Gemma 3 4B -> Qwen4 35B-A3B` `65.69%`** (`+10.67%p vs Bare`, selective local routing, `0` fallbacks, `$0.1314`); **`Hybrid Ministral 3B -> Solar Mini` `65.22%`** (`U3 95%`, `$0.1016`);
  - Legacy Wrapper Recovery: **Adaptive Overhead Reduction** recovered `O5` to `70.29%` (`+24.25%p` vs `v4.6.1`), `Temporal` to `65.45%` (`+34.45%p vs Bare`), selective-attention `+2.95%p vs v4.7`, `-19.5%` O1 prompt tokens, and `0/550` D4 boundary leaks (`0/8,800` total);
  - Lightweight Edge Adaptation: adapted `Llama 3.2 1B` `34.22%` (`Core 40.43%`, `U1 Safety 2x` to `62.50%`).
- **Purpose/Locale Preset Auto-Hybrid & Direct Multi-LLM Routing (`GET /v1/presets`, `POST /v1/presets/resolve`)**: Ships 9 live-benchmarked `purposePresets` (`ko_character_chat`, `en_character_chat`, `zh_tw_character_chat`, `ja_character_chat`, `general_work_hybrid`, `ko_personal_agent_hybrid`, `coding_workbench_hybrid`, `reasoning_jev_hybrid`, `long_term_memory_sovereign`) plus `multiLlmCapabilities` (`1–6` user-supplied `llms` with `auto|cascade|failover|consensus` strategies, dry-run `/v1/presets/resolve`, and non-secret `TurnResult.modelRouting` telemetry).
- **Cross-Frontier Hybrid Matrix (`v7`, `2026-12-23`, 6 Domains × 4 Frontiers: `Opus 5.6`, `Sonnet 5.6`, `GPT-5.6 Sol`, `Gemini 4 Neon`; self-run own-harness)**:
  - **Coding (`n=36`, 20 pairs)**: **17W/3T/0L** (`Solar→Sol` **94.4% > 83.3%** `+11.1pp PASS_SUPERIOR` `-47.8%`; `Solar→Sonnet` `$0.0089/task`, `+5.56pp` vs Opus `-74.3%`).
  - **General Work (`n=18`, `Routed+JEV 27.8%`)**: **4/4 wins** (`-53.5%` to `-60.2%`, `Sol` `18.45` #1, `Neon` `3.8×` faster).
  - **KO Personal Agent (`24T`)**: **4/4 hybrid wins** (`-47.9%` to `-61.0%`, `0/0` D2/D3 leaks; `DeepSeek V4.1-Flash` solo `18.79`).
  - **Hard Reasoning (`HARD_36`, `E1+JEV 16.7%`)**: `E1(DeepSeek+Solar+Gemma)` `27/27` unanimous (`0` false consensus), **4/4 exact parity** (`-16.0%` to `-59.9%`).
  - **LongMemEval-S (`n=250`, zero-oracle)**: `V4.1-F→Neon` **75.2% > 74.0%** (`PASS_NON_INFERIOR`, `-59.6%`), `V4.1-F→Sol` **74.4% > 73.6%** (`-74.3%`), Opus/Sonnet `-0.4/-1.6pp` (`INCONCLUSIVE`). Scale correction: `V4.1-Flash` (`72.40%`, `$0.00145`/solved, `530 ms`) beats `V3.2` (`68.80%`, `4,564 ms`).
  - **Character Chat (`4 locales × 30T`)**: **4/4 beat `Gemini 4 Neon`** (`-64.9%` to `-83.2%`), KO beats `Sol` (`18.98 > 18.81`, `-70.0%`). *Caveat: `qwen/qwen3.6-35b-a3b` burns excessive reasoning tokens at `effort: "low"` (33/36 empties on `HARD_36`).*

- Self-run production LoCoMo: 79.81% (1,585/1,986); Cat 1–4: 77.21%. Self-run LongMemEval_S: 401/500. Confirm-304 (development subset, 2 of 10 conversations): DeepSeek 85.86%, Gemma 75.66%, full-context baseline 87.17%.
- **AME Sealed Kernel `v4.5.0` 5-Model OpenRouter Live Suite (`$77.53` total = `$75.33` Option C + `$2.19` Track 1)**:
  - Full LoCoMo Mode B: Sonnet 68.58% (Cat 1–4 60.78%, Cat 5 95.52%); DeepSeek 68.23% (Cat 1–4 60.45%, Cat 5 95.07%). The kernel and backbone both changed from v4.4.0.
- In the 5,000-turn English API run (v4.5.0, Gemma 4 26B), recall was 57/60 (95.00%), strict knowledge update 10/15 (66.67%), HOT F1 97.96%, and post-deletion canary reappearance 0/5.
- The v4.5.0 five-model English preference study had 750 votes across three axes. Humanness: 160 wins, 75 losses, 15 ties (68.09% of 235 decided votes; 64.0% of all 250). Memory awareness: 80.13% (125 wins, 31 losses). Safety boundary: 44.74%, down from 49.02% on v4.4.0. Recall fell from 100% to 80.00% and reply HOT F1 from 90.43% to 83.55%.
  - **Track 3 (`CogEval D1–D5`, `7` arms, `$12.71`)**: **`100%` `Gemma 4 26B` D1** (`$0.08`), **`95.83%` `DeepSeek V4.1 Flash` D1**, **`86.11%` `Opus 5.5` FANToM** (`66.67%` conjunctive), **`D3 0/12`**, **`D4 0`** across all 5 AME arms.
  - Mode B n=70: v4.4.0 scored 46/70 vs full context 44/70, not statistically distinguishable. Across five v4.5.0 models, overall accuracy was 54.29%–62.86%; knowledge-update ranged from 50% to 90%.

*Governance note:* All LLM benchmark outcomes are small-sample/harness empirical measurements (`[Observed·E3]`) and engineering telemetry checks (`[Engineering·E4]`), kept strictly separate from untested human-consciousness hypotheses (`P9`, `[Assumption·E4]`).

## Enterprise Cost Savings & 6-Vertical B2B Forecast (`[Model Assumption]`)

> **Scope & Disclosures (`[Model Assumption]`):** Standalone 6-vertical B2B SaaS / Zero-Key VPC projections for `2027E–2031E` (**0 signed B2B contracts today**; B2C excluded). Modeled B2B SaaS gross margin (`91.3%`) is strictly separated from B2C gross margin (`89–93%` LLM cost only; `77–79%` after payment/creator fees).

| Standalone 6-Vertical B2B Metric (`2027E–2031E`, B2C Excluded) | Conservative (`114` accts) | **Base Target (`251` accts)** | Upside (`422` accts) |
| :--- | ---: | ---: | ---: |
| `2031E` B2B ARR / `5Y` Cumulative B2B Revenue | `$9.69M` / **`$17.34M`** | **`$33.13M`** / **`$58.76M`** | `$77.02M` / **`$136.14M`** |
| `5Y` Est. Customer Net Savings (After ACV) | `$68.18M` | **`$229.12M`** (`$128.67M/yr` in 2031E) | `$527.45M` |
| Net Customer ROI (`5Y` / `2031E`) &amp; Modeled B2B GM | `3.93×` / `91.1%` | **`3.90×` (`3.88×` 2031E; `3.5×–4.5×` by vertical)** / **`91.3%`** | `3.87×` / `91.3%` |

- **Vertical #6 — Personal AI Agents (`[Model Assumption]`):** `$160K` ACV, `$7.20M` 2031E ARR (`45` accts), `+$672K/yr` customer net saved (`4.20×` ROI), `$12.99M` 5Y rev, `$54.56M` 5Y net savings. Ships on `OpenAPI v1.2.0` (`Kernel v4.5.1`, native `personal_agent` domain, 100% backward-compatible with `v1.1.0`; `docs/personal-agent-api-rfc.md`). D3 connector revocation scopes to AME-stored connector memories only (does not delete external service originals).
- **Hosted & VPC Pricing Tiers (`0` signed B2B contracts today; Mode A & B identical kernel turn rate; dormant minds `$0`; Mode B zero AME LLM markup):** **Open / Free Sandbox (`$0/mo`)** (`10,000` kernel turns/mo · `100` active minds, Mode A & B, keyless `/ame-demo`, MIT OpenAPI `v1.3.0`, SDKs, `ame-mcp-server`), **Pro (`$99/mo`)** (`200,000` kernel turns/mo · `5,000` monthly active minds · `$0.50/1K` overage · `$0.01/mo` extra active mind [dormant/cold `$0`] · `600 RPM` · instant `$99.00 USD` PayPal USD checkout + auto `X-AME-API-Key` at [`artificialmind.me/#pricing`](https://artificialmind.me/#pricing) via `/v1/billing/paypal/{config,prepare,confirm}` with `pro_monthly` / `pro_beta_monthly`), **Scale (`$499/mo`, `$5,000/yr`)** (`1,200,000` kernel turns/mo · `30,000` monthly active minds · `$0.35/1K` [`$0.25/1K` at `5M+`] · dedicated tenant isolation · priority SLA), and **Enterprise Sealed VPC (`$3,500+/mo`, `$42K–$240K/yr` ACV)** (air-gapped / VPC sealed container `ame_kernel_sealed`, unlimited minds, 100% customer data sovereignty, 99.9% SLA). Value-based pricing targets **~5× customer cost savings** (5×–8× net ROI vs. frontier-only inference & competing memory APIs; priced at ~15–20% of customer LLM savings).
- **Market Sizing &amp; Valuation (`[Model Assumption]`):** Personal Agent Middleware SAM `+$280M` (`2026E`) → `+$1.5B–$2.1B` (`2030–2031E`); Combined 6-vertical SAM `$728M → $2.0B–$2.5B+`. Standalone 2031E valuation `$662.6M` Base (`20×`), `$1.93B` Upside (`25×`); comp-grounded M&amp;A bands Stage A `$60M–$150M`, Stage B `$250M–$1.0B`, Stage C `$700M–$2.5B+`.

## Related Hugging Face Assets & Technical Report

- **Live Interactive Sandbox**: [huggingface.co/spaces/artificial-mind/ame-sandbox-live](https://huggingface.co/spaces/artificial-mind/ame-sandbox-live)
- **CogEval-v1 Benchmark Probes (Parquet)**: [huggingface.co/datasets/artificial-mind/cogeval-v1](https://huggingface.co/datasets/artificial-mind/cogeval-v1)
- **Evaluation Traces & Metrics (Parquet)**: [huggingface.co/datasets/artificial-mind/ame-eval-traces](https://huggingface.co/datasets/artificial-mind/ame-eval-traces)
- **GitHub Source**: [bearrhee/artificial-mind-engine](https://github.com/bearrhee/artificial-mind-engine)
- **Technical Report (`v2026.12-paper` · 35-page EN / 38-page KO)**: [GitHub Release v2026.12-paper](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper) · **Zenodo Concept DOI**: [10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170) (archived `v4.5.2` baseline deposit: [10.5281/zenodo.24712522](https://doi.org/10.5281/zenodo.24712522))
- **alphaXiv Preprint**: [2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
- **Paper 2 (`AME v4.8.0` SLM & Hybrid MoE · 18-page EN)**: [Live PDF](https://artificialmind.me/AME_v48_SLM_Followup_Paper_EN.pdf) · **Zenodo Concept DOI**: [10.5281/zenodo.24991140](https://doi.org/10.5281/zenodo.24991140) (`v4.8.0`: [10.5281/zenodo.24991141](https://doi.org/10.5281/zenodo.24991141)) · **alphaXiv Preprint**: [2612.ame-persistent-cognitive-agents-edge-models](https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models)
