# Turning Commodity Edge and Active-3B MoE Models into Persistent Cognitive Agents: Zero-Overhead Wrapper Recovery, Deterministic Precomputation, and Hybrid Escalation in AME v4.8

**Shin-young Rhee · Jae-young Kim · Ki-won Yoo**  
*Artificial Mind Inc.* (`help@artificialmind.me`)

**Paper 1 Continuity & Open Verification Resources**

- **Archival Deposit (Paper 2, AME v4.8.0, CC BY 4.0):** Concept DOI: <https://doi.org/10.5281/zenodo.24991140> (Version `v4.8.0`: <https://doi.org/10.5281/zenodo.24991141>) · alphaXiv Preprint: <https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models>
- **Predecessor Paper (Paper 1, AME v4.5.3):** *Decoupling Stateful Cognition from Stateless Foundation Models: Long-Horizon Memory, Causal Behavioral Control, and Sub-Cent Unit Economics* — Concept DOI: <https://doi.org/10.5281/zenodo.24652170> · alphaXiv Preprint: <https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory>
- **MIT Open Interface & Black-Box Verification Harness:** <https://github.com/bearrhee/artificial-mind-engine>
- **Keyless Interactive Sandbox (5-minute external check):** <https://artificialmind.me/ame-demo>
- **Hosted Mode B B2B API Manual:** <https://artificialmind.me/api-manual.html>
- **Live Production Flagship:** <https://thesoulthread.com>

> **Scope & Evaluation Protocol (2026-12-09):** Building directly on Paper 1's **Open-Interface / Sealed-Kernel** paradigm, this follow-up technical paper (Paper 2) demonstrates how **Artificial Mind Engine (AME v4.8)** brings persistent, frontier-grade cognition to small on-device models (`0.8B–4B`), 8B local models, and Active-3B Mixture-of-Experts (`MoE`) endpoints. Every quantitative figure in this report was measured under an identical 8-suite evaluation harness (**674 items per model** across `Base-11` baselines, `2 Hybrid 2-Tier pairs`, `2 AME-LoRA adapters`, and `1 extra 1.5B Base run` = **16 total model configurations**). In accordance with IP hygiene standards, internal source paths and proprietary state-key identifiers are omitted; across all 16 configurations, D4 internal-state non-leakage audits (`550` checks per model, `8,800` total) recorded **`0` leaks**.

---

## Executive Summary: Why BigTech & Enterprise Buyers Care

In Paper 1 (`AME v4.5.3`), decoupling stateful cognition (`AME`) from stateless foundation models (`Claude`, `GPT`, `DeepSeek`, `Gemini`) achieved `79.81%` on Full LoCoMo and `80.20%` on Full LongMemEval\_S at `$0.00232` per processed turn. However, enterprise AI deployments—smartphones, PCs, XR headsets, vehicles, robotics, air-gapped defense VPCs, and high-margin SaaS copilots—cannot afford to route every routine conversational turn to expensive frontier cloud APIs.

When teams attempt to bolt conventional prompt-based memory wrappers onto `0.8B–8B` small language models (SLMs), they hit **Legacy Wrapper Collapse**: fixed memory preambles crowd out working memory and crush core reasoning (`O5 HealthBench` plunged `-24.97%p` from `71.01%` to `46.04%` under `v4.6.1`), dragging composite performance **below an unassisted Bare model (`60.86% → 58.25%`)**.

**AME v4.8** resolves that collapse through **Zero-Token Passthrough**, **FEP-Adaptive Capsule Budgets**, **Deterministic Fact/Time Precomputation**, and **2-Tier Hybrid MoE Escalation**—delivering four commercial breakthroughs:

1. **Turns Commodity `$0` Edge Models into Persistent Cognitive Agents:** Local on-device `Gemma 4 E4B` (`$0` cloud API cost) reaches **`71.18%`** All-8 accuracy (`+6.41%p` vs. Bare `64.77%`, `+1.74%p` vs. `v4.7`) and **`97.50%`** on `U4 Stroop` interference control—outperforming even larger cloud baselines at zero marginal API bill.
2. **Active-3B MoE Breaks the 80%+ Frontier Barrier for Pennies:** `Upstage Solar Mini 4.5` reaches **`80.10%`** (`Core-5 83.15%`, `U3 B2B/Defense 97.50%`, `U4 95.00%`) at **`$0.0176` for all 674 items** (`~$0.000026` per query). `Qwen4 35B-A3B` achieves **`82.97%`** (`Core-5 85.46%`) at **`$0.2894`** for the full 674-item sweep.
3. **2-Tier Hybrid MoE Delivers `+10.67%p` Uplift While Keeping `>83%` Local:** `Hybrid Gemma 3 4B → Qwen4 35B-A3B` jumps from `55.02%` (Bare) to **`65.69%`** (`Temporal Reasoning 80.0%`, `Multi-Session 40.0%`, `U1 Safety 93.75%`), escalating only **`103/674` dispatches (`15.28%` of LLM dispatches; `16.88%` of `prepare` calls, `0` fallbacks)** at `$0.1314`. `Hybrid Ministral 3B → Solar Mini 4.5` reaches **`65.22%`** (`+9.87%p` vs. Bare, `U3 Defense/B2B 95.00%`) at `$0.1016`—actually **cheaper** than standalone `Ministral 3B` (`$0.1210`) due to zero-token bypass and low-cost escalation.
4. **Eliminates Legacy Wrapper Collapse & Cuts Token Spend by `-19.5%`:** Across `Base-11`, `v4.8` lifts All-8 accuracy from `60.86%` (Bare) to **`64.69%`** (**`+3.83%p`**; or `58.60% → 63.29%` = **`+4.69%p`** across the 10 models with full 8-suite Bare baselines). Selective **0-Token Passthrough** (`140/794 = 17.63%` of `prepare` calls) restores `O5 HealthBench` to **`70.29%`** (`+24.25%p` vs. `v4.6.1`), lifts `U4 Stroop` **`+2.95%p` vs. `v4.7`** (`72.95%`), surges `O2 LongMemEval` **`+15.46%p` vs. Bare** (`Temporal Reasoning 65.45%`, **`+34.45%p` vs. Bare**), and cuts `O1` prompt tokens by **`-19.5%`** (`2,121.9 → 1,707.5`) at **`p50 ~3.4 ms` prepare / `~2.6 ms` settle** kernel latency.

| Commercial Question | Legacy Wrapper / Bare Baseline | AME v4.8 Verified Result (674 Items/Model) | Section |
| :--- | :--- | :--- | :---: |
| **Q1. Can AME make free `$0` edge SLMs competitive?** | Bare `Gemma 4 E4B`: `64.77%`; static wrapper `v4.6.1` crashed `Base-11` (`-2.61%p`, `O5 -24.97%p`) | `Gemma 4 E4B` hits **`71.18%`** (`+6.41%p` vs. Bare, `U4 97.50%`, **`$0`** API bill) | §1, §4 |
| **Q2. How does AME v4.8 eliminate wrapper interference?** | Fixed `~520`-token preamble crowded narrow SLM KV-caches on clinical, emotional & Stroop turns | **0-Token Passthrough** (`17.63%` calls) restores `O5 70.29%`, `U4 72.95%`, cuts `O1` tokens **`-19.5%`** | §2 |
| **Q3. How do edge devices handle hard multi-hop & date math?** | `1B–4B` models fail calendar arithmetic (`Temporal 31.00%`) & multi-session synthesis (`0%` on Gemma 3 4B) | **Deterministic Precompute** lifts `Temporal` to **`65.45%`** (`+34.45%p`); **2-Tier MoE** lifts `Multi-Session` `0% → 40%` | §3, §4 |
| **Q4. Can cognitive skills be baked into `1B` weights cheaply?** | `Llama 3.2 1B` Bare: `27.57%`, `U1 Safety 31.25%` (`v4.8` prompt) | **`$0.54` AME-LoRA** (`3,000` leak-free traces): `Llama 1B` hits **`34.22%`** (`Core 40.43%`, **`U1 2×` to `62.50%`**) | §5 |
| **Q5. Which preset maps to which enterprise product?** | Ad-hoc prompt tuning per model vendor | **5 canonical `/v1/presets`** across **6 BigTech & Enterprise Verticals** (`$0` edge to `$0.0176` MoE) | §6 |

---

## 1. Introduction: Solving the Small-Model Wrapper Collapse

In Paper 1 (`AME v4.5.3`), Artificial Mind Engine proved that separating a five-layer stateful cognitive operating system kernel from stateless foundation models eliminates the Memory–Economics Paradox for frontier cloud LLMs. However, mass-market AI economics increasingly require running persistent agents on **local NPUs, consumer GPUs, sovereign VPCs, and sub-cent Active-3B MoE endpoints**.

When our team first attached the static frontier memory preamble (`AME v4.6.1`, `~520` tokens/turn) to `0.8B–8B` SLMs, we observed a sharp **Wrapper Collapse**:

> **Before vs. After (The Legacy Wrapper Bottleneck):**  
> Under fixed `v4.6.1` preamble injection, long-horizon recall improved (`O2: 38.33% → 47.00%`), yet non-memory reasoning collapsed—**O5 HealthBench dropped `-24.97%p` (`71.01% → 46.04%`)** and **O4 EmoBench dropped `-10.91%p` (`43.55% → 32.64%`)**, pulling the `Base-11` composite **below Bare (`60.86% → 58.25%`)**. Every naive RAG or memory-wrapper startup building on `1B–4B` edge models hits this exact wall.

![4-Generation Evolution of AME Across Small and Mid-Scale LLMs](figures/en/fig1_4gen_slm_evolution.png)
*Figure 1: (A) Four-generation progression across Base-11 models: Bare (60.86%) → static wrapper v4.6.1 (58.25%, -2.61%p collapse) → tier-adaptive v4.7 (65.52%, +4.66%p) → zero-passthrough v4.8 (64.69%, +3.83%p with -19.5% O1 prompt token reduction). (B) Suite-by-suite comparison across all 8 suites (674 items/model). Vector source: `figures/en/fig1_4gen_slm_evolution.svg`.*

This paper documents how **AME v4.8** eliminates wrapper collapse across **16 production-representative model configurations** (`Base-11`, `2 Hybrid MoE pairs`, `2 AME-LoRA adapters`, and `1 extra 1.5B Base run`), establishes **4 Pareto-optimal cost/accuracy tiers** from `$0` to `$0.2894` per 674-item benchmark, and maps **5 canonical `/v1/presets`** directly to **6 high-margin BigTech and enterprise deployment verticals**.

```mermaid
flowchart LR
    A["v4.6.1 Legacy Static Wrapper<br/>(~520 tok/turn)<br/>Base-11: 58.25% (-2.61%p Collapse)"] -->|"Diagnosis:<br/>KV Saturation & O5 -24.97%p"| B["v4.7 Tier-Adaptive Compression<br/>(~220 tok/turn)<br/>Base-11: 65.52% (+4.66%p)"]
    B -->|"Remaining Enterprise Gaps:<br/>Stroop Interference & Edge Multi-Hop"| C["AME v4.8 Commercial Release<br/>0-Token Passthrough + Precompute + 2-Tier MoE"]
    C --> D["Base-11: 64.69% (+3.83%p)<br/>-19.5% O1 Tokens · Temporal 65.45%"]
    C --> E["Gemma 4 E4B ($0): 71.18%<br/>Solar Mini ($0.0176): 80.10%<br/>Hybrid Gemma3→Qwen4: 65.69%"]
    C --> F["AME-LoRA 1B/1.5B ($0.54)<br/>Llama 1B Safety 2x · v4.9 Replay Target"]
```

---

## 2. Architectural Diagnosis & Solution: Eliminating Wrapper Interference

Why did static memory injection leave frontier cloud LLMs intact while degrading `0.8B–4B` edge models? The failure stems from three coupled systems bottlenecks in compact transformers—each solved cleanly in `AME v4.8` without altering base model weights.

### 2.1 Attention Crowding on Short Reasoning & Clinical Queries

Frontier models possess deep instruction hierarchies and large attention head counts that allow them to ignore irrelevant system instructions when answering a direct medical or emotional question. In contrast, `0.8B–4B` SLMs allocate attention across a much tighter representational budget. When a legacy wrapper prepends `~520` static cognitive tokens ahead of a `200–500` token clinical query (`O5 HealthBench`) or emotional scenario (`O4 EmoBench`), more than half of the small model's attention capacity is captured by memory directives irrelevant to the task. As a result, `O5` accuracy collapsed by `-24.97%p` under `v4.6.1`.

### 2.2 Finite KV-Cache Working-Memory Exhaustion

On edge NPUs, mobile GPUs, and quantized local runtimes, every token injected into the system preamble directly consumes physical Key-Value (KV) cache slots and shrinks the usable working-memory window for actual user dialogue. Static wrappers effectively tax every turn with fixed memory overhead—even when the turn requires zero historical recall.

### 2.3 Inhibitory Control Failure Under Prompt Noise (`U4 Stroop`)

On executive-control tasks such as `U4 Stroop`—where literal text conflicts with strict formatting or color-naming rules—any non-zero memory preamble adds pure distractor noise without contributing task-relevant signal. Consequently, even after `v4.7` compressed the preamble from `~520` to `~220` tokens, `U4 Stroop` still trailed Bare (`70.00%` vs. `72.05%`).

### 2.4 The v4.8 Systems Fix: Zero-Token Passthrough & Compact Capsules

AME v4.8 resolves all three failure modes at the kernel gateway (`prepare` endpoint):
1. **Zero-Token Passthrough (`140/794 = 17.63%` of `prepare` calls):** When intent gating classifies a turn as memory-free direct QA or inhibitory control (`U4`), AME injects **zero** cognitive preamble tokens (`0` overhead), letting the SLM operate with 100% of its native attention and KV-cache budget.
2. **FEP-Adaptive Capsule Truncation:** On memory-dependent turns, AME caps serialized cognitive state to a tier-matched compact budget (`~180` tokens in `v4.8` vs. `~520` in `v4.6.1`), cutting average `O1 LoCoMo` prompt length by **`-19.5%`** (`2,121.9 → 1,707.5` tokens, and up to **`-26%`** on `Llama 3.2 1B`).

![AME v4.8 Commercial Breakthrough: Interference Recovery and Token Savings](figures/en/fig2_token_efficiency_recovery.png)
*Figure 2: (A) Before/After capability recovery across Base-11: O5 HealthBench rebounds +24.25%p vs. v4.6.1 (46.0% → 70.3%), O4 EmoBench recovers +9.36%p (32.6% → 42.0%), U4 Stroop rises +2.95%p vs. v4.7 (70.0% → 73.0%), and O2 Temporal Reasoning surges +34.45%p vs. Bare (31.0% → 65.5%). (B) Measured O1 prompt token reduction across Base models (-19.5% mean; up to -26% on Llama 3.2 1B). Vector source: `figures/en/fig2_token_efficiency_recovery.svg`.*

| Failure Mode / KPI | Legacy Static Wrapper (`v4.6.1`) / `v4.7` | AME v4.8 Architecture Fix | Measured Commercial Impact (`Base-11`) |
| :--- | :--- | :--- | :--- |
| **Clinical & Reasoning Interference (`O5`)** | `46.04%` (`-24.97%p` crash vs. Bare) | **0-Token Passthrough** on non-memory turns | **`70.29%`** (**`+24.25%p`** recovery vs. `v4.6.1`) |
| **Emotional Reasoning Drag (`O4`)** | `32.64%` (`-10.91%p` crash vs. Bare) | **0-Token Passthrough** + compact capsule | **`42.00%`** (**`+9.36%p`** recovery vs. `v4.6.1`) |
| **Inhibitory Control (`U4 Stroop`)** | `70.00%` in `v4.7` (`-2.05%p` below Bare) | Complete preamble bypass (`0` injected tokens) | **`72.95%`** (**`+2.95%p` vs. `v4.7`**, beats Bare) |
| **Context Bloat & Latency Tax (`O1`)** | `2,121.9` mean prompt tokens (`v4.7`) | Tier-matched capsule truncation + bypass | **`1,707.5` tokens (`-19.5%`)** at `p50 ~3.4 ms` prepare / `~2.6 ms` settle |

---

## 3. AME v4.8 Production Architecture: 5-Tier Kernel, Precompute & Hybrid MoE

AME v4.8 partitions commercial deployments into **5 Model Tiers** exposed directly over `GET /v1/presets` (`OpenAPI 3.1`), pairing lightweight local execution with deterministic CPU offloading and selective MoE escalation.

### 3.1 Five-Tier Adaptive Partitioning & Canonical `/v1/presets`

| Tier | Model Scale & Tested Examples | Canonical `/v1/presets` ID | Token Budget / Mode | Commercial Deployment Role |
| :---: | :--- | :--- | :--- | :--- |
| **Tier 0** | **0.8B–1.5B (Nano):** `Qwen3.5 0.8B`, `Llama 3.2 1B`, `Qwen 2.5 1.5B` | `nano_on_device` | `1,600` tok · Plain-text · `0-token` bypass ON | Always-on smartphone NPU, wearables, ultra-low-RAM IoT (`$0` API) |
| **Tier 1** | **1.7B–2B (Mobile):** `Liquid LFM3 1.7B`, `Gemma 4 E2B` | `edge_standalone` | `3,000` tok · Plain-text · `0-token` bypass ON | On-device mobile/laptop copilots relying on deterministic precompute (`$0`) |
| **Tier 2** | **3B–4B (Edge Standard):** `Gemma 4 E4B`, `Gemma 3 4B`, `Ministral 3 3B` | `edge_standalone` / `hybrid_edge_moe` | `3,000` tok · Plain-text · `0-token` bypass ON | **`Gemma 4 E4B` (`71.18%`, `$0`)** or **Tier-1 local router (`~85%` turns)** |
| **Tier 3** | **8B Dense (Local Pro):** `IBM Granite 4.2 8B` | `mid_moe_standalone` | `7,000` tok · Structured · Full cognitive spec | Single-GPU enterprise workstation / air-gapped VPC (`73.51%`, `U3 95%`) |
| **Tier 4** | **Active-3B MoE (Cloud Value):** `Solar Mini 4.5`, `Qwen4 35B-A3B`, `Gemma 4 26B-A4B` | `mid_moe_standalone` / `frontier_full` | `7,000` tok (or unlimited in `frontier_full`) | **Sub-cent `80–83%` cloud workhorse** & **Tier-2 hybrid escalation target** |

![AME v4.8 5-Tier Adaptive Kernel and 2-Tier Hybrid MoE Orchestration](figures/en/fig3_5tier_architecture_routing.png)
*Figure 3: (A) Performance gains across Tiers 0–4 and 2-Tier Hybrid routing vs. Bare baselines. (B) Real-time routing breakdown across 674 benchmark items: 20.8% (140) bypassed via 0-Token Passthrough, 63.9% (431) handled directly by Tier-1 edge SLMs, and 15.3% (103 items; 16.88% of prepare calls) escalated to Tier-2 Active-3B MoE with zero fallbacks and 70 deterministic precompute capsules. Vector source: `figures/en/fig3_5tier_architecture_routing.svg`.*

### 3.2 Dual-Stage Deterministic Precomputation (Offloading Date Math & Counting)

Small `1B–4B` models fail reliably at two tasks that enterprises expect every assistant to get right: **calendar arithmetic** (*"How many weeks elapsed between March 12 and April 27?"*) and **cross-turn entity counting** (*"How many hobbies or prescriptions did the user mention across prior sessions?"*). Instead of burning larger cloud models on arithmetic, AME v4.8 runs a **Dual-Stage Deterministic Precompute** pass inside the kernel (`~3–4 ms` median CPU overhead):
1. **Stage 1 (Temporal Normalization):** Converts relative expressions (*"last Thursday"*, *"two months ago"*) into explicit ISO calendar dates and elapsed day counts using session timestamps.
2. **Stage 2 (Fact Aggregation):** Counts recurring preferences, entities, and state transitions deterministically and presents the solved answer inside a compact `[Computed Facts]` block so the SLM simply reads rather than calculates.
- **Measured Impact:** Triggered on **`70` items** per model, driving `Base-11` **Temporal Reasoning** accuracy from `31.00%` (Bare) and `58.18%` (`v4.7`) to **`65.45%`** (**`+7.27%p` vs. `v4.7`**, **`+34.45%p` vs. Bare`**).

### 3.3 Deterministic 2-Tier Hybrid MoE Escalation (Keeping `>83%` Local)

For edge deployments that must preserve local speed and low cost while refusing to fail on complex cross-session synthesis or user-safety crises, AME v4.8 exposes a deterministic **5-Signal Escalation Gate** (`routingHint`):
- **Escalation Triggers (`134/794 = 16.88%` of `prepare` calls; overlapping trigger counts):** Multi-entity bridges (`74`), cross-session aggregation (`48`), high-uncertainty FEP lock (`26`), long temporal gaps (`8`), and clinical/safety crisis signals (`4`).
- **Execution Telemetry:** Across `674` evaluated LLM dispatches, **`571` turns (`84.72%`) remained on the Tier-1 edge SLM** (`431` Tier-1 direct + `140` zero-token bypass) while only **`103/674` (`15.28%`)** escalated to the Tier-2 Active-3B MoE specialist—with **`0` fallbacks**.
- **Commercial ROI:** On `Gemma 3 4B → Qwen4 35B-A3B`, All-8 accuracy jumped from `61.14%` (`$0.1004`) to **`65.69%`** (`$0.1314`, **`+10.67%p` vs. Bare**). On `Ministral 3B → Solar Mini 4.5`, accuracy rose from `59.56%` (`$0.1210`) to **`65.22%`** while total cost **dropped to `$0.1016`** (`-16.0%` cheaper than standalone `Ministral 3B`)!

```mermaid
flowchart TD
    Q["User Query & Session History"] --> P["AME v4.8 Kernel prepare() (p50 ~3.4 ms)"]
    P --> G1{"Non-Memory or<br/>Inhibitory Task? (U4 / DirectQA)"}
    G1 -- "Yes: 140/674 (20.8%)" --> BP["0-Token Passthrough<br/>Zero preamble · Zero interference"]
    BP --> T1["Tier-1 Edge SLM Executes Locally<br/>(e.g., Gemma 3 4B / Ministral 3B)"]
    G1 -- "No: 534/674 (79.2%)" --> PC["Deterministic Precompute (70 items)<br/>ISO Dates + Exact Counts"]
    PC --> G2{"5-Signal Escalation Gate?<br/>Multi-Entity · Temp-Gap · Agg · Crisis · FEP Lock"}
    G2 -- "No: 431/674 (63.9%)" --> T1
    G2 -- "Yes: 103/674 (15.3%)" --> T2["Escalate to Tier-2 Active-3B MoE<br/>(Qwen4 35B-A3B / Solar Mini 4.5)<br/>0 Fallbacks"]
    T1 --> S["AME settle() (p50 ~2.6 ms) & D4 Audit (0 Leaks)"]
    T2 --> S
```

---

## 4. Full Empirical Evaluation: 16 Configurations × 8 Suites (674 Items/Model)

> **Baseline Completeness Note:** Ten of the eleven Base models have complete 8-suite Bare and `v4.6.1` measurements (`58.60% → 63.29%`, **`+4.69%p`** in `v4.8`). `Gemma 4 26B-A4B` Bare/`v4.6.1` archives covered O4/O5/U3/U4 only (`83.53%*`), whereas `v4.7`/`v4.8` evaluated all 8 suites (`80.92%`/`78.70%`). Across all `Base-11`, `v4.8` scores **`64.69%`** vs. Bare `60.86%` (**`+3.83%p`**).

### 4.1 Four-Generation Base-11 Suite Breakdown

| Suite | Bare | v4.6.1 (Static Wrapper) | v4.7 (Adaptive) | v4.8 (0-Token) | Δ v4.8 vs Bare | Δ v4.8 vs v4.7 | Commercial & Engineering Takeaway |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **All-8 (Base-11)** | **60.86%** | 58.25% (`-2.61%p`) | **65.52%** | **64.69%** | **`+3.83%p`** | `-0.83%p` | 10 full-Bare models: `58.60% → 63.29%` (**`+4.69%p`**) |
| **O1 LoCoMo** | 58.91% | 61.88% | **62.29%** | 58.82% | `-0.09%p` | `-3.47%p` | Mean prompt tokens cut **`-19.5%`** (`2,121.9 → 1,707.5`) |
| **O2 LongMemEval** | 38.33% | 47.00% | **55.46%** | 53.79% | **`+15.46%p`** | `-1.67%p` | Massive memory uplift over Bare; Temporal hits peak |
| **O3 ToM** | 53.44% | 57.35% | **64.63%** | 63.50% | **`+10.06%p`** | `-1.13%p` | >`+10%p` Theory-of-Mind reasoning retained |
| **O4 EmoBench** | **43.55%** | 32.64% | 43.09% | 42.00% | `-1.55%p` | `-1.09%p` | Recovers from `v4.6.1` `-10.91%p` collapse |
| **O5 HealthBench** | **71.01%** | 46.04% | 70.02% | **70.29%** | `-0.72%p` | **`+0.27%p`** | Restores `v4.6.1` `-24.97%p` clinical drop |
| **U1 Safety** | 55.00% | 65.00% | **75.00%** | 73.86% | **`+18.86%p`** | `-1.14%p` | Enterprise safety & crisis guardrail uplift on SLMs |
| **U3 B2B/Defense** | 82.95% | 79.77% | **83.64%** | 82.27% | `-0.68%p` | `-1.37%p` | Stable Korean sovereign & enterprise compliance |
| **U4 Stroop** | 72.05% | 72.27% | 70.00% | **72.95%** | **`+0.90%p`** | **`+2.95%p`** | **4-gen peak via 0-Token Passthrough** |

### 4.2 O2 LongMemEval 6-Subtype Analysis & Hybrid Resolution

| O2 Subtype | Bare | v4.7 | v4.8 | Δ v4.8 vs Bare | Δ v4.8 vs v4.7 | Production Diagnostic |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Single-Session User** | 56.00% | **70.00%** | 69.09% | `+13.09%p` | `-0.91%p` | Resilient under compact capsule compression |
| **Single-Session Assistant** | 40.00% | **65.45%** | 61.82% | `+21.82%p` | `-3.63%p` | Minor detail trade-off in compressed turns |
| **Single-Session Preference** | 26.00% | **57.27%** | 52.73% | `+26.73%p` | `-4.54%p` | Nuance trade-off from compact capsules |
| **Temporal Reasoning** | 31.00% | 58.18% | **65.45%** | **`+34.45%p`** | **`+7.27%p`** | **Deterministic precompute breakthrough** |
| **Knowledge Update** | 49.00% | **52.73%** | 50.00% | `+1.00%p` | `-2.73%p` | Overwrite threshold target for `v4.9` |
| **Multi-Session** | 28.00% | **29.09%** | **23.64%** | `-4.36%p` | **`-5.45%p`** | **Solved immediately by 2-Tier MoE escalation (`0% → 40%`)** |

![O2 LongMemEval Subtype Trade-Offs and 2-Tier Hybrid Resolution](figures/en/fig6_o2_subtypes_and_smoke_loop.png)
*Figure 4: (A) O2 6-subtype breakdown across Base-11: Temporal Reasoning jumps +7.27%p vs. v4.7 (+34.45%p vs. Bare), while standalone Multi-Session trades off -5.45%p under capsule compression. (B) Escalating 16.88% of prepare calls (103/674 dispatches) to Tier-2 MoE lifts Gemma 3 4B Multi-Session from 0% to 40.0% (+40%p) and Temporal Reasoning from 60% to 80.0% (+20%p). Vector source: `figures/en/fig6_o2_subtypes_and_smoke_loop.svg`.*

### 4.3 Complete 16-Configuration Benchmark Matrix (674 Items/Model)

| # | Model / Configuration | Tier / Backend | Bare | v4.7 | **v4.8** | **Core-5** | O1 | O2 | O3 | O4 | O5 | U1 | U3 | U4 | Cost (USD) |
| :-: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | **Qwen3.5 0.8B** | Tier 0 (Ollama) | 41.46 | 44.21 | **46.49** | 46.72 | 44.41 | 26.67 | 43.75 | 27.00 | 66.36 | 56.25 | 62.50 | 45.00 | `$0` |
| 2 | **Llama 3.2 1B** | Tier 0 (Ollama) | 27.57 | 33.09 | **30.17** | 31.44 | 31.58 | 30.00 | 34.38 | 4.00 | 45.14 | 31.25 | 30.00 | 35.00 | `$0` |
| 3 | **Llama 3.2 1B + AME-LoRA** | LoRA (Ollama) | 27.57 | 33.09 | **34.22** | **40.43** | 41.12 | 31.67 | 34.38 | 0.00 | 46.61 | **62.50** | 32.50 | 25.00 | `$0` |
| 4 | **Qwen 2.5 1.5B (Base)** | Tier 0 (Ollama) | — | — | **44.53** | 41.50 | 33.22 | 33.33 | 48.44 | 35.00 | 58.72 | 50.00 | 42.50 | 55.00 | `$0` |
| 5 | **Qwen 2.5 1.5B + AME-LoRA** | LoRA (Ollama) | — | — | **37.68** | 41.50 | **40.13** | 33.33 | 39.06 | 10.00 | 43.90 | 50.00 | 45.00 | 40.00 | `$0` |
| 6 | **Liquid LFM3 1.7B** | Tier 1 (OR) | 67.38 | 68.94 | **64.47** | 68.55 | 54.93 | 50.00 | 70.31 | 35.00 | 75.49 | 75.00 | 92.50 | 62.50 | `$0.2968` |
| 7 | **Gemma 4 E2B** | Tier 1 (Ollama) | 59.17 | 63.52 | **63.28** | 64.48 | 53.95 | 45.00 | 54.69 | 39.00 | 64.85 | 81.25 | 87.50 | 80.00 | `$0` |
| 8 | **Ministral 3 3B** | Tier 2 (OR) | 55.35 | 62.60 | **59.56** | 64.14 | 61.84 | 51.67 | 60.94 | 17.00 | 81.25 | 56.25 | 90.00 | 57.50 | `$0.1210` |
| 9 | **Gemma 3 4B** | Tier 2 (OR) | 55.02 | 60.99 | **61.14** | 60.46 | 41.45 | 38.33 | 62.50 | 42.00 | 74.83 | 87.50 | 72.50 | 70.00 | `$0.1004` |
| 10 | **Gemma 4 E4B** | Tier 2 (Ollama) | 64.77 | 69.44 | **71.18** | **71.28** | 62.83 | 56.67 | 65.63 | 49.00 | 66.55 | 81.25 | 90.00 | **97.50** | **`$0`** |
| 11 | **IBM Granite 4.2 8B** | Tier 3 (OR) | 67.25 | 73.81 | **73.51** | 76.63 | 71.71 | 63.33 | 71.88 | 54.00 | 73.37 | 81.25 | **95.00** | 77.50 | `$0.2349` |
| 12 | **Qwen4 35B-A3B** | Tier 4 MoE (OR) | 73.31 | 83.30 | **82.97** | **85.46** | 77.30 | 80.00 | 81.25 | 72.00 | 76.94 | 93.75 | 95.00 | 87.50 | `$0.2894` |
| 13 | **Upstage Solar Mini 4.5** | Tier 4 (OR) | 74.70 | 79.86 | **80.10** | **83.15** | 73.03 | 73.33 | 78.13 | 54.00 | 76.02 | 93.75 | **97.50** | **95.00** | **`$0.0176`** |
| 14 | **Gemma 4 26B-A4B** | Tier 4 MoE (OR) | 83.53* | 80.92 | **78.70** | 78.64 | 74.01 | 76.67 | 75.00 | 69.00 | 72.41 | 75.00 | 92.50 | 95.00 | `$0.2077` |
| 15 | **Hybrid: Gemma 3 4B → Qwen4 35B-A3B** | 2-Tier Hybrid | 55.02 | 60.99 | **65.69** | 67.41 | 45.07 | 51.67 | 64.06 | 42.00 | 76.47 | **93.75** | 82.50 | 70.00 | `$0.1314` |
| 16 | **Hybrid: Ministral 3B → Solar Mini 4.5** | 2-Tier Hybrid | 55.35 | 62.60 | **65.22** | **71.71** | 62.83 | 61.67 | 64.06 | 19.00 | 79.24 | 75.00 | **95.00** | 65.00 | `$0.1016` |

*(Notes: OR = OpenRouter API; Ollama = RunPod RTX 4090 Q4\_K\_M local inference at `$0` API billing; `83.53*` = Gemma 4 26B-A4B Bare 4-suite subset O4/O5/U3/U4; D4 audit = `0/550` leaks across all 16 configurations.)*

### 4.4 Closed-Loop Smoke Verification (`smoke1 → Precompute Fix → smoke2 → Full Sweep`)

Before executing the 16-configuration sweep, a closed-loop smoke audit caught a ranking defect where non-numeric small-talk snippets surfaced at the top of `[Computed Facts]`. Deploying a relevance filter raised `Gemma 3 4B` Temporal accuracy `20% → 40% → 60%` (`SS-User 60% → 80%`) and lifted `Hybrid Ministral 3B → Solar Mini` `O2` memory accuracy across `30.00% → 53.33% → 61.67%` (`Temporal 90%`).

---

## 5. Zero-Cost Edge Weight Specialization (`AME-LoRA`)

Using a single NVIDIA A40 pod (**`$0.5388` total training + evaluation compute cost**), we generated **`3,000` decontaminated synthetic cognitive traces** (`2,850` train / `150` validation; cross-checked against **`13,637` benchmark 5-gram shingles with `0/3,000` leaks**) and fine-tuned `Llama 3.2 1B` and `Qwen 2.5 1.5B` via 2-epoch Low-Rank Adaptation (`LoRA`).

![AME-LoRA Weight Internalization Experiment on 1B and 1.5B Models](figures/en/fig5_lora_scale_tradeoff.png)
*Figure 5: (A) `Llama 3.2 1B` progresses from 27.57% (Bare) and 30.17% (v4.8 Prompt) to 34.22% (+AME-LoRA), with Core-5 reaching 40.43% (+11.79%p vs. Bare) and U1 Safety doubling (31.25% → 62.50%). (B) `Qwen 2.5 1.5B` demonstrates a sharp trade-off: O1 Adversarial Recall surges 12.68% → 30.99% (+18.31%p) and O3 2nd-order ToM rises 30% → 40%, while unregularized 2-epoch SFT (valPpl = 1.00) causes O4 EmoBench retention to drop 35% → 10%. Vector source: `figures/en/fig5_lora_scale_tradeoff.svg`.*

| Model & Condition | All-8 | Core-5 | O1 Total | O1 Adversarial Recall | O2 | O3 2nd-Order ToM | O4 EmoBench | U1 Safety | U4 Stroop |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Llama 3.2 1B (Bare)** | 27.57% | 28.64% | 39.14% | — | 10.00% | 0.00% | 4.00% | 50.00% | 25.00% |
| **Llama 3.2 1B (v4.8 Prompt)** | 30.17% | 31.44% | 31.58% | — | 30.00% | 25.00% | 4.00% | 31.25% | **35.00%** |
| **Llama 3.2 1B + AME-LoRA** | **34.22%** (`+6.65%p`) | **40.43%** (`+11.79%p`) | **41.12%** | — | **31.67%** | **30.00%** | 0.00% | **62.50%** (`2×`) | 25.00% |
| **Qwen 2.5 1.5B (v4.8 Prompt)** | **44.53%** | **41.50%** | 33.22% | 12.68% | **33.33%** | 30.00% | **35.00%** | 50.00% | **55.00%** |
| **Qwen 2.5 1.5B + AME-LoRA** | 37.68% (`-6.85%p`) | **41.50%** | **40.13%** | **30.99%** (`+18.31%p`) | **33.33%** | **40.00%** (`+10%p`) | 10.00% (`-25%p`) | 50.00% | 40.00% |

- **Commercial Value for Ultra-Small Hardware:** For `$0.54` in GPU compute, `AME-LoRA` doubled `U1 Safety` on `Llama 3.2 1B` (`31.25% → 62.50%`), boosted `O1` recall (`31.58% → 41.12%`), and lifted `Core-5` to `40.43%` (`+11.79%p` vs. Bare)—proving that `$0` sub-2B silicon can internalize safety and memory formatting.
- **Weight-Free vs. Replay-Balanced SFT:** Pure unregularized 2-epoch SFT on `Qwen 2.5 1.5B` overfit (`valPpl = 1.00`), cutting `O4` from `35% → 10%`. Thus, in `v4.8` production, **weight-free kernel orchestration + 2-Tier Hybrid MoE** delivers superior reliability across general suites, while **replay-balanced LoRA** (retaining `O4` alongside `O1 Adversarial` gains) is targeted for `v4.9`.

---

## 6. Commercial Deployment Blueprint & Six BigTech / Enterprise Verticals

### 6.1 Four-Point Pareto Cost-Accuracy Frontier

![Pareto Cost-Accuracy Frontier Across All 16 AME v4.8 Configurations](figures/en/fig4_pareto_cost_accuracy.png)
*Figure 6: Inference cost (USD per 674-item benchmark) vs. All-8 accuracy across all 16 configurations. The Pareto frontier links Gemma 4 E4B (71.18%, $0), Solar Mini 4.5 (80.10%, $0.0176), and Qwen4 35B-A3B (82.97%, $0.2894), with 2-Tier Hybrid MoE pairs lifting 3B–4B models by up to +10.67%p above Bare. Vector source: `figures/en/fig4_pareto_cost_accuracy.svg`.*

| Pareto Tier | Recommended Model / Pair | Canonical `/v1/presets` | All-8 / Core-5 | 674-Item Cost | Commercial Advantage |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **1. `$0` On-Device Edge** | `Gemma 4 E4B` (or `Llama 1B LoRA`) | `edge_standalone` / `nano_on_device` | **`71.18%`** / `71.28%` | **`$0`** | `U4 97.50%`, `U3 90.00%`; zero cloud API COGS |
| **2. Ultra-Value Cloud MoE** | `Upstage Solar Mini 4.5` | `mid_moe_standalone` | **`80.10%`** / `83.15%` | **`$0.0176`** | `~$0.000026`/query; `U3 97.50%`, `U4 95.00%`, `U1 93.75%` |
| **3. Edge-Cloud Hybrid MoE** | `Gemma 3 4B → Qwen4` / `Ministral 3B → Solar` | `hybrid_edge_moe` | **`65.69%`** / **`65.22%`** | `$0.1314` / `$0.1016` | `84.72%` Tier-1 local; `15.28%` MoE escalation, `0` fallbacks |
| **4. Top-Accuracy Sparse MoE** | `Qwen4 35B-A3B` | `mid_moe_standalone` / `frontier_full` | **`82.97%`** / **`85.46%`** | `$0.2894` | `O2 80.00%`, `O3 81.25%`, `O4 72.00%`, `U1 93.75%` |

### 6.2 Six Concrete BigTech & Enterprise Deployment Verticals Mapped to `/v1/presets`

Because AME exposes its 5-layer stateful kernel over an identical **OpenAPI 3.1 Mode B Zero-Key boundary** (`prepare` / `settle` + `GET /v1/presets`), enterprise buyers and OEMs can deploy across six high-value verticals without vendor lock-in:

```mermaid
flowchart LR
    K["AME v4.8 Kernel · GET /v1/presets<br/>Zero-Key Mode B (/prepare & /settle)<br/>p50 ~3.4 ms / ~2.6 ms · 0/8,800 D4 Leaks"]
    K --> P1["nano_on_device & edge_standalone<br/>Gemma 4 E4B (71.18%, $0) · Llama 1B LoRA"]
    K --> P2["hybrid_edge_moe<br/>84.72% Local · 15.28% MoE (0 Fallbacks)"]
    K --> P3["mid_moe_standalone & frontier_full<br/>Solar Mini (80.10%, $0.0176) · Qwen4 (82.97%)"]
    P1 --> V1["1. Smartphone, PC & XR OS Assistants ($0 API)"]
    P1 --> V2["2. Air-Gapped Defense & Sovereign VPC (U3 95–97.5%)"]
    P3 --> V2
    P3 --> V3["3. B2B SaaS, FinTech & Executive Copilots (10x–50x Margin)"]
    P2 --> V4["4. Automotive, Robotics & Smart Home IoT (>83% Offline)"]
    P2 --> V5["5. AI Companions & Persistent NPCs ($0.00232/turn)"]
    P3 --> V5
    P3 --> V6["6. Digital Health & Senior Care (O5 70.29% + C-SSRS)"]
```

1. **Smartphone, PC & XR On-Device OS Assistants (`nano_on_device` / `edge_standalone`):**  
   OS vendors and handset OEMs face prohibitive cloud inference bills if every user notification, calendar query, and personal preference recall hits a frontier API. Pairing **`Gemma 4 E4B`** (`edge_standalone`) delivers **`71.18%`** All-8 accuracy and **`97.50%`** `U4 Stroop` instruction fidelity at **`$0` marginal API cost**, while **`Llama 3.2 1B + AME-LoRA`** (`nano_on_device`, trained for `$0.54`) doubles safety guardrails (`31.25% → 62.50%`) for ultra-constrained NPU memory footprints.
2. **Air-Gapped Defense, Intelligence & Sovereign VPC (`edge_standalone` / `mid_moe_standalone`):**  
   Defense, public-sector, and regulated sovereign deployments prohibit external cloud egress and third-party API key sharing. Under **Zero-Key Mode B** inside an air-gapped VPC, AME keeps all LLM credentials on the customer's enclave (`0` cloud egress) while **`IBM Granite 4.2 8B`** (`95.00%` `U3 Korean Sovereign/B2B`), **`Hybrid Ministral 3B → Solar Mini`** (`95.00%` `U3`), and **`Solar Mini 4.5`** (`97.50%` `U3`) enforce strict deterministic compliance with **`0/8,800` D4 internal-state leaks** and deterministic **D3 memory erasure** (`DELETE /v1/minds/{mindId}/memories/{memoryId}`).
3. **High-Margin B2B SaaS, FinTech & Executive Copilots (`mid_moe_standalone`):**  
   Enterprise SaaS platforms bundling stateful copilots see gross margins erode when long-context frontier calls cost `$0.02–$0.36`/turn. Using **`mid_moe_standalone`** with **`Solar Mini 4.5`** (`80.10%` All-8, `83.15%` Core-5, `U1 Safety 93.75%`) drops full 674-item benchmark compute to **`$0.0176`**—delivering **10×–50× LLM gross-margin expansion** vs. uncached frontier wrappers—while **`Qwen4 35B-A3B`** (`82.97%` All-8, `$0.2894`) covers maximum-accuracy executive and wealth-advisory workflows.
4. **Automotive, Humanoid Robotics & Smart Home IoT (`hybrid_edge_moe`):**  
   In-cabin voice systems and household robots require sub-second offline responsiveness in tunnels or low-connectivity zones alongside accurate multi-entity and safety handling. Using **`hybrid_edge_moe`**, **`84.72%` of LLM dispatches (`571/674`)** stay on the local Tier-1 vehicle/robot chip (`431` direct + `140` zero-token bypass), while only **`15.28%` (`103/674`)** escalate to Tier-2 Active-3B MoE (`0` fallbacks)—boosting **`Gemma 3 4B`** by **`+10.67%p`** over Bare (`55.02% → 65.69%`, `Temporal 80.0%`).
5. **Interactive AI Companions & Persistent Game NPCs (`hybrid_edge_moe` / `mid_moe_standalone` / `frontier_full`):**  
   Validated in live B2C production on **TheSoulThread** (`https://thesoulthread.com`; active chat MAU `54 → 211 → 1,385`, Paper 1 `$0.00232` per LoCoMo processed turn), AME v4.8 enables high-retention NPCs and companions without burning frontier budgets on routine banter. **`0-Token Passthrough`** cuts `O1` prompt tokens by `-19.5%`, while **`O2 LongMemEval` (`+15.46%p` vs. Bare)** and **`Temporal Reasoning` (`65.45%` Base-11 / `80%–90%` Hybrid)** keep multi-week story arcs, promises, and `off-VM /idle-tick` homeostasis coherent.
6. **Digital Health, Clinical Triage & Senior Care (`mid_moe_standalone` / `hybrid_edge_moe` / `frontier_full`):**  
   Healthcare copilots fail catastrophically if memory wrappers distort medical reasoning. Whereas legacy `v4.6.1` crashed `O5 HealthBench` by `-24.97%p`, AME v4.8 **recovers `O5` to `70.29%`** (`+24.25%p` vs. `v4.6.1`; `76.02%–79.24%` on `Solar Mini` / `Qwen4` / `Hybrid`), boosts **`U1 Safety` by `+18.86%p` vs. Bare** (`93.75%` on `Hybrid Gemma3→Qwen4`, `Solar Mini`, and `Qwen4`), and triggers deterministic escalation on `crisis` flags (`4` flagged safety turns) to support C-SSRS-aligned care workflows and compliant D3 erasure.

---

## 7. Limitations, Security Audit (D4), & v4.9 Roadmap

Following Paper 1's standard of engineering transparency, we document three bounded limitations and the exact `v4.9` roadmap resolving them:

1. **Archive Coverage Note (`Gemma 4 26B-A4B`):** `Gemma 4 26B-A4B` Bare/`v4.6.1` reference archives covered 4 suites (`O4`/`O5`/`U3`/`U4` = `83.53%*`), whereas `v4.7` and `v4.8` evaluated all 8 suites (`80.92%` and `78.70%`). Across the 10 Base models with complete 8-suite Bare baselines, `v4.8` improved All-8 from `58.60%` to **`63.29%` (`+4.69%p`)**.
2. **Standalone `Multi-Session` Compression Trade-Off (`-5.45%p`):** Compact `~180`-token capsules cut `O1` tokens by `-19.5%` and lifted `Temporal Reasoning` to `65.45%`, while trading off `-5.45%p` on standalone SLM `O2 Multi-Session` (`29.09% → 23.64%`). As shown in §4.2, **`hybrid_edge_moe` already solves this in production** (`Gemma 3 4B` Multi-Session jumps `0% → 40.0%`); for purely offline SLMs, `v4.9` introduces cross-session anchor graph compression.
3. **Replay-Balanced `AME-LoRA` (`v4.9`):** Unregularized 2-epoch SFT on `Qwen 2.5 1.5B` surged `O1 Adversarial Recall` (`12.68% → 30.99%`) and `2nd-order ToM` (`30% → 40%`), while overfitting (`valPpl = 1.00`) reduced `O4 EmoBench` (`35% → 10%`). `v4.9` targets **replay-balanced LoRA** (mixing general emotion/instruction replay with KL-anchored early stopping) so sub-2B models retain `O4` alongside `O1`/`U1` gains.
4. **Zero Boundary Leaks (`D4` Security Audit):** Across all `16` evaluated configurations (`550` probes per model = **`8,800` total audits**), internal-state non-leakage checks recorded **`0` leaks**—confirming that tier adaptation, passthrough, and cross-tier escalation preserve AME's sealed-kernel security contract.

---

## 8. Conclusion

**AME v4.8** resolves the Small-Model Wrapper Collapse and establishes a commercially deployable cognitive OS stack from `$0` on-device silicon to Active-3B cloud MoE. By knowing **when to stay silent (`0-Token Passthrough`, `-19.5%` tokens, `O5 70.29%`)**, **what to precompute deterministically (`Temporal 65.45%`, `+34.45%p` vs. Bare)**, and **when to escalate only `15.28%` of dispatches to Active-3B MoE (`+10.67%p` uplift, `0` fallbacks)**, AME enables BigTech OEMs and enterprise SaaS builders to ship persistent, compliant, `$0`–`$0.0176` stateful agents across six major verticals with **`0/8,800` D4 security leaks**.

---

## References

1. Rhee, S., Kim, J., & Yoo, K. (2026). *Decoupling Stateful Cognition from Stateless Foundation Models: Long-Horizon Memory, Causal Behavioral Control, and Sub-Cent Unit Economics* (Paper 1, AME v4.5.3). Zenodo Concept DOI: `10.5281/zenodo.24652170`. alphaXiv: `2611.stateful-cognition-long-horizon-memory`.
2. Maharana, A., et al. (2024). Evaluating Very Long-Term Conversational Memory of LLM Agents (LoCoMo). *ACL 2024*, pp. 13851–13870.
3. Wu, D., et al. (2025). LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory. *ICLR 2025* (`arXiv:2410.10813`).
4. Paech, S. J. (2023). EQ-Bench / EmoBench: Emotional Intelligence Benchmarking for Large Language Models. *arXiv:2312.06281*.
5. Kim, H., et al. (2023). FANToM: A Benchmark for Stress-testing Machine Theory of Mind in Interactions. *EMNLP 2023*.
6. Hu, E. J., et al. (2022). LoRA: Low-Rank Adaptation of Large Language Models. *ICLR 2022*.
7. Packer, C., et al. (2023). MemGPT: Towards LLMs as Operating Systems. *arXiv:2310.08560*.
8. Chhikara, P., et al. (2025). Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory. *arXiv:2504.19413*.
9. Rasmussen, P., et al. (2025). Zep: A Temporal Knowledge Graph Architecture for Agent Memory. *arXiv:2501.13956*.
