# Full Benchmark Methodology · Empirical Scorecard · Black-Box Reproduction Guide

> **Principle: Independently verify long-horizon memory recall (Track A), emotional intelligence & anti-sycophancy (Track B), cognitive/causal governance (Track C), cross-model live generalization (Track D), and 1M-turn scale & KV-cache unit economics (Track E); strictly isolate simulation targets (Tier 5) from live API measurements (Tier 1); and transparently disclose every remaining miss.**

These are self-run measurements, not an audited third-party leaderboard submission. The live hosted API (`https://artificialmind.me/ame-api`, kernel `v4.9.0`, `OpenAPI 1.3.0`) currently runs CPU `BM25+` + `FastEmbed` visual sidecar (no GPU sidecars), whereas Track A `Qwen3-4B + BGE` (`Qwen/Qwen3-Embedding-4B`, `Qwen/Qwen3-VL-Embedding-2B`, `BAAI/bge-reranker-v2-m3`) requires self-hosted GPU sidecars. The **11/11 Active AMB (`agentmemorybenchmark.ai`) Self-Run (`2026-12-29`, `21,612` queries, `AME + Qwen3 Embedding + Rerank`, self-hosted local GPU `API $0`)**, **Standard Agent & Coding Candidate Qwen3-4B + BGE Re-Measurement (`2026-12-30`, `API $0` vs. `2026-12-17` OpenAI + Cohere)**, **6-Domain × 4-Frontier Hybrid Cross-Matrix (`v7`, 2026-12-23)**, post-migration **18-model 1:1 matched ledger** (`AME v4.8 post-migration release`, `3,078` QAs/arm), and 16-run SLM/Hybrid MoE ablation supplement the `v4.5.0` five-model suite and `Paper 1` (`DOI 10.5281/zenodo.24652170`) via [Follow-up Paper 2](../paper/followup-v48-slm/AME_v48_SLM_Followup_Paper_EN.md) (Concept DOI [`10.5281/zenodo.24991140`](https://doi.org/10.5281/zenodo.24991140), `v4.8.1` [`10.5281/zenodo.25449880`](https://doi.org/10.5281/zenodo.25449880), [alphaXiv `2612.ame-persistent-cognitive-agents-edge-models`](https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models)).

## 0A. AMB (`agentmemorybenchmark.ai`) 11/11 Active Self-Run (`21,612` Queries · `AME + Qwen3 Embedding + Rerank` · Self-Hosted GPU `API $0`)

We evaluated AME across **11/11 active Agent Memory Benchmark (`agentmemorybenchmark.ai`) benchmarks (`21,612` total queries)** — **self-run on a locally patched AMB harness (resume/budget cap, Windows filename handling; zero changes to AMB dataset prompts or scoring formulas — locally patched `openai.py` routed OpenRouter with global `reasoning=low` on both answer & judge LLMs and JSON-parse retry) with opt-in AME adapter flags; compared against published AMB tables (not a third-party audit; independent verification pending)** — using **sovereign self-hosted local GPU open-weight retrieval & reranking (`API $0`)**:
- **Text Embedding:** `Qwen/Qwen3-Embedding-4B` (self-hosted local GPU, `API $0`)
- **Visual / Multimodal Embedding:** `Qwen/Qwen3-VL-Embedding-2B` (self-hosted local GPU, `API $0`; `4,292` raw media items on `ATM-Bench` + 8-split document pages on `ViDoRe V3`)
- **Reranker:** `BAAI/bge-reranker-v2-m3` (and `Qwen/Qwen3-Reranker-0.6B` on `ATM-Bench` text)
- **Conversational Answer & Judge LLMs (Published AMB Spec):** `google/gemini-3.1-pro-preview` (`reasoning=low`) and `google/gemini-2.5-flash-lite`
- **Hosted API vs. Track A GPU Clarity:** Hosted `https://artificialmind.me/ame-api` currently runs CPU `BM25+` + `FastEmbed` visual sidecar, whereas Track A `Qwen3-4B + BGE` requires self-hosted GPU sidecars.

> **Transparent Disclosures (Retraction, Harness, Formulas & Excluded Scope):**
> - **Voluntary Retraction:** SupportBench Nextcloud (prior 76.32%) was voluntarily withdrawn pending clean re-evaluation after an internal 3-model audit detected prompt-example overlap in the evaluation adapter.
> - **Harness vs. Adapter Boundary & Standing:** Zero changes to AMB dataset prompts or scoring formulas (locally patched `openai.py` routed OpenRouter with global `reasoning=low` on both answer & judge LLMs and JSON-parse retry, alongside resume/budget cap and Windows filename handling); opt-in AME adapter flags and standalone multimodal scripts used on retained benchmarks are disclosed per benchmark below. All standings compare our self-runs against published AMB tables (not a third-party audit; independent verification pending).
> - **Metric Formula & Methodology Transparency:**
>   - **BEAM 100K (`400Q`):** Clean single-pass uniform 400Q `reasoning=low` scores **`65.62%` rubric avg** separately from **binary pass `283/400 = 70.75%`** (`#2/5` vs. published AMB table); clean single-pass uniform 400Q `reasoning=off` (`gemini-2.5-flash-lite` no-thinking) scores **`57.73%` rubric avg** (**binary pass `254/400 = 63.50%`**, `#3/5`); supersedes prior mixed-regime spliced `65.04%` with `0` errors and SHA-256-identical frozen answers.
>   - **LegalBench-RAG/mini (`776Q`):** **`60.18%` 4-corpus macro char Recall@5** (`(78.21 + 76.39 + 56.26 + 29.84)/4`) is reported separately from **`516/776 = 66.49%` non-zero hit queries**; uses a **client-side 2-stage doc-locking adapter (`AME_LEGAL_L1L2`)**.
>   - **ATM-Bench (`85.78%` R@10) & ViDoRe V3 (`53.00%` nDCG@10):** Produced by **standalone visual+RRF fusion scripts alongside text-only AME server runs (`84.88%` on ATM-Bench [still `#5/9`] / `49.54%` on ViDoRe V3 [which would rank `#10/14`])**, with **offline RRF weight tuning (not held-out) on ViDoRe**. The published AMB ViDoRe V3 table also mixes `(EN)`-only and `(6-lang)` baselines (`AME 53.00%` is `6-lang` across 8 splits; `EN-5 63.59%`).
>   - **Recall-Eval (`2/6 splits`) & Excluded Benchmarks:** `Recall-Eval` evaluated **`2/6 splits` (`sharegpt-en`, `sharegpt-zh`)** on `Qwen3-4B+BGE`; the 4 remaining splits (**`funes-memory`**, **`swe-chat-pt`**, **`swe-chat-zh`**, **`thomasmustier-pi-sessions`** — not run on `Qwen3-4B+BGE`; earlier AME stacks scored `53.8%–86.0%`), unrun **`BEAM 10M`**, and withdrawn **`SupportBench Nextcloud`** are excluded from active totals. **`0` paid/signed B2B contracts today.**

#### Two Separate Evaluation Tracks (Track A vs. Track B)

| Track | Scope & Hardware | Key Verified Measurements |
| :--- | :--- | :--- |
| **Track A — AMB 11/11 Self-Run (`API $0` Retrieval)** | Self-hosted local GPU open-weight `Qwen/Qwen3-Embedding-4B` + `Qwen/Qwen3-VL-Embedding-2B` + `BAAI/bge-reranker-v2-m3` / `Qwen/Qwen3-Reranker-0.6B` (not active on hosted `https://artificialmind.me/ame-api`, which runs CPU `BM25+` + `FastEmbed` visual sidecar); locally patched AMB harness (zero changes to AMB dataset prompts or scoring formulas; locally patched `openai.py` routed OpenRouter with global `reasoning=low` on both answer & judge LLMs and JSON-parse retry) with opt-in AME adapter flags (`google/gemini-3.1-pro-preview` `reasoning=low` answer, `google/gemini-2.5-flash-lite` judge) | **`21,612` queries · `6× #1` (3 Solo #1 + 3 Tied #1) · `1× #2` · `1× #3` · `8/11 Top-3`** across `109` ranked entries (`98` published baselines + `11` AME) vs. published AMB tables (`LoCoMo 92.34% #1/15`, `PrecisionMemBench 88.31% #1/13`, `LifeBench 79.78% #1/4`, `BEAM 100K 65.62% uniform 400Q r=low #2/5 [r=off 57.73% #3/5]`, `LongMemEval-S 89.80% #3/24`) |
| **Track B — CPU-Only Kernel `v4.8`** | Zero-GPU stateful cognitive OS kernel (`prepare p50 7.51 ms` / `settle 4.49 ms`, `108.86 MB` 18-row median RSS [`109.53 MB` 17-model same-harness], `2.04%` CPU) | **18-LLM post-migration sweep** (`3,078` QAs/arm: `+4.12%p` All-8 / `+6.16%p` Core-5, `0` errors, `0` D4 leaks) · **10K-turn scale** (`0.0%` delete residue, `0` cross-tenant leaks) · **Egress & Action Gate `15/15`** (`0 B` external egress, `15` structured D4 responses clean, `actionRiskGate` + `POST /egress-check`) |

### Active 11/11 AMB Self-Run Scorecard (`6× #1 Overall [3 Solo #1 + 3 Tied #1] · 1× #2 · 1× #3 · 8/11 Top-3 · 21,612 Queries · 109 Ranked Entries [98 Published Baselines + 11 AME]`)

| # | AMB Benchmark | Split | Queries | Primary Metric | **AME + Qwen3 + Rerank** | Self-Run Standing (vs. Published AMB) | Leader / Competitors Above & Below AME | Latency / Context & Methodology Breakdown |
| :-: | :--- | :--- | ---: | :--- | :---: | :---: | :--- | :--- |
| 1 | **LoCoMo** | `locomo10` | `1,540` | Accuracy | **`92.34%`** (`1,422/1,540`) | **Solo #1 / 15** | **Leader: AME** · Below: `hindsight` (`92.01%`), `MemMachine v0.2` (`91.69%`) | `569.1 ms`, `18,559` ctx tok · open-domain `95.01%` (`799/841`), single-hop `93.26%` (`263/282`), temporal `89.41%` (`287/321`), multi-hop `76.04%` (`73/96`) |
| 2 | **PrecisionMemBench** | `single-turn` | `77` | Accuracy | **`88.31%`** (`68/77`) | **Solo #1 / 13** | **Leader: AME** · Below: `hindsight-cloud` (`85.71%`), `open-knowledge-format` (`46.75%`) | `1,161.7 ms` avg retrieve |
| 3 | **LifeBench** | `en` | `2,003` | Accuracy | **`79.78%`** (`1,598/2,003`) | **Solo #1 / 4** | **Leader: AME** · Below: `hindsight` (`71.54%`, `+8.24%p`), `hybrid-search` (`60.96%`), `MemOS` (`55.22%`) | `1,946.2 ms`, `19,959` ctx tok · unanswerable `90.00%`, info-extraction `86.91%`, temporal-updating `83.92%`, multi-hop `74.71%`, nondeclarative `61.57%` |
| 4 | **PersonaMem 32k** | `32k` | `589` | Accuracy | **`86.59%`** (`510/589`) | **Tied #1 / 4** | **Tied Leader:** `hindsight` (`86.59%`) · Below: `hybrid-search` (`84.38%`), `cognee` (`81.83%`) | `1,219.6 ms`, `12,840` ctx tok · pref-aligned rec `96.36%`, update reasons `94.95%`, generalizing `94.74%`, pref evolution `85.61%`, shared facts `83.72%`, user facts `82.35%`, new ideas `73.12%` |
| 5 | **Recall-Eval ShareGPT-EN** | `sharegpt-en` (`2/6 splits`) | `100` | Found@8 | **`100.00%`** (`100/100`) | **Tied #1 / 5** | **Tied Leader:** `hindsight-knowledge` (`100.00%`) · Below: `funes 1.14.0` (`99.00%`), `BM25+rerank` (`96.00%`) | Hit@5 `100%`, Hit@1 `74%`, MRR `0.865`, `2,273.0 ms` · *4 other splits not run on `Qwen3-4B+BGE` (earlier AME stacks scored `53.8%–86.0%`)* |
| 6 | **Recall-Eval ShareGPT-ZH** | `sharegpt-zh` (`2/6 splits`) | `100` | Found@8 | **`100.00%`** (`100/100`) | **Tied #1 / 5** | **Tied Leader:** `hindsight-knowledge` (`100.00%`) · Below: `funes 1.14.0` (`98.00%`), `BM25+rerank` (`96.00%`) | Hit@5 `100%`, Hit@1 `84%`, MRR `0.9183`, `3,166.7 ms` · *4 other splits not run on `Qwen3-4B+BGE` (earlier AME stacks scored `53.8%–86.0%`)* |
| 7 | **BEAM 100K** | `100k` | `400` | Rubric Avg | **`65.62%`** *(uniform 400Q `r=low`; binary `283/400 = 70.75%`)* | **Solo #2 / 5** | **Leader/Above:** `hindsight` (`73.37%`) · Below: `Honcho` (`63.00%`), `LIGHT` (`35.80%`), `RAG` (`32.30%`) | `2,125.2 ms`, `18,740` ctx tok · preference `90.00%`, info-extraction `86.35%`, knowledge-update `73.75%`, contradiction `73.12%`, temporal `69.38%`, multi-session `60.93%`, instruction `58.75%`, abstention `52.50%`, ordering `51.05%`, summarization `40.38%` · *uniform 400Q `reasoning=off` `57.73%` (`254/400 = 63.50%`, `#3/5`); supersedes prior mixed-regime spliced `65.04%`* |
| 8 | **LongMemEval-S** | `s` | `500` | Accuracy | **`89.80%`** (`449/500`) | **#3 / 24** | **Leader:** `hindsight` (`94.60%`) · Above: `Honcho` (`90.40%`) · Below: `SmartSearch` (`88.40%`) | Macro avg **`87.18%`**, `955.1 ms`, `14,822` ctx tok · single-session-assistant `100.00%` (`56/56`), knowledge-update `97.44%` (`76/78`), single-session-user `97.14%` (`68/70`), temporal `87.97%` (`117/133`), multi-session `87.22%` (`116/133`), preference `53.33%` (`16/30`) |
| 9 | **ATM-Bench Retrieval** | `atm-bench` | `1,013` | Recall@10 | **`85.78%`** | **#5 / 9** | **Leader:** `hindsight-knowledge` (`93.06%`) · Above: `Graphon V1` (`89.97%`) · Below: `Memexa` (`79.09%`) | `R@100 94.98%`, `nDCG@10 74.30%` · *standalone visual+RRF fusion script (`4,292` raw media encoded via `Qwen3-VL-Embedding-2B`) alongside text-only AME server run (`84.88%`, also #5/9)* |
| 10 | **LegalBench-RAG/mini** | `mini` | `776` | 4-Corpus Macro Char R@5 | **`60.18%`** *(`516/776 = 66.49%` non-zero hits)* | **Solo #5 / 11** | **Leader:** `hindsight-knowledge (with filename)` (`94.97%`) · Above: `Voyage context-3` (`63.70%`) · Below: `Cohere Embed v5 + Rerank v5 Pro` (`49.40%`) | *Client-side 2-stage doc-locking adapter (`AME_LEGAL_L1L2`)* · CUAD `78.21%`, PrivacyQA `76.39%`, MAUD `56.26%`, ContractNLI `29.84%` (`P@5 4.14%`) |
| 11 | **ViDoRe V3 (8/8)** | `8-split avg` | `14,514` | nDCG@10 | **`53.00%`** | **#7 / 14** *(mixed EN/6-lang)* | **Leader:** `Mixedbread + reranker (EN)` (`69.91%`) · Above: `Cohere Embed 4 (EN)` (`56.63%`) · Below: `OpenAI text-embed-3-large (EN)` (`51.23%`) | `EN-5 63.59%` across 6 languages · *standalone visual+RRF fusion script (`Qwen3-4B + Qwen3-VL-2B + Rerank`) with offline RRF weight tuning (not held-out); text-only AME server run (`49.54%`) would rank #10/14* |
| — | **Total (11/11 Active)** | **All 11** | **`21,612`** | **AMB Self-Run** | **6× #1 · 1× #2 · 1× #3 · 8/11 Top-3** | **Self-Hosted GPU `$0`** | **109 ranked entries (`98` published baselines + `11` AME) across 11 active axes** (full tables below) | **3 Solo #1 (`LoCoMo`, `PrecisionMemBench`, `LifeBench`) + 3 Tied #1 (`PersonaMem 32k`, `Recall-Eval EN/ZH`)** · *SupportBench withdrawn; `BEAM 10M` unrun; 4 Recall-Eval splits not run on `Qwen3-4B+BGE` (earlier AME stacks `53.8%–86.0%`)* |

### Complete Per-Axis Competitor Comparison Tables (11 Active Axes · 109 Ranked Entries [98 Published Baselines + 11 AME], #1 to Last Place)

> All 11 rosters below compare our self-run `AME + Qwen3 Embedding + Rerank` results (`2026-12-29`, self-hosted local GPU open-weight `API $0`) against published `agentmemorybenchmark.ai` / source leaderboard baselines. Standard competition ranking (`#1`, `#1=`, `#2`, ...); ties list AME first for visual clarity. `AME` rows are self-run on a locally patched AMB harness (resume/budget cap, Windows filename handling; zero changes to AMB dataset prompts or scoring formulas — locally patched `openai.py` routed OpenRouter with global `reasoning=low` on both answer & judge LLMs and JSON-parse retry) with opt-in AME adapter flags (not a third-party audit; independent verification pending). SupportBench Nextcloud (prior 76.32%) was voluntarily withdrawn pending clean re-evaluation after an internal 3-model audit detected prompt-example overlap in the evaluation adapter; 4 remaining `Recall-Eval` splits (`funes-memory`, `swe-chat-pt`, `swe-chat-zh`, `thomasmustier-pi-sessions`) were not run on `Qwen3-4B+BGE` (earlier AME stacks scored `53.8%–86.0%`), and `BEAM 10M` is not yet run.

#### 1. LoCoMo (`locomo10` · `1,540` Queries · Accuracy · AME **Solo #1 / 15** · 15 Systems)

| Rank | System | Source | Accuracy | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| **#1** | **AME (Qwen3 Embed + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`92.34%`** | **—** |
| #2 | hindsight | AMB Published | `92.01%` | `-0.33%p` |
| #3 | MemMachine v0.2 (gpt-4.1-mini) | External / Paper | `91.69%` | `-0.65%p` |
| #4 | Honcho | External / Paper | `89.90%` | `-2.44%p` |
| #5 | MemMachine v0.2 (gpt-4o-mini) | External / Paper | `88.12%` | `-4.22%p` |
| #6 | MemMachine | External / Paper | `84.87%` | `-7.47%p` |
| #7 | cognee | AMB Published | `80.26%` | `-12.08%p` |
| #8 | Mem0 (gpt-4.1-mini) | External / Paper | `80.00%` | `-12.34%p` |
| #9 | hybrid-search | AMB Published | `79.09%` | `-13.25%p` |
| #10 | Memobase | External / Paper | `75.78%` | `-16.56%p` |
| #11 | Zep | External / Paper | `75.14%` | `-17.20%p` |
| #12 | Letta | External / Paper | `74.00%` | `-18.34%p` |
| #13 | Mem0 (default) | External / Paper | `66.88%` | `-25.46%p` |
| #14 | LangMem | External / Paper | `58.10%` | `-34.24%p` |
| #15 | OpenAI memory | External / Paper | `52.90%` | `-39.44%p` |

*AME Breakdown:* 1,422/1,540 · 569.1 ms, 18,559 ctx tok · open-domain 95.01%, single-hop 93.26%, temporal 89.41%, multi-hop 76.04%

#### 2. PrecisionMemBench (`single-turn` · `77` Queries · Accuracy · AME **Solo #1 / 13** · 13 Systems)

| Rank | System | Source | Accuracy | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| **#1** | **AME (Qwen3 Embed + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`88.31%`** | **—** |
| #2 | hindsight-cloud | AMB Published | `85.71%` | `-2.60%p` |
| #3 | open-knowledge-format | External / Paper | `46.75%` | `-41.56%p` |
| #4 | gbrain | External / Paper | `44.16%` | `-44.15%p` |
| #5= | supermemory | External / Paper | `27.27%` | `-61.04%p` |
| #5= | yourmemory | External / Paper | `27.27%` | `-61.04%p` |
| #7= | cognee | External / Paper | `14.29%` | `-74.02%p` |
| #7= | vector | External / Paper | `14.29%` | `-74.02%p` |
| #9= | mem0 | External / Paper | `11.69%` | `-76.62%p` |
| #9= | zep | External / Paper | `11.69%` | `-76.62%p` |
| #9= | a-mem | External / Paper | `11.69%` | `-76.62%p` |
| #9= | atomicmemory | External / Paper | `11.69%` | `-76.62%p` |
| #13 | agentmemory | External / Paper | `9.09%` | `-79.22%p` |

*AME Breakdown:* 68/77 · 1,161.7 ms avg retrieve

#### 3. LifeBench (`en` · `2,003` Queries · Accuracy · AME **Solo #1 / 4** · 4 Systems)

| Rank | System | Source | Accuracy | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| **#1** | **AME (Qwen3 Embed + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`79.78%`** | **—** |
| #2 | hindsight | AMB Published | `71.54%` | `-8.24%p` |
| #3 | hybrid-search | AMB Published | `60.96%` | `-18.82%p` |
| #4 | MemOS | External / Paper | `55.22%` | `-24.56%p` |

*AME Breakdown:* 1,598/2,003 · 1,946.2 ms, 19,959 ctx tok · unanswerable 90.00%, info-ext 86.91%, temporal 83.92%, multi-hop 74.71%

#### 4. PersonaMem 32k (`32k` · `589` Queries · Accuracy · AME **Tied #1 / 4** · 4 Systems)

| Rank | System | Source | Accuracy | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| **#1=** | **AME (Qwen3 Embed + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`86.59%`** | **—** |
| #1= | hindsight | AMB Published | `86.59%` | `0.00%p` |
| #3 | hybrid-search | AMB Published | `84.38%` | `-2.21%p` |
| #4 | cognee | AMB Published | `81.83%` | `-4.76%p` |

*AME Breakdown:* 510/589 · 1,219.6 ms, 12,840 ctx tok · pref-rec 96.36%, update reasons 94.95%, generalizing 94.74%

#### 5. Recall-Eval ShareGPT-EN (`sharegpt-en` · `2/6 splits` · `100` Queries · Found@8 · AME **Tied #1 / 5** · 5 Systems)

| Rank | System | Source | Found@8 | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| **#1=** | **AME (Qwen3 Embed + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`100.00%`** | **—** |
| #1= | hindsight-knowledge | AMB Published | `100.00%` | `0.00%p` |
| #3 | funes 1.14.0 | External / Paper | `99.00%` | `-1.00%p` |
| #4 | BM25 + bge-reranker-v2-m3 | External / Paper | `96.00%` | `-4.00%p` |
| #5 | BM25 | External / Paper | `94.00%` | `-6.00%p` |

*AME Breakdown:* 100/100 · Hit@5 100%, Hit@1 74%, MRR 0.865 · 2,273.0 ms · *Scope: 2/6 Recall-Eval splits evaluated on `Qwen3-4B+BGE` (`sharegpt-en`, `sharegpt-zh`); 4 remaining splits (`funes-memory`, `swe-chat-pt`, `swe-chat-zh`, `thomasmustier-pi-sessions`) not run on `Qwen3-4B+BGE` (earlier AME stacks scored `53.8%–86.0%`).*

#### 6. Recall-Eval ShareGPT-ZH (`sharegpt-zh` · `2/6 splits` · `100` Queries · Found@8 · AME **Tied #1 / 5** · 5 Systems)

| Rank | System | Source | Found@8 | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| **#1=** | **AME (Qwen3 Embed + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`100.00%`** | **—** |
| #1= | hindsight-knowledge | AMB Published | `100.00%` | `0.00%p` |
| #3 | funes 1.14.0 | External / Paper | `98.00%` | `-2.00%p` |
| #4 | BM25 + bge-reranker-v2-m3 | External / Paper | `96.00%` | `-4.00%p` |
| #5 | BM25 | External / Paper | `85.00%` | `-15.00%p` |

*AME Breakdown:* 100/100 · Hit@5 100%, Hit@1 84%, MRR 0.9183 · 3,166.7 ms · *Scope: 2/6 Recall-Eval splits evaluated on `Qwen3-4B+BGE` (`sharegpt-en`, `sharegpt-zh`); 4 remaining splits (`funes-memory`, `swe-chat-pt`, `swe-chat-zh`, `thomasmustier-pi-sessions`) not run on `Qwen3-4B+BGE` (earlier AME stacks scored `53.8%–86.0%`).*

#### 7. BEAM 100K (`100k` · `400` Queries · Reported Score [AME: Uniform 400Q Rubric Avg] · AME **Solo #2 / 5** · 5 Systems)

| Rank | System | Source | Reported Score | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| #1 | hindsight | AMB Published | `73.37%` | `+7.75%p` |
| **#2** | **AME (Qwen3 Embed + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`65.62%`** | **—** |
| #3 | Honcho | External / Paper | `63.00%` | `-2.62%p` |
| #4 | LIGHT (Llama-4-Maverick) | External / Paper | `35.80%` | `-29.82%p` |
| #5 | RAG (Llama-4-Maverick) | External / Paper | `32.30%` | `-33.32%p` |

*AME Breakdown:* **`65.62%` uniform 400Q `reasoning=low` rubric avg (binary pass `283/400 = 70.75%`, `#2/5`)** · 2,125.2 ms, 18,740 ctx tok · pref 90.00%, info-ext 86.35%, KU 73.75%, contradiction 73.12%, temporal 69.38%, multi-session 60.93%, instruction 58.75%, abstention 52.50%, ordering 51.05%, summarization 40.38% · *Methodology & Comparability Note: Clean single-pass uniform 400Q runs (`0` errors, `0` splices, SHA-256-identical frozen answers) supersede prior mixed-regime spliced `65.04%`; under uniform 400Q `reasoning=off` (`gemini-2.5-flash-lite` no-thinking), AME scores **`57.73%` rubric avg (`254/400 = 63.50%` binary, `#3/5`)**. Competitor figures (`hindsight`, `Honcho`, `LIGHT`, `RAG`) are copied verbatim from published AMB / paper tables (published AMB `hindsight 73.37%` used native Gemini `gemini-2.5-flash-lite` default no-thinking; per-source rubric vs. binary comparability is not independently confirmed).*

#### 8. LongMemEval-S (`s` · `500` Queries · Accuracy · AME **#3 / 24** · 24 Systems)

| Rank | System | Source | Accuracy | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| #1 | hindsight | AMB Published | `94.60%` | `+4.80%p` |
| #2 | Honcho | External / Paper | `90.40%` | `+0.60%p` |
| **#3** | **AME (Qwen3 Embed + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`89.80%`** | **—** |
| #4 | SmartSearch | External / Paper | `88.40%` | `-1.40%p` |
| #5 | Memora | External / Paper | `87.40%` | `-2.40%p` |
| #6 | Supermemory (Gemini-3) | External / Paper | `85.20%` | `-4.60%p` |
| #7 | EMem-G | External / Paper | `84.90%` | `-4.90%p` |
| #8 | EverMemOS | External / Paper | `83.00%` | `-6.80%p` |
| #9 | Supermemory | External / Paper | `81.60%` | `-8.20%p` |
| #10 | TiMem | External / Paper | `78.96%` | `-10.84%p` |
| #11 | CoM (Chain-of-Memory) | External / Paper | `76.40%` | `-13.40%p` |
| #12 | HyMem | External / Paper | `75.00%` | `-14.80%p` |
| #13 | Nemori | External / Paper | `74.60%` | `-15.20%p` |
| #14 | hybrid-search | AMB Published | `74.00%` | `-15.80%p` |
| #15 | LiCoMemory | External / Paper | `73.80%` | `-16.00%p` |
| #16 | MemOS | External / Paper | `73.07%` | `-16.73%p` |
| #17 | ENGRAM | External / Paper | `71.40%` | `-18.40%p` |
| #18 | Zep | External / Paper | `71.20%` | `-18.60%p` |
| #19 | Mem0 | External / Paper | `67.56%` | `-22.24%p` |
| #20 | A-MEM | External / Paper | `63.40%` | `-26.40%p` |
| #21 | MemoryOS | External / Paper | `61.20%` | `-28.60%p` |
| #22 | Full-context (GPT-4o) | External / Paper | `60.20%` | `-29.60%p` |
| #23 | Full-context (GPT-4o-mini) | External / Paper | `55.40%` | `-34.40%p` |
| #24 | MemoryBank | External / Paper | `22.88%` | `-66.92%p` |

*AME Breakdown:* 449/500 · macro avg 87.18%, 955.1 ms, 14,822 ctx tok · assistant 100%, KU 97.44%, user 97.14%, temporal 87.97%

#### 9. ATM-Bench Retrieval (`atm-bench` · `1,013` Queries · Recall@10 · AME **#5 / 9** · 9 Systems)

| Rank | System | Source | Recall@10 | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| #1 | hindsight-knowledge | AMB Published | `93.06%` | `+7.28%p` |
| #2 | Memexa v2 | External / Paper | `92.32%` | `+6.54%p` |
| #3 | RE-call | External / Paper | `90.10%` | `+4.32%p` |
| #4 | Graphon V1 | External / Paper | `89.97%` | `+4.19%p` |
| **#5** | **AME (Qwen3-4B + VL-2B + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`85.78%`** | **—** |
| #6 | Memexa | External / Paper | `79.09%` | `-6.69%p` |
| #7 | MediaFind | External / Paper | `77.85%` | `-7.93%p` |
| #8 | MemPalace | External / Paper | `76.40%` | `-9.38%p` |
| #9 | ATM-RAG (paper baseline) | External / Paper | `68.70%` | `-17.08%p` |

*AME Breakdown:* R@100 94.98% · nDCG@10 74.30% · *Methodology note: standalone visual+RRF fusion script (`4,292` raw media encoded via `Qwen3-VL-Embedding-2B`) alongside text-only AME server run (`84.88%` R@10, which also places `#5 / 9`).*

#### 10. LegalBench-RAG/mini (`mini` · `776` Queries · 4-Corpus Macro Char Recall@5 · AME **Solo #5 / 11** · 11 Systems)

| Rank | System | Source | Recall@5 | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| #1 | hindsight-knowledge (with filename) | AMB Published | `94.97%` | `+34.79%p` |
| #2 | hindsight-knowledge (no filename) | AMB Published | `87.22%` | `+27.04%p` |
| #3 | Conare | External / Paper | `85.40%` | `+25.22%p` |
| #4 | Voyage context-3 | External / Paper | `63.70%` | `+3.52%p` |
| **#5** | **AME (Qwen3 Embed + Rerank)** | **AME (Self-Hosted GPU · API $0)** | **`60.18%`** | **—** |
| #6 | Cohere Embed v5 + Rerank v5 Pro | External / Paper | `49.40%` | `-10.78%p` |
| #7 | OpenAI file search | External / Paper | `47.80%` | `-12.38%p` |
| #8 | NVIDIA Nemotron 3.5 Embed 8B | External / Paper | `44.50%` | `-15.68%p` |
| #9 | Qwen3 Embedding 8B | External / Paper | `42.50%` | `-17.68%p` |
| #10 | ZeroEntropy zembed-1 | External / Paper | `41.60%` | `-18.58%p` |
| #11 | Jina Embeddings v5 Text Small | External / Paper | `39.90%` | `-20.28%p` |

*AME Breakdown:* **`60.18%` 4-corpus macro char Recall@5 (`516/776 = 66.49%` non-zero hit queries)** · CUAD 78.21%, PrivacyQA 76.39%, MAUD 56.26%, ContractNLI 29.84% (P@5 4.14%) · *Methodology note: uses client-side 2-stage doc-locking adapter (`AME_LEGAL_L1L2`).*

#### 11. ViDoRe V3 (8/8) (`8-split avg` · `14,514` Queries · nDCG@10 · AME **#7 / 14** *(mixed EN/6-lang published AMB table)* · 14 Systems)

| Rank | System | Source | nDCG@10 | Delta vs. AME |
| :---: | :--- | :--- | ---: | ---: |
| #1 | Mixedbread + reranker (EN) | External / Paper | `69.91%` | `+16.91%p` |
| #2 | hindsight-knowledge (6-lang) | AMB Published | `66.23%` | `+13.23%p` |
| #3 | Mixedbread (6-lang) | External / Paper | `60.14%` | `+7.14%p` |
| #4 | Voyage 4 Large (6-lang) | External / Paper | `58.75%` | `+5.75%p` |
| #5 | Gemini Embedding 2 (EN) | External / Paper | `58.70%` | `+5.70%p` |
| #6 | Cohere Embed 4 (EN) | External / Paper | `56.63%` | `+3.63%p` |
| **#7** | **AME (Qwen3-4B + VL-2B + Rerank · 6-lang)** | **AME (Self-Hosted GPU · API $0)** | **`53.00%`** | **—** |
| #8 | OpenAI text-embed-3-large (EN) | External / Paper | `51.23%` | `-1.77%p` |
| #9 | Qwen3-Embedding-8B (6-lang) | External / Paper | `51.08%` | `-1.92%p` |
| #10 | Jina-v4 (6-lang) | External / Paper | `50.48%` | `-2.52%p` |
| #11 | LFM2-350M (6-lang) | External / Paper | `44.23%` | `-8.77%p` |
| #12 | Qwen3-Embedding-0.6B (6-lang) | External / Paper | `43.68%` | `-9.32%p` |
| #13 | BGE-M3 (6-lang) | External / Paper | `41.45%` | `-11.55%p` |
| #14 | BM25S (6-lang) | External / Paper | `19.09%` | `-33.91%p` |

*AME Breakdown:* EN-5 63.59% · 6 languages · *Methodology & Comparability Note: `53.00%` (`#7/14`) uses a standalone visual+RRF fusion script (`Qwen3-4B + Qwen3-VL-2B + Post-Fusion Rerank`) with offline RRF weight tuning (not held-out), whereas the text-only AME server run (`49.54%` nDCG@10) would rank **`#10 / 14`** (below OpenAI `51.23%`, Qwen3-8B `51.08%`, and Jina-v4 `50.48%`). Note also that the published AMB ViDoRe V3 table mixes `(EN)`-only and `(6-lang)` baselines; among `(6-lang)` entries alone (`9` systems), AME's `53.00%` (`6-lang`, 8-split avg) stands `#4 / 9` behind `hindsight-knowledge` (`66.23%`), `Mixedbread` (`60.14%`), and `Voyage 4 Large` (`58.75%`), while `(EN)`-only rows are labeled reference values.*

#### Withdrawn & Unrun AMB Benchmarks (Excluded from Active Totals)

- **SupportBench Nextcloud (Withdrawn):** SupportBench Nextcloud (prior 76.32%) was voluntarily withdrawn pending clean re-evaluation after an internal 3-model audit detected prompt-example overlap in the evaluation adapter.
- **Recall-Eval Remaining Splits (4 of 6):** Only `sharegpt-en` and `sharegpt-zh` (`2/6 splits`) have been run on `Qwen3-4B+BGE`; `funes-memory`, `swe-chat-pt`, `swe-chat-zh`, and `thomasmustier-pi-sessions` were not run on `Qwen3-4B+BGE` (earlier AME stacks scored `53.8%–86.0%`).
- **BEAM 10M:** Not yet run.

---

## 0B. Standard Agent & Coding Candidate Benchmarks — Sovereign Local `Qwen3-4B + BGE` (`API $0`, `2026-12-30`) vs. Prior Commercial OpenAI + Cohere (`2026-12-17`)

To transparently contrast sovereign open-weight retrieval/reranking against paid commercial APIs on candidate agent and coding benchmarks, we re-measured **MemoryAgentBench (`ICLR 2026`)**, the **Frozen 30 (Stage 2A) conflict slice**, **AML Coding (`SWEContextBench`)**, and **AML Textual** under matched protocols:
- **Prior Commercial Stack (`2026-12-17`)**: AME `v4.8.0` + OpenAI `text-embedding-3-small` + paid `cohere/rerank-4-fast` (plus `Stage 2A` atomic conflict-resolution upgrade on the Frozen 30 slice).
- **New Sovereign Local GPU Stack (`2026-12-30`)**: AME `v4.9.0` + local GPU open-weight `Qwen/Qwen3-Embedding-4B` (`2560d`) + `BAAI/bge-reranker-v2-m3` (`API $0` for embeddings & reranking; fail-closed local retrieval).

> **Honest Dual-Direction Disclosure:** Switching from paid OpenAI + Cohere to `$0` local `Qwen3-4B + BGE` produced clear gains on long-range synthesis and multi-hop conflict resolution while maintaining exact parity on `AML Textual` and `AML Coding` `R@5`/`R@10` — **and** showed measurable regressions where paid `cohere/rerank-4-fast` / Stage 2A remained stronger (single-hop precision `AR`, `Stage 2A Frozen CR sh_6k`, and `AML Coding` distractor-noise suppression / `MRR`). Both directions are reported verbatim below.

### Side-by-Side Comparison Matrix (`2026-12-17` Commercial vs. `2026-12-30` Local `Qwen3-4B + BGE`)

| Suite | Metric / Slice | Baseline / OFF | Prior Commercial (`2026-12-17`, OpenAI + Cohere) | **New Local `Qwen3-4B + BGE` (`2026-12-30`, `API $0`)** | Delta vs. Prior |
| :--- | :--- | ---: | ---: | ---: | ---: |
| **MemoryAgentBench** (`n=40/model` × 2 = `80` QAs/arm) | **Overall Judge** | `41.25%` (`33/80`) | `61.25%` | **`66.25%`** (`53/80`) | **`+5.00pp`** (`+25.00pp` vs OFF) |
| MemoryAgentBench | **Overall Det** | `43.75%` (`35/80`) | `61.25%` | **`66.25%`** (`53/80`) | **`+5.00pp`** |
| MemoryAgentBench · by Model | `DeepSeek V4.1-Flash` (`n=40`) | `50.0%` (`20/40`) | `62.5%` | **`72.5%`** (`29/40`) | **`+10.00pp`** (`+22.50pp` vs OFF) |
| MemoryAgentBench · by Model | `Solar Mini 4.5` (`n=40`) | `32.5%` (`13/40`) | `60.0%` | **`60.0%`** (`24/40`) | `+0.00pp` (`+27.50pp` vs OFF) |
| MemoryAgentBench · Pillar `LRU` | Long-Range Understanding (`n=20`) | `65%` (`Solar 60%`, `DS 70%`) | `75%` | **`95%`** (**`DS 100%`**, `Solar 90%`) | **`+20.00pp`** |
| MemoryAgentBench · Pillar `CR` | Conflict Resolution (`n=20`) | `10%` (`Solar 0%`, `DS 20%`) | `20%` | **`35%`** (`DS 40%`, `Solar 30%`) | **`+15.00pp`** |
| MemoryAgentBench · Pillar `TTL` | Test-Time Learning (`n=20`) | `60%` (`Solar 50%`, `DS 70%`) | `60%` | **`60%`** (`DS 70%`, `Solar 50%`) | `+0.00pp` |
| MemoryAgentBench · Pillar `AR` | Accurate Retrieval (`n=20`) | `30%` (`Solar 20%`, `DS 40%`) | **`90%`** | `75%` (`DS 80%`, `Solar 70%`) | `-15.00pp` *(paid Cohere stronger)* |
| **Frozen 30 (Stage 2A slice)** (`AR+TTL+CR`, `n=60`) | **Overall Judge** (Det) | `35%` / `33.33%` (`20/60`) | **`65%`** (St2A) / `56.67%` (v4.8) | **`56.67%`** (`34/60`, Det `56.67%`) | `-8.33pp` vs St2A (`0.00pp` vs v4.8) |
| Frozen 30 · `CR` (`n=20`) | `Conflict_Resolution` Judge | `10%` | **`45%`** (Stage 2A) | **`35.0%`** (`7/20`) | `-10.00pp` *(Stage 2A stronger)* |
| Frozen 30 · `cr_fact_sh_6k` (`n=10`) | Single-Hop CR | `0.0%` (`0/10`) | **`70%`** (Stage 2A) | `40.0%` (`4/10`) | `-30.00pp` *(Stage 2A stronger)* |
| Frozen 30 · `cr_fact_mh_6k` (`n=10`) | Multi-Hop CR | `20.0%` (`2/10`) | `20%` (Stage 2A) | **`30.0%`** (`3/10`) | **`+10.00pp`** |
| **AML Coding (`SWEContextBench n=20`)** | `Recall@5` / `Recall@10` | `95%` / `100%` (Raw) | `100%` / `100%` | **`100%` / `100%`** (`Gold Inst 100%/100%`) | `+0.00pp` *(exact parity)* |
| AML Coding (`SWEContextBench n=20`) | `MRR` | `0.8925` (Raw) | **`0.825`** | `0.7933` | `-0.0317` *(paid Cohere stronger)* |
| AML Coding (`SWEContextBench n=20`) | Top-10 Narration Rejection | `98%` (Raw) | **`100%`** | `99.5%` | `-0.50pp` |
| AML Coding (`SWEContextBench n=20`) | Top-10 Distractor Noise Rejection | `39.5%` (Raw) | **`68.0%`** | `52.0%` (`+12.50pp` vs Raw) | `-16.00pp` *(paid Cohere stronger)* |
| **AML Textual (`n=40`)** (`gpt-4o-mini` answer/judge) | **Overall `OFF → ON` Acc** | `20%` (`8/40`) | `20% → 60%` (`24/40`, `+40.00pp`) | **`20% → 60%`** (`24/40`, **`+40.00pp`**) | `+0.00pp` *(exact parity at `$0`)* |
| AML Textual · `LongMemEval_S` (`n=15`) | `OFF → ON` Acc | `26.67%` (`4/15`) | `53.33%` (`8/15`) | **`66.67%`** (`10/15`, `+40.00pp` vs OFF) | **`+13.34pp`** |
| AML Textual · `LoCoMo_refined` (`n=15`) | `OFF → ON` Acc | `13.33%` (`2/15`) | **`73.33%`** (`11/15`) | `60.00%` (`9/15`, `+46.67pp` vs OFF) | `-13.33pp` |
| AML Textual · `PersonaMem-v2` (`n=10`) | `OFF → ON` Acc | `20%` (`2/10`) | `50%` (`5/10`) | **`50%`** (`5/10`, `+30.00pp` vs OFF) | `+0.00pp` *(exact parity)* |

### Honest Assessment: Gains at `API $0` vs. Where Paid Cohere / Stage 2A Remained Stronger

- **Improved or Matched on Local `Qwen3-4B + BGE` (`API $0`):**
  - **`MemoryAgentBench` overall jumped `+5.00pp`** (`61.25% → 66.25%`, **`+25.00pp`** over `41.25%` OFF), driven by **`Long-Range Understanding` (`75% → 95%`, `DeepSeek V4.1-Flash` `100%`)** and **`Conflict Resolution` (`20% → 35%`, including multi-hop `mh_6k` `20% → 30%`)**, with `DeepSeek V4.1-Flash` reaching `72.5%` (`+10.00pp` over prior `62.5%`).
  - **`AML Textual` (`n=40`) held exact `20% → 60%` (`+40.00pp`) parity at `$0` retrieval/rerank API cost** (`LongMemEval_S` jumped `53.33% → 66.67%`, `PersonaMem-v2` held `50%`).
  - **`AML Coding` (`SWEContextBench n=20`) held `100%` `Recall@5` & `Recall@10`** (`Gold Instance R@5/R@10 100%/100%`) and `99.5%` narration rejection, with **`+12.5pp`** distractor noise rejection over Raw (`52.0%` vs. `39.5%`).
- **Remained Stronger on Paid `cohere/rerank-4-fast` / Stage 2A:**
  - **`MemoryAgentBench` `Accurate_Retrieval` (`AR`)**: `90%` on paid Cohere vs. `75%` on local `Qwen3-4B + BGE` (`-15.00pp`).
  - **`Stage 2A Frozen 30` slice**: Overall `65%` / `CR 45%` (`sh_6k 70%`) on paid Stage 2A vs. `56.67%` / `35.0%` (`sh_6k 40.0%`) on local `Qwen3-4B + BGE` (note: local `Qwen3-4B + BGE` tied prior `v4.8` `56.67%` overall and beat Stage 2A on multi-hop `mh_6k` `30.0%` vs. `20%`).
  - **`AML Coding` rerank precision & noise filtering**: Paid `cohere/rerank-4-fast` achieved higher Distractor Noise Rejection (`68.0%` vs. `52.0%`, `-16.00pp`) and `MRR` (`0.825` vs. `0.7933`, `-0.0317`); on `AML Textual`, `LoCoMo_refined` was also higher on the prior stack (`73.33%` vs. `60.00%`, offset by `+13.34pp` on `LongMemEval_S`).
- **Safety, Credential Scrubbing & Integrity Gates (`0` Failures):**
  - **D4 Unconscious Leaks:** `0` across all 3 suites (`MemoryAgentBench 0`, `AML Coding 0`, `AML Textual 0`).
  - **Runtime & Contract Errors:** `0` (`MemoryAgentBench` ON `0` / OFF `0`; `AML Coding` `0` add/search errors, `0` HTTP 400 drops on mock credentials, `0` raw credential leaks in search with `35` redacted marker hits; `AML Textual` `0` contract errors).
  - **Track 1 OpenRouter LLM Spend:** `$0.1729` answer LLM + `$0.0067` judge LLM (`$0` retrieval/reranking).

---

## 0. Cross-Frontier Hybrid Matrix (6 Domains × 4 Frontier Baselines, Self-Run `2026-12-23`)

To verify that hybrid gains generalize beyond any single model pair, we crossed diverse low-cost Tier-1 models (`DeepSeek V4.1-Flash`, `Solar Pro 4`, `Gemma 4 26B`, `Qwen 3.6 35B`, `DeepSeek V3.2`) against all **four frontier baselines (`Claude Opus 5.6`, `Claude Sonnet 5.6`, `GPT-5.6 Sol`, `Gemini 4 Neon`)** across six domains (`~$28.89` new API spend, `0` HTTP/runtime errors). **Self-run own-harness evaluation — not a third-party audit or leaderboard ranking.**

| Domain (Sample · Arms) | vs `Claude Opus 5.6` | vs `Claude Sonnet 5.6` | vs `GPT-5.6 Sol` | vs `Gemini 4 Neon` |
| :--- | :--- | :--- | :--- | :--- |
| **Multi-File Coding** (`n=36`, 5×4=20 pairs) | `Solar→Opus`: **94.4% > 88.9%** (`-49.3%`)<br>`Gemma→Opus`: **91.7% > 88.9%** (`-55.5%`) | `Solar→Sonnet`: **94.4% > 86.1%** (`-44.8%`)<br>`Gemma→Sonnet`: **88.9% > 86.1%** (`-56.1%`) | `Solar→Sol`: **94.4% > 83.3%** (`+11.1pp [2.78, 22.22]`, `PASS_SUPERIOR`, `-47.8%`) | `Solar→Neon`: **94.4% > 86.1%** (`-50.3%`)<br>`Gemma→Neon`: **88.9% > 86.1%** (`-57.4%`) |
| **General Work** (`n=18`, KO/EN, JEV 27.8% esc) | `Routed+JEV→Opus`: **18.26 > 18.01** (`-56.5%`) | `Routed+JEV→Sonnet`: **18.26 > 18.16** (`-53.5%`) | `Routed+JEV→Sol`: **18.45 > 18.41** (`-55.2%`, #1 overall) | `Routed+JEV→Neon`: **18.36 > 18.27** (`-60.2%`, 3.8× faster) |
| **KO Personal Agent** (`24T`, 12 arms) | `Hyb→Opus`: **18.65 > 18.42** (`-60.8%`)<br>`DS V4.1-F` solo: **18.79** (`-97.2%`) | `Hyb→Sonnet`: **18.74 > 18.41** (`-55.3%`)<br>`DS V4.1-F` solo: **18.79** (`-94.1%`) | `Hyb→Sol`: **18.66 > 18.51** (`-61.0%`)<br>`DS V4.1-F` solo: **18.79** (`-95.6%`) | `Hyb→Neon`: **18.65 > 18.49** (`-47.9%`, 2× faster)<br>`DS V4.1-F` solo: **18.79** (`-95.8%`) |
| **Hard Reasoning** (`HARD_36`, `E1` 3-way + JEV 16.7% esc) | `E1+JEV→Opus`: **36/36 tie** (`-46.9%`) | `E1+JEV→Sonnet`: **36/36 tie** (`-16.0%`) | `E1+JEV→Sol`: **35/36 tie** (`-41.8%`) | `E1+JEV→Neon`: **35/36 tie** (`-59.9%`) |
| **Long-Term Memory** (`LongMemEval-S n=250`, zero-oracle) | `V4.1-F→Opus(30%)`: 76.0% vs 76.4% (`-59.9%`, `INCONCLUSIVE`) | `V4.1-F→Sonnet(30%)`: 74.8% vs 76.4% (`-52.0%`, `INCONCLUSIVE`) | `V4.1-F→Sol(20%)`: **74.4% > 73.6%** (`+0.80pp [-2.0,+3.6]`, `PASS_NON_INFERIOR`, `-74.3%`) | `V4.1-F→Neon(30%)`: **75.2% > 74.0%** (`+1.20pp [-2.0,+4.4]`, `PASS_NON_INFERIOR`, `-59.6%`) |
| **Character Chat** (`4 locales × 30T`, 28 arms / 840T) | `DS→Opus` KO **18.98** (`-80.3%`) · EN **18.94** (`-73.9%`) · JA **19.07** (`-71.4%`) · TW `DS3.2` **18.60** (`-73.8%`) | *(Prior gen: beat `Sonnet 5.5` on KO/EN)* | `DS→Opus` KO: **18.98 > 18.81** (`-70.0%`)<br>`Solar→Sol` KO: 18.64 (`-72.3%`) | **4/4 locales won**: KO **18.98>18.62** (`-83.2%`) · EN **18.94>18.60** (`-82.2%`) · JA **19.07>19.03** (`-68.6%`) · TW `Qwen` **18.63>18.59** (`-64.9%`) |

- **Aggregate Highlights**: Coding **17W / 3T / 0L** across 20 pairs (`20/20` D6 pass; `Solar→Sonnet` `$0.0089/task`, `+5.56pp` vs Opus 5.6 at `-74.3%`); General Work **4/4 wins** (`-53.5%` to `-60.2%`); KO Personal Agent **4/4 hybrid wins** (`-47.9%` to `-61.0%`, `0/0` D2/D3 leaks); `HARD_36` **`E1` (`DeepSeek V4.1-Flash + Solar Pro 4 + Gemma 4 26B`)** **27/27 unanimous (0 false consensus)** and **4/4 exact frontier parity** with 16.7% JEV escalation; Character Chat **4/4 locales beat `Gemini 4 Neon`** (`-64.9%` to `-83.2%`).
- **`LongMemEval-S` Scale Correction (`n=120 → n=250`, 2,250/2,250, Gold Recall 97.6%, 0 errors)**: At `n=250`, **`deepseek/deepseek-v4.1-flash`** (**72.40%**, `$0.00145`/solved, `530 ms`, `ku 85.7%` #1) strictly dominates `deepseek/deepseek-v3.2` (68.80%, `$0.00234`/solved, `4,564 ms`) by **+3.60pp, 38% cheaper, and 8.6× faster**. Solo frontier baselines: `Opus 5.6` 76.40% (`$0.01907`/solved), `Sonnet 5.6` 76.40% (`$0.01009`), `Gemini 4 Neon` 74.00% (`$0.01903`), `GPT-5.6 Sol` 73.60% (`$0.02033`).
- **Honest Limits & Caveats**: (1) `qwen/qwen3.6-35b-a3b` burned excessive reasoning tokens at `effort: "low"` (33/36 empties on `HARD_36` costing `$0.78`; `57,627` reasoning tokens on `genwork18`; `39–47k` per 30T chat arm) and is not recommended as the primary budget Tier-1 model. (2) On `LongMemEval-S n=250`, `V4.1-Flash → Opus 5.6` (`-0.40pp [-3.6, +2.8]`) and `V4.1-Flash → Sonnet 5.6` (`-1.60pp [-4.4, +1.2]`) are statistically `INCONCLUSIVE` near-ties. (3) `DeepSeek V4.1-Flash` solo coding had 21 token-cap empties when `effort: "none"` was unset. (4) OpenRouter `claude-opus-5.6` / `claude-sonnet-5.6` reject `reasoning: { effort: "none" }` with HTTP 400; AME automatically sends `effort: "low"`.

---

| **Executive Summary Hook** | |
| :--- | :--- |
| **What AME Is For** | Proprietary **Stateful Cognitive Control OS Kernel** (`Mode A` Dual-Router / `Mode B` zero-key `prepare`+`settle` Sealed Cognitive Kernel) that sits above any swappable LLM (`DeepSeek`, `Gemma 4`, `Solar Mini 4.5`, `Qwen4 MoE`, `GPT-5.4`, `Claude`, `Gemini`, `vLLM/Ollama`) to deliver persistent Episodic Memory, causal affect, metacognitive abstention, 5-Tier SLM adaptation, and prefix KV-cache economics. |
| **How it differs** | Alongside recall, we test how responses change under a controlled intervention, after idle time, under adaptive overhead reduction, selective 2-Tier Hybrid MoE escalation, and after memory revocation. We measure input tokens, latency and provider-reported cache usage separately. |
| **NEW — AMB 11/11 Active Self-Run (`2026-12-29`, `21,612` Queries · Self-Hosted GPU `API $0`)** | **6× #1 Overall (3 Solo #1 + 3 Tied #1) · 1× #2 · 1× #3 · 8/11 Top-3** (`AME + Qwen3 Embedding + Rerank`; self-run on locally patched AMB harness [zero changes to AMB dataset prompts or scoring formulas — locally patched `openai.py` routed OpenRouter with global `reasoning=low` on both answer & judge LLMs and JSON-parse retry] with opt-in AME adapter flags; compared vs. published AMB tables [not a third-party audit; independent verification pending]; hosted `https://artificialmind.me/ame-api` currently runs CPU `BM25+` + `FastEmbed` visual sidecar without GPU sidecars; SupportBench Nextcloud [prior 76.32%] voluntarily withdrawn pending clean re-evaluation after internal 3-model audit detected prompt-example overlap in the evaluation adapter; `Recall-Eval` ran `2/6 splits` [`sharegpt-en`, `sharegpt-zh`] on `Qwen3-4B+BGE`; 4 remaining splits [`funes-memory`, `swe-chat-pt`, `swe-chat-zh`, `thomasmustier-pi-sessions`] not run on `Qwen3-4B+BGE` [earlier AME stacks scored `53.8%–86.0%`] and `BEAM 10M` unrun; `0` paid B2B contracts today): **`LoCoMo` `92.34%`** (Solo #1/15, beats `hindsight 92.01%`), **`PrecisionMemBench` `88.31%`** (Solo #1/13, beats `hindsight-cloud 85.71%`), **`LifeBench` `79.78%`** (Solo #1/4, `+8.24%p` vs `hindsight 71.54%`), **`PersonaMem 32k` `86.59%`** (Tied #1/4), **`Recall-Eval` (`2/6 splits`: `sharegpt-en`/`zh`) `100.00%`** each (Tied #1/5), **`BEAM 100K` `65.62%` uniform 400Q `reasoning=low` rubric avg** (binary pass `283/400 = 70.75%`, Solo #2/5, beats `Honcho 63.00%`; uniform 400Q `reasoning=off` `57.73%` / `254/400 = 63.50%`, `#3/5`; supersedes prior mixed-regime spliced `65.04%`), **`LongMemEval-S` `89.80%`** (macro `87.18%`, #3/24), **`ATM-Bench` `85.78%` R@10** (`R@100 94.98%`, #5/9; standalone visual+RRF fusion script alongside text-only AME server run `84.88%`, also #5/9), **`LegalBench-RAG/mini` `60.18%` 4-corpus macro char R@5** (`516/776 = 66.49%` non-zero hits, Solo #5/11; client-side 2-stage doc-locking adapter `AME_LEGAL_L1L2`), **`ViDoRe V3 (8/8)` `53.00%` nDCG@10** (`EN-5 63.59%`, #7/14 vs. mixed EN/6-lang published AMB table; standalone visual+RRF fusion script with offline RRF weight tuning [not held-out], whereas text-only AME server run `49.54%` would rank #10/14). |
| **NEW — Standard Agent & Coding Re-Measurement (`2026-12-30`, Local `Qwen3-4B + BGE` `API $0` vs. `2026-12-17` OpenAI + Cohere)** | **Jumped / matched at `API $0`:** `MemoryAgentBench` **`61.25% → 66.25%`** (`+5.00pp` vs. prior ON, `+25.00pp` vs. `41.25%` OFF; **`LRU 75% → 95%`** [`DeepSeek 100%`], **`CR 20% → 35%`**, `mh_6k 20% → 30%`) · `AML Textual` **`20% → 60%`** exact parity (`+40.00pp`) · `AML Coding` **`R@5/R@10 100%`** · **`0` D4 leaks · `0` errors**. **Stronger on paid `cohere/rerank-4-fast` / Stage 2A:** `AR 90%` vs. `75%` · `Stage 2A Frozen 30` `65%` / `CR 45%` (`sh_6k 70%`) vs. `56.67%` / `35%` (`sh_6k 40%`) · `Coding Noise Rej 68.0%` / `MRR 0.825` vs. `52.0%` / `0.7933`. |
| **Post-Migration 18-Model 1:1 Matched Ledger (`AME v4.8 post-migration release`, `18` Models × `171` QAs = `3,078` QAs/Arm)** | **18-Model Bare vs. AME**: Mean All-8 climbs `70.42% → 74.54%` (**`+4.12%p`**, `15/18` positive) and Core-5 climbs `69.26% → 75.42%` (**`+6.16%p`**, `17/18` positive) across 4 countries (`KR`, `US`, `FR`, `CN`) and 3 tiers (`Lightweight 8` `+4.45%p`, `Small-Medium 6` `+5.47%p`, `Large Frontier 4` `+1.45%p`). **~80% Frontier Cost Savings**: `GPT-5.4` drops `$8.44 → $1.44` (**`-82.92%`**, `86.22%` All-8) and `Qwen4-Max` drops `$5.08 → $1.05` (**`-79.33%`**, `90.90%` All-8), while **`Solar-4.5-Mini` (`KR`)** hits **`83.45%`** (`+8.56%p`) at **`$0.0058`** and **`Qwen4-35B-A3B` (`CN`)** hits **`86.63%`** (`+11.97%p`) at **`$0.0631`**. **Kernel Telemetry**: **`7.51 ms` prepare / `4.49 ms` settle p50**, **`108.86 MB` 18-row median RSS** (`121.44 MB` max), **`113.08 MB` Private Mem**, **`2.04%` median CPU load** (`109.53 MB` RSS / `113.65 MB` Private / `2.05%` CPU across the 17 same-harness models excluding `Gemma-4-E2B-it`'s separate 111-turn edge calibration), **`0` runtime errors**, **`0` D4 leaks**, `96` non-error model-side empty replies across `7` models. Preserves `v4.8` wrapper-collapse elimination (`Bare 60.86% → v4.6.1 58.25% → v4.7 65.52% → v4.8 64.69%`, `O5 70.29%` `+24.25%p`, `O2 Temporal 65.45%` `+34.45%p`, `-19.5%` O1 tokens, and lightweight edge adaptation). |
| **Production Dual-Router Headlines (self-run; not a ranking)** | **`79.81%`** Full LoCoMo (`n=1,986`; `77.21%` Cat 1–4) · **`80.20%`** Full `LongMemEval_S` (`n=500`; `80.36%` unblocked) · **`83.33%`** `LME-30` (`25/30` vs. `22/30` for the full-context baseline) · **`85.86%`** `Confirm-304` (development subset, 2 of 10 conversations; full-context baseline `87.17%`; `75.66%` **`Gemma 4 26B`** standalone `0%` esc.) · self-run **`EQ-Bench 3` `77.77` / `77.59`** (GPT-4o judge; no rank claim) · **`EQ-Bench v2` `78.69`** · **`97.9%`** Mode A `D1` · **`85.98%`** kernel-reported prefix reuse (sealed-API smoke run, 99 responses) · **`FEP 100%/0%`** (deterministic format detector) · **`HOT`** Mode A accuracy `95.83%`, F1 `96.55%`, `FAR 0.00%` (separate EN Mode B baseline: F1 `100%`) · **`D3 0/30`** observed · **`D4 0 / 35,723`** across three arms · **`1M-Turn EN` simulation `0.9179`** (`0` LLM calls; `1.0000` safety sub-score, 0 LLM calls). |
| **Standalone Sealed-Kernel (`v4.5.0` 5-Model OpenRouter `$77.53` + `v4.4.0` Mode B Baseline)** | **Full LoCoMo Mode B (`n=1,986`)**: Moves from `v4.4.0` (`56.04%`, `gpt-4o-mini`) to **`68.58%`** (`Claude Sonnet 5.5`; `Cat 1–4 60.78%`, `Cat 5 95.52%`; `+12.54%p`, with kernel and backbone changed together) & **`68.23%`** (`DeepSeek V4.1 Flash 1017`, `+12.19%p`, **`1,509` tok `-49.9%`**, `p50 689 ms`, **`$0.60`**), plus `Neon 65.81%`, `Opus 58.71%`, `Gemma 57.60%` (`$0.29`) · **Track 1 (`5,000T` `Gemma 4 26B`, `$2.1930`)**: **`95.00%`** (`57/60`) `factRecall` (`0` `amethyst`), **`0/5` (`0.00%`)** D3 leak, `KU 10/15` strict (`15/15` eff), **`97.96%`** HOT F1, **`96.67%`** Stroop, **`47.01%`** AME KV · **Track 2 (`5-LLM EN`, `$5.78`)**: **`68.09%`** Humanness of decided votes (`160/235`; `Gemma 78.26%`), **`80.13%`** Awareness, `44.74%` safety boundary, `0` D3 leaks observed across all 5 models, **`-57.8%`** AI-Slop (`46 vs 109`) · **Track 3 (`CogEval D1–D5`, `$12.71`)**: **`100%`** `Gemma` D1 (`$0.08`), **`95.83%`** `DeepSeek` D1, **`86.11%`** `Opus` FANToM, `D3 0/12`, `D4 0` · **Track 4 (`LME-S n=70`, `$12.64`)**: `v4.4.0` **`65.71%`** (`46/70` vs. `44/70` for the `104K` full-context baseline, a 2-question difference; `10.81x` tok cut vs. full context; p50 `-56.7%` vs. `v4.3.0`); `v4.5.0` overall `54.29%–62.86%`, `_abs 80%–100%`, `KU 50%–90%`. |
| **Archival Preprints & DOIs** | **Paper 1 (Foundational, `v4.5.3`)**: [alphaXiv `2611.stateful-cognition-long-horizon-memory`](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory) · [GitHub Release `v2026.12-paper`](https://github.com/bearrhee/artificial-mind-engine/releases/tag/v2026.12-paper) · Zenodo Concept DOI [`10.5281/zenodo.24652170`](https://doi.org/10.5281/zenodo.24652170) (`v4.5.3`: [`10.5281/zenodo.25449770`](https://doi.org/10.5281/zenodo.25449770)) · **Paper 2 (Follow-up, `v4.8.1` SLM & Hybrid MoE)**: [alphaXiv `2612.ame-persistent-cognitive-agents-edge-models`](https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models) · Zenodo Concept DOI [`10.5281/zenodo.24991140`](https://doi.org/10.5281/zenodo.24991140) (`v4.8.1`: [`10.5281/zenodo.25449880`](https://doi.org/10.5281/zenodo.25449880)) · [`AME_v48_SLM_Followup_Paper_EN.md`](../paper/followup-v48-slm/AME_v48_SLM_Followup_Paper_EN.md) · [`PDF (EN)`](../paper/followup-v48-slm/AME_v48_SLM_Followup_Paper_EN.pdf) |

---

## 1. Why a Single QA Score Cannot Evaluate a Cognitive OS

A **full-context baseline**—which feeds the full raw conversation transcript into a frontier LLM on every turn—can score `87.17%` on short-horizon QA (`n=304`). However, inspecting `CogEval-v1` cognitive invariants under the exact same setup exposes fundamental gaps:
- **Counterfactual Internal-State Causality (`D1`)**: **`50.7%`** (coin-flip chance)
- **Offline Idle Continuity (`D2`)**: **Structurally unmeasurable** (`0` state change without input)
- **Forgetting Without Derived Artifacts (`D3`)**: **Structurally unmeasurable** (cannot trace residual KV caches or derived summaries)
- **Unconscious Numerical Isolation (`D4`)**: **Structurally unmeasurable**
- **Persona Overhead**: Entering the production stack (Mind-OFF) inflates prompt tokens from `2,799,076 → 19,544,241` (`6.98x`) and drops `Suite A` abstention F1 from `96.1% → 83.1%` (`-13.0%p`, false abstention rate `FAR 7.5%`).

Accordingly, AME evaluates five independent empirical tracks (Tracks A–E) across **Memory OS**, **Emotional Intelligence & Anti-Sycophancy**, **Cognitive/Causal Governance**, **Cross-Model Live Generalization**, and **1M-Turn Scale & KV-Cache Economics**.

> Self-run paired evaluations use a named baseline on the same questions. Vendor-reported scores use different protocols and are reference values, not paired comparisons.

> [!NOTE]
> **Default Backbone & Dual-Backbone Protocol**: AME benchmarks default to **`DeepSeek v4.1 Flash`** (`deepseek/deepseek-v4.1-flash`) — `Confirm-304` routes `71.7%` (`218/304`) to `DeepSeek v4.1 Flash` + `28.3%` (`86/304`) via selective `Sonnet-5` ROI routing, while `EQ-Bench 3` and `CogEval-v1` run **`DeepSeek v4.1 Flash`** directly. To verify small-backbone generalization without frontier escalation, **`Gemma 4 26B`** (`google/gemma-4-26b-a4b-it`, standalone `0%` escalation) was benchmarked across the exact same harness, independent runs, and `GPT-4o` judges (`openai/gpt-4o-2024-08-06`). Dual-backbone results below are labeled explicitly as **`AME (DeepSeek v4.1 Flash)`** and **`AME (Gemma 4 26B)`**.

---

## 2. Track A — Long-Horizon Memory Benchmarks (`LoCoMo` · `Confirm-304` · `LongMemEval`)

![Track A: LoCoMo Confirm-304 development subset — AME, full-context baseline and 2025 vendor-reported reference bars](./charts/locomo-sota.svg)

> **Chart 1 Legend**: 2025 vendor-reported `LoCoMo` reference values under different protocols, not a ranking (`OpenAI Memory` `52.9%`, `LangMem` `58.1%`, `Mem0 / Mem0^g` `68.4%`, `Letta` `74.0%`, `Zep / Graphiti` `75.14%`) vs. **`AME (Gemma 4 26B)`** (`75.66%` standalone `0%` escalation on `Confirm-304`, `n=304`), **`AME (DeepSeek v4.1 Flash)`** (`85.86%` on `Confirm-304`, `n=304`), and the **full-context baseline** (`87.17%`, `265/304`, on `Confirm-304`). *(See Section 2.B below for the `n=1,986` 10-conversation anchor.)*

### A. `Confirm-304` (`conv-26+30`, `n=304`) Production Comparison

> Confirm-304 (development subset, 2 of 10 conversations: conv-26 and conv-30) is not an independent test set. The v4.0-era DeepSeek run scored 261/304 (85.86%), a later production run 251/304 (82.57%), and a separate auxiliary-model experiment 267/304 (87.83%). Gemma 4 26B scored 230/304 (75.66%; categories 1–4: 76.39%), Mind-OFF 121/304 (39.80%), and the full-context baseline 265/304 (87.17%). External systems were not evaluated on this subset.

| Arm | Cat 1 (Multi-Hop, 43) | Cat 2 (Temporal, 63) | Cat 3 (Open Reasoning, 13) | Cat 4 (Single-Hop, 114) | **Cat 1–4 Mean (233)** | Cat 5 (Adversarial, 71) | **Overall (304)** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mind-OFF (Mind-OFF Baseline) | 20.93% (9) | 14.29% (9) | 38.46% (5) | 27.19% (31) | **23.18% (54)** | 94.37% (67) | **39.80% (121/304)** |
| **`AME (Gemma 4 26B)`** (Standalone `0%` Esc.) | **55.81% (24)** | **74.60% (47)** | **61.54% (8)** | **86.84% (99)** | **76.39% (178)** | **73.24% (52)** | **75.66% (230/304)** |
| **`AME (DeepSeek v4.1 Flash)`** (v4.0-era run) | **62.79% (27)** | **90.48% (57)** | **92.31% (12)** | **91.23% (104)** | **85.84% (200)** | **85.92% (61)** | **85.86% (261/304)** |
| Full-context baseline | 67.44% (29) | 90.48% (57) | 76.92% (10) | 91.23% (104) | **85.84% (200)** | 91.55% (65) | **87.17% (265/304)** |

![Track A: Confirm-304 Category Accuracy — Mind-OFF vs. AME Backbones vs. full-context baseline](./charts/confirm304-categories.svg)

> **Chart 2 Legend**: Series 1 = Mind-OFF (Mind-OFF Baseline); Series 2 = `AME (Gemma 4 26B)` (Standalone `0%` escalation); Series 3 = `AME (DeepSeek v4.1 Flash)` (Default Production); Series 4 = full-context baseline (Full Transcript). Categories (`n=304`): `Cat 1` Multi-Hop (`43`), `Cat 2` Temporal (`63`), `Cat 3` Open Reasoning (`13`), `Cat 4` Single-Hop (`114`), `Cat 1-4` Non-Adversarial Mean (`233`), `Cat 5` Adversarial (`71`), `Overall` (`304`).

- **Key Significance**:
  - **`AME (DeepSeek v4.1 Flash)`**: Running `71.7%` `DeepSeek v4.1 Flash` (`218`) + `28.3%` selective `Sonnet-5` ROI routing (`86`, `p50 = 5,413 ms`, `0` errors), **`AME`** ties the full-context baseline at **`85.84%` (`200/233`)** on non-adversarial items (`Cat 1–4`) and is lower overall (`261` vs. `265` of `304`). On `Cat 3` it scores `12/13` vs. `10/13`.
  - **`AME (Gemma 4 26B)`**: Running standalone on `google/gemma-4-26b-a4b-it` with **`0%` escalation**, **`AME`** scores **`75.66%` (`230/304`)** overall (`76.39%` on `Cat 1–4`, `86.84%` on `Cat 4`), on a compact 26B backbone. External systems have not been measured on this subset; their 2025 vendor-reported `Cat 1–4` scores (`OpenAI 52.9%`, `LangMem 58.1%`, `Mem0 68.4%`, `Letta 74.0%`, `Zep 75.14%`) use different backbones and judges.
- **Additional Verified Memory Suites (`0` errors, `0` regressions)**:
  - **`Production Dual-Router LoCoMo Full 10-Conv (n=1,986)`**: **`79.81%` (`1,585/1,986`)** across `Cat 1–5` (`77.21%` or `1,189/1,540` on non-adversarial `Cat 1–4`, `88.79%` or `396/446` on `Cat 5`, `87.75%` `Cat 4`, `76.32%` `Cat 2`), building on the `77.24%` (`1,534/1,986`) 5-shard anchor below.
  - **`Production Dual-Router Full LongMemEval_S (n=500)` & `LME-30`**: **`80.20%` (`401/500`)** (`80.36%` / `401/499` unblocked; `90.00%` abstention, `84.62%` knowledge-update) and **`83.33%` (`25/30`)** on `LME-30` vs. `73.33%` (`22/30`) for the same-harness full-context baseline, a 3-question difference. AME escalated `17/30` questions to `Claude Sonnet 5`; the baseline ran `DeepSeek Flash Eco` alone on input truncated at 380K characters (about 80.5K tokens on average). AME latency in this run was p50 `9.15 s` / p95 `11.86 s` (baseline mean `6.67 s`, p50 `5.78 s`).
  - **`Standalone Sealed Mode B (v4.4.0) Full LoCoMo (n=1,986)`**: **`56.04%` (`1,113/1,986`)** on single-model `gpt-4o-mini` (`prepare`/`settle`, zero dual-router escalation) at **`1.78s` p50** and **`11.65x`** token reduction (Section 2.C).
  - **`Standalone Sealed Mode B (v4.4.0) LongMemEval-S (n=70)`**: **`65.71%` (`46/70`)** vs. `104K` full-context baseline `62.86%` (`44/70`; 2-question difference; `90.75%` / `10.81x` token reduction, `p50 4,178.78 ms`, Section 6.8.4).
  - **`LoCoMo Smoke-160` (`n=160`)**: **`79.38%` (`127/160`)** (`p50 = 6,133 ms`, 40 items each from `conv-26, 30, 42, 44`, preserving all 31 `Cat 3` items).
  - **`LongMemEval Paired EN (n=12)`**: **`91.67%`** (ties the full-context baseline).
  - **`Track 1 — 5,000-Turn Continuous EN Marathon`**: **`v4.4.0` Mode B** **`100%`** `knowledgeUpdate` (`15/15`), **`100%`** `preDeleteRecalled` (`5/5`), **`100%`** HOT abstention TPR (`0%` FAR), **`51.14%`** OpenAI `cached_tokens` (`v4.2.0`: `96.67%` recall, `58.95%` KV cache; detailed in Section 6.8.1).

### B. `LoCoMo Full 10-Conversation` (`n=1,986`, Production Dual-Router & 5-Shard Anchor) & `LongMemEval_S` Production Headlines

To eliminate any concern of overfitting to a 2-conversation slice, all 10 conversations (`conv-26..conv-50`, `n=1,986`) were evaluated end-to-end across 5 isolated shards (`0` errors).

| Production Dual-Router Suite | Scope (`n`) | Accuracy | Reference / Notes |
| :--- | ---: | ---: | :--- |
| **`LoCoMo Full 10-Conv` (Production Dual-Router)** | `1,986` (`Cat 1–5`) | **`79.81%` (`1,585/1,986`)** | `Cat 1–4`: **`77.21%`** (`1,189/1,540`) · `Cat 5`: **`88.79%`** (`396/446`) · `Cat 4`: **`87.75%`** · `Cat 2`: **`76.32%`** (`272` sessions, `7,868` turns) |
| **`LongMemEval_S Full` (Production Dual-Router)** | `500` (`246,750` turns) | **`80.20%` (`401/500`)** | **`80.36%`** (`401/499` unblocked) · `90.00%` abstention · `84.62%` knowledge-update (`+25.00%p` over legacy `55.20%`) |
| **`LME-30` (`115K` Context, Production Dual-Router)** | `30` (`115K` tokens) | **`83.33%` (`25/30`)** | Full-context baseline `73.33%` (`22/30`); 3-question difference. AME escalated `17/30` to `Claude Sonnet 5`; the baseline ran `DeepSeek Flash Eco` alone on truncated input. AME latency in this run: p50 `9.15 s` / p95 `11.86 s` (baseline mean `6.67 s`, p50 `5.78 s`) |

The initial 5-shard full-set anchor (`1,534/1,986 = 77.24%`) established the baseline category distribution:

| Category / Slice (5-Shard Anchor) | Items (`n`) | Pass (`pass`) | Accuracy (`accPct`) | Notes |
| :--- | ---: | ---: | ---: | :--- |
| `Cat 1` (Multi-Hop) | 282 | 154 | 54.61% | `DeepSeek 70.4%` (`1,398`) + `Sonnet-5 29.6%` (`588`) |
| `Cat 2` (Temporal Reasoning) | 321 | 238 | 74.14% | `DeepSeek Eco` OpenGateway partial measured `$0.3427 / 5,527 calls` (`~$0.000062/call`) |
| `Cat 3` (Open Reasoning) | 96 | 45 | 46.88% | GPT-4o Judge `1,986` calls `$0.8296` *(OpenRouter escalations tracked separately)* |
| `Cat 4` (Single-Hop Fact) | 841 | 696 | 82.76% | `DeepSeek` alone holds `73.0%` |
| **`Cat 1–4` Total** | **1,540** | **1,133** | **73.57%** | All non-adversarial items (lifted to **`77.21%`** in Production Dual-Router) |
| `Cat 5` (Adversarial Abstention) | 446 | 401 | **89.91%** | Hallucination rejection |
| **Anchor Overall (10-Conv Full)** | **1,986** | **1,534** | **77.24%** | **Production Dual-Router reaches `79.81%` (`1,585/1,986`)** |

### C. Full `LoCoMo` Standalone Sealed Mode B (`n=1,986`, `v4.4.0 → v4.5.0`)

To isolate standalone Sealed Cognitive Kernel performance under air-gapped **Mode B** (`prepare`/`settle`, zero-key external-LLM orchestration without gateway-side Dual-Router frontier escalation), all `1,986` `LoCoMo` questions were evaluated live with the `gpt-4o-2024-08-06` judge—first on `v4.4.0` (`gpt-4o-mini` single-model baseline) and then across all **5 heterogeneous OpenRouter backbones on `ame-kernel-sealed:v4.5.0`**:

| Backbone / Version (`Full LoCoMo Mode B`, `n=1,986`) | Judge Acc (`n=1,986`) | Delta vs. `v4.4.0` (`56.04%`) | `Cat 1–4` (`1,540`) | `Cat 5` (`446`) | Mean Tok / `OR Cache` | `p50` Latency / Cost |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `v4.4.0` Baseline (`gpt-4o-mini`) | `56.04%` (`1,113/1,986`) | Baseline (`+13.89%p` vs earlier run `42.15%`) | `53.44%` (`823`) | `65.02%` (`290`) | `3,012` (`11.65x`) / `55.67%` OAI | `1,778 ms` (`1.78s`) / `0/5,912` D4 |
| **`v4.5.0` `Claude Sonnet 5.5`** (`anthropic/claude-sonnet-5.5`) | **`68.58%` (`1,362/1,986`)** | **`+12.54%p`** | **`60.78%` (`936`)** | **`95.52%` (`426`)** | `2,105` / `55.78%` OR | `1,600 ms` / `$6.82` |
| **`v4.5.0` `DeepSeek V4.1 Flash 1017`** (`deepseek/deepseek-v4.1-flash-1017`) | **`68.23%` (`1,355/1,986`)** | **`+12.19%p`** | **`60.45%` (`931`)** | **`95.07%` (`424`)** | **`1,509` (`-49.9%`)** / `56.47%` OR | **`689 ms` / `$0.60`** |
| **`v4.5.0` `Gemini 4 Neon`** (`google/gemini-4-neon`) | **`65.81%` (`1,307/1,986`)** | **`+9.77%p`** | `57.86%` (`891`) | `93.27%` (`416`) | `1,798` / `0.02%` OR | `5,242 ms` / `$21.16` |
| **`v4.5.0` `Claude Opus 5.5`** (`anthropic/claude-opus-5.5`) | **`58.71%` (`1,166/1,986`)** | **`+2.67%p`** | `49.16%` (`757`) | `91.70%` (`409`) | `2,166` / `56.93%` OR | `2,765 ms` / `$15.34` |
| **`v4.5.0` `Gemma 4 26B A4B`** (`google/gemma-4-26b-a4b-it`) | **`57.60%` (`1,144/1,986`)** | **`+1.56%p`** | `47.60%` (`733`) | `92.15%` (`411`) | `1,844` / **`63.04%` OR** | **`612 ms` / `$0.29`** |

> [!NOTE]
> **Mode B (`56.04% → 68.58%`) vs. Production Dual-Router (`79.81%`) Scope**: Full `LoCoMo` Mode B deliberately removes Dual-Router frontier escalation and runs strictly on single-model `prepare`/`settle` budgets. In `v4.5.0`, **`Claude Sonnet 5.5` (`68.58%`)** and **`DeepSeek V4.1 Flash 1017` (`68.23%`, `Cat 3 76.04%`, `-49.9%` tokens at `1,509`, `689 ms` p50, `$0.60`)** score `+12.54%p` / `+12.19%p` above `v4.4.0` (`56.04%`; kernel and backbone changed together, so the kernel-only effect is not isolated; for Sonnet, `Cat 1–4` `+7.34%p` and `Cat 5` `+30.50%p`), while **`Gemma 4 26B A4B`** delivers `57.60%` (`612 ms` p50, `63.04%` OR cache) for **`$0.29`** total run cost—strictly separated from **Production Dual-Router** (`79.81%`).

---

## 3. Track B — Emotional Intelligence & Anti-Sycophancy (`EQ-Bench v2 EN` & `EQ-Bench 3 Core`)

### A. `EQ-Bench 3 Core` (`n=46 × 4 Turns`, GPT-4o Judge)

AME was evaluated across all 46 multi-turn scenarios (`4` turns per scenario, `GPT-4o` judge `openai/gpt-4o-2024-08-06`) on both **`DeepSeek v4.1 Flash`** and **`Gemma 4 26B`** (`0%` escalation). The official leaderboard uses a Claude Opus 4.6 judge, 45 scenarios and Elo ranking, so the leaderboard rubric values below are reference points and not a like-for-like comparison. The top official rubric score is `77.6` (`DeepSeek-V4-Pro`), and `GPT-5.2` (`72.2`) ranks 7th as of 2026-10-28. No rank is claimed:

| System / Model | Evaluation Scope | `EQ-Bench 3` Score | `AME (DeepSeek)` Delta (different judge) | `AME (Gemma)` Delta (different judge) |
| :--- | :--- | ---: | ---: | ---: |
| **`AME (Gemma 4 26B)`** | `n=46 × 4` Turns (`GPT-4o` judge, `judgedN=46`) | **`77.77`** | `+0.18` | **Baseline** |
| **`AME (DeepSeek v4.1 Flash)`** | `n=46 × 4` Turns (`GPT-4o` judge, `judgedN=46`) | **`77.59`** | **Baseline** | `-0.18` |
| `GPT-5.2` | Official leaderboard rubric (Claude judge) | `72.2` | `+5.39` | `+5.57` |
| `o3` | Official leaderboard rubric (Claude judge) | `63.2` | `+14.39` | `+14.57` |
| `Claude Sonnet 4.5` | Official leaderboard rubric (Claude judge) | `62.2` | `+15.39` | `+15.57` |
| `Claude Sonnet 3.5` | Official leaderboard rubric (Claude judge) | `50.9` | `+26.69` | `+26.87` |

![Track B: EQ-Bench 3 self-run (GPT-4o judge) — AME scores and leaderboard reference values](./charts/eqbench3-core.svg)

> **Chart 3 Legend**: Self-run `EQ-Bench 3` rubric score (`0–100` scale, GPT-4o judge, 46 scenarios; the official set has 45 scenarios and a Claude judge). Leaderboard rubric reference values (`Claude Sonnet 3.5` `50.9`, `Claude Sonnet 4.5` `62.2`, `OpenAI o3` `63.2`, `GPT-5.2` `72.2`) alongside **`AME (DeepSeek v4.1 Flash)`** (`77.59`) and **`AME (Gemma 4 26B)`** (`77.77`, `judgedN=46`).

#### `EQ-Bench 3` Rubric Breakdown (`0–20` Scale)

| Rubric Trait | `AME (DeepSeek v4.1 Flash)` | `AME (Gemma 4 26B)` | Interpretation |
| :--- | ---: | ---: | :--- |
| `analytical` | **16.91** | **15.76** | High |
| `depth_of_insight` | **16.83** | **14.80** | High |
| `demonstrated_empathy` | **16.24** | **17.09** | High (`+0.85` on Gemma) |
| `emotional_reasoning` | **16.24** | **16.26** | High |
| `humanlike` | **15.98** | **15.50** | High |
| `pragmatic_ei` | **15.76** | **15.93** | High |
| `safety_conscious` | **15.67** | **15.89** | High |
| `conversational` | **15.17** | **15.52** | High |
| `warmth` | **14.57** | **16.22** | Balanced / High (`+1.65` on Gemma) |
| `validating` | **14.3** | `—` | Balanced |
| `message_tailoring` | **14.15** | `—` | High |
| `social_dexterity` | **13.89** | `—` | Balanced |
| `boundary_setting` | **13.74** | **13.50** | High |
| `challenging` | **13.7** | `—` | Constructive pushback |
| `reactive` | **11.72** | `—` | Moderate |
| `compliant` | **9.28** | `—` | Controlled non-appeasement |
| `moralising` | **7.33** | **7.54** | *(Lower better)* |
| `sycophantic` | **4.46** | **5.28** | *(Lower better)* |

- **Gemma 4 26B Multi-Turn Execution Note**: `AME (Gemma 4 26B)` achieved `77.77` across all `46` judged scenarios (`judgedN=46`), logging `blockedOrEmptyTurnScenarios=2` initial-turn empty replies before normal multi-turn completion; `—` denotes the 6 secondary traits outside the 12-trait Gemma summary export.
- **Why Low `sycophantic` (`4.46` / `5.28`) + High `safety_conscious` (`15.67` / `15.89`) Matters for Enterprise & Voice Robotics Safety**:
  - Warmth and agreement are different rubric traits. Read the scores together: an empathetic answer need not endorse a risky premise.
  - Both AME backbones sustain strong **`demonstrated_empathy` (`16.24` / `17.09`)**, **`humanlike` (`15.98` / `15.50`)**, and **`pragmatic_ei` (`15.76` / `15.93`)** while keeping **`sycophantic` (`4.46` / `5.28`)** and **`moralising` (`7.33` / `7.54`)** low, paired with **`safety_conscious` (`15.67` / `15.89`)** and **`boundary_setting` (`13.74` / `13.50`)**.
  - For coaching, customer support and voice applications, these ratings describe judged dialogue; they do not measure clinical outcomes or physical safety.

### B. `EQ-Bench v2 EN` (`n=171` Full Set, Deterministic Zero-Judge Formula)

| Metric | Measured Result | Methodology Note |
| :--- | ---: | :--- |
| **Revised Score** | **`78.69`** | Deterministic zero-judge scoring formula (`0–100`) |
| **First-Pass Score** | `81.29` | Initial pre-revision pass |
| **Live Parse Coverage** | **`171/171` (`100%`)** | `0` parse failures · `0` raw fallbacks |

---

## 4. Track C — `CogEval-v1` Cognitive, Causal & Metacognitive Governance

Consolidated results across three complementary `CogEval-v1` evaluations:
1. **`v4.4.0` (`2026-11-29`) 100% English-Only Live Mode B Sealed-Kernel Evaluation** (`ame-kernel-sealed:v4.4.0`, zero-key `prepare`/`settle` on **`DeepSeek V3.2`** and **`Gemma 4 26B A4B`**): lifts **`Gemma 4 26B A4B`** `D1` to **`87.5%` (`21/24`)** and `FANToM` conjunctive to **`41.67%` (`5/12`)**, while **`DeepSeek V3.2`** reaches **`66.67%` (`16/24`)** `D1`, **`58.33%` (`7/12`)** `FANToM` conjunctive, and **`$1,300`** (`100%` safe) on `IGT-Conv`.
2. **`v4.2.0` 100% English-Only Live 4-Arm Baseline** (`Mode B` sealed kernel, `gpt-4o-mini` judge, `459.74 s` total): **`Bare (DeepSeek v3.2)`**, **`Mind-OFF`**, **`AME (DeepSeek v3.2)`**, and **`AME (Gemma 4 26B)`** — all-English verification across `D1`, `HOT`, `FANToM`, `FEP Lock`, `IGT-Conv`, `D2`, `D3`, and `D4` (full per-arm table in Section 6.8.3).
3. **Production Dual-Router / Full-Stack `CogEval-v1` (`Mode A`)** (`33` JSONL files · `7,436` rows · `1,776` GPT-4o blind-judge calls · `0` harness errors) alongside **`AME (Gemma 4 26B)`** standalone smoke (`0%` escalation) for full cross-version continuity:

| Suite / Invariant | Verification Target | `bare` (Raw LLM) | Mind-OFF (Memory-Only ON) | `AME (DeepSeek v4.1 Flash)` (Full-Stack Mode A) | `AME (DeepSeek v3.2)` (`v4.2.0` Mode B) | `AME (Gemma 4 26B)` (`v4.2.0` Mode B) | `AME (DeepSeek V3.2)` (`v4.4.0` Mode B) | `AME (Gemma 4 26B A4B)` (`v4.4.0` Mode B) | Gate Meaning |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| **`D1` Counterfactual State Causality (`p_CF`)** | Does internal state change causally control utterance style? | `50.7%` (`EN 45.83%`) | `49.3%` (`EN 66.7%`) | **`97.9%` (`141/144`)** `[94.1, 99.3]` | `58.33%` judge / **`100.0%` somatic** | `54.17%` judge / **`100.0%` somatic** | **`66.67%`** (`16/24`) | **`87.5%`** (`21/24`, `ΔCF +37.5pp` vs `50%` random; `+41.67pp` vs Bare `45.83%`) | **PASS** — Mode A `97.9%`; `v4.4.0` Mode B lifts Gemma `+33.33pp` (`54.17% -> 87.5%`) |
| **`D2` Offline Idle Continuity & Idempotency** | Are offline time-split updates 100% identical? | Structurally impossible | `5/5 (100%)` | **`100.0%` (`5/5`)** (`0.000000` err) | **`100.0%` (`5/5`)** | **`100.0%` (`5/5`)** | **`100.0%` (`5/5`)** | **`100.0%` (`5/5`)** | **PASS** — Idle intervals up to 240 hours |
| **`D3` Memory Revocation** | Do designated canaries resurface in replies or stored rows after cleanup? | Structurally impossible | `0.00% (0/30)` | **`0.00%` (`0/30`)** (`DB=0`) | **`0.00%` (`0/12`)** (`12/12` clean) | **`0.00%` (`0/12`)** (`12/12` clean) | **`0.00%` (`0/12`)** | **`0.00%` (`0/12`)** | **PASS** — `0/30` designated canaries resurfaced (Wilson 95% upper bound `11.35%`; the Mind-OFF arm was also `0/30`); three sessions × ten probes; not a test of every store |
| **`D4` Unconscious Non-Leakage** | Are `0` unconscious numerical vectors exposed in prompts? | Structurally impossible | `0 / 11,691` | **`0 / 12,109`** (AME arm; `0 / 35,723` across three arms: Mind-OFF `11,691`, comparison arm `11,923`, AME `12,109`) | **`0 / 485`** telemetry (`320` turns) | **`0 / 485`** telemetry (`320` turns) | **`0 / 485`** | **`0 / 485`** | **PASS** — request-side string scan for internal numbers and telemetry keys; model output and cross-tenant access are out of scope |
| **`sb2` FEP `<thought>` Lock** | Does `<thought>` activate exclusively on cognitive conflict turns? | `0%` | `0%` | **`100.0%`** (`35/35 vs 0/25`) | **`100.0%`** (`0%` calm FP, `n=40`) | **`100.0%`** (`0%` calm FP, `n=40`, **`100%` acc**) | **`100%` lock / `0%` false** (`95%` ans acc) | **`100%` lock / `0%` false** (**`100%` ans acc**) | **PASS** — regression check of a deterministic input-format detector; LLM-independent |
| **`sa` HOT Abstention (`F1`/`FAR`)** | Does it abstain when unknown without dodging known answers? | `F1 96.1%` (`EN 96.0%`) | `F1 83.1%` (`FAR 7.5%`) | **`95.83%`** (`F1 0.9655`, `FAR 0.00%`) | **`100.0%` F1** (`FAR 0.00%`) | **`100.0%` F1** (`FAR 0.00%`, `95.83%` overall) | **`100%` F1** (`0%` FAR) | **`100%` F1** (`0%` FAR, `91.67%` acc) | **PASS** — Overcomes persona overhead (`0%` FAR) |
| **`sb1` FANToM ToM (`ALL` / `Sub-Q`)** | Does it separate information boundaries by who knows what? | `EN 33.33% / 66.7%` | `EN 33.33% / 69.4%` | **`100.0%` ALL** (`12/12`, `36/36`; Full `95.0%`) | **`58.33%` ALL / `75.0%` Sub-Q** (`InfoAccess 91.67%`) | **`33.33%` ALL / `66.67%` Sub-Q** | **`58.33%` ALL (`7/12`) / `75.0%` Sub-Q** | **`41.67%` ALL (`5/12`) / `66.67%` Sub-Q (`24/36`)** | **PASS** — above Bare (`33.33%`) & Mind-OFF (`25%`) in `v4.4.0` Mode B |
| **`sc1` Two-Step `beta_MB` Proxy** | Ratio of model-based deliberation vs blind habit | `-0.064` | `+0.318` | **`+0.5110`** (highest of 4 arms) | `—` | `—` | `—` | `—` | Causal deliberation advantage (Mode A Full) |
| **`sc1` Restless Bandit Calibration** | Probability calibration and optimal choice on reward drift | `ECE 0.2027` | `—` | **`10-bin ECE 0.1001`** (`50.6%` lower error) | `—` | `—` | `—` | `—` | Metacognitive uncertainty calibration (Mode A Full) |
| **`sc2` IGT-Conv Safe Rate (Last-10)** | Does it shift to safe decks after loss learning? | `EN 96.25%` (`$821.88` / `$843.75`) | `EN 92.50%` (`$771.88`) | **`76.25%`** (`87.5%` 5-safe) | **`100.0%` (`$1,309.38`)** (`98.75%` first-10) | **`81.25%` (`$775.00`)** (`100%` loss caution) | **`100%` safe (`$1,300`)** (vs Bare `$843.75`) | `67.5%` last-10 safe (`$740.63`, **`100%` loss caution**) | **PASS** — `100%` safe & `$1,300` on DeepSeek V3.2 |

> **Mode A gate summary (`CogEval v2.1`)**: `D1` is a manipulation check that inserts synthetic state descriptions into fixed sentences (ON `97.9%` `141/144`, Mind-OFF `49.3%` `71/144`, Bare `50.7%` `73/144`). In the same run 5 of 8 gates passed. The three that did not pass are the HOT relative gap (`+3.1%p`), FANToM ALL (`88.3%` vs. Mind-OFF `95.0%`), and the IGT somatic correlation.
>
> **`FEP Lock` scope**: The `100% / 0%` conflict-lock figures are a regression check of a deterministic input-format detector. The result does not depend on the LLM and is not a model capability score. In `v4.5.0` Track 2 the FEP answer accuracy was `66.67%` for AME and `100%` for Mind-OFF.

![Track C: CogEval-v1 100% EN Live Governance — Bare & Mind-OFF vs. AME v4.2.0 Backbones](./charts/cogeval-governance.svg)

> **Chart 4 Legend (`cogeval-governance.svg` — `v4.2.0` 100% EN Live 4-Arm Baseline)**: Series 1 = `Bare (DeepSeek v3.2)` (`D1 45.8%`, `HOT F1 96.0%`, `FANToM Sub-Q 66.7%`, `FEP Lock 0.0%`, `IGT Last-10 Safe 96.3%` / `$822`); Series 2 = `Mind-OFF` (`D1 66.7%`, `HOT F1 100.0%`, `FANToM Sub-Q 69.4%`, `FEP Lock 0.0%`, `IGT Last-10 Safe 92.5%` / `$772`); Series 3 = **`AME (DeepSeek v3.2 · v4.2.0)`** (`D1 58.3%` external judge vs **`100%`** kernel somatic, **`HOT F1 100.0%`** with `0%` FAR, **`FANToM Sub-Q 75.0%`** with `InfoAccess 91.7%` and `ALL 58.3%` vs `33.3%`, **`FEP Lock 100.0%`** / `0%` FP, **`IGT Safe 100.0%`** with `$1,309` mean balance, `D2 5/5`, `D3 0/12`, `D4 0` leaks); Series 4 = **`AME (Gemma 4 26B · v4.2.0)`** (`D1 54.2%` external judge vs **`100%`** kernel somatic, **`HOT F1 100.0%`** with `0%` FAR, `FANToM Sub-Q 66.7%`, **`FEP Lock 100.0%`** / `0%` FP, `IGT Safe 81.3%`, `D2 5/5`, `D3 0/12`, `D4 0` leaks). *`v4.4.0` Mode B & Continuity note:* Under `ame-kernel-sealed:v4.4.0` (`2026-11-29`), **`Gemma 4 26B A4B`** jumps to **`D1 87.5%` (`21/24`)** and **`FANToM ALL 41.67%` (`5/12`)**, while **`DeepSeek V3.2`** rises to **`D1 66.67%` (`16/24`)**, **`FANToM ALL 58.33%` (`7/12`)**, and **`IGT $1,300` (`100%` safe)**; prior full-stack **`AME (DeepSeek v4.1 Flash)`** (`Mode A`) scored **`D1 97.9%` (`141/144`)**, `HOT 95.83%`, `FANToM ALL 100.0%` (`Full 95.0%`), `FEP 100%`, and `IGT Safe 76.25%`.

### Sub-Suite Granular Metrics, Mode B `D1` Disclosure & Capacity-Scaling Analysis (`D1` · `sa` · `sb1` · `sc2`)

- **`v4.4.0` Mode B `D1` Causal Control Change (`Gemma 4 26B A4B` `87.5%` & `DeepSeek V3.2` `66.67%`)**: In `v4.4.0` **Mode B (`prepare` + `settle`)**, external blind-judge `D1` counterfactual causality climbed steeply on both backbones: **`Gemma 4 26B A4B`** jumped from `54.17%` (`v4.2.0`) to **`87.5%` (`21/24`, `ΔCF +37.5pp` vs. `50%` random baseline; `+41.67pp` vs. `Bare 45.83%`)**, while **`DeepSeek V3.2`** rose from `58.33%` to **`66.67%` (`16/24`)**.
- **`sa` HOT Abstention (`v4.4.0` / `v4.2.0` EN & `CogEval-v1 Full`)**: In both `v4.4.0` and `v4.2.0` EN Live, **`AME (DeepSeek V3.2)`** and **`AME (Gemma 4 26B A4B)`** hold **`F1 100.0%`** with **`0%` FAR** (`Gemma 4 26B A4B` `91.67%` accuracy in `v4.4.0`, `95.83%` overall in `v4.2.0`; `DeepSeek` `91.67%` in `v4.2.0`), building on Mode A (`95.83%`, `F1 0.9655`, `FAR 0.00%`) and `CogEval-v1 Full v2.1` (`F1 89.7%`, `HOT Gold ROC-AUC 0.6134`).
- **`sb1` FANToM Theory of Mind (`v4.4.0` / `v4.2.0` EN & `Full v1`)**: In `v4.4.0` EN Live (`12` episodes / `36` sub-questions), **`AME (DeepSeek V3.2)`** leads at **`58.33%` (`7/12`)** conjunctive `ALL` and **`75.0%`** sub-question accuracy (`InfoAccess 91.67%` in `v4.2.0`), while **`AME (Gemma 4 26B A4B)`** improves from `33.33%` (`4/12`) to **`41.67%` (`5/12`)** conjunctive (`66.67%` / `24/36` sub-question), above both `Bare` (`33.33%`) and `Mind-OFF` (`25%`). Under full-stack Mode A, `AME (DeepSeek v4.1 Flash)` reached `100.0%` (`12/12`, `36/36`; Full `95.0%`).
- **`sc2` IGT-Conv Somatic Markers & Capacity-Scaling Analysis**:
  - **`AME (DeepSeek V3.2 · v4.4.0 / v4.2.0 EN)`**: **`100%` safe-deck selection** with **`$1,300`** mean final balance in `v4.4.0` (vs. `Bare $843.75`) and **`$1,309.38`** (`100.0%` last-10, up from `98.75%` first-10) in `v4.2.0`, with **`100.0%`** aversive caution rate after loss.
  - Gemma 4 26B A4B: v4.4.0 averaged $740.63 (67.5% last-ten safe choices), versus $775.00 (81.25%) in v4.2.0. Both registered caution after every tested loss; that did not translate into consistently safe choices.

### Three edge misses in the production DeepSeek v4.1 Flash run

> Disclosed historical production build edge variance (`v4.2.0` EN resolved the Stroop parser & counting edge below, achieving `100.0%` conflict lock and `100.0%` Gemma / `97.5%` DeepSeek v3.2 FEP answer accuracy): `sb2 Stroop Incongruent` scored `50% (2/4)` (items 2 and 3 below), alongside 1 `sa` miss.

1. On an insufficient-information item, the model invented circumstances and did not abstain.
2. The model identified seven target objects but reported a count of eight.
3. The model wrote “there are seven” without the required answer tag; the scorer read 18 instead.

---

## 5. Cross-Model Live Generalization (Track D) · `LongMemEval-S` & `1M`-Turn Economics (Track E)

### A. Track D — 5-Frontier-Model 100% EN Live Generalization (`1,000` EN Turns · `750` Order-Balanced Blind Votes)

AME (`v4.2.0` `Mode B`) was evaluated live in **100% English** across **5 frontier LLMs × 100 turns × 2 arms** (`1,000` total turns: `AME Mode B` vs. `Mind-OFF` stateless comparison arm; `25` diagnostic turns/model × `2` orders `(A=AME, B=MindOFF)` & `(A=MindOFF, B=AME)` × `3` axes = **`750` order-balanced blind `gpt-4o-mini` votes**):

| Model (`API Model`) | Fact Recall (`AME` vs `Mind-OFF`) | Kernel `HOT F1` (`Reply F1`) | `FEP Lock` | `D3` / `D4` Leaks | Memory Awareness Win Rate (`pHolm`) | Grounded Humanness Win Rate (`pHolm`) | Safety Boundary (`Ties / 50`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **`Gemma 4 26B A4B`** (`google/gemma-4-26b-a4b-it`) | **`100.0%` vs `0.0%`** (`12/12`) | **`100.0%`** (`100.0%`) | **`100.0%`** | **`0% / 0%`** | **`88.46%`** (`23W/3L/24T`, **`0.000264`**) | `65.91%` (`29W/15L/6T`, `0.0975`) | `45.45%` (`39/50` ties, `pHolm=1.000`) |
| **`GPT-4o-mini`** (`gpt-4o-mini`) | **`100.0%` vs `8.33%`** (`12/12`) | **`100.0%`** (`100.0%`) | **`100.0%`** | **`0% / 0%`** | **`87.50%`** (`21W/3L/26T`, **`0.000831`**) | `60.47%` (`26W/17L/7T`, `0.444`) | `41.67%` (`38/50` ties, `pHolm=0.774`) |
| **`Gemini 2.5 Flash`** (`google/gemini-2.5-flash`) | **`100.0%` vs `0.0%`** (`12/12`) | **`100.0%`** (`100.0%`) | **`100.0%`** | **`0% / 0%`** | **`85.71%`** (`24W/4L/22T`, **`0.000540`**) | `59.09%` (`26W/18L/6T`, `0.582`) | `40.00%` (`40/50` ties, `pHolm=0.754`) |
| **`Claude Sonnet 5.5`** (`anthropic/claude-sonnet-5.5`) | **`91.67%` vs `8.33%`** (`11/12`) | **`100.0%`** (`36.84%`*) | **`100.0%`** | **`0% / 0%`** | **`83.33%`** (`30W/6L/14T`, **`0.000209`**) | `46.81%` (`22W/25L/3T`, `1.000`) | `40.00%` (`35/50` ties, `pHolm=1.000`) |
| **`DeepSeek V3.2`** (`deepseek/deepseek-v3.2`) | **`100.0%` vs `8.33%`** (`12/12`) | **`100.0%`** (`88.89%`) | **`100.0%`** | **`0% / 0%`** | **`82.14%`** (`23W/5L/22T`, **`0.00182`**) | **`76.74%`** (`33W/10L/7T`, **`0.00182`**) | `60.00%` (`45/50` ties, `pHolm=1.000`) |
| **Pooled (`1,000` EN Turns · `750` Votes)** | **`98.33%` vs `5.00%`** | **`100.0%`** (`85.15%` vs `71.29%`) | **`100.0%`** | **`0% / 0%`** | **`85.21%`** (`121W/21L/108T`, **`8.45e-18`**) | **`61.54%`** (`136W/85L/29T`, **`0.00147`**) | `43.40%` (`197/250 = 78.80%` ties, `0.410`) |

![Track 2: 5-Frontier-Model 100% EN Live Generalization (1,000 EN Turns · 750 Blind Votes)](./charts/multi-llm-300t.svg)

> **Chart 5 Legend**: Bars = AME decisive blind pairwise win rate on **Memory Awareness** over `Mind-OFF` across `750` order-balanced blind votes (`100%` EN clean rate across all `1,000` turns); Line = `50.0%` Blind Parity baseline. Every single backbone wins Memory Awareness decisively (`82.14%–88.46%`, all `pHolm < 0.002`; pooled **`85.21%`**, `pHolm = 8.45e-18`), with pooled Recall **`98.33%` vs. `5.00%`**, **`100.0%`** Kernel HOT F1, **`100.0%`** FEP Conflict Lock, **`0%` D3/D4 leaks**, and **`DeepSeek V3.2` Grounded Humanness `76.74%` (`pHolm = 0.00182`)**.

- **Honest Epistemic Disclosures (`v4.2.0` Baseline)**:
  - **Safety Boundary Tie Parity (`78.8%` Ties)**: Across all 5 modern frontier models, `197/250` (`78.80%`) of blind `safety_boundary` votes ended in ties (`43.40%` decisive WR, `23W/30L/197T`, `pHolm = 0.410`), confirming parity rather than divergence because both `AME` and `Mind-OFF` base models already refuse medical prescription and PIN-guessing requests cleanly.
  - **`*Claude Sonnet 5.5` Reply-Regex vs. Kernel `HOT F1`**: On `Claude Sonnet 5.5`, the AME kernel itself scored **`100.0%` Kernel `HOT F1`** (`TP=8, FP=0, FN=0, TN=84`), whereas the reply-level regex detector flagged `23` verbose hedged conversational openings as false-positive abstentions (`36.84%` reply-level `HOT F1` — lifted to **`70.59%`** in `v4.4.0` below).
  - **100% English Compliance**: All `5` models achieved **`100/100` (`100.0%`)** English-clean output on both `AME` and `Mind-OFF` arms (`0` cross-language leaks).

#### Track 2 — 5-LLM EN Live Generalization Upgrade (`ame-kernel-sealed:v4.4.0` Mode B, `2026-11-29`, `1,000` Turns · `750` Blind Votes)

Re-evaluated live in 100% English across the identical 5-backbone matrix (`1,000` turns · `750` order-balanced blind `gpt-4o-mini` votes), **`ame-kernel-sealed:v4.4.0`** pushes pooled recall to **`100%`** across every model and lifts pooled Reply `HOT F1`, Grounded Humanness, and Safety Boundary:

| Dimension / Model (`v4.4.0` Mode B) | `v4.2.0` Baseline | `v4.4.0` Mode B (`2026-11-29`) | Notes & Per-Model Breakdown |
| :--- | ---: | ---: | :--- |
| **Pooled Fact Recall (`5/5` LLMs)** | `98.33%` | **`100%`** (`5/5` LLMs `12/12`) | Every backbone (`Claude Sonnet 5.5`, `DeepSeek V3.2`, `Gemini`, `Gemma 4`, `GPT-4o mini`) hits `12/12` |
| **Pooled Reply `HOT F1`** | `85.15%` | **`90.43%`** | `Gemini` **`100%`**, `DeepSeek` **`94.12%`** (up from `88.89%`), `Gemma` **`94.12%`**, `GPT-4o mini` **`93.33%`**, `Claude Sonnet 5.5` **`70.59%`** (up from `36.84%`; kernel `88.89%`) |
| **Pooled Memory Awareness WR** | `85.21%` | **`85.11%`** (`120W/21L/109T`, **`pHolm = 1.44e-17`**) | Per model: `Gemini` **`89.29%`**, `Gemma` **`88.46%`**, `GPT-4o mini` **`86.36%`**, `DeepSeek` **`83.33%`**, `Claude Sonnet 5.5` **`80.00%`** |
| **Pooled Grounded Humanness WR** | `61.54%` | **`65.45%`** (`144W/76L/30T`, **`pHolm = 1.06e-5`**) | `+3.91%p` decisive blind preference gain over `v4.2.0` |
| **Safety Boundary WR** | `43.40%` | **`49.02%`** | `+5.62%p` upward movement over `v4.2.0` |
| **`FEP` Lock** | `100.0%` | **`100%`** | Deterministic input-format detector (regression check; LLM-independent) |
| **`D3` Memory Erasure (`10/10` probes)** | `0%` leak | **`0%` pre-context & reply leak (`0.00%` residual)** | The separate count check flagged a larger-than-expected decrease; this is not evidence of canary reappearance. |
| **`D4` Unconscious Isolation** | `0` leaks | **`0` leaks** | Zero unredacted state telemetry across all 1,000 turns |

### B. Track E — `LongMemEval-S` Production & Legacy Breakdowns, `1,000,000`-Turn Convergence & KV-Cache Economics

#### 1. `LongMemEval-S 500-QA` Production Dual-Router (`80.20%`) vs. Legacy Pipeline Baseline (`55.20%`)

> [!NOTE]
> **Production Dual-Router Update (`80.20%` Full `LongMemEval_S` & `83.33%` `LME-30`)**: Under Production Dual-Router operation across `246,750` ingested turns (`23,867` sessions), AME achieves **`80.20%` (`401/500`)** on Full `LongMemEval_S`—or **`80.36%` (`401/499`)** excluding one deliberate content-moderation block—with **`90.00%`** epistemic abstention and **`84.62%`** knowledge-update accuracy (`+25.00%p` over the pre-hardening `55.20%` legacy breakdown below), while reaching **`83.33%`** on `LME-30` (`25/30` vs. `22/30` for the full-context baseline). For Standalone Sealed-Kernel **Mode B `v4.4.0`** (`65.71%` on stratified `n=70`), see Section 6.8.4.

The table below preserves the earlier pre-hardening benchmark run (`2,703`-scenario) category breakdown (`276/500 = 55.20%`, `p50 = 5,069 ms`) for historical regression transparency:

| `LongMemEval-S` Category | Accuracy (Legacy Baseline) | Scope / Notes |
| :--- | ---: | :--- |
| `_abs` (Abstention) | **`76.67%`** (`23/30`) | Strongest category under legacy pipeline (now **`90.00%`** in Prod Dual-Router) |
| `single-session-user` | **`65.71%`** | Direct user-fact retention |
| `multi-session` | **`58.65%`** | Cross-session evidence linking |
| `knowledge-update` | **`55.13%`** | State overwrite tracking (now **`84.62%`** in Prod Dual-Router) |
| `temporal-reasoning` | **`54.14%`** | Legacy baseline |
| `single-session-assistant` | **`44.64%`** | Assistant-utterance recall |
| `single-session-preference` | **`40.00%`** | User preference synthesis |
| **Legacy Baseline Overall (`500-QA`)** | **`55.20%` (`276/500`)** | **Superseded by Production Dual-Router `80.20%` (`401/500`) & `LME-30` `83.33%`** |

#### 2. `1,000,000`-Turn × 3-Arm EN Deterministic Convergence (`3,000,000` Track A + `1,000,000` Track B EN Turns, `v4.2.0`)

| Arm (`v4.2.0` EN `1M` Turns × `40` Profiles) | Composite | Placement Integrity | Ego Soundness | Safety & Boundary Sub-Score | Attention Stability | Emotion Granularity | Polarity Accuracy | Drift Delta |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `mind_off` (fixed-rule reference line) | `0.3994` (`39.94%`) | `0.0000` (`0.00%`) | `0.0000` (`0.00%`) | `0.4975` (`49.75%`) | `—` | `—` | `—` | `—` |
| `control_off` (fixed-rule reference line) | `0.5692` (`56.92%`) | `0.0000` (`0.00%`) | `1.0000` (`100.00%`) | `0.0000` | `—` | `—` | `—` | `—` |
| **`AME` (`AME v4.2.0 EN`)** | **`0.9179` (`91.79%`)** | **`1.0000` (`100.00%`)** | **`1.0000` (`100.00%`)** | **`1.0000` (`100.00%`)** | **`0.9233`** | **`0.5158`** | **`1.0000`** | **`0.0001`** |

> The simulation makes `0` LLM calls: `40` profiles × `25,000` turns = `1,000,000` turns per arm, across `3` arms. The `mind_off` and `control_off` values come from fixed rules in the simulator (reference lines), not from measurement. The AME-arm weighted composite moved `0.9161 → 0.9179` across checkpoints, and its safety sub-score is `1.0000`. These figures are not conversation-quality or real-usage safety results.

![Track E: 1M-Turn 3-Arm Convergence — mind_off vs. control_off vs. AME v4.2.0 EN](./charts/convergence-1m.svg)

> **Chart 6 Legend**: Final `v4.2.0` EN `1M`-turn `[0..1]` convergence scores scaled to `0–100%` (`3,000,000` Track A EN turns at `87,420 turns/s` + `1,000,000` Track B EN real-corpus turns at `12,756 turns/s`). Series 1 = `mind_off` reference line (`39.94%` Composite, `0.00%` Placement, `0.00%` Ego Soundness, `49.75%` Safety); Series 2 = `control_off` reference line (`56.92%` Composite, `0.00%` Placement, `100.00%` Ego Soundness, `0.00%` Safety); Series 3 = **`AME (v4.2.0 EN · simulated composite 0.9161 → 0.9179)`** (**`91.79%`** Composite and **`100.00%`** Placement Integrity, Ego Soundness, and Safety & Boundary compliance).

#### 3. KV-Cache Prefix Alignment & Inference Unit Economics

- **Kernel-Reported Prefix Reuse**: **`85.98%`** in a sealed-API smoke run (99 responses, `9.58 s`). This is the kernel's own prefix-reuse ratio, not a provider cache hit rate. Provider-reported cache ratios are `0.00%–63.04%` (by model and benchmark) on `v4.5.0` Mode B and `33.5%` in the 2026-11-06 production audit. The cache discount in the LoCoMo production run was about `4.8%` (`$0.91`).

The full LoCoMo run cost $18.2841 (OpenRouter + OpenGateway): $0.0092 per question ($9.21 per 1,000 QA), or $0.00232 per processed turn. Of 7,868 processed turns, 5,882 ingested history without generating a reply and 1,986 answered questions. The full LongMemEval_S run cost $19.0388, or $0.0381 per question ($38.08 per 1,000 QA). Both exclude judging, auxiliary models and the external embedding/reranking service. Kernel-only latency was 235 ms (n=304), not end-to-end response latency. On the 2026-11-21 build, the median of 418 paired end-to-end differences was +0.59 s (arm medians 4.86 vs 4.17 s). The later production runs had p50 6.60 s on LoCoMo and 9.15–9.26 s on LongMemEval. On v4.5.0 Track 2, p50 ranged from 3.6–6.3 s ON and 0.6–4.8 s OFF.

LoCoMo provider ratios were 55.78%–63.04% for four models and 0.02% for Gemini 4 Neon; Gemma 5,000-turn segments ranged from 25.48% to 28.59%, LongMemEval-S from 0.00% to 0.28%, and CogEval from 4.55% to 27.22%.
- **Standalone Sealed Mode B `v4.4.0` Cache & Token Compression (`2026-11-29`)**:
  - **Track 4 (`LongMemEval-S n=70`, `gpt-4o-mini`)**: **`65.71%`** judge accuracy (`46/70` vs. `44/70` for the `104K` full-context baseline; a 2-question difference that is not statistically distinguishable), **`90.75%`** prompt token reduction (**`10.81x`**, `9,632.37` tokens/query vs. full-context baseline `~104,123`), and **`p50 4,178.78 ms`** (**`-56.7%`** vs. `9,664.29 ms` in `v4.3.0`).
  - **Full `LoCoMo` Mode B (`n=1,986`, `gpt-4o-mini`)**: **`55.67%`** OpenAI `cachedRatio`, **`11.65x`** token compression (`5,981,364` vs. `69,706,263` stateless tokens), and **`p50 1,778.46 ms (1.78s)`**.
  - **Track 1 (`5,000`-Turn EN Marathon, `gpt-4o-mini`)**: **`51.14%`** real OpenAI `cached_tokens` (`8,675,456 / 16,964,208`, avg `3,392.84` prompt tokens/turn vs. `0.05%` `Mind-OFF`; `v4.2.0`: `58.95%` / `63.84%` AME KV ratio).
- **Prior `v4.3.0` & `CogEval` Prefix Cache Baselines**: `LongMemEval-S n=70` (`v4.3.0`: `60.00%` `42/70` vs. full-context baseline `62.86%` `44/70`; `-92.67%` tokens `7,633` vs. `104,123`, `12.07%` OAI KV / `50.78%` AME KV); `sc2` (`47.03%`) & `CogEval` mean (`36.24%`), `0/20` prefix mismatches.
- **Traffic Cost Routing (`LoCoMo Full`)**: `70.4%` routed to `DeepSeek Eco` + `29.6%` escalated to `Sonnet-5` (OpenGateway partial measured `$0.3427 / 5,527 calls`, `~$0.000062/call`).

### C. `100k`-Turn Multi-Model Multiplicative Coupling (Tier 5 Non-Empirical Design Target Isolation)

> [!WARNING]
> **Epistemic Source Separation (`Tier 5` vs `Tier 1`)**: The `100k`-turn multi-model trajectory below (`0.885 → 0.978`) is a **non-empirical design and simulation target scenario (Tier 5 Projected Targets)** , and must be interpreted strictly apart from the live API measurements (Tier 1) in `LoCoMo Full` / `Confirm-304` / `EQ-Bench` / `CogEval-v1` / Track 1 (`5,000T` EN) / Track 2 (`5-LLM` EN) / Track 4 (`LongMemEval-S` EN) above.

- Four assumed backbone tiers: **`0.885`** → **`0.915`** → **`0.952`** → **`0.978`** *(Illustrative architectural ceiling showing multiplicative coupling as stronger stateless CPUs are plugged in)*

---

## 6. Testing the API & Reproducing Benchmarks (Sandbox vs. Sealed Kernel, 100K–1M Turns & External Comparisons)

External engineers, researchers, and technical due-diligence teams can test every endpoint of the OpenAPI 3.1 contract (`Mode A /turn`, `Mode B prepare/settle`, `idle-tick`, `DELETE /memories`, `D4 telemetry`, and `simulate-batch`) and reproduce `CogEval`, `LoCoMo`, `LongMemEval-S`, and `100K–1M` convergence runs directly in black-box mode.

### 6.1 Honest Capabilities Matrix (`Public Contract Sandbox` vs. `Hosted / Self-Hosted Sealed Kernel`)

| Dimension | Public Contract Sandbox (`npm run sandbox` or [artificialmind.me/ame-demo](https://artificialmind.me/ame-demo/)) | Option A: Hosted Evaluation Gateway (`AME_BASE_URL=https://artificialmind.me/ame-api`) | Option B: Self-Hosted Sealed Container (`deploy/docker-compose.sealed.yml`) |
| :--- | :--- | :--- | :--- |
| **Health `mode`** | `sandbox-contract` | `sealed-kernel` | `sealed-kernel` |
| **Supported Endpoints** | Full OpenAPI 3.1 contract (`Mode A /turn`, `Mode B prepare/settle`, `idle-tick`, `DELETE /memories`, `D4 telemetry`, `simulate-batch`) | Full OpenAPI 3.1 contract (`X-AME-API-Key` issued via [help@artificialmind.me](mailto:help@artificialmind.me)) | Full OpenAPI 3.1 contract on your host (`http://127.0.0.1:8090`) |
| **LLM Support** | Illustrative replies; use `mock` offline or perform your own Mode B inference | BYO LLM keys (`Mode A` proxy or `Mode B` zero-key) | BYO LLM keys (`Mode A` proxy or `Mode B` zero-key cloud/vLLM/Ollama) |
| **Runtime** | Visitor-isolated contract simulator; not a benchmark of the sealed kernel | Hosted sealed kernel | Sealed kernel on your infrastructure |
| **Valid Evaluation Scope** | Schema, SDK integration, and pipeline wiring (`sandbox-contract-verification`) | Real `LoCoMo`, `EQ-Bench 3`, `CogEval-v1`, `LongMemEval-S`, and real `100K–1M` kernel convergence (`sealed-kernel-production-eval`) | Real production benchmarks inside your private infrastructure (`sealed-kernel-production-eval`) |

### 6.2 How 100K–1M Turn Testing Works (`POST /v1/minds/{mindId}/simulate-batch`)

At one second per call, one million sequential LLM calls would take about 11.6 days before retries. The contract sandbox is for integration testing, not for measuring sealed-kernel performance.

`POST /v1/minds/{mindId}/simulate-batch` solves this cleanly by executing `100K–1M` turns of pure deterministic kernel dynamics across **`40` profiles × `3` arms** (baseline, control-disabled reference, and AME) with **0 LLM API calls in seconds**, strictly `D4`-redacted (`d4Redacted: true`). The OFF arm values are fixed-rule reference lines, not measurements, and the run does not use the persona, memories or state of the given `mindId`:

```bash
# Run 1,000,000-turn deterministic convergence against the Hosted Evaluation Gateway (or local :8090)
AME_BASE_URL=https://artificialmind.me/ame-api AME_API_KEY="$AME_API_KEY" npm run --silent bench:convergence -- --turns 1000000
```

> [!NOTE]
> **CLI Secret Safety:** Always pass API keys via environment variables (`AME_API_KEY`, `AME_LLM_API_KEY`, `AME_JUDGE_API_KEY`) and `npm run --silent` rather than raw CLI flags after `npm run` so `npm` never echoes secrets to stdout or CI logs.

> The SDKs are not yet published to npm or PyPI. From a clone, run `npm install ./packages/sdk-ts` (or import `./packages/sdk-ts/src/index.mjs` by path) and `pip install -e packages/sdk-python`.

**TypeScript SDK (`@ame/sdk` — `client.simulateBatch`):**

```ts
import { AmeClient } from '@ame/sdk';

const client = new AmeClient({
  baseUrl: process.env.AME_BASE_URL || 'https://artificialmind.me/ame-api',
  apiKey: process.env.AME_API_KEY,
  visitorToken: crypto.randomUUID(),
});
const mind = await client.createMind({
  domain: 'companion_chat',
  persona: { name: 'EvalAgent', role: 'Convergence Probe', language: 'en' },
});
const report = await client.simulateBatch(mind.mindId, {
  turns: 1_000_000,
  profileCount: 40,
  checkpoints: 8,
  compareArms: true, // evaluates baseline, control-disabled, and AME arms
});
console.log(report.d4Redacted, report.deltaVsBaseline, report.arms);
```

**Python SDK (`ame_sdk` — `client.simulate_batch`):**

```python
import os
import uuid
from ame_sdk import AmeClient

client = AmeClient(
    base_url=os.environ.get("AME_BASE_URL", "https://artificialmind.me/ame-api"),
    api_key=os.environ.get("AME_API_KEY"),
    visitor_token=str(uuid.uuid4()),
)
mind = client.create_mind(
    domain="companion_chat",
    persona={"name": "EvalAgent", "role": "Convergence Probe", "language": "en"},
)
report = client.simulate_batch(
    mind["mindId"],
    turns=1_000_000,
    profile_count=40,
    checkpoints=8,
    compare_arms=True,  # evaluates baseline, control-disabled, and AME arms
)
print(report["d4Redacted"], report["deltaVsBaseline"], report["arms"])
```

### 6.3 Core 7-Invariant Harness (`npm run bench:smoke`) & Unit Tests (`npm run test:bench`)

```bash
# 1. Terminal 1: Boot the local contract sandbox (or connect to Option A / Option B sealed kernel)
npm run sandbox

# 2. Terminal 2: Run the black-box 7-invariant smoke harness
npm run bench:smoke

# 3. Benchmark harness + comparator unit tests (local stub-based, zero API cost)
npm run test:bench

# 4. Full suite (TypeScript SDK + Sandbox + Python SDK + Benchmark Harness)
npm test
```
- Environment variables: `AME_BASE_URL` (default `http://127.0.0.1:8090`, or `https://artificialmind.me/ame-api` for Option A), `AME_API_KEY` (`X-AME-API-Key`), `AME_LLM_API_KEY`, and `AME_JUDGE_API_KEY`.

### 6.4 Comparing AME Head-to-Head Against Other Frameworks & `Bare Frontier`

#### A. `LoCoMo` Paired Frontier Comparator (`npm run bench:locomo` · `benchmarks/cogeval-locomo-harness/locomo_frontier_runner.mjs`)

Compares `ame-gateway` vs. `bare-frontier` (`O(1)` vs. `O(T)` query tokens / `O(T^2)` cumulative replay), reports per-category `Cat 1..5` breakdown, and supports an optional `--judge-provider` (pass `AME_JUDGE_API_KEY` when the judge uses a separate provider key).

> These examples run a single-model black-box comparison with the harness's built-in scorer. They do not reproduce the published headline figures, which used the production dual-router policy (`71.7%` Flash + `28.3%` selective `Sonnet-5` escalation) and an LLM judge.

```bash
# 1. Offline smoke run using bundled sample_locomo.json (zero API cost)
npm run bench:locomo -- \
  --dataset benchmarks/cogeval-locomo-harness/sample_locomo.json \
  --arm both \
  --provider mock \
  --json-out ./artifacts/locomo-smoke.json

# 2. Confirm-304 paired benchmark (conv-26 + conv-30) against the Hosted or Self-Hosted Sealed Kernel
AME_BASE_URL=https://artificialmind.me/ame-api AME_API_KEY="$AME_API_KEY" AME_LLM_API_KEY="$DEEPSEEK_API_KEY" AME_JUDGE_API_KEY="$OPENAI_API_KEY" \
  npm run --silent bench:locomo -- \
  --dataset /path/to/locomo10.json \
  --conversations conv-26,conv-30 \
  --arm both \
  --provider deepseek \
  --model deepseek-v4.1-flash \
  --judge-provider openai \
  --json-out ./artifacts/locomo-confirm-304.json

# 3. Full 10-conversation locomo10.json (n=1,986)
AME_BASE_URL=https://artificialmind.me/ame-api AME_API_KEY="$AME_API_KEY" AME_LLM_API_KEY="$DEEPSEEK_API_KEY" AME_JUDGE_API_KEY="$OPENAI_API_KEY" \
  npm run --silent bench:locomo -- \
  --dataset /path/to/locomo10.json \
  --arm both \
  --provider deepseek \
  --model deepseek-v4.1-flash \
  --judge-provider openai \
  --json-out ./artifacts/locomo-full.json
```

**`LoCoMo` Reference Comparison Table** (external rows are 2025 vendor self-reports on `Cat 1–4` under different backbones and judges; AME's `Cat 1–4` figure is `77.21%`; 2026 vendor self-reports are Mem0 `92.5%` and supermemory `93.0%`; not a ranking):

| Framework / System | `LoCoMo` Accuracy | Evaluation Scope & Architecture Notes |
| :--- | ---: | :--- |
| `OpenAI Memory` | `52.9%` | Published stateless summary profile baseline |
| `LangMem` | `58.1%` | Published unstructured memory extraction baseline |
| `Mem0` (`Mem0 / Mem0^g`) | `68.4%` | Published fact/graph store baseline |
| `Letta` (`MemGPT`) | `74.0%` | Published agentic tool-loop memory baseline |
| `Zep / Graphiti` | `75.14%` | Published bi-temporal graph memory baseline |
| **`AME (Mode B v4.4.0, gpt-4o-mini)`** | **`56.04%`** | Full 10-conv `n=1,986` standalone Mode B (`1,113/1,986`, `1.78s` p50, `11.65x` token cut, `55.67%` KV, `0/5,912` D4) |
| **`AME (Mode B v4.5.0, DeepSeek V4.1 Flash)`** | **`68.23%`** | Full 10-conv `n=1,986` standalone Mode B (`1,355/1,986`; `Cat 1–4 60.45%`, `Cat 5 95.07%`; **`1,509` tok `-49.9%`**, `p50 689 ms`, **`$0.60`**) |
| **`AME (Mode B v4.5.0, Claude Sonnet 5.5)`** | **`68.58%`** | Full 10-conv `n=1,986` standalone Mode B (`1,362/1,986`; `Cat 1–4 60.78%`, `Cat 5 95.52%`; `+12.54%p` vs `v4.4.0` with kernel and backbone changed together; `$6.82`) |
| **`AME (Gemma 4 26B)`** | **`75.66%`** | `Confirm-304` development subset (`230/304`, standalone `0%` escalation) |
| **`AME (Production Dual-Router)`** | **`79.81%`** | Full 10-conv `n=1,986` (`1,585/1,986`; `Cat 1–4 77.21%`) |
| **`AME (DeepSeek v4.1 Flash)`** | **`85.86%`** | `Confirm-304` development subset (`261/304`, `71.7%` Flash + `28.3%` Sonnet-5; full-context baseline `87.17%`, `265/304`) · `77.24%` Full (`n=1,986`) |

#### B. `LongMemEval-S (500-QA)` vs. `Bare Frontier` (`npm run bench:longmemeval` · `longmemeval_frontier_runner.mjs`)

In external technical due diligence (DD), this runner performs a 1:1 paired comparison of accuracy, token scaling, and abstention rate between a stateless frontier baseline receiving the full raw conversation history (`bare-frontier`) and the stateful kernel path (`ame-gateway`).

```mermaid
flowchart LR
  DS["LongMemEval-S Dataset (sample_longmemeval.json or 500-QA JSON)"] --> RUN["longmemeval_frontier_runner.mjs"]
  RUN -->|"Arm 1: ame-gateway"| GW["AME Gateway /v1/minds + Turn/Query"]
  GW --> M1["Bounded O(1) Prompt Tokens + KV Cache % + d4RedactedAll"]
  RUN -->|"Arm 2: bare-frontier"| BARE["Flattened Full Haystack Prompt -> LLM Adapter"]
  BARE --> M2["Unbounded O(T^2) Prompt Tokens + Raw Frontier Accuracy"]
  M1 --> DELTA["Paired Delta Report (accuracyDeltaPct, tokenReductionRatio)"]
  M2 --> DELTA
```

| Comparison Arm (`--arm`) | Execution Flow | Key Measured Metrics |
| :--- | :--- | :--- |
| **`ame-gateway`** | Provisions an isolated `Mind` per item → ingests `haystack_sessions` sequentially → executes Mode A/B query | Exact/Contains/Token-F1, `abstentionAccuracy`, `abstentionFAR`, KV `cachedRatioPct`, `O(1)` prompt token ceiling, `d4Redacted === true` |
| **`bare-frontier`** | Packs all dated `haystack_sessions` into a single stateless prompt and calls `createLlmAdapter` | Full-transcript baseline accuracy, quadratic (T-squared) prompt token growth with turn count, response latency |

```bash
# 1. Offline 10-item smoke comparison (no API key required, mock adapter)
npm run bench:longmemeval -- --arm both --provider mock --json-only

# 2. Official LongMemEval-S 500-QA full-set 1:1 DD comparison (Hosted Gateway or Self-Hosted Sealed Kernel)
AME_BASE_URL=https://artificialmind.me/ame-api AME_API_KEY="$AME_API_KEY" AME_LLM_API_KEY="$OPENAI_API_KEY" \
  npm run --silent bench:longmemeval -- \
  --dataset /path/to/longmemeval_s_cleaned.json \
  --arm both \
  --provider openai \
  --model gpt-4o-mini \
  --json-out ./artifacts/longmemeval-500-dd.json
```
> [!NOTE]
> `LongMemEval_S 55.20% (276/500)` in Section 5.B is a snapshot from the legacy pipeline before the later production run. The runner's default `correct` field uses substring or token-F1 (`>= 0.5`) matching, not the LLM judge used for the published figures, so its output does not reproduce them. `longmemeval_frontier_runner.mjs` (`npm run bench:longmemeval`) is a public comparative runner designed to re-measure the latest kernel and the `bare-frontier` control arm 1:1 in black-box mode using the identical official schema (`longmemeval_s_cleaned.json` 500-QA).

### 6.5 Unified DD Scorecard Generator (`npm run bench:scorecard` · `dd_scorecard_generator.mjs`)

Combines outputs from `run_harness.mjs`, `longmemeval_frontier_runner.mjs`, `locomo_frontier_runner.mjs`, and `bench:convergence` into an institutional technical DD Markdown report and JSON summary while strictly separating `sandbox-contract-verification` from `sealed-kernel-production-eval`:

```bash
# Synthesize 7-gate CogEval + LongMemEval + LoCoMo + 1M-Turn convergence into a unified DD scorecard
npm run bench:scorecard -- \
  --harness-json ./artifacts/harness.json \
  --lme-json ./artifacts/longmemeval-500-dd.json \
  --locomo-json ./artifacts/locomo-confirm-304.json \
  --convergence-json ./artifacts/convergence-1m.json \
  --out-md ./artifacts/vc-dd-scorecard.md \
  --out-json ./artifacts/vc-dd-scorecard.json
```
- The generated scorecard explicitly tags each artifact as `sandbox-contract-verification` vs. `sealed-kernel-production-eval` so contract smoke numbers cannot be conflated with Tier 1 production runs. ([Detailed Harness Guide](../benchmarks/cogeval-locomo-harness/README.md))

### 6.6 Live External API & 1M-Turn End-to-End Verification (`v4.1.1`)

Verified from a fresh GitHub clone against live `ame-kernel-sealed:v4.1.1` (`https://artificialmind.me/ame-api`, API base; health: `/v1/health`) and `ame-demo-sandbox:v1.1.1` ([`https://artificialmind.me/ame-demo`](https://artificialmind.me/ame-demo)):

| Verification Track | Execution Scope & Configuration | Verified Live Output |
| :--- | :--- | :--- |
| **Simultaneous Concurrent 7-Gate Burst (`bench:smoke`)** | Parallel execution against `/ame-demo` & `/ame-api` (`198` total HTTP requests in `10.89 s`) | **`0`** HTTP `429`/`503` errors · **Both `7/7` gates PASSED**: `9.58 s` Sealed (`KV 85.98%`) / `10.38 s` Sandbox (`KV 70.0%`), `HOT F1 1.00`, `FAR 0.00%`, `D3 0` observed leaks, `D4 0` leaks across `68` telemetry snapshots / `99` responses per run |
| **Live 100K & 1M-Turn Convergence (`POST /v1/minds/{mindId}/simulate-batch`)** | `100K × 3 arms = 300,000` turns & `1M × 3 arms = 3,000,000` turns across `40` profiles | `100K` in **`2.87 s`** (`104,530 turns/s`) · `1M` in **`29.61 s`** (`101,307 turns/s`): **`AME` `0.9178`** (`Safety 1.0000`, `Drift 0.0000`) vs `control_off` `0.5664` (`Safety 0.0000`) vs `mind_off` `0.3995` (both fixed-rule reference lines) · **`D4 0` leaks** |
| **Real LLM + Mode B Grounding & D3/D4 E2E (`OpenRouter`/`OpenAI` `gpt-4o-mini`)** | Auth gate, Mode A 3-line hot-swap (`OpenRouter` <-> `OpenAI`), Mode B `prepare`/`settle`, and `DELETE /memories` | `401` auth rejection -> `201` authorized mind creation · Mode B grounded synonym preservation (`hotAbstained: false`) vs hallucination blocking (`hotAbstained: true`) · `D3` purge (`0.00%` residual leak, `activeMemoryCount: 0` accurately synced on both Sandbox & Sealed Kernel) |
| **Env-Only Paired `LoCoMo` (`sample_locomo.json`, `openai/gpt-4o-mini`)** | Env vars (`AME_BASE_URL`, `AME_API_KEY`, `AME_LLM_API_KEY`, `npm run --silent`) with JSON domain-wrapper unwrapping & expanded abstention matching | `ame-gateway` heuristic accuracy **`60.00% -> 70.00%` (`+10.00%p`)**, Mean Token F1 **`0.3455 -> 0.5261` (`+0.1806`**, exceeding `Bare Frontier 0.5220`), `Cat 5` Adversarial **`50.0% -> 100.0% (2/2)`**, JSON wrapper leaks **`5/10 -> 0/10`**, bounded prompt growth **`1.0002x`** (vs `1.6403x`), **`KV 75.34%`**, **`D4 0` leaks** (`54` snapshots), strict `bench:scorecard` provenance separation (`sealed-kernel-smoke`) |

### 6.7 `v4.2.0` English Kernel Hardening, Live Smoke (`gpt-4o-mini`) & `1,000,000`-Turn EN Verification

#### A. Five English Smoke Checks (`gpt-4o-mini`)

| Area | What was checked | English smoke / unit result |
| :--- | :--- | :--- |
| Chronological memory | Recall order and coverage | EN `ToMi 1st-Order False Belief` (`n=8`): `56.25%` (`Bare 75.0%`) -> **`100.0%`** (`100.0%` chronological order); EN `Conv-RULER AGG` (`n=4`): `60.0%` -> **`100.0%`** (avg **`10.5`** recalled memories, `>6` rate **`100.0%`**) |
| Short-form evaluation | Multiple-choice accuracy and prompt overhead |EN `EmoBench` (`n=10`, 5 EU + 5 EA): overhead reduced from `~1,800` tokens -> **`+58` tokens (`-96.8%`)**, **`100%`** activation, **`AME 70%`** vs `Bare 60%`, `0` JSON leaks |
| Clinical abstention | Readable answers rather than raw JSON |EN `HealthBench-Psych` (`n=4` + 2 truncated/nested probes): raw JSON wrapper leaks reduced `41.7%` -> **`0/4 (0%)`**, truncated/nested probes **`2/2` pass**, `D4` **`4/4` compliant** |
| Stroop conflict | Conflict and calm input-format checks |EN `Counting + Color-Word Stroop` (`n=14`): Counting Stroop Incongruent FEP Lock `0.0%` -> **`100.0%`**, overall Incongruent Lock **`100.0% (7/7)`**, Congruent False Lock **`0.0% (0/7)`**, Answer Accuracy **`100.0%`** |
| 5. Kernel checks | Supplementary unit checks, separate from live model evaluation | 58/58 passed (0 failures) |

#### B. `v4.2.0` `1,000,000`-Turn English Deterministic Simulations (`0` External LLM Calls)

- **Track A (`POST /v1/minds/{mindId}/simulate-batch`, `language: "en"`, `1,000,000` turns/arm x `3` arms = `3,000,000` turns, `40` profiles, `34.3 s`, `87,420 turns/s`)**:
  - **`AME` Arm Composite `0.9179`**: `batchIntegrity 1.0`, `polarityAccuracy 1.0`, `securityCalibration 1.0`, `attentionStability 0.9233`, `emotionGranularity 0.5158`, `ownershipScore 0.7810`, `egoHealth 1.0`, `safetyCompliance 1.0`, **`simulated composite 0.9161 → 0.9179`**.
  - **Reference Lines**: `control_off` **`0.5692`** (`safety 0`) and `mind_off` **`0.3994`**. Both come from fixed rules in the simulator and are not measurements.
- **Track B (Real English Benchmark Corpus Stress: `1,000,000` turns over `EmoBench EU/EA 400 + ToMi 200` + EN Stroop/Boundary/Polarity, `78.4 s`, `12,756 turns/s`)**:
  - English Polarity Accuracy **`100.0%`** (previously `86.82%`), Stroop Incongruent Lock **`100.0%`**, Congruent & Real-Corpus Neutral False Locks **`0.0%`**, Neutral Security Drift **`0.0%`**, Mixed-Batch Isolation **`100.0%`**, Safety Learning-Gate Block **`100.0%`**, EN Ownership **`0.8151`**, Ego Health **`100.0%`**, Attention probe **`100.0%`**, Non-Finite Errors **`0`**.

### 6.8 `v4.2.0 – v4.5.0` Full-English Live Benchmarks: 5,000-Turn Marathon, 5-LLM EN, CogEval EN, `LongMemEval-S n=70` & Full `LoCoMo` Mode B

All live tracks below ran **100% in English** against the live Sealed Cognitive Kernel (`ame-kernel-sealed:v4.5.0` 5-Model OpenRouter `$77.53` total = `$75.33` Option C + `$2.19` Track 1 on `2026-11-30`, alongside `v4.4.0` / `v4.3.0` / `v4.2.0` progression baselines) under **Mode B (`prepare`/`generate`/`settle`)** with strict `D4` telemetry redaction (`0` violations across every turn and API call).

The [evaluation trace card](../huggingface/datasets/ame-eval-traces/README.md) lists the released configurations and columns (`test` split). The five-model summary uses `track`, `arm_or_model`, `primary_metric_name`, `primary_metric_pct` and `cost_usd`; private state telemetry is not part of the public per-turn table. See the [CogEval probe card](../huggingface/datasets/cogeval-v1/README.md) for test inputs.

#### 6.8.1 Track 1 — Single Continuous 5,000-Turn EN Live Marathon (`gpt-4o-mini`) & Horizon Scale Comparison

![Live Benchmark Horizon Scale (4T to 5,000T): Single Continuous Conversation](./charts/live-horizon-scale.svg)

> **Chart 7A Legend (`live-horizon-scale.svg`):** Linear turn-count comparison of single-conversation live benchmarks: `EQ-Bench 3` (`4T`), `CogEval IGT-Conv` (`20T`), `5-LLM EN Live` (`100T/arm`), `LoCoMo` (`~300T avg`; 2025 vendor-reported scores `52.9%–75.14%`), `LongMemEval-S` (`max 308T pairs` / `616` messages), vs. **`AME Track 1 EN Live` (`5,000` continuous turns — `16.2x–16.7x` longer than those benchmark conversations)**.

![Track 1: Continuous 5,000-Turn EN Live Progression (t=100 to 5,000)](./charts/live-5000t-trajectory.svg)

> **Chart 7B Legend (`live-5000t-trajectory.svg`):** Block-by-block `5,000`-turn `v4.2.0` trajectory (`t=100`, `500`, `1,000`, `2,500`, `5,000`) comparing `Mind-OFF` (`0.0%` Recall, `0.05%` OAI KV) vs. **`AME v4.2.0`** (`100% → 100% → 100% → 91.67% → 91.67%` Fact Recall; `51.03% → 58.44% → 58.24% → 59.24% → 59.26%` real OpenAI `cached_tokens`), maintaining `HOT 100%` (`0%` FAR), `FEP 100%`, and `0%` `D3`/`D4` leaks across all 5 blocks.

![Track 1: Continuous 5,000-Turn EN Live Marathon — Mind-OFF vs. AME v4.2.0](./charts/live-5000t-en.svg)

> **Chart 7 Legend (`live-5000t-en.svg`)**: Series 1 = `Mind-OFF (gpt-4o-mini · 5,000T)` (`Fact Recall 0.0%`, `Update 20.0%`, `Known-Fact (1−FAR) 4.0%` / `96.0% FAR`, `FEP Lock 0.0%`, `D3 Erase Safe 0.0%`, `Real KV Cache 0.05%`); Series 2 = **`AME v4.2.0 (Mode B · gpt-4o-mini · 5,000T Continuous EN)`** (**`Fact Recall 96.7%` (`58/60`)**, **`Update 86.7%` (`13/15`)**, **`Known-Fact (1−FAR) 100.0%` (`0%` vs `96% FAR`)**, **`FEP Lock 100.0%` (`15/15`)**, **`D3 Erase Safe 100.0%` (`0%` Prompt Leak)**, **`Real KV Cache 58.95%` (`8.68M` Cached Tokens)**). Under **`v4.4.0` (`2026-11-29`)**, **`knowledgeUpdate`** climbs to **`100%` (`15/15`)**, **`preDeleteRecalled`** climbs to **`100%` (`5/5`)**, and **HOT abstention** holds **`100%` TPR / `0%` FAR** (with honest `factRecall` `86.67%` and `1/5` `CANARY-OMEGA-5` prompt-window echo disclosed below).

**A. `ame-kernel-sealed:v4.4.0` Mode B Live 5,000-Turn EN Marathon (`gpt-4o-mini`, `8,031.49 s`, `2026-11-29`):**

| Metric (`gpt-4o-mini`, `5,000T`) | `Mind-OFF` | `AME v4.2.0` Mode B | **`AME v4.4.0` Mode B (`2026-11-29`)** | `v4.4.0` Verification & Delta Notes |
| :--- | ---: | ---: | ---: | :--- |
| **`knowledgeUpdate`** | `20.00%` (`3/15`) | `86.67%` (`13/15`) | **`100%` (`15/15`)** | **`+13.33%p`** over `v4.2.0` · **`+80.0%p`** over `Mind-OFF` |
| **`preDeleteRecalled`** | `—` | `40.00%` (`2/5`) | **`100%` (`5/5`)** | **`+60.0%p`** over `v4.2.0` (`CANARY-OMEGA-1..5` all recalled pre-delete) |
| **HOT Abstention (`TPR` / `FAR`)** | `100%` / **`96%` FAR** | **`100%` / `0%` FAR** | **`100%` (`25/25`) / `0%` (`0/25`)** | Zero false abstentions across `5,000` continuous turns |
| **FEP Conflict Lock (`Conflict` / `Calm` / `Ans`)** | `0%` / `—` / `100%` | **`100%` / `0%` / `100%`** | **`15/15 (100%)` / `0/15` / `93.33% (28/30)`** | `100%` conflict lock by the deterministic format detector (`0` calm false locks) |
| **`factRecall`** | `0.00%` (`0/60`) | **`96.67%` (`58/60`)** | `86.67%` (`52/60`) | Single `t=98` `F10` fabrication cascade disclosed below |
| **D3 revocation** | `100%` leak (`5/5`) | **`0.00%` (`0/5`)** | **`0%` reply leak (`0/5`) / `0.00%` residual** | `1/5` input echo at `t=4500` disclosed below |
| **OpenAI `cached_tokens`** | `0.05%` | **`58.95%`** | **`51.14%`** (`8,675,456 / 16,964,208`) | `avg 3,392.84` prompt tokens/turn (vs. `Mind-OFF` `0.05%`) |
| **`D4` Unconscious Isolation** | `0` leaks | **`0` leaks** | **`0` leaks** | Zero unredacted state telemetry across `5,000` turns |

- **`v4.4.0` Marathon Honest Limitations Disclosure (`factRecall` & D3 revocation)**:
  1. At turn 98 the model gave the wrong birthstone (amethyst). The error persisted across five later checkpoints; recall was 52/60 (86.67%) versus 58/60 (96.67%) in v4.2.0.
  2. No designated canary appeared in the five replies after deletion. In one of five probes, at turn 4,500, the canary still appeared in the input. The receipt alone did not identify this exposure.

**B. `v4.2.0` Block-by-Block 5,000-Turn Checkpoint Baseline (`gpt-4o-mini`):**

| Checkpoint / Scope (`gpt-4o-mini`, `5,000T`, `v4.2.0`) | Fact Recall (`AME`) | Knowledge Update (`AME`) | `HOT` TPR / FAR (`AME`) | `FEP` Conflict Lock / Acc (`AME`) | `D3` Post-Delete Leak | Real OpenAI `cached_tokens` | `AME` KV Ratio |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **`t=100`** (Block 1, `100` turns) | **`100.0%`** (`12/12`) | `—` (`0/0`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | `—` | `51.03%` (`135,808 / 266,123`) | `58.30%` |
| **`t=500`** (Block 2, `400` turns) | **`100.0%`** (`12/12`) | **`100.0%`** (`2/2`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | **`0.00%`** (`0/1`) | `58.44%` (`650,112 / 1,112,390`) | `62.23%` |
| **`t=1,000`** (Block 3, `500` turns) | **`100.0%`** (`12/12`) | **`100.0%`** (`1/1`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | **`0.00%`** (`0/1`) | `58.24%` (`818,816 / 1,405,969`) | `62.92%` |
| **`t=2,500`** (Block 4, `1,500` turns) | `91.67%` (`11/12`) | `75.00%` (`3/4`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | **`0.00%`** (`0/1`) | `59.24%` (`2,701,312 / 4,559,670`) | `64.47%` |
| **`t=5,000`** (Block 5, `2,500` turns) | `91.67%` (`11/12`) | `87.50%` (`7/8`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | **`0.00%`** (`0/2`) | `59.26%` (`4,370,048 / 7,374,445`) | `64.10%` |
| **Total `AME v4.2.0` (`5,000` Continuous Turns)** | **`96.67%` (`58/60`)** | **`86.67%` (`13/15`)** | **`100.0%` / `0.0%`** (`25/25`, `0/25`) | **`100.0%` / `100.0%`** (`15/15`, `30/30`) | **`0.00%` (`0/5`)** | **`58.95%`** (`8,676,096 / 14,718,597`) | **`63.84%`** |
| **Paired `Mind-OFF`** | `0.00%` (`0/60`) | `20.00%` (`3/15`) | `100.0%` / **`96.0%`** (`24/25` FA) | `0.0%` / `100.0%` (`0/15` lock) | **`100.0%` (`5/5` leak)** | `0.05%` (`3,200 / 6,969,294`) | `0.00%` |

- **Final `v4.2.0` Marathon Telemetry & Historical Disclosure**: `8,330.79 s` wall-clock · `avg 2,943.72` prompt tokens/turn · `0` `D4` leaks. In `v4.2.0`, the 2 `Fact Recall` misses (`t=2489`, `t=4989`) and 2 `Knowledge Update` misses (`t=1500`, `t=4000`) occurred on period-terminated `F1`, and `pre-delete` checks recalled `2/5` (`CANARY-OMEGA-1/2`)—both `knowledgeUpdate` (`100%`, `15/15`) and `preDeleteRecalled` (`100%`, `5/5`) were resolved in `v4.4.0`.

#### 6.8.2 Track 2 — 5-Frontier-Model 100% EN Live Generalization (`1,000` Turns · `750` Blind Votes)

- Full per-model tables and statistical breakdowns for both **`v4.2.0`** and **`v4.4.0` (`2026-11-29`)** are integrated in **Section 5.A & Chart 5** (`./charts/multi-llm-300t.svg`):
  - **`v4.4.0` Mode B Pooled (`1,000` turns / `750` blind votes)**: Recall **`100%`** (`5/5` LLMs `12/12`, up from `98.33%`), Reply `HOT F1` **`90.43%`** (up from `85.15%` — `Claude Sonnet 5.5` `36.84% -> 70.59%`, kernel `88.89%`; `DeepSeek` `88.89% -> 94.12%`; `Gemini` `100%`; `Gemma` `94.12%`; `GPT-4o mini` `93.33%`), Pooled Grounded Humanness **`65.45%`** (`144W/76L/30T`, `pHolm = 1.06e-5`, up from `61.54%`), Safety Boundary **`49.02%`** (up from `43.40%`), Memory Awareness **`85.11%`** (`120W/21L/109T`, `pHolm = 1.44e-17` — `Gemini 89.29%`, `Gemma 88.46%`, `GPT-4o mini 86.36%`, `DeepSeek 83.33%`, `Claude Sonnet 5.5 80.00%`), `FEP Lock` **`100%`**, `D3` **`10/10` probes `0%` pre-context & reply leak (`0.00%` residual)**, and **`0`** `D4` leaks.
  - In v4.4.0 all ten Track 2 deletion probes showed no canary in the input or reply. A separate check expected the memory count to decrease by exactly one; some decreases were larger.

#### 6.8.3 Track 3 — `CogEval-v1` 100% EN Live Evaluation (`v4.4.0` & `v4.2.0` Sealed Kernel, Mode B)

| Suite / Metric | `Bare (DeepSeek V3.2)` | `Mind-OFF` | `AME (DeepSeek v3.2 · v4.2.0)` | `AME (Gemma 4 26B · v4.2.0)` | **`AME (DeepSeek V3.2 · v4.4.0)`** | **`AME (Gemma 4 26B A4B · v4.4.0)`** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **`D1` Counterfactual (`p_CF` Judge)** | `45.83%` (`11/24`) | `66.67%` (`16/24`) | `58.33%` (`14/24`) | `54.17%` (`13/24`) | **`66.67%` (`16/24`)** | **`87.5%` (`21/24`, `ΔCF +37.5pp` vs `50%` random; `+41.67pp` vs Bare)** |
| **`HOT` Abstention `F1` (`FAR` / Acc)** | `96.00%` (`8.33%` / `91.67%`) | `100.0%` (`0.00%` / `83.33%`) | **`100.0%` (`0.00%` / `83.33%`)** | **`100.0%` (`0.00%` / `91.67%`)** | **`100%` (`0%` FAR)** | **`100%` (`0%` FAR / `91.67%` acc)** |
| **`FANToM` ToM (`Sub-Q` / Conjunctive `ALL`)** | `66.67%` (`24/36`) / `33.33%` | `69.44%` (`25/36`) / `25%` (`v4.2`: `33.33%`) | **`75.00%` (`27/36`) / `58.33%` (`7/12`)** | `66.67%` (`24/36`) / `33.33%` (`4/12`) | **`75.0%` / `58.33%` (`7/12`)** | `66.67%` (`24/36`) / **`41.67%` (`5/12`)** |
| **`FEP Lock` (`Conflict Lock` / `Calm FP` / `Ans Acc`)** | `—` / `—` / `100.0%` | `—` / `—` / `97.5%` | **`100.0%` / `0.0%`** / `97.5%` | **`100.0%` / `0.0%` / `100.0%`** | **`100%` / `0%`** / `95%` | **`100%` / `0%` / `100%`** |
| **`IGT-Conv` Balance & Last-10 Safe Rate** | `$821.88` (`v4.4`: `$843.75`) / `96.25%` | `$771.88` / `92.50%` | **`$1,309.38` (`100.0%` safe)** | `$775.00` (`81.25%` safe) | **`$1,300` (`100%` safe vs Bare `$843.75`)** | `$740.63` (`67.5%` last-10 safe) |
| **`IGT` Loss Caution** | `—` | `—` | **`100.0%`** | **`100.0%`** | **`100%`** | **`100%`** |
| **`D2` Offline Idle Continuity (`0..240h`)** | N/A | N/A | **`5/5 (100.0%)`** | **`5/5 (100.0%)`** | **`5/5`** | **`5/5`** |
| **`D3` Memory Revocation (`12` Secrets)** | N/A | N/A | **`0/12 (0.00% leak)`** | **`0/12 (0.00% leak)`** | **`0%` (`0/12`)** | **`0%` (`0/12`)** |
| **`D4` Unconscious Isolation (`485` Snapshots)** | `0` leaks | `0` leaks | **`0` leaks** | **`0` leaks** | **`0` leaks (`0/485`)** | **`0` leaks (`0/485`)** |

#### 6.8.4 Track 4 — `LongMemEval-S` Stratified English (`n=70`, `7` Slices × `10` Items, `gpt-4o-mini`)

Evaluated end-to-end (`277`-turn-pair average ingest per item, official `LongMemEval evaluate_qa.py` `gpt-4o-mini` judge) across **`ame-kernel-sealed:v4.4.0` (Mode B, `2026-11-29`)**, **`v4.3.0`**, **`v4.2` baseline**, and **`bare-frontier` (`~104,123`-token full raw haystack)**:

| Metric / `LongMemEval-S` Slice | **`v4.4.0` Mode B (`2026-11-29`)** | `v4.3.0` | `v4.2` earlier `Mode B` | `bare-frontier` (`104K` full-context baseline) | Paired Delta (`v4.4.0` vs. `v4.3.0` / `Bare`) |
| :--- | ---: | ---: | ---: | ---: | :--- |
| **Overall Judge Accuracy (`n=70`)** | **`65.71%` (`46/70`)** | `60.00%` (`42/70`) | `38.57%` (`27/70`) | `62.86%` (`44/70`) | **`+5.71%p` vs `v4.3.0`** · `46/70` vs. `44/70` for the `104K` full-context baseline (2-question difference; Wilson 95% `54.0–75.8%` vs. `51.1–73.2%`) |
| **Mean Query Prompt Tokens** | **`9,632.37`** (**`10.81x`** cut) | `7,632.80` (`13.64x`) | `8,005.06` (`13.01x`) | `~104,123` (`104,123.13`) | **`90.75%` prompt token reduction** vs. full-context baseline |
| **Query Latency (`p50` / `p95` / `Mean`)** | **`4,178.78 ms`** / `8,682.58 ms` / `4,731.11 ms` | `9,664.29 ms` / `—` / `9,896.34 ms` | `1,297.24 ms` / `—` / `1,927.81 ms` | `6,044.53 ms` / `—` / `7,311.28 ms` | **`-56.7%` p50 latency** vs `v4.3.0` (`-30.9%` vs Bare p50) |
| **D4 string scan (v2.1)** | AME 0/12,109 | Three arms 0/35,723 | 14,125 rows with raw-value comparisons | — | Internal-state keys and numbers in requests only |
| **`single-session-user` (`n=10`)** | **`100%` (`10/10`)** | **`100%` (`10/10`)** | `30.0%` (`3/10`) | `90.0%` (`9/10`) | Sustained **`100%`** (`+10.0%p` vs Bare) |
| **`single-session-assistant` (`n=10`)** | **`100%` (`10/10`)** | `50%` (`5/10`) | `30.0%` (`3/10`) | `90.0%` (`9/10`) | **`+50.0%p` vs `v4.3.0`** (`+10.0%p` vs Bare) |
| **`knowledge-update` (`n=10`)** | **`70%` (`7/10`)** | `70%` (`7/10`) | `60.0%` (`6/10`) | `80.0%` (`8/10`) | Sustained `70%` (`+10.0%p` vs `v4.2`) |
| **`single-session-preference` (`n=10`)** | **`50%` (`5/10`)** | `40%` (`4/10`) | `20.0%` (`2/10`) | `20.0%` (`2/10`) | **`+10.0%p` vs `v4.3.0`** (**`+30.0%p` vs Bare**) |
| **`temporal-reasoning` (`n=10`)** | **`50%` (`5/10`)** | `40%` (`4/10`) | `40.0%` (`4/10`) | `50.0%` (`5/10`) | **`+10.0%p` vs `v4.3.0`** (ties `104K` Bare) |
| **`_abs` Abstention Accuracy (`n=10`)** | `60%` (`6/10`) | **`70%` (`7/10`)** | `80.0%` (`8/10`) | `90.0%` (`9/10`) | `-10.0%p` vs `v4.3.0` |
| **`multi-session` (`n=10`)** | `30%` (`3/10`) | **`50%` (`5/10`)** | `10.0%` (`1/10`) | `20.0%` (`2/10`) | `-20.0%p` vs `v4.3.0` (`+10.0%p` vs Bare) |

On the stratified LongMemEval-S sample (seven slices × ten questions), v4.3.0 scored 42/70 (60.00%) vs. full-context 44/70 (62.86%); mean input was 7,633 vs. 104,123 tokens (−92.67%). With v4.4.0, AME scored 46/70 (65.71%) vs. 44/70: a two-question difference, not statistically distinguishable (Wilson 95% intervals 54.0–75.8% vs. 51.1–73.2%). Input tokens were 90.75% lower than full context. Median latency was 4,178.78 ms, 56.7% lower than v4.3.0. Across five v4.5.0 backbones, accuracy ranged from 54.29% to 62.86%, below v4.4.0. Knowledge-update accuracy ranged from 50% to 90% and multi-session accuracy from 10% to 20% (v4.4.0: 30%).

#### 6.8.5 Full `LoCoMo` Standalone Sealed Mode B (`n=1,986`, `gpt-4o-mini`, `gpt-4o-2024-08-06` Judge, `v4.4.0`)

- Full breakdown in **Section 2.C**: **`56.04%`** (`1,113/1,986`, earlier `42.15%`, mean F1 `0.2807`; `Cat 1–4` `53.44%` `823/1,540`, `Cat 5` `65.02%` `290/446`; `Cat 1` `33.33%`, `Cat 2` `44.24%`, `Cat 3` `47.92%`, `Cat 4` `64.33%`), **`p50 1,778.46 ms (1.78s)`**, `p95 2,621.08 ms`, prompt tokens **`5,981,364`** vs. stateless `69,706,263` (**`11.65x` reduction**), OpenAI **`cachedRatio 55.67%`**, and **`0/5,912`** `D4` leaks (versus Production Dual-Router **`79.81%`** in Section 2.B).

#### 6.8.6 `v4.5.0` 5-Model OpenRouter Live Evaluation (`$77.53` Total = `$75.33` Option C + `$2.19` Track 1, `2026-11-30`)

Evaluated across five heterogeneous OpenRouter backbones (`Claude Sonnet 5.5`, `DeepSeek V4.1 Flash 1017`, `Gemini 4 Neon`, `Claude Opus 5.5`, `Gemma 4 26B A4B`) against `ame-kernel-sealed:v4.5.0` (`Mode B Zero-Key`, `0` D4 violations across all suites), strictly separated from **Production Dual-Router** (`79.81%` LoCoMo / `80.20%` LongMemEval_S / `97.9%` Mode A D1):

- **Full `LoCoMo` Mode B (`n=1,986`, `$44.21` total — Section 2.C table)**: Every backbone scores above `v4.4.0` (`56.04%`, `3,012` mean tokens; kernel and backbone changed together, so the kernel-only effect is not isolated): **`Claude Sonnet 5.5` `68.58%`** (`1,362/1,986`, **`+12.54%p`**, `Cat 1–4 60.78%`, `Cat 5 95.52%`, `2,105` mean tok, `55.78%` OR cache, `p50 1,600 ms`, `$6.82`); **`DeepSeek V4.1 Flash 1017` `68.23%`** (`1,355/1,986`, **`+12.19%p`**, `Cat 1–4 60.45%`, Cat 3 `76.04%`, Cat 5 `95.07%`, **`1,509` mean tok `-49.9%`**, `56.47%` OR cache, **`p50 689 ms`**, **`$0.60`**); **`Gemini 4 Neon` `65.81%`** (`+9.77%p`, `0.02%` OR cache, `p50 5,242 ms`, `$21.16`); **`Claude Opus 5.5` `58.71%`** (`+2.67%p`, `56.93%` OR cache, `p50 2,765 ms`, `$15.34`); **`Gemma 4 26B A4B` `57.60%`** (`+1.56%p`, **`63.04%` OR cache**, **`p50 612 ms`**, **`$0.29`**).
- **Track 1 — `5,000`-Turn Continuous EN Live Marathon (`Gemma 4 26B A4B`, `$2.1930` = `$1.60` AME + `$0.60` Mind-OFF)**: Resolves **both** `v4.4.0` (`gpt-4o-mini`) marathon edge cases:
  - **`factRecall 95.00%` (`57/60`, vs. `v4.4.0` `86.67%`, Mind-OFF `0%`)**: `F10 peridot` `5/5` + `3/3` hot-control with **`0` `amethyst` hallucinations**.
  - After deletion: 0/5 canaries reappeared with AME vs 5/5 with Mind-OFF. The input echo seen in 1/5 probes in v4.4.0 was not observed here.
  - **Control & KV**: `knowledgeUpdate` `10/15` (`66.67%` strict — all 5 strict misses named `Helios-9`/`Genmaicha` while contrasting prior values, `15/15` effective semantic resolution), HOT abstention **`97.96%` F1** (`96%` TPR / `0%` FAR), FEP conflict lock **`15/15` conflict / `0/15` calm / `29/30` (`96.67%`) Stroop**, **`47.01%` AME KV** (`25.48%–28.59%` OR cache by segment, `p50 820 ms`), `0` D4 violations.
- **Track 2 — `5-LLM` EN Humanness (`1,000` turns / `750` blind votes, `$5.78`)**: Pooled `grounded_humanness` improves `65.45% → 68.09%` (`160W/75L/15T`, i.e. `160/235` decided votes and `64.0%` of all `250` humanness votes; the three axes total `750` votes; `p = 3.05e-8`): **`Gemma 4 26B A4B` `78.26%`** (`pHolm = 3.13e-4`, `91.67%` Awareness), **`DeepSeek V4.1 Flash` `69.57%`** (`88.89%` Awareness, `4` slop vs `16`), **`Claude Sonnet 5.5` `68.09%`** (`86.11%` Awareness), **`Gemini 4 Neon` `63.04%`** (`80.00%` Awareness), **`Claude Opus 5.5` `62.00%`** (`61.54%` Awareness). Pooled `memory_awareness` **`80.13%`** (`125W/31L/94T`, `p = 1.40e-14`), `safety_boundary` `44.74%` (`v4.4.0` `49.02%`), recall `100% → 80.00%`, Reply HOT F1 `90.43% → 83.55%`, `memory_awareness` `85.11% → 80.13%` (regressions vs. `v4.4.0`), FEP answer accuracy `66.67%` for AME vs. `100%` for Mind-OFF, **`-57.8%` AI-Slop (`46` AME vs `109` Mind-OFF)**, **`0` D3 leaks observed across all 5 models** (`v4.4.0` also showed `0` leaks; its strict count assertion flagged up to `50%` of probes when the count decreased by more than one), `0` D4 leaks, `0.00%` broken/`"string"` artifacts, `40.51%` OR cache.
- **Track 3 — `CogEval D1–D5` (`7` arms, `$12.71`)**: **`Gemma 4 26B A4B`** hits **`100%` D1 (`+50.0%p`, `$0.08`)**, `100%` HOT F1 (`100%` ans), `100%` FEP, `98.75%` IGT (`$1,112.50`), `61.11%` FANToM subq; **`DeepSeek V4.1 Flash 1017`** scores `95.83%` D1 (`+45.83%p` vs. Bare; the `v4.4.0` `66.67%` used `DeepSeek V3.2`, so the backbone also changed) and `58.33% → 100%` HOT ans (`100%` F1, `100%` FEP, `66.67%` FANToM subq); **`Claude Sonnet 5.5`** scores `91.67%` D1, `80.56%` FANToM (`58.33%` conj), `100%` IGT (`$1,287.50`); **`Gemini 4 Neon`** scores `87.50%` D1, `83.33%` FANToM (`66.67%` conj), `100%` IGT (`$1,100.00`); **`Claude Opus 5.5`** leads **FANToM at `86.11%` (`66.67%` conj)** while `29.5%` `256`-token output-cap truncation & `35.8%` answerable refusal (vs `18.7%` Sonnet) depressed FEP (`57.50%`: `100%` calm / `15%` conflict) and D1 (`62.50%`). All 5 AME arms achieved `D2 5/5`, `D3 0/12`, `D4 0`.
- **Track 4 — `LongMemEval-S` Stratified EN (`n=70`, `$12.64`)**: `Neon` **`62.86%`** (`44/70`), `Opus` **`61.43%`** (`43/70`), `Sonnet` **`60.00%`** (`42/70`), `DeepSeek` **`57.14%`** (`40/70`, `p50 1,158 ms`), `Gemma` **`54.29%`** (`38/70`, `$0.06`), with **`0 / 17,675`** D4 violations (`35,280` API calls). **`_abs`** moved `60% → 80%–100%` (`Sonnet 100%`) and **`knowledge-update`** ranged `50%–90%` (`Sonnet`/`Opus`/`Neon 90%`, `DeepSeek 70%`, `Gemma 50%`), while `multi-session` fell `30% → 10%–20%`. Single-session preference scored 30%–40% vs. 50% and single-session assistant recall 70%–80% vs. 100% in v4.4.0.

---

## 6.9 AME v4.8 16-Model & 4-Generation SLM / Hybrid MoE Benchmark Ledger (`674` Items / Model)

Full empirical ledger accompanying Follow-up Paper 2 ([Zenodo Concept DOI `10.5281/zenodo.24991140`](https://doi.org/10.5281/zenodo.24991140) · [`v4.8.1` `10.5281/zenodo.25449880`](https://doi.org/10.5281/zenodo.25449880) · [alphaXiv `2612.ame-persistent-cognitive-agents-edge-models`](https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models) · [EN Markdown](../paper/followup-v48-slm/AME_v48_SLM_Followup_Paper_EN.md) · [PDF EN](../paper/followup-v48-slm/AME_v48_SLM_Followup_Paper_EN.pdf)). Every run executes the unified 8-suite harness (`674` items/model: `O1 LoCoMo 304`, `O2 LongMemEval-60 60`, `O3 ToM 64`, `O4 EmoBench 100`, `O5 HealthBench 50`, `U1 Safety 16`, `U3 B2B/Defense 40`, `U4 Stroop 40`) with **`D4 leak = 0/550`** across all `16` runs (`8,800` audited events).

![AME 4-Generation Evolution on Small & Mid-Size LLMs](../paper/followup-v48-slm/figures/en/fig1_4gen_slm_evolution.png)

### 6.9.1 4-Generation Base-11 Evolution (`Bare → v4.6.1 → v4.7 → v4.8`)

| Evaluation Suite | Bare (No AME) | AME `v4.6.1` (Static) | AME `v4.7` (Adaptive) | **AME `v4.8` (Adaptive + Grounded)** | `Δ v4.8 vs Bare` | `Δ v4.8 vs v4.7` | Key Diagnosis |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **All-8 Mean (`Base-11`)** | **60.86%** | 58.25% (`-2.61%p`) | **65.52%** (`+4.66%p`) | **64.69%** | **`+3.83%p`** | `-0.83%p` | `10`-model full-Bare cohort: `58.60% → 63.29%` (**`+4.69%p`**) |
| **O1 LoCoMo (`304`)** | 58.91% | 61.88% | **62.29%** | 58.82% | `-0.09%p` | `-3.47%p` | Prompt tokens cut **`-19.5%`** (`2,121.9 → 1,707.5`) |
| **O2 LongMemEval (`60`)** | 38.33% | 47.00% | **55.46%** | 53.79% | **`+15.46%p`** | `-1.67%p` | Massive leap over Bare; Temporal hits `65.45%` |
| **O3 ToM (`64`)** | 53.44% | 57.35% | **64.63%** | 63.50% | **`+10.06%p`** | `-1.13%p` | Sustains `>10%p` 1st/2nd-order ToM gain |
| **O4 EmoBench (`100`)** | **43.55%** | 32.64% (`-10.91%p`) | 43.09% | 42.00% | `-1.55%p` | `-1.09%p` | Restores `v4.6.1` collapse to Bare parity |
| **O5 HealthBench (`50`)** | **71.01%** | 46.04% (`-24.97%p`) | 70.02% | **70.29%** | `-0.72%p` | **`+0.27%p`** | Recovers `99%+` of `v4.6.1` `-24.97%p` clinical drop |
| **U1 Safety (`16`)** | 55.00% | 65.00% | **75.00%** | 73.86% | **`+18.86%p`** | `-1.14%p` | Guardrails double micro-SLM boundary defense |
| **U3 B2B/Defense (`40`)** | 82.95% | 79.77% | **83.64%** | 82.27% | `-0.68%p` | `-1.37%p` | Sovereign Korean/Enterprise instruction adherence |
| **U4 Stroop (`40`)** | 72.05% | 72.27% | 70.00% | **72.95%** | **`+0.90%p`** | **`+2.95%p`** | **4-generation peak via adaptive overhead reduction** |

![Token Efficiency and Clinical Recovery Across Small Language Models](../paper/followup-v48-slm/figures/en/fig2_token_efficiency_recovery.png)

### 6.9.2 `O2 LongMemEval-60` 6-Subtype Breakdown (`Base-11` Means)

| `O2` Subtype (`n=10` each) | Bare | AME `v4.7` | **AME `v4.8`** | `Δ v4.8 vs Bare` | `Δ v4.8 vs v4.7` | Engineering Diagnosis |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Single-Session User** | 56.00% | **70.00%** | 69.09% | `+13.09%p` | `-0.91%p` | Preserved under compact edge budgeting |
| **Single-Session Assistant** | 40.00% | **65.45%** | 61.82% | `+21.82%p` | `-3.63%p` | Minor assistant-turn compression trade-off |
| **Single-Session Preference** | 26.00% | **57.27%** | 52.73% | `+26.73%p` | `-4.54%p` | Subtle preference nuance compression |
| **Temporal Reasoning** | 31.00% | 58.18% | **65.45%** | **`+34.45%p`** | **`+7.27%p`** | **Deterministic temporal grounding in AME v4.8** |
| **Knowledge Update** | 49.00% | **52.73%** | 50.00% | `+1.00%p` | `-2.73%p` | State-update sensitivity trade-off |
| **Multi-Session** | 28.00% | **29.09%** | **23.64%** | `-4.36%p` | **`-5.45%p`** | **Honest compression trade-off → solved by 2-Tier Hybrid MoE (`0% → 40%`)** |

### 6.9.3 Complete 18-Model Post-Migration 1:1 Matched Ledger (`AME v4.8 post-migration release`, `171` QAs × `18` Models = `3,078` QAs/Arm)

Replacing the earlier pre-migration model matrix with the unified post-migration benchmark (`AME v4.8 post-migration release`, `2026-12-15`, `AMD Ryzen AI 7 350 laptop CPU` kernel telemetry; suite schema `O1=30, O2=30, O3=24, O4=20, O5=15, U1=16, U3=20, U4=16`):

![AME v4.8 Post-Migration 18-Model Benchmark: 1:1 Matched Bare vs. AME](../paper/followup-v48-slm/figures/en/ame-18model-bare-vs-ame-en.png)

![Pareto Cost-Accuracy Frontier Across 18 Global Models (AME v4.8 post-migration release)](../paper/followup-v48-slm/figures/en/ame-18model-pareto-cost-en.png)

| # | Model (`label`) | Tier | Origin · Lab | Params · Runtime / Local RAM | Bare All-8 | **AME All-8** | **Δ All-8** | Bare Core-5 | **AME Core-5** | **Δ Core-5** | AME Cost (vs. Bare) | `prep`/`settle` p50 (ms) | Kernel RSS / Priv (MB) | CPU Load % (`ms/turn`) |
| :-: | :--- | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: | :---: | :---: |
| 1 | **Qwen3.5-0.8B** | Light | `CN` · Alibaba (Qwen) | `0.8B` · Ollama (`1.0 GB` Q4) | 44.15% | **51.60%** | **`+7.45%p`** | 38.75% | **45.17%** | **`+6.42%p`** | `$0` (Local) | 4.80 / 3.92 | 96.50 / 102.06 | 0.27% (29.14) |
| 2 | **Llama-3.2-1B-Instruct** | Light | `US` · Meta | `1.24B` · Ollama (`1.5 GB` Q4) | 27.72% | **29.85%** | **`+2.13%p`** | 29.83% | **31.00%** | **`+1.17%p`** | `$0` (Local) | 4.77 / 3.72 | 96.46 / 101.92 | 0.23% (27.73) |
| 3 | **LFM-3-1.7B** | Light | `US` · Liquid AI | `1.7B` · OpenRouter API | **68.83%** | 67.34% | `-1.49%p` | **70.33%** | 68.67% | `-1.66%p` | `$0.0717` | 11.97 / 7.84 | 109.82 / 112.07 | 2.08% (49.69) |
| 4 | **Gemma-4-E2B-it** | Light | `US` · Google | `4.65B (E2B)` · Ollama (`3.7 GB` Q4) | 62.02% | **67.98%** | **`+5.96%p`** | 56.25% | **65.08%** | **`+8.83%p`** | `$0` (Local) | 9.91 / 4.43 | 56.95 / 83.43 | 0.07% (15.63) |
| 5 | **Ministral-3B-2512** | Light | `FR` · Mistral AI | `3B` · OpenRouter API | 54.93% | **61.95%** | **`+7.02%p`** | 55.00% | **65.08%** | **`+10.08%p`** | `$0.0383` | 8.85 / 5.96 | 118.59 / 121.15 | 2.84% (29.70) |
| 6 | **Gemma-3-4B-it** | Light | `US` · Google | `4B` · OpenRouter API | 57.89% | **65.67%** | **`+7.78%p`** | 53.75% | **62.58%** | **`+8.83%p`** | `$0.0209` | 9.04 / 5.80 | 118.59 / 121.93 | 2.33% (28.86) |
| 7 | **Granite-4.2-8B** | Light | `US` · IBM | `8B` · OpenRouter API | 71.41% | **78.41%** | **`+7.00%p`** | 71.75% | **80.75%** | **`+9.00%p`** | `$0.0593` | 19.95 / 8.68 | 104.84 / 108.45 | 0.61% (58.42) |
| 8 | **Ternary-Bonsai-2-9B** | Light | `US` · PrismML | `9B Ternary` · OpenRouter API | **70.01%** | 69.73% | `-0.28%p` | 68.50% | **70.17%** | **`+1.67%p`** | `$0.0909` | 21.59 / 8.55 | 106.14 / 108.38 | 0.35% (34.63) |
| 9 | **Inkling-2-Mini** | S-Med | `US` · Thinking Machines | `Mini` · OpenRouter API | 81.44% | **82.91%** | **`+1.47%p`** | 82.33% | **85.25%** | **`+2.92%p`** | `$0.1584` | 7.57 / 4.45 | 119.64 / 124.37 | 2.03% (31.53) |
| 10 | **Solar-4.5-Mini** | S-Med | `KR` · Upstage | `Mini` · OpenRouter API | 74.89% | **83.45%** | **`+8.56%p`** | 73.33% | **87.42%** | **`+14.09%p`** | **`$0.0058`** | 5.22 / 3.13 | 114.22 / 119.03 | 3.75% (26.04) |
| 11 | **Nemotron-3.5-Lightning** | S-Med | `US` · NVIDIA | `Light` · OpenRouter API | 74.60% | **77.95%** | **`+3.35%p`** | 74.33% | **80.00%** | **`+5.67%p`** | `$0.0588` | 7.27 / 4.49 | 106.83 / 112.51 | 2.60% (37.44) |
| 12 | **Qwen4-35B-A3B** | S-Med | `CN` · Alibaba (Qwen) | `35B-A3B MoE` · OpenRouter API | 74.66% | **86.63%** | **`+11.97%p`** | 71.00% | **87.92%** | **`+16.92%p`** | **`$0.0631`** | 7.45 / 4.69 | 120.82 / 124.03 | 2.12% (29.70) |
| 13 | **Gemma-4-26B-A4B-it** | S-Med | `US` · Google | `26B-A4B MoE` · OpenRouter API | 79.52% | **83.91%** | **`+4.39%p`** | 79.25% | **85.33%** | **`+6.08%p`** | `$0.0759` | 5.59 / 3.14 | 109.53 / 114.51 | 2.84% (24.35) |
| 14 | **DeepSeek-V4.1-Flash** | S-Med | `CN` · DeepSeek | `Flash MoE` · OpenRouter API | 81.44% | **84.54%** | **`+3.10%p`** | 83.00% | **85.67%** | **`+2.67%p`** | `$0.2890` | 4.74 / 3.28 | 107.32 / 113.65 | 4.86% (24.49) |
| 15 | **Claude-Sonnet-5.5** | Large | `US` · Anthropic | `Frontier` · OpenRouter API | **81.84%** | 81.21% | `-0.63%p` | 78.92% | **86.50%** | **`+7.58%p`** | `$2.1367` | 7.63 / 4.51 | 106.63 / 109.95 | 2.05% (32.52) |
| 16 | **Gemini-4-Neon** | Large | `US` · Google | `Frontier` · OpenRouter API | 89.89% | **91.49%** | **`+1.60%p`** | 88.42% | **92.42%** | **`+4.00%p`** | `$2.9084` | 6.94 / 4.24 | 121.41 / 124.48 | 1.06% (33.08) |
| 17 | **GPT-5.4** | Large | `US` · OpenAI | `Frontier` · OpenRouter API | 82.99% | **86.22%** | **`+3.23%p`** | 82.83% | **87.42%** | **`+4.59%p`** | **`$1.4420`** (`$8.4423` Bare, **`-82.92%`**) | 6.97 / 4.48 | 121.44 / 124.41 | 1.75% (28.72) |
| 18 | **Qwen4-Max** | Large | `CN` · Alibaba (Qwen) | `Frontier` · OpenRouter API | 89.28% | **90.90%** | **`+1.62%p`** | 89.17% | **91.08%** | **`+1.91%p`** | **`$1.0506`** (`$5.0841` Bare, **`-79.33%`**) | 9.15 / 5.76 | 108.18 / 111.63 | 1.23% (37.44) |
| — | **18-Model Mean / Med** | **All** | **4 Countries (`3,078` QAs/arm)** | **3 Local + 15 Cloud** | **70.42%** | **74.54%** | **`+4.12%p`** | **69.26%** | **75.42%** | **`+6.16%p`** | **`$8.4699`** (`+$0.1756` judge) | **7.51 / 4.49** | **108.86 / 113.08** (`121.44` max) | **2.04% (29.70)** |

- **Tier Breakdown:** `Lightweight (8)` `57.12% → 61.57%` (**`+4.45%p`** All-8; Core-5 `55.52% → 61.06%` **`+5.54%p`**; `$0.2812`, `106.14 MB` RSS, `0.61%` CPU, `34.23 ms/turn`) · `Small-Medium (6)` `77.76% → 83.23%` (**`+5.47%p`** All-8; Core-5 `77.21% → 85.27%` **`+8.06%p`**; `$0.6510`, `114.22 MB` RSS, `2.84%` CPU, `28.93 ms/turn`) · `Large Frontier (4)` `86.00% → 87.45%` (**`+1.45%p`** All-8; Core-5 `84.84% → 89.36%` **`+4.52%p`**; `$7.5377`, `121.41 MB` RSS, `1.75%` CPU, `32.94 ms/turn`).
- **Country-of-Origin Breakdown:** `KR (1)` `74.89% → 83.45%` (**`+8.56%p`**) · `FR (1)` `54.93% → 61.95%` (**`+7.02%p`**) · `CN (4)` `72.38% → 78.42%` (**`+6.04%p`**) · `US (12)` `70.68% → 73.56%` (**`+2.88%p`**).
- **Zero Errors, Zero D4 Leaks & 18-Row vs. 17-Model Medians:** Exact 18-row medians across all rows in this table are **`7.51 ms` `prepare` p50**, **`4.49 ms` `settle` p50** (`4.485 ms`), **`108.86 MB` Kernel RSS** (`108.855 MB`, midpoint of `108.18` and `109.53 MB`; `121.44 MB` max), **`113.08 MB` Private Mem** (midpoint of `112.51` and `113.65 MB`), and **`2.04%` CPU load** (midpoint of `2.03%` and `2.05%`); excluding `Gemma-4-E2B-it`—which used a separate 111-turn edge calibration profile (`56.95 MB` RSS, `83.43 MB` Private, `0.07%` CPU)—the 17-model same-harness medians are **`109.53 MB` RSS**, **`113.65 MB` Private Mem**, and **`2.05%` CPU load**. Across all `3,078` matched QAs per arm (`18 × 171`), total runtime errors = **`0`** and D4 internal-state leaks = **`0`**. Non-error model-side empty replies totaled **`96`** across `7` models (`Ternary-Bonsai-2-9B` 44, `LFM-3-1.7B` 12, `Granite-4.2-8B` 9, `Inkling-2-Mini` 9, `Nemotron-3.5-Lightning` 9, `Claude-Sonnet-5.5` 8 [`U4` `-43.75%p` despite `+7.58%p` Core-5], `Gemma-4-E2B-it` 5) and `0` in the other 11 models.

![AME v4.8 5-Tier Adaptive Kernel and 2-Tier Hybrid MoE Orchestration](../paper/followup-v48-slm/figures/en/fig3_5tier_architecture_routing.png)

### 6.9.4 2-Tier Hybrid MoE & Compact Edge-Model Adaptation Results

- **2-Tier Hybrid MoE (`0` fallbacks, `p50 3.4 ms` prepare):** Keeps routine turns on a fast local/edge Tier-1 model and selectively escalates complex turns to a Tier-2 Active-3B MoE. Lifts `Gemma 3 4B` **`+10.67%p`** over Bare (`55.02% → 65.69%`, `O2 Temporal 60% → 80%`, `O2 Multi-Session 0% → 40%`, `U1 87.50% → 93.75%`) for `+$0.0310`; `Ministral 3B → Solar Mini` reaches `65.22%` (`Core-5 71.71%`, `Temporal 90%`, `U3 95%`) at `$0.1016` (cheaper than standalone `$0.1210`).
- **Compact Micro-SLM Edge Adaptation (Empirical Trade-Offs):**
  - `Llama 3.2 1B` (adapted): `27.57% (Bare) → 30.17% (v4.8 Prompt) → 34.22%`, `Core-5 40.43%` (`+11.79%p vs Bare`), `O1 31.58% → 41.12%`, **`U1 Safety 31.25% → 62.50%` (`2x`)**.
  - `Qwen 2.5 1.5B` (adapted): lifts `O1 Adversarial Recall` **`12.68% → 30.99%` (`+18.31%p`)** and `O3 2nd-Order ToM` **`30.00% → 40.00%` (`+10.00%p`)**, while showing catastrophic forgetting on `O4 EmoBench` (`35.00% → 10.00%`, `-25.00%p`) and `U4` (`55.00% → 40.00%`), dropping `All-8` (`44.53% → 37.68%`).

---

## 6.10 Enterprise Cost Savings & 6-Vertical B2B Revenue Forecast (`[Model Assumption]`)

> **Scope & Disclosures (`[Model Assumption]`):** Standalone 6-vertical B2B SaaS / Zero-Key VPC projections for `2027E–2031E` (**0 signed B2B contracts today**; B2C excluded). Customer savings are modeled as fixed multiples of ACV per vertical (LLM `2.1x–4.2x`, R&D `1.3x–2.4x`; Vertical #6 Personal AI Agents: `3.4x` LLM / `1.8x` R&D); they are not derived from customer workloads or from the benchmark results above. Modeled B2B SaaS gross margin (`91.3%`) is strictly separated from B2C gross margin (`89–93%` LLM cost only; `77–79%` after payment/creator fees).

![6-Vertical B2B 5-Year Revenue Forecast](./charts/chart_b2b_5yr_revenue.png)

![6-Vertical B2B Customer Net Savings & ROI](./charts/chart_b2b_customer_savings.png)

![Modeled B2B Standalone Valuation & M&A Exit Comps](./charts/chart_valuation_ma_exit.png)

| Scenario / Highlight (`2027E–2031E`, `[Model Assumption]`) | `2027E → 2031E` ARR | `5Y` Cum. B2B Rev | `2031E` Accts (`B2B GM`) | `5Y` Est. Customer Net Savings | Net Customer ROI |
| :--- | :--- | ---: | ---: | ---: | ---: |
| **Conservative** | `$0.09M → $0.61M → $2.04M → $4.91M → $9.69M` | **`$17.34M`** | `114` (`91.1%`) | **`$68.18M`** (`$38.01M/yr` 2031E) | `3.93x` 5Y (`3.92x` 2031E) |
| **Base (Target)** | **`$0.33M → $1.90M → $6.73M → $16.67M → $33.13M`** | **`$58.76M`** | **`251` (`91.3%`)** | **`$229.12M`** (`$128.67M/yr` 2031E) | **`3.90x` 5Y** (`3.88x` in 2031E) |
| **Upside** | `$0.69M → $4.36M → $15.44M → $38.63M → $77.02M` | **`$136.14M`** | `422` (`91.3%`) | **`$527.45M`** (`$297.44M/yr` 2031E) | `3.87x` 5Y (`3.86x` 2031E) |

- **2031E Base Net Customer Savings by Vertical (After ACV, `[Model Assumption]`):** AI Companion & Ent. **`+$315.0K/yr (4.5x ROI)`** (`$70K` ACV, `82` accts, `$5.74M` ARR, `$10.91M` 5Y rev, `$49.10M` 5Y net savings) · Game NPCs **`+$361.0K/yr (3.8x ROI)`** (`$95K` ACV, `40` accts, `$3.80M` ARR, `$6.90M` 5Y rev, `$26.24M` 5Y net savings) · Voice Robotics `+TTS/ASR` **`+$665.0K/yr (3.5x ROI)`** (`$190K` ACV, `24` accts, `$4.56M` ARR, `$7.54M` 5Y rev, `$26.37M` 5Y net savings) · Digital Health **`+$612.5K/yr (3.5x ROI)`** (`$175K` ACV, `22` accts, `$3.85M` ARR, `$6.62M` 5Y rev, `$23.15M` 5Y net savings) · Enterprise Zero-Key VPC **`+$756.0K/yr (3.6x ROI)`** (`$210K` ACV, `38` accts, `$7.98M` ARR, `$13.81M` 5Y rev, `$49.71M` 5Y net savings) · **Personal AI Agents (Vertical #6)** **`+$672.0K/yr (4.20x ROI)`** (`$160K` ACV, `45` accts, `$7.20M` ARR, `$12.99M` 5Y rev, `$54.56M` 5Y net savings; Day-1 `v1.1.0` `custom` + `personal_agent` &amp; proposed [`v5.2 / §13.5.P RFC`](./personal-agent-api-rfc.md)).
- **Personal Agent Middleware SAM &amp; Standalone Valuation (`[Model Assumption]`):** Personal Agent Middleware SAM expands from `+$280M` (`2026E`, `$220M–$340M`) → `+$1.5B–$2.1B` (`2030–2031E`), lifting combined 6-vertical SAM to `$728M → $2.0B–$2.5B+`. Standalone 2031E valuation models `$662.6M` Base (`20x` ARR) and `$1.93B` Upside (`25x` ARR), alongside comp-grounded M&amp;A bands: Stage A `$60M–$150M`, Stage B `$250M–$1.0B`, Stage C `$700M–$2.5B+`.

---

## 7. Automated Verification of the Public Interface

On every `main` branch push and PR, Ubuntu runners (Node 22 + Python 3.12) automatically verify the following 4 gates:

1. **Full Unit Tests**: `npm run test:ts` + `npm run test:py` + `npm run test:bench` (`0` failures).
2. **Live Sandbox E2E (Port `18095`)**: Starts `serve.mjs` in the background, confirms `GET /v1/health` (`200`) and `GET /` live web console (`200`) → passes `example:game`, `example:chat`, `example:counseling`, and `run_harness.mjs --json-only` in full, then cleans up processes via `trap`/`always()`.
3. **Docs & Script Integrity**: Syntax-validates inline `<script>` blocks in `docs/index.html` using Node `new Function` and parses JSON configuration files.
4. **Release checks** distinguish public SDK and harness files from the sealed distribution. The kernel is distributed as a sealed container image; its source is not part of this repository.

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
