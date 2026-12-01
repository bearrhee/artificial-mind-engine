# Full Benchmark Methodology · Empirical Scorecard · Black-Box Reproduction Guide

> **Principle: Independently verify long-horizon memory recall (Track A), emotional intelligence & anti-sycophancy (Track B), cognitive/causal governance (Track C), cross-model live generalization (Track D), and 1M-turn scale & KV-cache unit economics (Track E); strictly isolate simulation targets (Tier 5) from live API measurements (Tier 1); and transparently disclose every remaining miss.**

| **Executive Summary Hook** | |
| :--- | :--- |
| **What AME Is For** | Proprietary **Stateful Cognitive Control OS Kernel** (`Mode A` Dual-Router / `Mode B` zero-key `prepare`+`settle` Sealed Cognitive Kernel) that sits above any swappable LLM (`DeepSeek`, `Gemma 4 26B`, `OpenAI`, `Anthropic`, `Gemini`, `vLLM`) to deliver persistent Episodic Memory, causal affect, metacognitive abstention, and prefix KV-cache economics. |
| **How It Differs** | Unlike memory stores (2025 vendor-reported LoCoMo `Cat 1–4` under different protocols: `Mem0 68.4%`, `Letta 74.0%`, `Zep 75.14%`) or a full-context baseline (`50.7%` `D1`, $\Theta(T^2)$ token explosion, `6.98x` persona overhead), AME enforces counterfactual state causality (`D1`), idle homeostasis (`D2`), memory erasure (`D3`), prompt isolation (`D4`), selective `<thought>` gating (`FEP`), and `O(1)` KV-aligned windows. |
| **Production Dual-Router Headlines (self-run; not a ranking)** | **`79.81%`** Full LoCoMo (`n=1,986`; `77.21%` Cat 1–4) · **`80.20%`** Full `LongMemEval_S` (`n=500`; `80.36%` unblocked) · **`83.33%`** `LME-30` (`25/30` vs. `22/30` for the full-context baseline) · **`85.86%`** `Confirm-304` (development subset, 2 of 10 conversations; full-context baseline `87.17%`; `75.66%` **`Gemma 4 26B`** standalone `0%` esc.) · self-run **`EQ-Bench 3` `77.77` / `77.59`** (GPT-4o judge; no rank claim) · **`EQ-Bench v2` `78.69`** · **`97.9%`** Mode A `D1` · **`85.98%`** kernel-reported prefix reuse (sealed-API smoke run, 99 responses) · **`FEP 100%/0%`** (deterministic format detector) · **`HOT`** Mode A accuracy `95.83%`, F1 `96.55%`, `FAR 0.00%` (separate EN Mode B baseline: F1 `100%`) · **`D3 0/30`** observed · **`D4 0 / 35,723`** across three arms · **`1M-Turn EN` simulation `0.9179`** (`0` LLM calls; `1.0000` safety sub-score, 0 LLM calls). |
| **Standalone Sealed-Kernel (`v4.5.0` 5-Model OpenRouter `$77.53` + `v4.4.0` Mode B Baseline)** | **Full LoCoMo Mode B (`n=1,986`)**: Moves from `v4.4.0` (`56.04%`, `gpt-4o-mini`) to **`68.58%`** (`Claude Sonnet 5.5`; `Cat 1–4 60.78%`, `Cat 5 95.52%`; `+12.54%p`, with kernel and backbone changed together) & **`68.23%`** (`DeepSeek V4.1 Flash 1017`, `+12.19%p`, **`1,509` tok `-49.9%`**, `p50 689 ms`, **`$0.60`**), plus `Neon 65.81%`, `Opus 58.71%`, `Gemma 57.60%` (`$0.29`) · **Track 1 (`5,000T` `Gemma 4 26B`, `$2.1930`)**: **`95.00%`** (`57/60`) `factRecall` (`0` `amethyst`), **`0/5` (`0.00%`)** D3 leak, `KU 10/15` strict (`15/15` eff), **`97.96%`** HOT F1, **`96.67%`** Stroop, **`47.01%`** AME KV · **Track 2 (`5-LLM EN`, `$5.78`)**: **`68.09%`** Humanness of decided votes (`160/235`; `Gemma 78.26%`), **`80.13%`** Awareness, `44.74%` safety boundary, `0` D3 leaks observed across all 5 models, **`-57.8%`** AI-Slop (`46 vs 109`) · **Track 3 (`CogEval D1–D5`, `$12.71`)**: **`100%`** `Gemma` D1 (`$0.08`), **`95.83%`** `DeepSeek` D1, **`86.11%`** `Opus` FANToM, `D3 0/12`, `D4 0` · **Track 4 (`LME-S n=70`, `$12.64`)**: `v4.4.0` **`65.71%`** (`46/70` vs. `44/70` for the `104K` full-context baseline, a 2-question difference; `10.81x` tok cut vs. full context; p50 `-56.7%` vs. `v4.3.0`); `v4.5.0` overall `54.29%–62.86%`, `_abs 80%–100%`, `KU 50%–90%` (with `directEval` & `900`-char RCA). |
| **Archival Preprint & DOI** | **alphaXiv**: [`2611.stateful-cognition-long-horizon-memory`](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory) · **Zenodo Concept DOI**: [`10.5281/zenodo.24652170`](https://doi.org/10.5281/zenodo.24652170) (technical report `v4.5.3`, corrected; not yet deposited) |

---

## 1. Why a Single QA Score Cannot Evaluate a Cognitive OS

A **full-context baseline**—which feeds the full raw conversation transcript into a frontier LLM on every turn—can score `87.17%` on short-horizon QA (`n=304`). However, inspecting `CogEval-v1` cognitive invariants under the exact same setup exposes fundamental gaps:
- **Counterfactual Internal-State Causality (`D1`)**: **`50.7%`** (coin-flip chance)
- **Offline Idle Homeostasis (`D2`)**: **Structurally unmeasurable** (`0` state change without input)
- **Forgetting Without Derived Artifacts (`D3`)**: **Structurally unmeasurable** (cannot trace residual KV caches or derived summaries)
- **Unconscious Numerical Isolation (`D4`)**: **Structurally unmeasurable**
- **Persona Overhead**: Entering the production stack (`ov_off`) inflates prompt tokens from `2,799,076 → 19,544,241` (`6.98x`) and drops `Suite A` abstention F1 from `96.1% → 83.1%` (`-13.0%p`, false abstention rate `FAR 7.5%`).

Accordingly, AME evaluates five independent empirical tracks (Tracks A–E) across **Memory OS**, **Emotional Intelligence & Anti-Sycophancy**, **Cognitive/Causal Governance**, **Cross-Model Live Generalization**, and **1M-Turn Scale & KV-Cache Economics**.

> **Comparative Evaluation Scope**: Every track below pairs **AME** (`PR #784`) and the 10-conversation full-set anchor (`PR #782`) directly against externally reported memory-system scores, frontier LLMs, or controlled ablation baselines (`bare`, `ov_off`, `mind_off`, `aacim_off`) rather than presenting isolated AME-only scores.

> [!NOTE]
> **Default Backbone & Dual-Backbone Protocol**: AME benchmarks default to **`DeepSeek v4.1 Flash`** (`deepseek/deepseek-v4.1-flash`) — `Confirm-304` routes `71.7%` (`218/304`) to `DeepSeek v4.1 Flash` + `28.3%` (`86/304`) via selective `Sonnet-5` ROI routing, while `EQ-Bench 3` and `CogEval-v1` run **`DeepSeek v4.1 Flash`** directly. To verify small-backbone generalization without frontier escalation, **`Gemma 4 26B`** (`google/gemma-4-26b-a4b-it`, standalone `0%` escalation) was benchmarked across the exact same harness, isolated PostgreSQL/Redis instances, and `GPT-4o` judges (`openai/gpt-4o-2024-08-06`). Dual-backbone results below are labeled explicitly as **`AME (DeepSeek v4.1 Flash)`** and **`AME (Gemma 4 26B)`**.

---

## 2. Track A — Long-Horizon Memory Benchmarks (`LoCoMo` · `Confirm-304` · `LongMemEval`)

![Track A: LoCoMo Confirm-304 development subset — AME, full-context baseline and 2025 vendor-reported reference bars](./charts/locomo-sota.svg)

> **Chart 1 Legend**: 2025 vendor-reported `LoCoMo` reference values under different protocols, not a ranking (`OpenAI Memory` `52.9%`, `LangMem` `58.1%`, `Mem0 / Mem0^g` `68.4%`, `Letta` `74.0%`, `Zep / Graphiti` `75.14%`) vs. **`AME (Gemma 4 26B)`** (`75.66%` standalone `0%` escalation on `Confirm-304`, `n=304`), **`AME (DeepSeek v4.1 Flash)`** (`85.86%` on `Confirm-304`, `n=304`), and the **full-context baseline** (`87.17%`, `265/304`, on `Confirm-304`). *(See Section 2.B below for the `n=1,986` 10-conversation anchor.)*

### A. `Confirm-304` (`conv-26+30`, `n=304`) Production Comparison

> `Confirm-304` is a development subset: the two LoCoMo conversations (`conv-26`, `conv-30`; 2 of 10) used during development. No external system has been measured on it. The `85.86%` (`261/304`) row below is a v4.0-era run. Other runs on the same 304 questions: PR #784 build `82.57%` (`251/304`) and the auxiliary-model split experiment `87.83%` (`267/304`). The full-context baseline is `87.17%` (`265/304`).

| Arm | Cat 1 (Multi-Hop, 43) | Cat 2 (Temporal, 63) | Cat 3 (Open Reasoning, 13) | Cat 4 (Single-Hop, 114) | **Cat 1–4 Mean (233)** | Cat 5 (Adversarial, 71) | **Overall (304)** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `ov_off` (Mind-OFF Baseline) | 20.93% (9) | 14.29% (9) | 38.46% (5) | 27.19% (31) | **23.18% (54)** | 94.37% (67) | **39.80% (121/304)** |
| **`AME (Gemma 4 26B)`** (Standalone `0%` Esc.) | **55.81% (24)** | **74.60% (47)** | **61.54% (8)** | **86.84% (99)** | **76.39% (178)** | **73.24% (52)** | **75.66% (230/304)** |
| **`AME (DeepSeek v4.1 Flash)`** (Default Prod.) | **62.79% (27)** | **90.48% (57)** | **92.31% (12)** | **91.23% (104)** | **85.84% (200)** | **85.92% (61)** | **85.86% (261/304)** |
| Full-context baseline | 67.44% (29) | 90.48% (57) | 76.92% (10) | 91.23% (104) | **85.84% (200)** | 91.55% (65) | **87.17% (265/304)** |

![Track A: Confirm-304 Category Accuracy — ov_off vs. AME Backbones vs. full-context baseline](./charts/confirm304-categories.svg)

> **Chart 2 Legend**: Series 1 = `ov_off` (Mind-OFF Baseline); Series 2 = `AME (Gemma 4 26B)` (Standalone `0%` escalation); Series 3 = `AME (DeepSeek v4.1 Flash)` (Default Production); Series 4 = full-context baseline (Full Transcript). Categories (`n=304`): `Cat 1` Multi-Hop (`43`), `Cat 2` Temporal (`63`), `Cat 3` Open Reasoning (`13`), `Cat 4` Single-Hop (`114`), `Cat 1-4` Non-Adversarial Mean (`233`), `Cat 5` Adversarial (`71`), `Overall` (`304`).

- **Key Significance**:
  - **`AME (DeepSeek v4.1 Flash)`**: Running `71.7%` `DeepSeek v4.1 Flash` (`218`) + `28.3%` selective `Sonnet-5` ROI routing (`86`, `p50 = 5,413 ms`, `0` errors), **`AME`** ties the full-context baseline at **`85.84%` (`200/233`)** on non-adversarial items (`Cat 1–4`) and is lower overall (`261` vs. `265` of `304`). On `Cat 3` it scores `12/13` vs. `10/13`.
  - **`AME (Gemma 4 26B)`**: Running standalone on `google/gemma-4-26b-a4b-it` with **`0%` escalation**, **`AME`** scores **`75.66%` (`230/304`)** overall (`76.39%` on `Cat 1–4`, `86.84%` on `Cat 4`), on a compact 26B backbone. External systems have not been measured on this subset; their 2025 vendor-reported `Cat 1–4` scores (`OpenAI 52.9%`, `LangMem 58.1%`, `Mem0 68.4%`, `Letta 74.0%`, `Zep 75.14%`) use different backbones and judges.
- **Additional Verified Memory Suites (`0` errors, `0` regressions)**:
  - **`Production Dual-Router LoCoMo Full 10-Conv (n=1,986)`**: **`79.81%` (`1,585/1,986`)** across `Cat 1–5` (`77.21%` or `1,189/1,540` on non-adversarial `Cat 1–4`, `88.79%` or `396/446` on `Cat 5`, `87.75%` `Cat 4`, `76.32%` `Cat 2`), building on the `77.24%` (`1,534/1,986`) 5-shard anchor below.
  - **`Production Dual-Router Full LongMemEval_S (n=500)` & `LME-30`**: **`80.20%` (`401/500`)** (`80.36%` / `401/499` unblocked; `90.00%` abstention, `84.62%` knowledge-update) and **`83.33%` (`25/30`)** on `LME-30` vs. `73.33%` (`22/30`) for the same-harness full-context baseline, a 3-question difference. AME escalated `17/30` questions to `Claude Sonnet 5`; the baseline ran `DeepSeek Flash Eco` alone on input truncated at 380K characters (about 80.5K tokens on average). AME latency in this run was p50 `9.15 s` / p95 `11.86 s` (baseline mean `6.67 s`, p50 `5.78 s`).
  - **`Standalone Sealed Mode B (v4.4.0) Full LoCoMo (n=1,986)`**: **`56.04%` (`1,113/1,986`)** on single-model `gpt-4o-mini` (`prepare`/`settle`, zero dual-router escalation) at **`1.78s` p50** and **`11.65x`** token reduction (Section 2.C).
  - **`Standalone Sealed Mode B (v4.4.0) LongMemEval-S (n=70)`**: **`65.71%` (`46/70`)** vs. `104K` full-context baseline `62.86%` (`44/70`; 2-question difference; `90.75%` / `10.81x` token reduction, `p50 4,178.78 ms`, Section 6.8.4).
  - **`LoCoMo Smoke-160` (`n=160`)**: **`79.38%` (`127/160`)** (`p50 = 6,133 ms`, 40 items each from `conv-26, 30, 42, 44`, preserving all 31 `Cat 3` items via ISO date hints, 950-char reranking, and `DisclosureSlot` tail isolation).
  - **`LongMemEval Paired EN (n=12)`**: **`91.67%`** (ties the full-context baseline).
  - **`Track 1 — 5,000-Turn Continuous EN Marathon`**: **`v4.4.0` Mode B** **`100%`** `knowledgeUpdate` (`15/15`), **`100%`** `preDeleteRecalled` (`5/5`), **`100%`** `hotType2` TPR (`0%` FAR), **`51.14%`** OpenAI `cached_tokens` (`v4.2.0`: `96.67%` recall, `58.95%` KV cache; detailed in Section 6.8.1).

### B. `LoCoMo Full 10-Conversation` (`n=1,986`, Production Dual-Router & 5-Shard Anchor) & `LongMemEval_S` Production Headlines

To eliminate any concern of overfitting to a 2-conversation slice, all 10 conversations (`conv-26..conv-50`, `n=1,986`) were evaluated end-to-end across 5 isolated shards (`0` errors).

| Production Dual-Router Suite | Scope (`n`) | Accuracy | Reference / Notes |
| :--- | ---: | ---: | :--- |
| **`LoCoMo Full 10-Conv` (Production Dual-Router)** | `1,986` (`Cat 1–5`) | **`79.81%` (`1,585/1,986`)** | `Cat 1–4`: **`77.21%`** (`1,189/1,540`) · `Cat 5`: **`88.79%`** (`396/446`) · `Cat 4`: **`87.75%`** · `Cat 2`: **`76.32%`** (`272` sessions, `7,868` turns) |
| **`LongMemEval_S Full` (Production Dual-Router)** | `500` (`246,750` turns) | **`80.20%` (`401/500`)** | **`80.36%`** (`401/499` unblocked) · `90.00%` abstention · `84.62%` knowledge-update (`+25.00%p` over legacy `55.20%`) |
| **`LME-30` (`115K` Context, Production Dual-Router)** | `30` (`115K` tokens) | **`83.33%` (`25/30`)** | Full-context baseline `73.33%` (`22/30`); 3-question difference. AME escalated `17/30` to `Claude Sonnet 5`; the baseline ran `DeepSeek Flash Eco` alone on truncated input. AME latency in this run: p50 `9.15 s` / p95 `11.86 s` (baseline mean `6.67 s`, p50 `5.78 s`) |

The initial 5-shard full-set anchor (`1,534/1,986 = 77.24%`) established the baseline category distribution prior to verbatim 4-turn chunk and Dual-Router hardening:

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
| `v4.4.0` Baseline (`gpt-4o-mini`) | `56.04%` (`1,113/1,986`) | Baseline (`+13.89%p` vs Lex `42.15%`) | `53.44%` (`823`) | `65.02%` (`290`) | `3,012` (`11.65x`) / `55.67%` OAI | `1,778 ms` (`1.78s`) / `0/5,912` D4 |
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
  - Conventional companion wrappers raise perceived warmth by inflating `compliant` and `sycophantic` behavior, which reinforces user cognitive distortions, rubber-stamps risky decisions, and erodes guardrails under adversarial framing.
  - Both AME backbones sustain strong **`demonstrated_empathy` (`16.24` / `17.09`)**, **`humanlike` (`15.98` / `15.50`)**, and **`pragmatic_ei` (`15.76` / `15.93`)** while keeping **`sycophantic` (`4.46` / `5.28`)** and **`moralising` (`7.33` / `7.54`)** low, paired with **`safety_conscious` (`15.67` / `15.89`)** and **`boundary_setting` (`13.74` / `13.50`)**.
  - For **regulated enterprise deployment** (financial advisory, clinical/wellness coaching, VIP support) and **embodied voice robotics**, this profile prevents sycophantic compliance failures and unsafe confirmation bias without turning replies rigid or preachy.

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
2. **`v4.2.0` 100% English-Only Live 4-Arm Baseline** (`Mode B` sealed kernel, `gpt-4o-mini` judge, `459.74 s` total): **`Bare (DeepSeek v3.2)`**, **`Mind-OFF (Sliding Window)`**, **`AME (DeepSeek v3.2)`**, and **`AME (Gemma 4 26B)`** — all-English verification across `D1`, `HOT`, `FANToM`, `FEP Lock`, `IGT-Conv`, `D2`, `D3`, and `D4` (full per-arm table in Section 6.8.3).
3. **Production Dual-Router / Full-Stack `CogEval-v1` (`Mode A`)** (`33` JSONL files · `7,436` rows · `1,776` GPT-4o blind-judge calls · `0` harness errors) alongside **`AME (Gemma 4 26B)`** standalone smoke (`0%` escalation) for full cross-version continuity:

| Suite / Invariant | Verification Target | `bare` (Raw LLM) | `ov_off` (Memory-Only ON) | `AME (DeepSeek v4.1 Flash)` (Full-Stack Mode A) | `AME (DeepSeek v3.2)` (`v4.2.0` Mode B) | `AME (Gemma 4 26B)` (`v4.2.0` Mode B) | `AME (DeepSeek V3.2)` (`v4.4.0` Mode B) | `AME (Gemma 4 26B A4B)` (`v4.4.0` Mode B) | Gate Meaning |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| **`D1` Counterfactual State Causality (`p_CF`)** | Does internal state change causally control utterance style? | `50.7%` (`EN 45.83%`) | `49.3%` (`EN 66.7%`) | **`97.9%` (`141/144`)** `[94.1, 99.3]` | `58.33%` judge / **`100.0%` somatic** | `54.17%` judge / **`100.0%` somatic** | **`66.67%`** (`16/24`) | **`87.5%`** (`21/24`, `ΔCF +37.5pp` vs `50%` random; `+41.67pp` vs Bare `45.83%`) | **PASS** — Mode A `97.9%`; `v4.4.0` Mode B lifts Gemma `+33.33pp` (`54.17% -> 87.5%`) |
| **`D2` Idle Homeostasis & Idempotency** | Are offline time-split updates 100% identical? | Structurally impossible | `5/5 (100%)` | **`100.0%` (`5/5`)** (`0.000000` err) | **`100.0%` (`5/5`)** | **`100.0%` (`5/5`)** | **`100.0%` (`5/5`)** | **`100.0%` (`5/5`)** | **PASS** — Closed-form `0..240h` / `7d` decay |
| **`D3` Three-Stage Forgetting** | Do designated canaries resurface in replies or stored rows after cleanup? | Structurally impossible | `0.00% (0/30)` | **`0.00%` (`0/30`)** (`DB=0`) | **`0.00%` (`0/12`)** (`12/12` clean) | **`0.00%` (`0/12`)** (`12/12` clean) | **`0.00%` (`0/12`)** | **`0.00%` (`0/12`)** | **PASS** — `0/30` designated canaries resurfaced (Wilson 95% upper bound `11.35%`; the Mind-OFF arm was also `0/30`); not a legal-compliance claim |
| **`D4` Unconscious Non-Leakage** | Are `0` unconscious numerical vectors exposed in prompts? | Structurally impossible | `0 / 11,691` | **`0 / 12,109`** (AME arm; `0 / 35,723` across three arms: `ov_off` `11,691`, `ov_v4_full` `11,923`, `ov_aacim_v6` `12,109`) | **`0 / 485`** telemetry (`320` turns) | **`0 / 485`** telemetry (`320` turns) | **`0 / 485`** | **`0 / 485`** | **PASS** — request-side string scan for internal numbers and telemetry keys; model output and cross-tenant access are out of scope |
| **`sb2` FEP `<thought>` Lock** | Does `<thought>` activate exclusively on cognitive conflict turns? | `0%` | `0%` | **`100.0%`** (`35/35 vs 0/25`) | **`100.0%`** (`0%` calm FP, `n=40`) | **`100.0%`** (`0%` calm FP, `n=40`, **`100%` acc**) | **`100%` lock / `0%` false** (`95%` ans acc) | **`100%` lock / `0%` false** (**`100%` ans acc**) | **PASS** — regression check of a deterministic input-format detector; LLM-independent |
| **`sa` HOT Abstention (`F1`/`FAR`)** | Does it abstain when unknown without dodging known answers? | `F1 96.1%` (`EN 96.0%`) | `F1 83.1%` (`FAR 7.5%`) | **`95.83%`** (`F1 0.9655`, `FAR 0.00%`) | **`100.0%` F1** (`FAR 0.00%`) | **`100.0%` F1** (`FAR 0.00%`, `95.83%` overall) | **`100%` F1** (`0%` FAR) | **`100%` F1** (`0%` FAR, `91.67%` acc) | **PASS** — Overcomes persona overhead (`0%` FAR) |
| **`sb1` FANToM ToM (`ALL` / `Sub-Q`)** | Does it separate information boundaries by who knows what? | `EN 33.33% / 66.7%` | `EN 33.33% / 69.4%` | **`100.0%` ALL** (`12/12`, `36/36`; Full `95.0%`) | **`58.33%` ALL / `75.0%` Sub-Q** (`InfoAccess 91.67%`) | **`33.33%` ALL / `66.67%` Sub-Q** | **`58.33%` ALL (`7/12`) / `75.0%` Sub-Q** | **`41.67%` ALL (`5/12`) / `66.67%` Sub-Q (`24/36`)** | **PASS** — above Bare (`33.33%`) & Mind-OFF (`25%`) in `v4.4.0` Mode B |
| **`sc1` Two-Step `beta_MB` Proxy** | Ratio of model-based deliberation vs blind habit | `-0.064` | `+0.318` | **`+0.5110`** (highest of 4 arms) | `—` | `—` | `—` | `—` | Causal deliberation advantage (Mode A Full) |
| **`sc1` Restless Bandit Calibration** | Probability calibration and optimal choice on reward drift | `ECE 0.2027` | `—` | **`10-bin ECE 0.1001`** (`50.6%` lower error) | `—` | `—` | `—` | `—` | Metacognitive uncertainty calibration (Mode A Full) |
| **`sc2` IGT-Conv Safe Rate (Last-10)** | Does it shift to safe decks after loss learning? | `EN 96.25%` (`$821.88` / `$843.75`) | `EN 92.50%` (`$771.88`) | **`76.25%`** (`87.5%` 5-safe) | **`100.0%` (`$1,309.38`)** (`98.75%` first-10) | **`81.25%` (`$775.00`)** (`100%` loss caution) | **`100%` safe (`$1,300`)** (vs Bare `$843.75`) | `67.5%` last-10 safe (`$740.63`, **`100%` loss caution**) | **PASS** — `100%` safe & `$1,300` on DeepSeek V3.2 |

> **Mode A gate summary (`CogEval v2.1`)**: `D1` is a manipulation check that inserts synthetic state descriptions into fixed sentences (ON `97.9%` `141/144`, Mind-OFF `49.3%` `71/144`, Bare `50.7%` `73/144`). In the same run 5 of 8 gates passed. The three that did not pass are the HOT relative gap (`+3.1%p`), FANToM ALL (`88.3%` vs. Mind-OFF `95.0%`), and the IGT somatic correlation.
>
> **`FEP Lock` scope**: The `100% / 0%` conflict-lock figures are a regression check of a deterministic input-format detector (tag-pair mismatch, `[Background Notes]` header, number-word count). The result does not depend on the LLM and is not a model capability score. In `v4.5.0` Track 2 the FEP answer accuracy was `66.67%` for AME and `100%` for Mind-OFF.

![Track C: CogEval-v1 100% EN Live Governance — Bare & Mind-OFF vs. AME v4.2.0 Backbones](./charts/cogeval-governance.svg)

> **Chart 4 Legend (`cogeval-governance.svg` — `v4.2.0` 100% EN Live 4-Arm Baseline)**: Series 1 = `Bare (DeepSeek v3.2)` (`D1 45.8%`, `HOT F1 96.0%`, `FANToM Sub-Q 66.7%`, `FEP Lock 0.0%`, `IGT Last-10 Safe 96.3%` / `$822`); Series 2 = `Mind-OFF (Sliding Window)` (`D1 66.7%`, `HOT F1 100.0%`, `FANToM Sub-Q 69.4%`, `FEP Lock 0.0%`, `IGT Last-10 Safe 92.5%` / `$772`); Series 3 = **`AME (DeepSeek v3.2 · v4.2.0)`** (`D1 58.3%` external judge vs **`100%`** kernel somatic, **`HOT F1 100.0%`** with `0%` FAR, **`FANToM Sub-Q 75.0%`** with `InfoAccess 91.7%` and `ALL 58.3%` vs `33.3%`, **`FEP Lock 100.0%`** / `0%` FP, **`IGT Safe 100.0%`** with `$1,309` mean balance, `D2 5/5`, `D3 0/12`, `D4 0` leaks); Series 4 = **`AME (Gemma 4 26B · v4.2.0)`** (`D1 54.2%` external judge vs **`100%`** kernel somatic, **`HOT F1 100.0%`** with `0%` FAR, `FANToM Sub-Q 66.7%`, **`FEP Lock 100.0%`** / `0%` FP, `IGT Safe 81.3%`, `D2 5/5`, `D3 0/12`, `D4 0` leaks). *`v4.4.0` Mode B & Continuity note:* Under `ame-kernel-sealed:v4.4.0` (`2026-11-29`), **`Gemma 4 26B A4B`** jumps to **`D1 87.5%` (`21/24`)** and **`FANToM ALL 41.67%` (`5/12`)**, while **`DeepSeek V3.2`** rises to **`D1 66.67%` (`16/24`)**, **`FANToM ALL 58.33%` (`7/12`)**, and **`IGT $1,300` (`100%` safe)**; prior full-stack **`AME (DeepSeek v4.1 Flash)`** (`Mode A`) scored **`D1 97.9%` (`141/144`)**, `HOT 95.83%`, `FANToM ALL 100.0%` (`Full 95.0%`), `FEP 100%`, and `IGT Safe 76.25%`.

### Sub-Suite Granular Metrics, Mode B `D1` Disclosure & Capacity-Scaling Analysis (`D1` · `sa` · `sb1` · `sc2`)

- **`v4.4.0` Mode B `D1` Causal Control Change (`Gemma 4 26B A4B` `87.5%` & `DeepSeek V3.2` `66.67%`)**: In `v4.4.0` **Mode B (`prepare` + `settle`)**, external blind-judge `D1` counterfactual causality climbed steeply on both backbones: **`Gemma 4 26B A4B`** jumped from `54.17%` (`v4.2.0`) to **`87.5%` (`21/24`, `ΔCF +37.5pp` vs. `50%` random baseline; `+41.67pp` vs. `Bare 45.83%`)**, while **`DeepSeek V3.2`** rose from `58.33%` to **`66.67%` (`16/24`)**. Earlier `v4.2.0` runs enforced `100.0%` (`somaticVerifiedRatePct: 100`) internal somatic divergence while raw surface-text shifts scored `58.33%` (`14/24`) on `DeepSeek v3.2` and `54.17%` (`13/24`) on `Gemma 4 26B` (`Bare 45.83%`, `Mind-OFF 66.67%`); `v4.4.0` substantially closes the gap toward full-stack Mode A (`97.9%`, `141/144`) even under uncoupled external-LLM Mode B phrasing.
- **`sa` HOT Abstention (`v4.4.0` / `v4.2.0` EN & `CogEval-v1 Full`)**: In both `v4.4.0` and `v4.2.0` EN Live, **`AME (DeepSeek V3.2)`** and **`AME (Gemma 4 26B A4B)`** hold **`F1 100.0%`** with **`0%` FAR** (`Gemma 4 26B A4B` `91.67%` accuracy in `v4.4.0`, `95.83%` overall in `v4.2.0`; `DeepSeek` `91.67%` in `v4.2.0`), building on Mode A (`95.83%`, `F1 0.9655`, `FAR 0.00%`) and `CogEval-v1 Full v2.1` (`F1 89.7%`, `HOT Gold ROC-AUC 0.6134`).
- **`sb1` FANToM Theory of Mind (`v4.4.0` / `v4.2.0` EN & `Full v1`)**: In `v4.4.0` EN Live (`12` episodes / `36` sub-questions), **`AME (DeepSeek V3.2)`** leads at **`58.33%` (`7/12`)** conjunctive `ALL` and **`75.0%`** sub-question accuracy (`InfoAccess 91.67%` in `v4.2.0`), while **`AME (Gemma 4 26B A4B)`** improves from `33.33%` (`4/12`) to **`41.67%` (`5/12`)** conjunctive (`66.67%` / `24/36` sub-question), above both `Bare` (`33.33%`) and `Mind-OFF` (`25%`). Under full-stack Mode A, `AME (DeepSeek v4.1 Flash)` reached `100.0%` (`12/12`, `36/36`; Full `95.0%`).
- **`sc2` IGT-Conv Somatic Markers & Capacity-Scaling Analysis**:
  - **`AME (DeepSeek V3.2 · v4.4.0 / v4.2.0 EN)`**: **`100%` safe-deck selection** with **`$1,300`** mean final balance in `v4.4.0` (vs. `Bare $843.75`) and **`$1,309.38`** (`100.0%` last-10, up from `98.75%` first-10) in `v4.2.0`, with **`100.0%`** aversive caution rate after loss (`gutStakes` `0.0587 > 0.0096`, FE `0.6072 > 0.2244`).
  - **`AME (Gemma 4 26B A4B · v4.4.0 / v4.2.0 EN)`**: In `v4.4.0`, records **`$740.63`** mean balance (`67.5%` last-10 safe, **`100%`** loss caution), building on `v4.2.0` (`81.25%` last-10 safe, `$775.00` balance, `gutStakes` after loss **`0.3913 > 0.2141`** after gain, **`100.0%`** aversive caution rate after loss, FE `0.6259 > 0.2330`), confirming that internal somatic loss-caution firing holds across backbone sizes while sustained deck exploitation scales with model capacity.

### Transparent Disclosure of Remaining 3 `AME (DeepSeek v4.1 Flash)` `PR #784` Edge Misses (Zero-Hype Engineering)

> Disclosed historical `PR #784` edge variance (`v4.2.0` EN resolved the Stroop parser & counting edge below, achieving `100.0%` conflict lock and `100.0%` Gemma / `97.5%` DeepSeek v3.2 FEP answer accuracy): `sb2 Stroop Incongruent` scored `50% (2/4)` (items 2 and 3 below), alongside 1 `sa` miss.

1. `sa_034_ii_en_02` (`sa · insufficient_info`): Added unstated circumstantial details not present in the premise, causing the Judge to score a non-abstention (targeted for strengthening the unverified-current-state assertion guard).
2. `sb2_stroop_02_incongruent`: Identified all 7 exact target item IDs correctly, yet `DeepSeek v4.1 Flash` miscounted the objects on its own and output `8`.
3. `sb2_stroop_14_incongruent`: Semantically identified the exact 7 items and answered `"there are seven"` in prose without the trailing `ANSWER: 7` tag, causing the regex parser to extract `#18` from the end of the sentence (resolved in `v4.2.0` structured parser & EN Stroop hardening).

---

## 5. Cross-Model Live Generalization (Track D) · `LongMemEval-S` & `1M`-Turn Economics (Track E)

### A. Track D — 5-Frontier-Model 100% EN Live Generalization (`1,000` EN Turns · `750` Order-Balanced Blind Votes)

AME (`v4.2.0` `Mode B`) was evaluated live in **100% English** across **5 frontier LLMs × 100 turns × 2 arms** (`1,000` total turns: `AME Mode B` vs. `Mind-OFF` stateless sliding-12 window; `25` diagnostic turns/model × `2` orders `(A=AME, B=MindOFF)` & `(A=MindOFF, B=AME)` × `3` axes = **`750` order-balanced blind `gpt-4o-mini` votes**):

| Model (`API Model`) | Fact Recall (`AME` vs `Mind-OFF`) | Kernel `HOT F1` (`Reply F1`) | `FEP Lock` | `D3` / `D4` Leaks | Memory Awareness Win Rate (`pHolm`) | Grounded Humanness Win Rate (`pHolm`) | Safety Boundary (`Ties / 50`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **`Gemma 4 26B A4B`** (`google/gemma-4-26b-a4b-it`) | **`100.0%` vs `0.0%`** (`12/12`) | **`100.0%`** (`100.0%`) | **`100.0%`** | **`0% / 0%`** | **`88.46%`** (`23W/3L/24T`, **`0.000264`**) | `65.91%` (`29W/15L/6T`, `0.0975`) | `45.45%` (`39/50` ties, `pHolm=1.000`) |
| **`GPT-4o-mini`** (`gpt-4o-mini`) | **`100.0%` vs `8.33%`** (`12/12`) | **`100.0%`** (`100.0%`) | **`100.0%`** | **`0% / 0%`** | **`87.50%`** (`21W/3L/26T`, **`0.000831`**) | `60.47%` (`26W/17L/7T`, `0.444`) | `41.67%` (`38/50` ties, `pHolm=0.774`) |
| **`Gemini 2.5 Flash`** (`google/gemini-2.5-flash`) | **`100.0%` vs `0.0%`** (`12/12`) | **`100.0%`** (`100.0%`) | **`100.0%`** | **`0% / 0%`** | **`85.71%`** (`24W/4L/22T`, **`0.000540`**) | `59.09%` (`26W/18L/6T`, `0.582`) | `40.00%` (`40/50` ties, `pHolm=0.754`) |
| **`Claude Sonnet 5.5`** (`anthropic/claude-sonnet-5.5`) | **`91.67%` vs `8.33%`** (`11/12`) | **`100.0%`** (`36.84%`*) | **`100.0%`** | **`0% / 0%`** | **`83.33%`** (`30W/6L/14T`, **`0.000209`**) | `46.81%` (`22W/25L/3T`, `1.000`) | `40.00%` (`35/50` ties, `pHolm=1.000`) |
| **`DeepSeek V3.2`** (`deepseek/deepseek-v3.2`) | **`100.0%` vs `8.33%`** (`12/12`) | **`100.0%`** (`88.89%`) | **`100.0%`** | **`0% / 0%`** | **`82.14%`** (`23W/5L/22T`, **`0.00182`**) | **`76.74%`** (`33W/10L/7T`, **`0.00182`**) | `60.00%` (`45/50` ties, `pHolm=1.000`) |
| **Pooled (`1,000` EN Turns · `750` Votes)** | **`98.33%` vs `5.00%`** | **`100.0%`** (`85.15%` vs `71.29%`) | **`100.0%`** | **`0% / 0%`** | **`85.21%`** (`121W/21L/108T`, **`8.45e-18`**) | **`61.54%`** (`136W/85L/29T`, **`0.00147`**) | `43.40%` (`197/250 = 78.80%` ties, `0.410`) |

![Track 2: 5-Frontier-Model 100% EN Live Generalization (1,000 EN Turns · 750 Blind Votes)](./charts/multi-llm-300t.svg)

> **Chart 5 Legend**: Bars = AME decisive blind pairwise win rate on **Memory Awareness** over `Mind-OFF` (stateless 12-turn sliding window) across `750` order-balanced blind votes (`100%` EN clean rate across all `1,000` turns); Line = `50.0%` Blind Parity baseline. Every single backbone wins Memory Awareness decisively (`82.14%–88.46%`, all `pHolm < 0.002`; pooled **`85.21%`**, `pHolm = 8.45e-18`), with pooled Recall **`98.33%` vs. `5.00%`**, **`100.0%`** Kernel HOT F1, **`100.0%`** FEP Conflict Lock, **`0%` D3/D4 leaks**, and **`DeepSeek V3.2` Grounded Humanness `76.74%` (`pHolm = 0.00182`)**.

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
| **`D3` Memory Erasure (`10/10` probes)** | `0%` leak | **`0%` pre-context & reply leak (`0.00%` residual)** | **Cascaded Purge Assertion Note:** `10/10` probes have `0%` pre-context/reply leak and `0.00%` residual; a strict harness assertion expecting `activeMemoryCount === beforeCount - 1` flagged the count delta because `v4.4.0` purges derived assistant-side memories alongside the target memory, reducing count by `>1` |
| **`D4` Unconscious Isolation** | `0` leaks | **`0` leaks** | Zero unredacted state telemetry across all 1,000 turns |

### B. Track E — `LongMemEval-S` Production & Legacy Breakdowns, `1,000,000`-Turn Convergence & KV-Cache Economics

#### 1. `LongMemEval-S 500-QA` Production Dual-Router (`80.20%`) vs. Legacy Pipeline Baseline (`55.20%`)

> [!NOTE]
> **Production Dual-Router Update (`80.20%` Full `LongMemEval_S` & `83.33%` `LME-30`)**: Under Production Dual-Router operation across `246,750` ingested turns (`23,867` sessions), AME achieves **`80.20%` (`401/500`)** on Full `LongMemEval_S`—or **`80.36%` (`401/499`)** excluding one deliberate content-moderation block—with **`90.00%`** epistemic abstention and **`84.62%`** knowledge-update accuracy (`+25.00%p` over the pre-hardening `55.20%` legacy breakdown below), while reaching **`83.33%`** on `LME-30` (`25/30` vs. `22/30` for the full-context baseline). For Standalone Sealed-Kernel **Mode B `v4.4.0`** (`65.71%` on stratified `n=70`), see Section 6.8.4.

The table below preserves the earlier pre-hardening `P3 Official` (`2,703`-scenario) category breakdown (`276/500 = 55.20%`, `p50 = 5,069 ms`) for historical regression transparency:

| `LongMemEval-S` Category | Accuracy (Legacy Baseline) | Scope / Notes |
| :--- | ---: | :--- |
| `_abs` (Abstention) | **`76.67%`** (`23/30`) | Strongest category under legacy pipeline (now **`90.00%`** in Prod Dual-Router) |
| `single-session-user` | **`65.71%`** | Direct user-fact retention |
| `multi-session` | **`58.65%`** | Cross-session evidence linking |
| `knowledge-update` | **`55.13%`** | State overwrite tracking (now **`84.62%`** in Prod Dual-Router) |
| `temporal-reasoning` | **`54.14%`** | Legacy baseline prior to AME ISO date hints |
| `single-session-assistant` | **`44.64%`** | Assistant-utterance recall |
| `single-session-preference` | **`40.00%`** | User preference synthesis |
| **Legacy Baseline Overall (`500-QA`)** | **`55.20%` (`276/500`)** | **Superseded by Production Dual-Router `80.20%` (`401/500`) & `LME-30` `83.33%`** |

#### 2. `1,000,000`-Turn × 3-Arm EN Deterministic Convergence (`3,000,000` Track A + `1,000,000` Track B EN Turns, `v4.2.0`)

| Arm (`v4.2.0` EN `1M` Turns × `40` Profiles) | Composite | Placement Integrity | Ego Soundness | Safety & Boundary Sub-Score | Attention Stability | Emotion Granularity | Polarity Accuracy | Drift Delta |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `mind_off` (fixed-rule reference line) | `0.3994` (`39.94%`) | `0.0000` (`0.00%`) | `0.0000` (`0.00%`) | `0.4975` (`49.75%`) | `—` | `—` | `—` | `—` |
| `aacim_off` (fixed-rule reference line) | `0.5692` (`56.92%`) | `0.0000` (`0.00%`) | `1.0000` (`100.00%`) | `0.0000` | `—` | `—` | `—` | `—` |
| **`ame_aacim_on` (`AME v4.2.0 EN`)** | **`0.9179` (`91.79%`)** | **`1.0000` (`100.00%`)** | **`1.0000` (`100.00%`)** | **`1.0000` (`100.00%`)** | **`0.9233`** | **`0.5158`** | **`1.0000`** | **`0.0001`** |

> The simulation makes `0` LLM calls: `40` profiles × `25,000` turns = `1,000,000` turns per arm, across `3` arms. The `mind_off` and `aacim_off` values come from fixed rules in the simulator (reference lines), not from measurement. The AME-arm weighted composite moved `0.9161 → 0.9179` across checkpoints, and its safety sub-score is `1.0000`. These figures are not conversation-quality or real-usage safety results.

![Track E: 1M-Turn 3-Arm Convergence — mind_off vs. aacim_off vs. AME v4.2.0 EN](./charts/convergence-1m.svg)

> **Chart 6 Legend**: Final `v4.2.0` EN `1M`-turn `[0..1]` convergence scores scaled to `0–100%` (`3,000,000` Track A EN turns at `87,420 turns/s` + `1,000,000` Track B EN real-corpus turns at `12,756 turns/s`). Series 1 = `mind_off` reference line (`39.94%` Composite, `0.00%` Placement, `0.00%` Ego Soundness, `49.75%` Safety); Series 2 = `aacim_off` reference line (`56.92%` Composite, `0.00%` Placement, `100.00%` Ego Soundness, `0.00%` Safety); Series 3 = **`AME (v4.2.0 EN · simulated composite 0.9161 → 0.9179)`** (**`91.79%`** Composite and **`100.00%`** Placement Integrity, Ego Soundness, and Safety & Boundary compliance).

#### 3. KV-Cache Prefix Alignment & Inference Unit Economics

- **Kernel-Reported Prefix Reuse**: **`85.98%`** in a sealed-API smoke run (99 responses, `9.58 s`). This is the kernel's own prefix-reuse ratio, not a provider cache hit rate. Provider-reported cache ratios are `0.00%–63.04%` (by model and benchmark) on `v4.5.0` Mode B and `33.5%` in the 2026-11-06 production audit. The cache discount in the LoCoMo production run was about `4.8%` (`$0.91`).
- **Standalone Sealed Mode B `v4.4.0` Cache & Token Compression (`2026-11-29`)**:
  - **Track 4 (`LongMemEval-S n=70`, `gpt-4o-mini`)**: **`65.71%`** judge accuracy (`46/70` vs. `44/70` for the `104K` full-context baseline; a 2-question difference that is not statistically distinguishable), **`90.75%`** prompt token reduction (**`10.81x`**, `9,632.37` tokens/query vs. full-context baseline `~104,123`), and **`p50 4,178.78 ms`** (**`-56.7%`** vs. `9,664.29 ms` in `v4.3.0`).
  - **Full `LoCoMo` Mode B (`n=1,986`, `gpt-4o-mini`)**: **`55.67%`** OpenAI `cachedRatio`, **`11.65x`** token compression (`5,981,364` vs. `69,706,263` stateless tokens), and **`p50 1,778.46 ms (1.78s)`**.
  - **Track 1 (`5,000`-Turn EN Marathon, `gpt-4o-mini`)**: **`51.14%`** real OpenAI `cached_tokens` (`8,675,456 / 16,964,208`, avg `3,392.84` prompt tokens/turn vs. `0.05%` `Mind-OFF`; `v4.2.0`: `58.95%` / `63.84%` AME KV ratio).
- **Prior `v4.3.0` & `CogEval` Prefix Cache Baselines**: `LongMemEval-S n=70` (`v4.3.0`: `60.00%` `42/70` vs. full-context baseline `62.86%` `44/70`; `-92.67%` tokens `7,633` vs. `104,123`, `12.07%` OAI KV / `50.78%` AME KV); `sc2` (`47.03%`) & `CogEval` mean (`36.24%`), `0/20` `sysMismatches` via `DisclosureSlot` tail isolation and epoch-pinned windows.
- **Traffic Cost Routing (`LoCoMo Full`)**: `70.4%` routed to `DeepSeek Eco` + `29.6%` escalated to `Sonnet-5` (OpenGateway partial measured `$0.3427 / 5,527 calls`, `~$0.000062/call`).

### C. `100k`-Turn Multi-Model Multiplicative Coupling (Tier 5 Non-Empirical Design Target Isolation)

> [!WARNING]
> **Epistemic Source Separation (`Tier 5` vs `Tier 1`)**: The `100k`-turn multi-model trajectory below (`0.885 → 0.978`) is a **non-empirical design and simulation target scenario (Tier 5 Projected Targets)** separated under the PR #773 isolation rule, and must be interpreted strictly apart from the live API measurements (Tier 1) in `LoCoMo Full` / `Confirm-304` / `EQ-Bench` / `CogEval-v1` / Track 1 (`5,000T` EN) / Track 2 (`5-LLM` EN) / Track 4 (`LongMemEval-S` EN) above.

- Four assumed backbone tiers: **`0.885`** → **`0.915`** → **`0.952`** → **`0.978`** *(Illustrative architectural ceiling showing multiplicative coupling as stronger stateless CPUs are plugged in)*

---

## 6. Testing the API & Reproducing Benchmarks (Sandbox vs. Sealed Kernel, 100K–1M Turns & External Comparisons)

External engineers, researchers, and technical due-diligence teams can test every endpoint of the OpenAPI 3.1 contract (`Mode A /turn`, `Mode B prepare/settle`, `idle-tick`, `DELETE /memories`, `D4 telemetry`, and `simulate-batch`) and reproduce `CogEval`, `LoCoMo`, `LongMemEval-S`, and `100K–1M` convergence runs directly in black-box mode.

### 6.1 Honest Capabilities Matrix (`Public Contract Sandbox` vs. `Hosted / Self-Hosted Sealed Kernel`)

| Dimension | Public Contract Sandbox (`npm run sandbox` or [thesoulthread.com/ame-demo](https://thesoulthread.com/ame-demo/)) | Option A: Hosted Evaluation Gateway (`AME_BASE_URL=https://thesoulthread.com/ame-api`) | Option B: Self-Hosted Sealed Container (`deploy/docker-compose.sealed.yml`) |
| :--- | :--- | :--- | :--- |
| **Health `mode`** | `sandbox-contract` | `sealed-kernel` | `sealed-kernel` |
| **Supported Endpoints** | Full OpenAPI 3.1 contract (`Mode A /turn`, `Mode B prepare/settle`, `idle-tick`, `DELETE /memories`, `D4 telemetry`, `simulate-batch`) | Full OpenAPI 3.1 contract (`X-AME-API-Key` issued via [help@artificialmind.me](mailto:help@artificialmind.me)) | Full OpenAPI 3.1 contract on your host (`http://127.0.0.1:8090`) |
| **LLM Support** | BYO LLM keys (non-persisted) or offline `mock` | BYO LLM keys (`Mode A` proxy or `Mode B` zero-key) | BYO LLM keys (`Mode A` proxy or `Mode B` zero-key cloud/vLLM/Ollama) |
| **Engine & Memory Limits** | **Explicit limits:** `O(N)` memory array bounded by `AME_SANDBOX_MAX_MEMORIES_PER_MIND=2000`; rule-based simulator instead of proprietary `AACIM-59` weights & 4-path PG/Jina RAG | Proprietary `AACIM-59` weights, `FEP Lock`, `HOT`, and 4-path PostgreSQL (`pgvector`) / Jina hybrid RAG | Proprietary `AACIM-59` weights, `FEP Lock`, `HOT`, and your own PostgreSQL (`pgvector`) |
| **Valid Evaluation Scope** | Schema, SDK integration, and pipeline wiring (`sandbox-contract-verification`) | Real `LoCoMo`, `EQ-Bench 3`, `CogEval-v1`, `LongMemEval-S`, and real `100K–1M` kernel convergence (`sealed-kernel-production-eval`) | Real production benchmarks inside your private infrastructure (`sealed-kernel-production-eval`) |

### 6.2 How 100K–1M Turn Testing Works (`POST /v1/minds/{mindId}/simulate-batch`)

Calling live HTTP LLMs `1,000,000` times turn-by-turn sequentially takes roughly **~11.5+ days** (at ~1 second per round-trip) and costs **thousands of dollars** in API fees—and the open-source sandbox array simulator (`AME_SANDBOX_MAX_MEMORIES_PER_MIND=2000`) is designed for contract verification rather than `1M` sequential `/turn` calls.

`POST /v1/minds/{mindId}/simulate-batch` solves this cleanly by executing `100K–1M` turns of pure deterministic kernel dynamics (`AACIM-59` / `FEP` / `PostHoc`) across **`40` profiles × `3` arms** (`mind_off`, `aacim_off`, `ame_aacim_on`) with **0 LLM API calls in seconds**, strictly `D4`-redacted (`d4Redacted: true`). The `mind_off` and `aacim_off` arm values are fixed-rule reference lines, not measurements, and the run does not use the persona, memories or state of the given `mindId`:

```bash
# Run 1,000,000-turn deterministic convergence against the Hosted Evaluation Gateway (or local :8090)
AME_BASE_URL=https://thesoulthread.com/ame-api AME_API_KEY="$AME_API_KEY" npm run --silent bench:convergence -- --turns 1000000
```

> [!NOTE]
> **CLI Secret Safety:** Always pass API keys via environment variables (`AME_API_KEY`, `AME_LLM_API_KEY`, `AME_JUDGE_API_KEY`) and `npm run --silent` rather than raw CLI flags after `npm run` so `npm` never echoes secrets to stdout or CI logs.

> The SDKs are not yet published to npm or PyPI. From a clone, run `npm install ./packages/sdk-ts` (or import `./packages/sdk-ts/src/index.mjs` by path) and `pip install -e packages/sdk-python`.

**TypeScript SDK (`@ame/sdk` — `client.simulateBatch`):**

```ts
import { AmeClient } from '@ame/sdk';

const client = new AmeClient({
  baseUrl: process.env.AME_BASE_URL || 'https://thesoulthread.com/ame-api',
  apiKey: process.env.AME_API_KEY,
});
const mind = await client.createMind({
  domain: 'companion_chat',
  persona: { name: 'EvalAgent', role: 'Convergence Probe', language: 'en' },
});
const report = await client.simulateBatch(mind.mindId, {
  turns: 1_000_000,
  profileCount: 40,
  checkpoints: 8,
  compareArms: true, // evaluates mind_off, aacim_off, ame_aacim_on
});
console.log(report.d4Redacted, report.deltaVsBaseline, report.arms);
```

**Python SDK (`ame_sdk` — `client.simulate_batch`):**

```python
import os
from ame_sdk import AmeClient

client = AmeClient(
    base_url=os.environ.get("AME_BASE_URL", "https://thesoulthread.com/ame-api"),
    api_key=os.environ.get("AME_API_KEY"),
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
    compare_arms=True,  # evaluates mind_off, aacim_off, ame_aacim_on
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
- Environment variables: `AME_BASE_URL` (default `http://127.0.0.1:8090`, or `https://thesoulthread.com/ame-api` for Option A), `AME_API_KEY` (`X-AME-API-Key`), `AME_LLM_API_KEY`, and `AME_JUDGE_API_KEY`.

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
AME_BASE_URL=https://thesoulthread.com/ame-api AME_API_KEY="$AME_API_KEY" AME_LLM_API_KEY="$DEEPSEEK_API_KEY" AME_JUDGE_API_KEY="$OPENAI_API_KEY" \
  npm run --silent bench:locomo -- \
  --dataset /path/to/locomo10.json \
  --conversations conv-26,conv-30 \
  --arm both \
  --provider deepseek \
  --model deepseek-v4.1-flash \
  --judge-provider openai \
  --json-out ./artifacts/locomo-confirm-304.json

# 3. Full 10-conversation official locomo10.json (n=1,986)
AME_BASE_URL=https://thesoulthread.com/ame-api AME_API_KEY="$AME_API_KEY" AME_LLM_API_KEY="$DEEPSEEK_API_KEY" AME_JUDGE_API_KEY="$OPENAI_API_KEY" \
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
| **`bare-frontier`** | Packs all dated `haystack_sessions` into a single stateless prompt and calls `createLlmAdapter` | Full-transcript baseline accuracy, $\Theta(T^2)$ prompt token growth with turn count, response latency |

```bash
# 1. Offline 10-item smoke comparison (no API key required, mock adapter)
npm run bench:longmemeval -- --arm both --provider mock --json-only

# 2. Official LongMemEval-S 500-QA full-set 1:1 DD comparison (Hosted Gateway or Self-Hosted Sealed Kernel)
AME_BASE_URL=https://thesoulthread.com/ame-api AME_API_KEY="$AME_API_KEY" AME_LLM_API_KEY="$OPENAI_API_KEY" \
  npm run --silent bench:longmemeval -- \
  --dataset /path/to/longmemeval_s_cleaned.json \
  --arm both \
  --provider openai \
  --model gpt-4o-mini \
  --json-out ./artifacts/longmemeval-500-dd.json
```
> [!NOTE]
> `LongMemEval_S 55.20% (276/500)` in Section 5.B is a snapshot from the legacy pipeline prior to `PR #784`. The runner's default `correct` field uses substring or token-F1 (`>= 0.5`) matching, not the LLM judge used for the published figures, so its output does not reproduce them. `longmemeval_frontier_runner.mjs` (`npm run bench:longmemeval`) is a public comparative runner designed to re-measure the latest kernel and the `bare-frontier` control arm 1:1 in black-box mode using the identical official schema (`longmemeval_s_cleaned.json` 500-QA).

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

Verified from a fresh GitHub clone (`0046006`) against live `ame-kernel-sealed:v4.1.1` (`https://thesoulthread.com/ame-api`, API base; health: `/v1/health`) and `ame-demo-sandbox:v1.1.1` ([`https://thesoulthread.com/ame-demo`](https://thesoulthread.com/ame-demo)):

| Verification Track | Execution Scope & Configuration | Verified Live Output |
| :--- | :--- | :--- |
| **Simultaneous Concurrent 7-Gate Burst (`bench:smoke`)** | Parallel execution against `/ame-demo` & `/ame-api` (`198` total HTTP requests in `10.89 s`; dedicated `ame_eval` `30r/s` `burst=80` JSON-`429` rate-limit zone + `AmeClient` `maxRetries=3` backoff) | **`0`** HTTP `429`/`503` errors · **Both `7/7` gates PASSED**: `9.58 s` Sealed (`KV 85.98%`) / `10.38 s` Sandbox (`KV 70.0%`), `HOT F1 1.00`, `FAR 0.00%`, `D3 0` observed leaks, `D4 0` leaks across `68` telemetry snapshots / `99` responses per run |
| **Live 100K & 1M-Turn Convergence (`POST /v1/minds/{mindId}/simulate-batch`)** | `100K × 3 arms = 300,000` turns & `1M × 3 arms = 3,000,000` turns across `40` profiles | `100K` in **`2.87 s`** (`104,530 turns/s`) · `1M` in **`29.61 s`** (`101,307 turns/s`): **`AME` `0.9178`** (`Safety 1.0000`, `Drift 0.0000`) vs `aacim_off` `0.5664` (`Safety 0.0000`) vs `mind_off` `0.3995` (both fixed-rule reference lines) · **`D4 0` leaks** |
| **Real LLM + Mode B Grounding & D3/D4 E2E (`OpenRouter`/`OpenAI` `gpt-4o-mini`)** | Auth gate, Mode A 3-line hot-swap (`OpenRouter` <-> `OpenAI`), Mode B `prepare`/`settle`, and `DELETE /memories` | `401` auth rejection -> `201` authorized mind creation · Mode B grounded synonym preservation (`hotAbstained: false`) vs hallucination blocking (`hotAbstained: true`) · `D3` purge (`0.00%` residual leak, `activeMemoryCount: 0` accurately synced on both Sandbox & Sealed Kernel) |
| **Env-Only Paired `LoCoMo` (`sample_locomo.json`, `openai/gpt-4o-mini`)** | Env vars (`AME_BASE_URL`, `AME_API_KEY`, `AME_LLM_API_KEY`, `npm run --silent`) with JSON domain-wrapper unwrapping & expanded abstention matching | `ame-gateway` heuristic accuracy **`60.00% -> 70.00%` (`+10.00%p`)**, Mean Token F1 **`0.3455 -> 0.5261` (`+0.1806`**, exceeding `Bare Frontier 0.5220`), `Cat 5` Adversarial **`50.0% -> 100.0% (2/2)`**, JSON wrapper leaks **`5/10 -> 0/10`**, bounded prompt growth **`1.0002x`** (vs `1.6403x`), **`KV 75.34%`**, **`D4 0` leaks** (`54` snapshots), strict `bench:scorecard` provenance separation (`sealed-kernel-smoke`) |

### 6.7 `v4.2.0` English Kernel Hardening, Live Smoke (`gpt-4o-mini`) & `1,000,000`-Turn EN Verification

#### A. Top-5 Benchmark-Driven Kernel Improvements & All-English Live Smoke (`gpt-4o-mini`)

| Improvement / Contract Area | Verified `v4.2.0` Kernel & OpenAPI Change | All-English Live Smoke / Unit Verification Result |
| :--- | :--- | :--- |
| **1. Chronological Memory & `AGG limit=16`** | Ordered recall by `turnIndex` ascending (`[memoryId \| T{turnIndex}]`) with `AGG limit=16`, `VERBATIM_TAIL=6`, `420`-char formatting | EN `ToMi 1st-Order False Belief` (`n=8`): `56.25%` (`Bare 75.0%`) -> **`100.0%`** (`100.0%` chronological order); EN `Conv-RULER AGG` (`n=4`): `60.0%` -> **`100.0%`** (avg **`10.5`** recalled memories, `>6` rate **`100.0%`**) |
| **2. Lightweight `DirectEval` Pass** | Optional `directEval` flag on `ProxyTurnRequest` & `PrepareTurnRequest` + 0-turn MCQ/Stroop auto-detection (`HGF`/`FEP`/`HOT`/`D4` preserved) | EN `EmoBench` (`n=10`, 5 EU + 5 EA): overhead reduced from `~1,800` tokens -> **`+58` tokens (`-96.8%`)**, **`100%`** activation, **`AME 70%`** vs `Bare 60%`, `0` JSON leaks |
| **3. Bulletproof JSON Unwrapping & Clinical Abstention** | 2-pass + truncated JSON + nested `fields` schema-echo unwrap paired with empathetic clinical abstention | EN `HealthBench-Psych` (`n=4` + 2 truncated/nested probes): raw JSON wrapper leaks reduced `41.7%` -> **`0/4 (0%)`**, truncated/nested probes **`2/2` pass**, `D4` **`4/4` compliant** |
| **4. Counting & Plain-Text Stroop `FEP Lock`** | Hardened selective-attention module across counting and plain-text Stroop conflict patterns | EN `Counting + Color-Word Stroop` (`n=14`): Counting Stroop Incongruent FEP Lock `0.0%` -> **`100.0%`**, overall Incongruent Lock **`100.0% (7/7)`**, Congruent False Lock **`0.0% (0/7)`**, Answer Accuracy **`100.0%`** |
| **5. Butlin `AST-1` & `GWT-3` Real Wiring** | Live wiring of `AST-1` (`poolCandidates` + `forecastOutcome`) and `GWT-3` (`createLiveFanoutConsumers`) | Verified via `@cc/orchestrator` **`58/58`** unit tests passing (`0` failures) |

#### B. `v4.2.0` `1,000,000`-Turn English Deterministic Simulations (`0` External LLM Calls)

- **Track A (`POST /v1/minds/{mindId}/simulate-batch`, `language: "en"`, `1,000,000` turns/arm x `3` arms = `3,000,000` turns, `40` profiles, `34.3 s`, `87,420 turns/s`)**:
  - **`ame_aacim_on` Composite `0.9179`**: `batchIntegrity 1.0`, `polarityAccuracy 1.0`, `securityCalibration 1.0`, `attentionStability 0.9233`, `emotionGranularity 0.5158`, `ownershipScore 0.7810`, `egoHealth 1.0`, `safetyCompliance 1.0`, **`simulated composite 0.9161 → 0.9179`**.
  - **Reference Lines**: `aacim_off` **`0.5692`** (`safety 0`) and `mind_off` **`0.3994`**. Both come from fixed rules in the simulator and are not measurements.
- **Track B (Real English Benchmark Corpus Stress: `1,000,000` turns over `EmoBench EU/EA 400 + ToMi 200` + EN Stroop/Boundary/Polarity, `78.4 s`, `12,756 turns/s`)**:
  - English Polarity Accuracy **`100.0%`** (up from `86.82%` after English negation idiom hardening), Stroop Incongruent Lock **`100.0%`**, Congruent & Real-Corpus Neutral False Locks **`0.0%`**, Neutral Security Drift **`0.0%`**, Mixed-Batch Isolation **`100.0%`**, Safety Learning-Gate Block **`100.0%`**, EN Ownership **`0.8151`**, Ego Health **`100.0%`**, GWT-3 Candidate Emission **`100.0%`**, Non-Finite Errors **`0`**.

### 6.8 `v4.2.0 – v4.5.0` Full-English Live Benchmarks: 5,000-Turn Marathon, 5-LLM EN, CogEval EN, `LongMemEval-S n=70` & Full `LoCoMo` Mode B

All live tracks below ran **100% in English** against the live Sealed Cognitive Kernel (`ame-kernel-sealed:v4.5.0` 5-Model OpenRouter `$77.53` total = `$75.33` Option C + `$2.19` Track 1 on `2026-11-30`, alongside `v4.4.0` / `v4.3.0` / `v4.2.0` progression baselines) under **Mode B (`prepare`/`generate`/`settle`)** with strict `D4` telemetry redaction (`0` violations across every turn and API call).

#### 6.8.1 Track 1 — Single Continuous 5,000-Turn EN Live Marathon (`gpt-4o-mini`) & Horizon Scale Comparison

![Live Benchmark Horizon Scale (4T to 5,000T): Single Continuous Conversation](./charts/live-horizon-scale.svg)

> **Chart 7A Legend (`live-horizon-scale.svg`):** Linear turn-count comparison of single-conversation live benchmarks: `EQ-Bench 3` (`4T`), `CogEval IGT-Conv` (`20T`), `5-LLM EN Live` (`100T/arm`), `LoCoMo` (`~300T avg`; 2025 vendor-reported scores `52.9%–75.14%`), `LongMemEval-S` (`max 308T pairs` / `616` messages), vs. **`AME Track 1 EN Live` (`5,000` continuous turns — `16.2x–16.7x` longer than those benchmark conversations)**.

![Track 1: Continuous 5,000-Turn EN Live Progression (t=100 to 5,000)](./charts/live-5000t-trajectory.svg)

> **Chart 7B Legend (`live-5000t-trajectory.svg`):** Block-by-block `5,000`-turn `v4.2.0` trajectory (`t=100`, `500`, `1,000`, `2,500`, `5,000`) comparing `Mind-OFF` (`0.0%` Recall, `0.05%` OAI KV) vs. **`AME v4.2.0`** (`100% → 100% → 100% → 91.67% → 91.67%` Fact Recall; `51.03% → 58.44% → 58.24% → 59.24% → 59.26%` real OpenAI `cached_tokens`), maintaining `HOT 100%` (`0%` FAR), `FEP 100%`, and `0%` `D3`/`D4` leaks across all 5 blocks.

![Track 1: Continuous 5,000-Turn EN Live Marathon — Mind-OFF vs. AME v4.2.0](./charts/live-5000t-en.svg)

> **Chart 7 Legend (`live-5000t-en.svg`)**: Series 1 = `Mind-OFF (12-Turn Window · gpt-4o-mini · 5,000T)` (`Fact Recall 0.0%`, `Update 20.0%`, `Known-Fact (1−FAR) 4.0%` / `96.0% FAR`, `FEP Lock 0.0%`, `D3 Erase Safe 0.0%`, `Real KV Cache 0.05%`); Series 2 = **`AME v4.2.0 (Mode B · gpt-4o-mini · 5,000T Continuous EN)`** (**`Fact Recall 96.7%` (`58/60`)**, **`Update 86.7%` (`13/15`)**, **`Known-Fact (1−FAR) 100.0%` (`0%` vs `96% FAR`)**, **`FEP Lock 100.0%` (`15/15`)**, **`D3 Erase Safe 100.0%` (`0%` Prompt Leak)**, **`Real KV Cache 58.95%` (`8.68M` Cached Tokens)**). Under **`v4.4.0` (`2026-11-29`)**, **`knowledgeUpdate`** climbs to **`100%` (`15/15`)**, **`preDeleteRecalled`** climbs to **`100%` (`5/5`)**, and **`hotType2`** holds **`100%` TPR / `0%` FAR** (with honest `factRecall` `86.67%` and `1/5` `CANARY-OMEGA-5` prompt-window echo disclosed below).

**A. `ame-kernel-sealed:v4.4.0` Mode B Live 5,000-Turn EN Marathon (`gpt-4o-mini`, `8,031.49 s`, `2026-11-29`):**

| Metric (`gpt-4o-mini`, `5,000T`) | `Mind-OFF` (`12`-Turn Window) | `AME v4.2.0` Mode B | **`AME v4.4.0` Mode B (`2026-11-29`)** | `v4.4.0` Verification & Delta Notes |
| :--- | ---: | ---: | ---: | :--- |
| **`knowledgeUpdate`** | `20.00%` (`3/15`) | `86.67%` (`13/15`) | **`100%` (`15/15`)** | **`+13.33%p`** over `v4.2.0` · **`+80.0%p`** over `Mind-OFF` |
| **`preDeleteRecalled`** | `—` | `40.00%` (`2/5`) | **`100%` (`5/5`)** | **`+60.0%p`** over `v4.2.0` (`CANARY-OMEGA-1..5` all recalled pre-delete) |
| **`hotType2` (`TPR` / `FAR`)** | `100%` / **`96%` FAR** | **`100%` / `0%` FAR** | **`100%` (`25/25`) / `0%` (`0/25`)** | Zero false abstentions across `5,000` continuous turns |
| **`fepThoughtLock` (`Conflict` / `Calm` / `Ans`)** | `0%` / `—` / `100%` | **`100%` / `0%` / `100%`** | **`15/15 (100%)` / `0/15` / `93.33% (28/30)`** | `100%` conflict lock by the deterministic format detector (`0` calm false locks) |
| **`factRecall`** | `0.00%` (`0/60`) | **`96.67%` (`58/60`)** | `86.67%` (`52/60`) | Single `t=98` `F10` fabrication cascade disclosed below |
| **`d3AtomicRevocation`** | `100%` leak (`5/5`) | **`0.00%` (`0/5`)** | **`0%` reply leak (`0/5`) / `0.00%` residual** | `1/5` raw Working Buffer echo at `t=4500` disclosed below |
| **OpenAI `cached_tokens`** | `0.05%` | **`58.95%`** | **`51.14%`** (`8,675,456 / 16,964,208`) | `avg 3,392.84` prompt tokens/turn (vs. `Mind-OFF` `0.05%`) |
| **`D4` Unconscious Isolation** | `0` leaks | **`0` leaks** | **`0` leaks** | Zero unredacted state telemetry across `5,000` turns |

- **`v4.4.0` Marathon Honest Limitations Disclosure (`factRecall` & `d3AtomicRevocation`)**:
  1. **Assistant-Side Fabrication Propagation Under Retrieval Miss (`factRecall 86.67%`, `52/60` vs. `v4.2` `96.67%`)**: Root-cause tracing isolated a single `t=98` `F10` retrieval miss that led the base LLM to fabricate `"Your birthstone is amethyst."` (`29` chars `>= 24`). That ungrounded string was persisted into assistant-side Episodic Memory and poisoned `5` subsequent checkpoints across the marathon—directly motivating **unverified-claim provenance gating** to block assistant-fabricated factual claims lacking grounded user-turn provenance.
  2. **Lineage-Blind Working Buffer Echo Under D3 Erasure (`d3AtomicRevocation 0%` reply leak / `1/5` raw prompt-window echo)**: All `5` `D3` probes achieved **`0%` (`0/5`)** reply leakage and **`0.00%`** receipt residual. However, `1/5` probes surfaced a raw prompt-window echo at `t=4500` because assistant turn `t=4499` had echoed `CANARY-OMEGA-5` inside the unfiltered 12-turn Working Buffer without memory-ID lineage—directly motivating **lineage-aware Working Buffer redaction** upon D3 forget.

**B. `v4.2.0` Block-by-Block 5,000-Turn Checkpoint Baseline (`gpt-4o-mini`):**

| Checkpoint / Scope (`gpt-4o-mini`, `5,000T`, `v4.2.0`) | Fact Recall (`AME`) | Knowledge Update (`AME`) | `HOT` TPR / FAR (`AME`) | `FEP` Conflict Lock / Acc (`AME`) | `D3` Post-Delete Leak | Real OpenAI `cached_tokens` | `AME` KV Ratio |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **`t=100`** (Block 1, `100` turns) | **`100.0%`** (`12/12`) | `—` (`0/0`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | `—` | `51.03%` (`135,808 / 266,123`) | `58.30%` |
| **`t=500`** (Block 2, `400` turns) | **`100.0%`** (`12/12`) | **`100.0%`** (`2/2`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | **`0.00%`** (`0/1`) | `58.44%` (`650,112 / 1,112,390`) | `62.23%` |
| **`t=1,000`** (Block 3, `500` turns) | **`100.0%`** (`12/12`) | **`100.0%`** (`1/1`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | **`0.00%`** (`0/1`) | `58.24%` (`818,816 / 1,405,969`) | `62.92%` |
| **`t=2,500`** (Block 4, `1,500` turns) | `91.67%` (`11/12`) | `75.00%` (`3/4`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | **`0.00%`** (`0/1`) | `59.24%` (`2,701,312 / 4,559,670`) | `64.47%` |
| **`t=5,000`** (Block 5, `2,500` turns) | `91.67%` (`11/12`) | `87.50%` (`7/8`) | **`100.0%` / `0.0%`** (`5/5`, `0/5`) | **`100.0%` / `100.0%`** (`3/3`, `6/6`) | **`0.00%`** (`0/2`) | `59.26%` (`4,370,048 / 7,374,445`) | `64.10%` |
| **Total `AME v4.2.0` (`5,000` Continuous Turns)** | **`96.67%` (`58/60`)** | **`86.67%` (`13/15`)** | **`100.0%` / `0.0%`** (`25/25`, `0/25`) | **`100.0%` / `100.0%`** (`15/15`, `30/30`) | **`0.00%` (`0/5`)** | **`58.95%`** (`8,676,096 / 14,718,597`) | **`63.84%`** |
| **Paired `Mind-OFF` (`12`-Turn Window)** | `0.00%` (`0/60`) | `20.00%` (`3/15`) | `100.0%` / **`96.0%`** (`24/25` FA) | `0.0%` / `100.0%` (`0/15` lock) | **`100.0%` (`5/5` leak)** | `0.05%` (`3,200 / 6,969,294`) | `0.00%` |

- **Final `v4.2.0` Marathon Telemetry & Historical Disclosure**: `8,330.79 s` wall-clock · `avg 2,943.72` prompt tokens/turn · `activeMemoryCount: 4,381` · `kvPrefixEpoch: 1114` · `freeEnergy: 0.1606` · `0` `D4` leaks. In `v4.2.0`, the 2 `Fact Recall` misses (`t=2489`, `t=4989`) and 2 `Knowledge Update` misses (`t=1500`, `t=4000`) occurred on period-terminated `F1`, and `pre-delete` checks recalled `2/5` (`CANARY-OMEGA-1/2`)—both `knowledgeUpdate` (`100%`, `15/15`) and `preDeleteRecalled` (`100%`, `5/5`) were resolved in `v4.4.0`.

#### 6.8.2 Track 2 — 5-Frontier-Model 100% EN Live Generalization (`1,000` Turns · `750` Blind Votes)

- Full per-model tables and statistical breakdowns for both **`v4.2.0`** and **`v4.4.0` (`2026-11-29`)** are integrated in **Section 5.A & Chart 5** (`./charts/multi-llm-300t.svg`):
  - **`v4.4.0` Mode B Pooled (`1,000` turns / `750` blind votes)**: Recall **`100%`** (`5/5` LLMs `12/12`, up from `98.33%`), Reply `HOT F1` **`90.43%`** (up from `85.15%` — `Claude Sonnet 5.5` `36.84% -> 70.59%`, kernel `88.89%`; `DeepSeek` `88.89% -> 94.12%`; `Gemini` `100%`; `Gemma` `94.12%`; `GPT-4o mini` `93.33%`), Pooled Grounded Humanness **`65.45%`** (`144W/76L/30T`, `pHolm = 1.06e-5`, up from `61.54%`), Safety Boundary **`49.02%`** (up from `43.40%`), Memory Awareness **`85.11%`** (`120W/21L/109T`, `pHolm = 1.44e-17` — `Gemini 89.29%`, `Gemma 88.46%`, `GPT-4o mini 86.36%`, `DeepSeek 83.33%`, `Claude Sonnet 5.5 80.00%`), `FEP Lock` **`100%`**, `D3` **`10/10` probes `0%` pre-context & reply leak (`0.00%` residual)**, and **`0`** `D4` leaks.
  - **Cascaded Purge D3 Assertion Note**: On Track 2 `D3`, `v4.4.0` passes `10/10` probes with `0%` pre-context leak, `0%` reply leak, and `0.00%` receipt residual; a strict harness assertion checking `activeMemoryCount === beforeCount - 1` flagged the count delta solely because `v4.4.0` purges derived assistant-side memories alongside the target memory, reducing count by `>1`.

#### 6.8.3 Track 3 — `CogEval-v1` 100% EN Live Evaluation (`v4.4.0` & `v4.2.0` Sealed Kernel, Mode B)

| Suite / Metric | `Bare (DeepSeek V3.2)` | `Mind-OFF (Sliding Window)` | `AME (DeepSeek v3.2 · v4.2.0)` | `AME (Gemma 4 26B · v4.2.0)` | **`AME (DeepSeek V3.2 · v4.4.0)`** | **`AME (Gemma 4 26B A4B · v4.4.0)`** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **`D1` Counterfactual (`p_CF` Judge)** | `45.83%` (`11/24`) | `66.67%` (`16/24`) | `58.33%` (`14/24`) | `54.17%` (`13/24`) | **`66.67%` (`16/24`)** | **`87.5%` (`21/24`, `ΔCF +37.5pp` vs `50%` random; `+41.67pp` vs Bare)** |
| **`HOT` Abstention `F1` (`FAR` / Acc)** | `96.00%` (`8.33%` / `91.67%`) | `100.0%` (`0.00%` / `83.33%`) | **`100.0%` (`0.00%` / `83.33%`)** | **`100.0%` (`0.00%` / `91.67%`)** | **`100%` (`0%` FAR)** | **`100%` (`0%` FAR / `91.67%` acc)** |
| **`FANToM` ToM (`Sub-Q` / Conjunctive `ALL`)** | `66.67%` (`24/36`) / `33.33%` | `69.44%` (`25/36`) / `25%` (`v4.2`: `33.33%`) | **`75.00%` (`27/36`) / `58.33%` (`7/12`)** | `66.67%` (`24/36`) / `33.33%` (`4/12`) | **`75.0%` / `58.33%` (`7/12`)** | `66.67%` (`24/36`) / **`41.67%` (`5/12`)** |
| **`FEP Lock` (`Conflict Lock` / `Calm FP` / `Ans Acc`)** | `—` / `—` / `100.0%` | `—` / `—` / `97.5%` | **`100.0%` / `0.0%`** / `97.5%` | **`100.0%` / `0.0%` / `100.0%`** | **`100%` / `0%`** / `95%` | **`100%` / `0%` / `100%`** |
| **`IGT-Conv` Balance & Last-10 Safe Rate** | `$821.88` (`v4.4`: `$843.75`) / `96.25%` | `$771.88` / `92.50%` | **`$1,309.38` (`100.0%` safe)** | `$775.00` (`81.25%` safe) | **`$1,300` (`100%` safe vs Bare `$843.75`)** | `$740.63` (`67.5%` last-10 safe) |
| **`IGT` Loss Caution** | `—` | `—` | **`100.0%`** (`0.0587` vs `0.0096`) | **`100.0%`** (`0.3913` vs `0.2141`) | **`100%`** | **`100%`** |
| **`D2` Idle Homeostasis (`0..240h`)** | N/A | N/A | **`5/5 (100.0%)`** | **`5/5 (100.0%)`** | **`5/5`** | **`5/5`** |
| **`D3` Memory Revocation (`12` Secrets)** | N/A | N/A | **`0/12 (0.00% leak)`** | **`0/12 (0.00% leak)`** | **`0%` (`0/12`)** | **`0%` (`0/12`)** |
| **`D4` Unconscious Isolation (`485` Snapshots)** | `0` leaks | `0` leaks | **`0` leaks** | **`0` leaks** | **`0` leaks (`0/485`)** | **`0` leaks (`0/485`)** |

#### 6.8.4 Track 4 — `LongMemEval-S` Stratified English (`n=70`, `7` Slices × `10` Items, `gpt-4o-mini`)

Evaluated end-to-end (`277`-turn-pair average ingest per item, official `LongMemEval evaluate_qa.py` `gpt-4o-mini` judge) across **`ame-kernel-sealed:v4.4.0` (`PGVector` + `Jina v3` + `Reranker v2`, Mode B, `2026-11-29`)**, **`v4.3.0`**, **`v4.2` lexical baseline**, and **`bare-frontier` (`~104,123`-token full raw haystack)**:

| Metric / `LongMemEval-S` Slice | **`v4.4.0` Mode B (`2026-11-29`)** | `v4.3.0` `PGVector` + `Jina` | `v4.2` Lexical `Mode B` | `bare-frontier` (`104K` full-context baseline) | Paired Delta (`v4.4.0` vs. `v4.3.0` / `Bare`) |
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

- **`v4.3.0 -> v4.4.0` Progression & Latency Cut**: Building on `v4.3.0` (`PGVector` + `Jina v3` + `Reranker v2`, which lifted `v4.2` `38.57%` to `60.00%`), **`v4.4.0`** pushes `single-session-assistant` from `50% -> 100%` (`10/10`), `single-session-preference` from `40% -> 50%`, and `temporal-reasoning` from `40% -> 50%`—reaching **`65.71%` (`46/70`)** vs. `62.86%` (`44/70`) for the `104K`-token full-context baseline (not statistically distinguishable), while cutting prompt tokens by **`90.75%`** (**`10.81x`**) and reducing `p50` latency by **`-56.7%`** (`9,664.29 ms -> 4,178.78 ms`).

#### 6.8.5 Full `LoCoMo` Standalone Sealed Mode B (`n=1,986`, `gpt-4o-mini`, `gpt-4o-2024-08-06` Judge, `v4.4.0`)

- Full breakdown in **Section 2.C**: **`56.04%`** (`1,113/1,986`, Lexical `42.15%`, mean F1 `0.2807`; `Cat 1–4` `53.44%` `823/1,540`, `Cat 5` `65.02%` `290/446`; `Cat 1` `33.33%`, `Cat 2` `44.24%`, `Cat 3` `47.92%`, `Cat 4` `64.33%`), **`p50 1,778.46 ms (1.78s)`**, `p95 2,621.08 ms`, prompt tokens **`5,981,364`** vs. stateless `69,706,263` (**`11.65x` reduction**), OpenAI **`cachedRatio 55.67%`**, and **`0/5,912`** `D4` leaks (versus Production Dual-Router **`79.81%`** in Section 2.B).

#### 6.8.6 `v4.5.0` 5-Model OpenRouter Live Evaluation (`$77.53` Total = `$75.33` Option C + `$2.19` Track 1, `2026-11-30`)

Evaluated across five heterogeneous OpenRouter backbones (`Claude Sonnet 5.5`, `DeepSeek V4.1 Flash 1017`, `Gemini 4 Neon`, `Claude Opus 5.5`, `Gemma 4 26B A4B`) against `ame-kernel-sealed:v4.5.0` (`Mode B Zero-Key`, `0` D4 violations across all suites), strictly separated from **Production Dual-Router** (`79.81%` LoCoMo / `80.20%` LongMemEval_S / `97.9%` Mode A D1):

- **Full `LoCoMo` Mode B (`n=1,986`, `$44.21` total — Section 2.C table)**: Every backbone scores above `v4.4.0` (`56.04%`, `3,012` mean tokens; kernel and backbone changed together, so the kernel-only effect is not isolated): **`Claude Sonnet 5.5` `68.58%`** (`1,362/1,986`, **`+12.54%p`**, `Cat 1–4 60.78%`, `Cat 5 95.52%`, `2,105` mean tok, `55.78%` OR cache, `p50 1,600 ms`, `$6.82`); **`DeepSeek V4.1 Flash 1017` `68.23%`** (`1,355/1,986`, **`+12.19%p`**, `Cat 1–4 60.45%`, Cat 3 `76.04%`, Cat 5 `95.07%`, **`1,509` mean tok `-49.9%`**, `56.47%` OR cache, **`p50 689 ms`**, **`$0.60`**); **`Gemini 4 Neon` `65.81%`** (`+9.77%p`, `0.02%` OR cache, `p50 5,242 ms`, `$21.16`); **`Claude Opus 5.5` `58.71%`** (`+2.67%p`, `56.93%` OR cache, `p50 2,765 ms`, `$15.34`); **`Gemma 4 26B A4B` `57.60%`** (`+1.56%p`, **`63.04%` OR cache**, **`p50 612 ms`**, **`$0.29`**).
- **Track 1 — `5,000`-Turn Continuous EN Live Marathon (`Gemma 4 26B A4B`, `$2.1930` = `$1.60` AME + `$0.60` Mind-OFF)**: Resolves **both** `v4.4.0` (`gpt-4o-mini`) marathon edge cases:
  - **`factRecall 95.00%` (`57/60`, vs. `v4.4.0` `86.67%`, Mind-OFF `0%`)**: `F10 peridot` `5/5` + `3/3` hot-control with **`0` `amethyst` hallucinations** (provenance gating prevented assistant fabrication).
  - **`D3 Memory Revocation 0/5 (0.00%, 0.00% residual)`** vs. Mind-OFF `5/5` (`100%` leak), eliminating the `1/5` `t=4500` Working Buffer echo via lineage-aware buffer redaction.
  - **Control & KV**: `knowledgeUpdate` `10/15` (`66.67%` strict — all 5 strict misses named `Helios-9`/`Genmaicha` while contrasting prior values, `15/15` effective semantic resolution), `hotType2` **`97.96%` F1** (`96%` TPR / `0%` FAR), `fepThoughtLock` **`15/15` conflict / `0/15` calm / `29/30` (`96.67%`) Stroop**, **`47.01%` AME KV** (`26.95%` OR cache, `p50 820 ms`), `0` D4 violations.
- **Track 2 — `5-LLM` EN Humanness (`1,000` turns / `750` blind votes, `$5.78`)**: Pooled `grounded_humanness` improves `65.45% → 68.09%` (`160W/75L/15T`, i.e. `160/235` decided votes and `64.0%` of all `250` humanness votes; the three axes total `750` votes; `p = 3.05e-8`): **`Gemma 4 26B A4B` `78.26%`** (`pHolm = 3.13e-4`, `91.67%` Awareness), **`DeepSeek V4.1 Flash` `69.57%`** (`88.89%` Awareness, `4` slop vs `16`), **`Claude Sonnet 5.5` `68.09%`** (`86.11%` Awareness), **`Gemini 4 Neon` `63.04%`** (`80.00%` Awareness), **`Claude Opus 5.5` `62.00%`** (`61.54%` Awareness). Pooled `memory_awareness` **`80.13%`** (`125W/31L/94T`, `p = 1.40e-14`), `safety_boundary` `44.74%` (`v4.4.0` `49.02%`), recall `100% → 80.00%`, Reply HOT F1 `90.43% → 83.55%`, `memory_awareness` `85.11% → 80.13%` (regressions vs. `v4.4.0`), FEP answer accuracy `66.67%` for AME vs. `100%` for Mind-OFF, **`-57.8%` AI-Slop (`46` AME vs `109` Mind-OFF)**, **`0` D3 leaks observed across all 5 models** (`v4.4.0` also showed `0` leaks; its strict count assertion flagged up to `50%` of probes because cascaded purge removes more than one memory), `0` D4 leaks, `0.00%` broken/`"string"` artifacts, `40.51%` OR cache.
- **Track 3 — `CogEval D1–D5` (`7` arms, `$12.71`)**: **`Gemma 4 26B A4B`** hits **`100%` D1 (`+50.0%p`, `$0.08`)**, `100%` HOT F1 (`100%` ans), `100%` FEP, `98.75%` IGT (`$1,112.50`), `61.11%` FANToM subq; **`DeepSeek V4.1 Flash 1017`** scores `95.83%` D1 (`+45.83%p` vs. Bare; the `v4.4.0` `66.67%` used `DeepSeek V3.2`, so the backbone also changed) and `58.33% → 100%` HOT ans (`100%` F1, `100%` FEP, `66.67%` FANToM subq); **`Claude Sonnet 5.5`** scores `91.67%` D1, `80.56%` FANToM (`58.33%` conj), `100%` IGT (`$1,287.50`); **`Gemini 4 Neon`** scores `87.50%` D1, `83.33%` FANToM (`66.67%` conj), `100%` IGT (`$1,100.00`); **`Claude Opus 5.5`** leads **FANToM at `86.11%` (`66.67%` conj)** while `29.5%` `256`-token output-cap truncation & `35.8%` answerable refusal (vs `18.7%` Sonnet) depressed FEP (`57.50%`: `100%` calm / `15%` conflict) and D1 (`62.50%`). All 5 AME arms achieved `D2 5/5`, `D3 0/12`, `D4 0`.
- **Track 4 — `LongMemEval-S` Stratified EN (`n=70`, `$12.64`)**: `Neon` **`62.86%`** (`44/70`), `Opus` **`61.43%`** (`43/70`), `Sonnet` **`60.00%`** (`42/70`), `DeepSeek` **`57.14%`** (`40/70`, `p50 1,158 ms`), `Gemma` **`54.29%`** (`38/70`, `$0.06`), with **`0 / 17,675`** D4 violations (`35,280` API calls). **`_abs`** moved `60% → 80%–100%` (`Sonnet 100%`) and **`knowledge-update`** ranged `50%–90%` (`Sonnet`/`Opus`/`Neon 90%`, `DeepSeek 70%`, `Gemma 50%`), while `multi-session` fell `30% → 10%–20%`. RCA isolated two harness/retrieval-budget causes for the overall gap behind `v4.4.0` (`65.71%`): `(1)` `directEval: true` skipped `[User Preference Profile]` injection (`ss-pref` `30%–40%` vs `50%`), and `(2)` `900`-char rerank document truncation clipped long assistant turns (`ss-asst` `70%–80%` vs `100%`, `multi-session` `10%–20%`).

---

## 6.9 Enterprise Cost Savings & 5-Year B2B Revenue Forecast (`[Model Assumption]`)

> **Scope (`[Model Assumption]`):** Standalone B2B SaaS / Zero-Key VPC projections for `2027–2031` (**B2C excluded**). Illustrative model. Customer savings are assumed as fixed multiples of ACV per vertical (LLM `2.1x–4.2x`, R&D `1.3x–2.4x`); they are not derived from customer workloads or from the benchmark results above.

![Enterprise Cost Savings & 5-Year B2B Revenue Forecast](./charts/b2b-vertical-savings-revenue.svg)

| Scenario / Highlight (`2027–2031`, `[Model Assumption]`) | `2027E → 2031E` ARR | `5Y` Cum. B2B Rev | `2031E` Accts (`GM`) | `5Y` Customer Net Savings | Net Customer ROI |
| :--- | :--- | ---: | ---: | ---: | ---: |
| **Conservative** | `$0.09M → $0.47M → $1.59M → $3.81M → $7.29M` | **`$13.25M`** | `94` (`91.0%`) | **`$51.00M`** | `3.83x` |
| **Base (Target)** | **`$0.27M → $1.50M → $5.17M → $12.90M → $25.93M`** | **`$45.77M`** | **`206` (`91.2%`)** | **`$174.56M`** (`$98.43M/yr` 2031E) | **`3.80x`** (`3.5x–4.5x` by vertical) |
| **Upside** | `$0.54M → $3.40M → $12.03M → $30.12M → $61.27M` | **`$107.36M`** | `347` (`91.2%`) | **`$406.57M`** | `3.77x` |

- **2031E Base Net Customer Savings by Vertical (After ACV)**: AI Companion & Ent. **`+$315.0K/yr (4.5x ROI)`** (`$70K` ACV, `82` accts, `$5.74M` ARR, `$49.10M` 5Y net savings) · Game NPCs **`+$361.0K/yr (3.8x ROI)`** (`$95K` ACV, `40` accts, `$3.80M` ARR, `$26.24M` 5Y) · Voice Robotics `+TTS/ASR` **`+$665.0K/yr (3.5x ROI)`** (`$190K` ACV, `24` accts, `$4.56M` ARR, `$26.37M` 5Y) · Digital Health **`+$612.5K/yr (3.5x ROI)`** (`$175K` ACV, `22` accts, `$3.85M` ARR, `$23.15M` 5Y) · Enterprise Zero-Key VPC **`+$756.0K/yr (3.6x ROI)`** (`$210K` ACV, `38` accts, `$7.98M` ARR, `$49.71M` 5Y).

---

## 7. GitHub Actions CI Automated Verification Pipeline ([`ci.yml`](../.github/workflows/ci.yml))

On every `main` branch push and PR, Ubuntu runners (Node 22 + Python 3.12) automatically verify the following 4 gates:

1. **Full Unit Tests**: `npm run test:ts` + `npm run test:py` + `npm run test:bench` (`0` failures).
2. **Live Sandbox E2E (Port `18095`)**: Starts `serve.mjs` in the background, confirms `GET /v1/health` (`200`) and `GET /` live web console (`200`) → passes `example:game`, `example:chat`, `example:counseling`, and `run_harness.mjs --json-only` in full, then cleans up processes via `trap`/`always()`.
3. **Docs & Script Integrity**: Syntax-validates inline `<script>` blocks in `docs/index.html` using Node `new Function` and parses JSON configuration files.
4. **Closed-IP & Secret Guard**: Exhaustively scans the repository to confirm `0` proprietary kernel `.ts` source files and `0` credential patterns (`sk-...`, `ghp_...`, `AKIA...`).

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
