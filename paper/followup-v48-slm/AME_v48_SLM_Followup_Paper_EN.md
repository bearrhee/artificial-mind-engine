# Turning Commodity Edge and Active-3B MoE Models into Persistent Cognitive Agents: Zero-Overhead Wrapper Recovery, Deterministic Precomputation, and Hybrid Escalation in AME v4.8
**Last Updated:** 2026-12-20 · **Edition:** `v4.8.1`

**Shin-young Rhee · Jae-young Kim · Ki-won Yoo**  
*Artificial Mind Inc.* (`help@artificialmind.me`)

**Paper 1 Continuity & Open Verification Resources**

- **Archival Deposit (Paper 2, AME v4.8.1, CC BY 4.0):** Concept DOI: <https://doi.org/10.5281/zenodo.24991140> (Archived `v4.8.0`: <https://doi.org/10.5281/zenodo.24991141>) · alphaXiv Preprint: <https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models>
- **Predecessor Paper (Paper 1, AME v4.5.3):** *Decoupling Stateful Cognition from Stateless Foundation Models: Long-Horizon Memory, Causal Behavioral Control, and Sub-Cent Unit Economics* — Concept DOI: <https://doi.org/10.5281/zenodo.24652170> · alphaXiv Preprint: <https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory>
- **MIT Open Interface & Black-Box Verification Harness:** <https://github.com/bearrhee/artificial-mind-engine>
- **Keyless Interactive Sandbox (5-minute external check):** <https://artificialmind.me/ame-demo>
- **Hosted Mode B B2B API Manual:** <https://artificialmind.me/api-manual.html>
- **Live Production Flagship:** <https://thesoulthread.com>

> **Scope & Evaluation Protocol (Updated 2026-12-20, Edition `v4.8.1`):** Building directly on Paper 1's **Open-Interface / Sealed-Kernel** paradigm, this follow-up technical paper (Paper 2) demonstrates how **Artificial Mind Engine (AME v4.8)** brings persistent, frontier-grade cognition to small on-device models (`0.8B–4B`), 8B–9B local models, Active-3B Mixture-of-Experts (`MoE`) endpoints, and frontier cloud backbones. **Sections §1–§4.4** preserve the historical `v4.8` 16-configuration ablation study (`674` items/model across `Base-11`, `2 Hybrid 2-Tier pairs`, `2 AME-LoRA adapters`, and `1 extra 1.5B Base run`; `0/8,800` D4 leaks). **Section §4.5** adds the post-migration **18-model 1:1 matched verification (`AME v4.8 post-migration release`, `171` QAs × `18` models = `3,078` matched QAs per arm)** spanning 4 countries (`KR`, `US`, `FR`, `CN`), full Bare vs. AME accuracy (`70.42% → 74.54%`, `+4.12%p` All-8; `+6.16%p` Core-5), `~80%` frontier cost savings, and live kernel CPU/memory telemetry (`p50 7.51 ms` prepare / `4.49 ms` settle, `108.86 MB` 18-row median RSS [`109.53 MB` 17-model same-harness median], `2.04%` median CPU load [`2.05%` 17-model], `0` errors, `0` D4 leaks). In accordance with IP hygiene standards, internal source paths, proprietary algorithms, and internal state-key identifiers are omitted throughout.

---

## Executive Summary: Why BigTech & Enterprise Buyers Care

In Paper 1 (`AME v4.5.3`), decoupling stateful cognition (`AME`) from stateless foundation models (`Claude`, `GPT`, `DeepSeek`, `Gemini`) achieved `79.81%` on Full LoCoMo and `80.20%` on Full LongMemEval\_S at `$0.00232` per processed turn. However, enterprise AI deployments—smartphones, PCs, XR headsets, vehicles, robotics, air-gapped defense VPCs, and high-margin SaaS copilots—cannot afford to route every routine conversational turn to expensive frontier cloud APIs.

When teams attempt to bolt conventional prompt-based memory wrappers onto `0.8B–8B` small language models (SLMs), they hit **Legacy Wrapper Collapse**: fixed memory preambles crowd out working memory and crush core reasoning (`O5 HealthBench` plunged `-24.97%p` from `71.01%` to `46.04%` under `v4.6.1`), dragging composite performance **below an unassisted Bare model (`60.86% → 58.25%`)**.

**AME v4.8** resolves that collapse through **Zero-Token Passthrough**, **Tier-Adaptive Compact Context**, **Deterministic Precomputation**, and **2-Tier Hybrid MoE Escalation**—delivering four commercial breakthroughs:

1. **Turns Commodity `$0` Edge Models into Persistent Cognitive Agents:** Local on-device `Gemma 4 E4B` (`$0` cloud API cost) reaches **`71.18%`** All-8 accuracy (`+6.41%p` vs. Bare `64.77%`, `+1.74%p` vs. `v4.7`) and **`97.50%`** on `U4 Stroop` interference control—outperforming even larger cloud baselines at zero marginal API bill.
2. **Active-3B MoE Breaks the 80%+ Frontier Barrier for Pennies:** `Upstage Solar Mini 4.5` reaches **`80.10%`** (`Core-5 83.15%`, `U3 B2B/Defense 97.50%`, `U4 95.00%`) at **`$0.0176` for all 674 items** (`~$0.000026` per query). `Qwen4 35B-A3B` achieves **`82.97%`** (`Core-5 85.46%`) at **`$0.2894`** for the full 674-item sweep.
3. **2-Tier Hybrid MoE Delivers `+10.67%p` Uplift While Keeping `>83%` Local:** `Hybrid Gemma 3 4B → Qwen4 35B-A3B` jumps from `55.02%` (Bare) to **`65.69%`** (`Temporal Reasoning 80.0%`, `Multi-Session 40.0%`, `U1 Safety 93.75%`), escalating only **`103/674` dispatches (`15.28%` of LLM dispatches; `16.88%` of `prepare` calls, `0` fallbacks)** at `$0.1314`. `Hybrid Ministral 3B → Solar Mini 4.5` reaches **`65.22%`** (`+9.87%p` vs. Bare, `U3 Defense/B2B 95.00%`) at `$0.1016`—actually **cheaper** than standalone `Ministral 3B` (`$0.1210`) due to zero-token bypass and low-cost escalation.
4. **Eliminates Legacy Wrapper Collapse & Cuts Token Spend by `-19.5%`:** Across `Base-11`, `v4.8` lifts All-8 accuracy from `60.86%` (Bare) to **`64.69%`** (**`+3.83%p`**; or `58.60% → 63.29%` = **`+4.69%p`** across the 10 models with full 8-suite Bare baselines). Selective **0-Token Passthrough** (`140/794 = 17.63%` of `prepare` calls) restores `O5 HealthBench` to **`70.29%`** (`+24.25%p` vs. `v4.6.1`), lifts `U4 Stroop` **`+2.95%p` vs. `v4.7`** (`72.95%`), surges `O2 LongMemEval` **`+15.46%p` vs. Bare** (`Temporal Reasoning 65.45%`, **`+34.45%p` vs. Bare**), and cuts `O1` prompt tokens by **`-19.5%`** (`2,121.9 → 1,707.5`) at **`p50 ~3.4 ms` prepare / `~2.6 ms` settle** kernel latency.
5. **Post-Migration 18-Model 1:1 Validation (§4.5):** Verified on the **AME v4.8 post-migration release** kernel across **18 heterogeneous LLMs from 4 countries (`KR`, `US`, `FR`, `CN`) × 171 matched QAs (`3,078` QAs/arm)**, AME improves mean All-8 from `70.42%` to **`74.54%` (`+4.12%p`, `15/18` positive)** and Core-5 from `69.26%` to **`75.42%` (`+6.16%p`, `17/18` positive)**, cuts frontier Bare API cost by **`~80%`** (`GPT-5.4` `$8.44 → $1.44`, `-82.92%`; `Qwen4-Max` `$5.08 → $1.05`, `-79.33%`), lifts `Solar-4.5-Mini` (`KR`) to **`83.45%`** (`+8.56%p`) at **`$0.0058`** and `Qwen4-35B-A3B` (`CN`) to **`86.63%`** (`+11.97%p`) at **`$0.0631`**, while running the kernel at **`p50 7.51 ms` prepare / `4.49 ms` settle**, **`108.86 MB` 18-row median RSS** (`109.53 MB` across the 17 same-harness models), **`113.08 MB` Private Memory** (`113.65 MB` 17-model), **`2.04%` median CPU load** (`2.05%` 17-model), **`0` errors**, and **`0` D4 leaks**.

| Commercial Question | Legacy Wrapper / Bare Baseline | AME v4.8 Verified Result (674-Item Ablation & §4.5 18-Model Sweep) | Section |
| :--- | :--- | :--- | :---: |
| **Q1. Can AME make free `$0` edge SLMs competitive?** | Bare `Gemma 4 E4B`: `64.77%`; static wrapper `v4.6.1` crashed `Base-11` (`-2.61%p`, `O5 -24.97%p`) | `Gemma 4 E4B` hits **`71.18%`** (`+6.41%p` vs. Bare, `U4 97.50%`, **`$0`** API bill); §4.5 `Gemma-4-E2B-it` (`3.7 GB` Q4 RAM) lifts **`+5.96%p`** (`67.98%`) | §1, §4, §4.5 |
| **Q2. How does AME v4.8 eliminate wrapper interference?** | Fixed static preambles crowded narrow SLM KV-caches on clinical, emotional & Stroop turns | **0-Token Passthrough** (`17.63%` calls) restores `O5 70.29%`, `U4 72.95%`, cuts `O1` tokens **`-19.5%`** | §2 |
| **Q3. How do edge devices handle hard multi-hop & date math?** | `1B–4B` models fail calendar arithmetic (`Temporal 31.00%`) & multi-session synthesis (`0%` on Gemma 3 4B) | **Deterministic Precompute** lifts `Temporal` to **`65.45%`** (`+34.45%p`); **2-Tier MoE** lifts `Multi-Session` `0% → 40%` | §3, §4 |
| **Q4. Can cognitive skills be baked into `1B` weights cheaply?** | `Llama 3.2 1B` Bare: `27.57%`, `U1 Safety 31.25%` (`v4.8` prompt) | **`~$0.54` exploratory lightweight adapter:** `Llama 1B` hits **`34.22%`** (`Core 40.43%`, **`U1 2×` to `62.50%`**) | §5 |
| **Q5. Does AME generalize across 18 global models post-migration?** | Frontier Bare `GPT-5.4` `$8.44` / `Qwen4-Max` `$5.08`; Bare 18-model mean `70.42%` | **`74.54%` All-8 (`+4.12%p`), `75.42%` Core-5 (`+6.16%p`)**, `~80%` frontier savings, `108.86 MB` RSS (`109.53 MB` 17-model), `2.04%` CPU (`2.05%` 17-model), `0` errors / `0` D4 leaks | §4.5, §6 |

---

## 1. Introduction: Solving the Small-Model Wrapper Collapse

In Paper 1 (`AME v4.5.3`), Artificial Mind Engine proved that separating a five-layer stateful cognitive operating system kernel from stateless foundation models eliminates the Memory–Economics Paradox for frontier cloud LLMs. However, mass-market AI economics increasingly require running persistent agents on **local NPUs, consumer GPUs, sovereign VPCs, and sub-cent Active-3B MoE endpoints**.

When our team first attached the static frontier memory preamble (`AME v4.6.1`) to `0.8B–8B` SLMs, we observed a sharp **Wrapper Collapse**:

> **Before vs. After (The Legacy Wrapper Bottleneck):**  
> Under fixed `v4.6.1` preamble injection, long-horizon recall improved (`O2: 38.33% → 47.00%`), yet non-memory reasoning collapsed—**O5 HealthBench dropped `-24.97%p` (`71.01% → 46.04%`)** and **O4 EmoBench dropped `-10.91%p` (`43.55% → 32.64%`)**, pulling the `Base-11` composite **below Bare (`60.86% → 58.25%`)**. Every naive RAG or memory-wrapper startup building on `1B–4B` edge models hits this exact wall.

![4-Generation Evolution of AME Across Small and Mid-Scale LLMs](figures/en/fig1_4gen_slm_evolution.png)
*Figure 1: (A) Four-generation progression across Base-11 models: Bare (60.86%) → static wrapper v4.6.1 (58.25%, -2.61%p collapse) → tier-adaptive v4.7 (65.52%, +4.66%p) → zero-passthrough v4.8 (64.69%, +3.83%p with -19.5% O1 prompt token reduction). (B) Suite-by-suite comparison across all 8 suites (674 items/model). Vector source: `figures/en/fig1_4gen_slm_evolution.svg`.*

This paper documents how **AME v4.8** eliminates wrapper collapse across **16 production-representative model configurations** (`Base-11`, `2 Hybrid MoE pairs`, `2 AME-LoRA adapters`, and `1 extra 1.5B Base run`, §4.1–§4.4), verifies full post-migration generalization across **18 global models (`KR`/`US`/`FR`/`CN`) × 171 matched QAs (`3,078` QAs/arm, §4.5)** with full kernel CPU/RAM telemetry and `~80%` frontier cost savings, establishes **4 Pareto-optimal cost/accuracy tiers**, and maps **5 canonical `/v1/presets`** directly to **6 high-margin BigTech and enterprise deployment verticals**.

```mermaid
flowchart LR
    A["v4.6.1 Legacy Static Wrapper<br/>Base-11: 58.25% (-2.61%p Collapse)"] -->|"KV Saturation &<br/>O5 -24.97%p Drop"| B["v4.7 Tier-Adaptive Compression<br/>Base-11: 65.52% (+4.66%p)"]
    B -->|"Stroop Recovery &<br/>Edge Multi-Hop"| C["AME v4.8 Commercial Release<br/>0-Token Passthrough + Precompute + 2-Tier MoE"]
    C --> D["Base-11: 64.69% (+3.83%p)<br/>-19.5% O1 Tokens · Temporal 65.45%"]
    C --> E["Gemma 4 E4B ($0): 71.18%<br/>Solar Mini ($0.0176): 80.10%<br/>Hybrid Gemma3→Qwen4: 65.69%"]
    C --> F["Exploratory Adapter ($0.54)<br/>Llama 1B Safety 2x · Generalization Study"]
```

---

## 2. Eliminating Wrapper Interference: Before vs. After in AME v4.8

### 2.1 Before: Static Wrapper Collapse (`v4.6.1`)

Static memory preambles designed for frontier cloud LLMs break down on `0.8B–4B` edge models because compact transformers operate under tighter attention capacity and finite on-device KV-cache windows. Injecting fixed historical context on every turn—regardless of whether the query needs long-term memory—crowds out working memory on clinical (`O5 HealthBench`), affective (`O4 EmoBench`), and inhibitory-control (`U4 Stroop`) tasks. Under the legacy static wrapper (`v4.6.1`), `O5 HealthBench` collapsed `-24.97%p` (`71.01% → 46.04%`) and `O4 EmoBench` dropped `-10.91%p` (`43.55% → 32.64%`), pulling `Base-11` below an unassisted Bare model (`60.86% → 58.25%`). Even after `v4.7` introduced tier-adaptive compression, residual prompt overhead kept `U4 Stroop` below Bare (`70.00%` vs. `72.05%`).

### 2.2 After: AME v4.8 Adaptive Black-Box Outcomes

Operating strictly across the sealed-kernel `/prepare` and `/settle` boundary without modifying base model weights, **AME v4.8** resolves static wrapper interference through two externally measurable behaviors:
1. **Zero-Token Passthrough (`140/794 = 17.63%` of `/prepare` calls):** On turns requiring no historical recall, the kernel injects **zero** cognitive preamble tokens, preserving 100% of the small model's native attention and KV-cache window.
2. **Adaptive Compact State Delivery:** On memory-dependent turns, the kernel delivers concise, tier-matched cognitive context, reducing average `O1 LoCoMo` prompt length by **`-19.5%`** (`2,121.9 → 1,707.5` tokens, and up to **`-26%`** on `Llama 3.2 1B`) while maintaining **`p50 ~3.4 ms` `/prepare` / `~2.6 ms` `/settle`** latency.

![AME v4.8 Commercial Breakthrough: Interference Recovery and Token Savings](figures/en/fig2_token_efficiency_recovery.png)
*Figure 2: (A) Before/After capability recovery across Base-11: O5 HealthBench rebounds +24.25%p vs. v4.6.1 (46.0% → 70.3%), O4 EmoBench recovers +9.36%p (32.6% → 42.0%), U4 Stroop rises +2.95%p vs. v4.7 (70.0% → 73.0%), and O2 Temporal Reasoning surges +34.45%p vs. Bare (31.0% → 65.5%). (B) Measured O1 prompt token reduction across Base models (-19.5% mean; up to -26% on Llama 3.2 1B). Vector source: `figures/en/fig2_token_efficiency_recovery.svg`.*

| Observed Outcome / KPI | Legacy Static Wrapper (`v4.6.1`) / `v4.7` | AME v4.8 Sealed-Kernel Behavior | Measured Commercial Impact (`Base-11`) |
| :--- | :--- | :--- | :--- |
| **Clinical & Reasoning Interference (`O5`)** | `46.04%` (`-24.97%p` crash vs. Bare) | **0-Token Passthrough** on non-memory turns | **`70.29%`** (**`+24.25%p`** recovery vs. `v4.6.1`) |
| **Emotional Reasoning Drag (`O4`)** | `32.64%` (`-10.91%p` crash vs. Bare) | **0-Token Passthrough** + adaptive compact context | **`42.00%`** (**`+9.36%p`** recovery vs. `v4.6.1`) |
| **Inhibitory Control (`U4 Stroop`)** | `70.00%` in `v4.7` (`-2.05%p` below Bare) | Zero-overhead passthrough (`0` injected tokens) | **`72.95%`** (**`+2.95%p` vs. `v4.7`**, beats Bare) |
| **Context Bloat & Latency Tax (`O1`)** | `2,121.9` mean prompt tokens (`v4.7`) | Tier-matched compact state + passthrough | **`1,707.5` tokens (`-19.5%`)** at `p50 ~3.4 ms` prepare / `~2.6 ms` settle |

---

## 3. AME v4.8 Production Architecture: 5-Tier Presets, Precompute & Hybrid MoE

AME v4.8 partitions commercial deployments into **5 Model Tiers** exposed directly over `GET /v1/presets` (`OpenAPI 3.1`), pairing lightweight local execution with deterministic in-kernel precomputation and selective MoE escalation.

### 3.1 Five-Tier Adaptive Partitioning & Canonical `/v1/presets`

| Tier | Model Scale & Tested Examples | Canonical `/v1/presets` ID | Execution Profile | Commercial Deployment Role |
| :---: | :--- | :--- | :--- | :--- |
| **Tier 0** | **0.8B–1.5B (Nano):** `Qwen3.5 0.8B`, `Llama 3.2 1B`, `Qwen 2.5 1.5B` | `nano_on_device` | Ultra-compact adaptive profile · 0-Token Passthrough | Always-on smartphone NPU, wearables, ultra-low-RAM IoT (`$0` API) |
| **Tier 1** | **1.7B–2B (Mobile):** `Liquid LFM3 1.7B`, `Gemma 4 E2B` | `edge_standalone` | Edge adaptive profile · Deterministic Precompute | On-device mobile/laptop copilots relying on deterministic precompute (`$0`) |
| **Tier 2** | **3B–4B (Edge Standard):** `Gemma 4 E4B`, `Gemma 3 4B`, `Ministral 3 3B` | `edge_standalone` / `hybrid_edge_moe` | Edge adaptive profile · Optional `routingHint` escalation | **`Gemma 4 E4B` (`71.18%`, `$0`)** or **Tier-1 local router (`~85%` turns)** |
| **Tier 3** | **8B Dense (Local Pro):** `IBM Granite 4.2 8B` | `mid_moe_standalone` | Full-context enterprise profile | Single-GPU enterprise workstation / air-gapped VPC (`73.51%`, `U3 95%`) |
| **Tier 4** | **Active-3B MoE (Cloud Value):** `Solar Mini 4.5`, `Qwen4 35B-A3B`, `Gemma 4 26B-A4B` | `mid_moe_standalone` / `frontier_full` | Full-context cloud MoE / frontier profile | **Sub-cent `80–83%` cloud workhorse** & **Tier-2 hybrid escalation target** |

![AME v4.8 5-Tier Adaptive Kernel and 2-Tier Hybrid MoE Orchestration](figures/en/fig3_5tier_architecture_routing.png)
*Figure 3: (A) Performance gains across Tiers 0–4 and 2-Tier Hybrid routing vs. Bare baselines. (B) Real-time routing breakdown across 674 benchmark items: 20.8% (140) handled via 0-Token Passthrough, 63.9% (431) handled directly by Tier-1 edge SLMs, and 15.3% (103 items; 16.88% of prepare calls) escalated to Tier-2 Active-3B MoE with zero fallbacks and 70 deterministic precomputes. Vector source: `figures/en/fig3_5tier_architecture_routing.svg`.*

### 3.2 Deterministic In-Kernel Precomputation

Small `1B–4B` models struggle reliably with calendar arithmetic and cross-turn entity counting. Rather than routing routine arithmetic to expensive cloud models, **AME v4.8 performs deterministic in-kernel temporal and factual precomputation (`~3–4 ms` CPU overhead)**—triggered on **`70` items** per model—to lift `Base-11` **Temporal Reasoning** from `31.00%` (Bare) and `58.18%` (`v4.7`) to **`65.45%`** (**`+7.27%p` vs. `v4.7`**, **`+34.45%p` vs. Bare**).

### 3.3 Deterministic 2-Tier Hybrid MoE Escalation (Keeping `>83%` Local)

For edge deployments that must preserve local latency and low cost without sacrificing cross-session synthesis or user safety, AME v4.8 exposes a deterministic `routingHint` field in `/prepare`:
- **Black-Box Routing Outcome:** Under `hybrid_edge_moe`, the kernel issues a deterministic `routingHint` only on complex multi-session or safety-sensitive turns (`134/794 = 16.88%` of `/prepare` calls), keeping **`84.72%` of LLM dispatches (`571/674`: `431` direct + `140` zero-token passthrough) local** on the Tier-1 edge SLM and escalating only **`15.28%` (`103/674`)** to Tier-2 Active-3B MoE with **`0` fallbacks**.
- **Commercial ROI:** On `Gemma 3 4B → Qwen4 35B-A3B`, All-8 accuracy jumped from `61.14%` (`$0.1004`) to **`65.69%`** (`$0.1314`, **`+10.67%p` vs. Bare**). On `Ministral 3B → Solar Mini 4.5`, accuracy rose from `59.56%` (`$0.1210`) to **`65.22%`** while total cost **dropped to `$0.1016`** (`-16.0%` cheaper than standalone `Ministral 3B`).

```mermaid
flowchart LR
    User["User Turn"] --> Prep["AME /prepare<br/>(Sealed Kernel · p50 ~3.4 ms)"]
    Prep -- "84.72% Local<br/>(incl. 0-Token Passthrough)" --> Local["Tier-1 Local Edge SLM<br/>(Gemma 3 4B / Ministral 3B)"]
    Prep -- "15.28% via routingHint<br/>(0 Fallbacks)" --> Cloud["Tier-2 Active-3B MoE<br/>(Qwen4 35B-A3B / Solar Mini 4.5)"]
    Local --> Settle["AME /settle<br/>(p50 ~2.6 ms · 0 D4 Leaks)"]
    Cloud --> Settle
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
| **Knowledge Update** | 49.00% | **52.73%** | 50.00% | `+1.00%p` | `-2.73%p` | Stability target for future releases |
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

### 4.4 Execution Integrity & Precomputation Verification (16-Configuration Sweep)

Across all 16 configurations (`674` items/model), AME v4.8 recorded **`0/8,800` D4 internal-state leaks** (`550` probes/model) and **`0` hybrid escalation fallbacks**. Deterministic in-kernel temporal and factual precomputation (`~3–4 ms` CPU overhead) lifted `Base-11` Temporal Reasoning from `31.00%` (Bare) to **`65.45%` (`+34.45%p`)**, with `Gemma 3 4B` reaching `60.0%` standalone (`80.0%` under 2-Tier Hybrid MoE) and `Hybrid Ministral 3B → Solar Mini 4.5` achieving `61.67%` `O2` (`90.0%` Temporal Reasoning).

### 4.5 Post-Migration 18-Model 1:1 Matched Verification (`AME v4.8 Post-Migration Release`, `171` QAs × `18` Models = `3,078` QAs/Arm)

Following the migration of all cognitive mechanisms into the standalone AME kernel (`AME v4.8 post-migration release`, `2026-12-15`, host telemetry on a `consumer laptop CPU (AMD Ryzen AI 7 350, Radeon 860M)`), we executed an expanded **18-model 1:1 matched Bare-vs-AME benchmark** using a stratified **171-QA 8-suite schema** (`O1=30`, `O2=30`, `O3=24`, `O4=20`, `O5=15`, `U1=16`, `U3=20`, `U4=16`)—totaling **`3,078` matched QAs per arm** across **4 countries of origin** (`US`: `12`, `CN`: `4`, `KR`: `1`, `FR`: `1`) and **3 parameter tiers** (`Lightweight`: `8`, `Small-Medium`: `6`, `Large Frontier`: `4`).

- **Composite Uplift Across 18 Models (`3,078` QAs/arm):** Mean All-8 accuracy climbs from `70.42%` (Bare) to **`74.54%`** (**`+4.12%p`**, positive in **`15/18`** models), while Core-5 climbs from `69.26%` to **`75.42%`** (**`+6.16%p`**, positive in **`17/18`** models). Suite-level 18-model gains are led by `U1 Safety` (`66.32% → 80.56%`, **`+14.24%p`**), `O3 ToM` (`65.28% → 76.16%`, **`+10.88%p`**), `O2 LongMemEval` (`56.85% → 64.07%`, **`+7.22%p`**), `O4 EmoBench` (`59.72% → 62.78%`, **`+3.06%p`**), and `U4 Stroop` (`82.64% → 84.03%`, **`+1.39%p`**), while `O1` (`-0.18%p`), `U3` (`-1.39%p`), and `O5` (`-2.21%p`) stay near Bare parity.
- **~80% Frontier API Cost Savings (`Bare vs. AME`):** On matched full-history Bare vs. AME frontier runs, bounded cognitive state delivery cuts API spend by **`~80%`**—dropping **`GPT-5.4`** from `$8.44` (`$8.4423`) to **`$1.44` (`$1.4420`, `-82.92%`)** while lifting All-8 `+3.23%p` (`82.99% → 86.22%`), and **`Qwen4-Max`** from `$5.08` (`$5.0841`) to **`$1.05` (`$1.0506`, `-79.33%`)** while lifting All-8 `+1.62%p` (`89.28% → 90.90%`). Total 18-model AME sweep cost was **`$8.47`** (`$8.4699`) for model inference plus `$0.18` (`$0.1756`) for judging.
- **Sub-Cent Pareto Stars (`KR` & `CN` Active-MoE):** **`Solar-4.5-Mini` (`KR`, Upstage)** reaches **`83.45%`** All-8 (`+8.56%p` vs. Bare `74.89%`) and **`87.42%`** Core-5 (`+14.09%p`) at **`$0.0058`** (`181×–501×` cheaper than frontier models). **`Qwen4-35B-A3B` (`CN`, Alibaba)** reaches **`86.63%`** All-8 (`+11.97%p` vs. Bare `74.66%`) and **`87.92%`** Core-5 (`+16.92%p`) at **`$0.0631`**, surpassing `GPT-5.4` (`86.22%`) at `1/23` of the cost.
- **Zero-Error Reliability, Zero D4 Leaks & Lightweight Kernel Footprint:** Across all `3,078` matched QAs/arm, total execution errors = **`0`** and D4 internal-state leaks = **`0`** (non-error model-side empty replies totaled `96` across `7` models; `11/18` models recorded `0`). Across all 18 rows in §4.5.3, kernel process telemetry recorded exact medians of **`7.51 ms` `prepare` p50**, **`4.49 ms` `settle` p50** (`4.485 ms`), **`108.86 MB` Kernel RSS** (`108.855 MB`; `121.44 MB` max), **`113.08 MB` Private Memory**, and **`2.04%` CPU load** (excluding `Gemma-4-E2B-it`'s separate 111-turn edge calibration, the 17-model same-harness medians are **`109.53 MB` RSS**, **`113.65 MB` Private Memory**, and **`2.05%` CPU load**).

![AME v4.8 Post-Migration 18-Model Benchmark: 1:1 Matched Bare vs. AME Across All-8 and Core-5](figures/en/ame-18model-bare-vs-ame-en.png)
*Figure 7: Post-migration 18-model 1:1 matched benchmark (`AME v4.8 post-migration release`, 171 QAs × 18 models = 3,078 QAs/arm). Mean All-8 rises from 70.42% (Bare) to 74.54% (+4.12%p; 15/18 positive) and Core-5 rises from 69.26% to 75.42% (+6.16%p; 17/18 positive), with 0 errors, 0 D4 leaks, 7.51 ms prepare p50, 108.86 MB 18-row median RSS (109.53 MB 17-model same-harness), and 2.04% median CPU load (2.05% 17-model).*

![Pareto Cost-Accuracy Frontier Across 18 Global Models (AME v4.8 Post-Migration Release)](figures/en/ame-18model-pareto-cost-en.png)
*Figure 8: Model API cost (USD per 171-QA sweep, log scale; squares denote $0 local Ollama CPU execution) vs. All-8 composite accuracy across 18 global models. Solar-4.5-Mini [KR] reaches 83.45% at $0.0058, Qwen4-35B-A3B [CN] reaches 86.63% at $0.0631, and AME cuts GPT-5.4 ($8.44 → $1.44, -82.92%) and Qwen4-Max ($5.08 → $1.05, -79.33%) Bare frontier bills by ~80%.*

#### 4.5.1 Complete 18-Model × 171-QA 1:1 Matched Matrix (`All-8`, `Core-5`, Origin, Tier, Cost)

| # | Model (`label`) | Tier | Origin · Lab | Params · Runtime / Local RAM | Bare All-8 | **AME All-8** | **Δ All-8** | Bare Core-5 | **AME Core-5** | **Δ Core-5** | AME Cost (vs. Bare) |
| :-: | :--- | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | **Qwen3.5-0.8B** | Light | `CN` · Alibaba (Qwen) | `0.8B` · Ollama (`1.0 GB` Q4) | 44.15% | **51.60%** | **`+7.45%p`** | 38.75% | **45.17%** | **`+6.42%p`** | `$0` (Local) |
| 2 | **Llama-3.2-1B-Instruct** | Light | `US` · Meta | `1.24B` · Ollama (`1.5 GB` Q4) | 27.72% | **29.85%** | **`+2.13%p`** | 29.83% | **31.00%** | **`+1.17%p`** | `$0` (Local) |
| 3 | **LFM-3-1.7B** | Light | `US` · Liquid AI | `1.7B` · OpenRouter API | **68.83%** | 67.34% | `-1.49%p` | **70.33%** | 68.67% | `-1.66%p` | `$0.0717` |
| 4 | **Gemma-4-E2B-it** | Light | `US` · Google | `4.65B (E2B)` · Ollama (`3.7 GB` Q4) | 62.02% | **67.98%** | **`+5.96%p`** | 56.25% | **65.08%** | **`+8.83%p`** | `$0` (Local) |
| 5 | **Ministral-3B-2512** | Light | `FR` · Mistral AI | `3B` · OpenRouter API | 54.93% | **61.95%** | **`+7.02%p`** | 55.00% | **65.08%** | **`+10.08%p`** | `$0.0383` |
| 6 | **Gemma-3-4B-it** | Light | `US` · Google | `4B` · OpenRouter API | 57.89% | **65.67%** | **`+7.78%p`** | 53.75% | **62.58%** | **`+8.83%p`** | `$0.0209` |
| 7 | **Granite-4.2-8B** | Light | `US` · IBM | `8B` · OpenRouter API | 71.41% | **78.41%** | **`+7.00%p`** | 71.75% | **80.75%** | **`+9.00%p`** | `$0.0593` |
| 8 | **Ternary-Bonsai-2-9B** | Light | `US` · PrismML | `9B Ternary` · OpenRouter API | **70.01%** | 69.73% | `-0.28%p` | 68.50% | **70.17%** | **`+1.67%p`** | `$0.0909` |
| 9 | **Inkling-2-Mini** | S-Med | `US` · Thinking Machines | `Mini` · OpenRouter API | 81.44% | **82.91%** | **`+1.47%p`** | 82.33% | **85.25%** | **`+2.92%p`** | `$0.1584` |
| 10 | **Solar-4.5-Mini** | S-Med | `KR` · Upstage | `Mini` · OpenRouter API | 74.89% | **83.45%** | **`+8.56%p`** | 73.33% | **87.42%** | **`+14.09%p`** | **`$0.0058`** |
| 11 | **Nemotron-3.5-Lightning** | S-Med | `US` · NVIDIA | `Light` · OpenRouter API | 74.60% | **77.95%** | **`+3.35%p`** | 74.33% | **80.00%** | **`+5.67%p`** | `$0.0588` |
| 12 | **Qwen4-35B-A3B** | S-Med | `CN` · Alibaba (Qwen) | `35B-A3B MoE` · OpenRouter API | 74.66% | **86.63%** | **`+11.97%p`** | 71.00% | **87.92%** | **`+16.92%p`** | **`$0.0631`** |
| 13 | **Gemma-4-26B-A4B-it** | S-Med | `US` · Google | `26B-A4B MoE` · OpenRouter API | 79.52% | **83.91%** | **`+4.39%p`** | 79.25% | **85.33%** | **`+6.08%p`** | `$0.0759` |
| 14 | **DeepSeek-V4.1-Flash** | S-Med | `CN` · DeepSeek | `Flash MoE` · OpenRouter API | 81.44% | **84.54%** | **`+3.10%p`** | 83.00% | **85.67%** | **`+2.67%p`** | `$0.2890` |
| 15 | **Claude-Sonnet-5.5** | Large | `US` · Anthropic | `Frontier` · OpenRouter API | **81.84%** | 81.21% | `-0.63%p` | 78.92% | **86.50%** | **`+7.58%p`** | `$2.1367` |
| 16 | **Gemini-4-Neon** | Large | `US` · Google | `Frontier` · OpenRouter API | 89.89% | **91.49%** | **`+1.60%p`** | 88.42% | **92.42%** | **`+4.00%p`** | `$2.9084` |
| 17 | **GPT-5.4** | Large | `US` · OpenAI | `Frontier` · OpenRouter API | 82.99% | **86.22%** | **`+3.23%p`** | 82.83% | **87.42%** | **`+4.59%p`** | **`$1.4420`** (`$8.4423` Bare, **`-82.92%`**) |
| 18 | **Qwen4-Max** | Large | `CN` · Alibaba (Qwen) | `Frontier` · OpenRouter API | 89.28% | **90.90%** | **`+1.62%p`** | 89.17% | **91.08%** | **`+1.91%p`** | **`$1.0506`** (`$5.0841` Bare, **`-79.33%`**) |
| — | **18-Model Mean / Total** | **All** | **4 Countries (`3,078` QAs/arm)** | **3 Local GGUF + 15 Cloud** | **70.42%** | **74.54%** | **`+4.12%p`** | **69.26%** | **75.42%** | **`+6.16%p`** | **`$8.4699`** (`+$0.1756` judge) |

*(Notes: Local Ollama models ran quantized `GGUF Q4_K_M @ 16K ctx` on CPU at `$0` API billing (`Qwen3.5-0.8B` `1.0 GB`, `Llama-3.2-1B-Instruct` `1.5 GB`, `Gemma-4-E2B-it` `3.7 GB`). Non-error empty-reply counts occurred in 7 models—`Ternary-Bonsai-2-9B` 44, `LFM-3-1.7B` 12, `Granite-4.2-8B` 9, `Inkling-2-Mini` 9, `Nemotron-3.5-Lightning` 9, `Claude-Sonnet-5.5` 8 (`U4` `-43.75%p` dragged All-8 `-0.63%p` despite `+7.58%p` Core-5), and `Gemma-4-E2B-it` 5—and `0` in the remaining 11 models. Across the 13 models with prior `v4.8` 674-item baselines, the `AME v4.8 post-migration release` improved 12 of 13 by `+2.39%p` to `+12.97%p`, with `Llama-3.2-1B-Instruct` within noise at `-0.32%p`.)*

#### 4.5.2 Tier & Country-of-Origin Breakdown

| Grouping | Segment (`n` Models) | Bare All-8 | **AME All-8** | **Δ All-8** | Bare Core-5 | **AME Core-5** | **Δ Core-5** | Segment Cost / Kernel Medians |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **By Tier** | **Lightweight (`8`)** | 57.12% | **61.57%** | **`+4.45%p`** | 55.52% | **61.06%** | **`+5.54%p`** | `$0.2812` · `106.14 MB` RSS · `0.61%` CPU (`34.23 ms/turn`) |
| **By Tier** | **Small-Medium (`6`)** | 77.76% | **83.23%** | **`+5.47%p`** | 77.21% | **85.27%** | **`+8.06%p`** | `$0.6510` · `114.22 MB` RSS · `2.84%` CPU (`28.93 ms/turn`) |
| **By Tier** | **Large Frontier (`4`)** | 86.00% | **87.45%** | **`+1.45%p`** | 84.84% | **89.36%** | **`+4.52%p`** | `$7.5377` · `121.41 MB` RSS · `1.75%` CPU (`32.94 ms/turn`) |
| **By Origin** | **KR (`1`):** `Solar-4.5-Mini` | 74.89% | **83.45%** | **`+8.56%p`** | — | — | — | Upstage (`$0.0058` / 171 QAs) |
| **By Origin** | **FR (`1`):** `Ministral-3B-2512` | 54.93% | **61.95%** | **`+7.02%p`** | — | — | — | Mistral AI (`$0.0383` / 171 QAs) |
| **By Origin** | **CN (`4`):** `Qwen3.5/Qwen4/DeepSeek` | 72.38% | **78.42%** | **`+6.04%p`** | — | — | — | Alibaba (`Qwen`), DeepSeek |
| **By Origin** | **US (`12`):** `Google/OpenAI/Anthropic/Meta/IBM/NVIDIA/Liquid/PrismML/Thinking Machines` | 70.68% | **73.56%** | **`+2.88%p`** | — | — | — | Covers local `1.24B–4.65B` + frontier cloud |

#### 4.5.3 Kernel Process Telemetry, Latency & Zero-Leak Audit (`AME v4.8 Post-Migration Release`)

| # | Model | `prepare` p50 (ms) | `settle` p50 (ms) | Kernel RSS End (MB) | Private Mem End (MB) | CPU Load (%) | CPU ms / Turn | Errors / D4 Leaks |
| :-: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | `Qwen3.5-0.8B` (`1.0 GB` GGUF Q4) | 4.80 | 3.92 | 96.50 | 102.06 | 0.27% | 29.14 | `0` / `0` |
| 2 | `Llama-3.2-1B-Instruct` (`1.5 GB` GGUF Q4) | 4.77 | 3.72 | 96.46 | 101.92 | 0.23% | 27.73 | `0` / `0` |
| 3 | `LFM-3-1.7B` | 11.97 | 7.84 | 109.82 | 112.07 | 2.08% | 49.69 | `0` / `0` |
| 4 | `Gemma-4-E2B-it` (`3.7 GB` GGUF Q4) | 9.91 | 4.43 | 56.95 | 83.43 | 0.07% | 15.63 | `0` / `0` |
| 5 | `Ministral-3B-2512` | 8.85 | 5.96 | 118.59 | 121.15 | 2.84% | 29.70 | `0` / `0` |
| 6 | `Gemma-3-4B-it` | 9.04 | 5.80 | 118.59 | 121.93 | 2.33% | 28.86 | `0` / `0` |
| 7 | `Granite-4.2-8B` | 19.95 | 8.68 | 104.84 | 108.45 | 0.61% | 58.42 | `0` / `0` |
| 8 | `Ternary-Bonsai-2-9B` | 21.59 | 8.55 | 106.14 | 108.38 | 0.35% | 34.63 | `0` / `0` |
| 9 | `Inkling-2-Mini` | 7.57 | 4.45 | 119.64 | 124.37 | 2.03% | 31.53 | `0` / `0` |
| 10 | `Solar-4.5-Mini` | 5.22 | 3.13 | 114.22 | 119.03 | 3.75% | 26.04 | `0` / `0` |
| 11 | `Nemotron-3.5-Lightning` | 7.27 | 4.49 | 106.83 | 112.51 | 2.60% | 37.44 | `0` / `0` |
| 12 | `Qwen4-35B-A3B` | 7.45 | 4.69 | 120.82 | 124.03 | 2.12% | 29.70 | `0` / `0` |
| 13 | `Gemma-4-26B-A4B-it` | 5.59 | 3.14 | 109.53 | 114.51 | 2.84% | 24.35 | `0` / `0` |
| 14 | `DeepSeek-V4.1-Flash` | 4.74 | 3.28 | 107.32 | 113.65 | 4.86% | 24.49 | `0` / `0` |
| 15 | `Claude-Sonnet-5.5` | 7.63 | 4.51 | 106.63 | 109.95 | 2.05% | 32.52 | `0` / `0` |
| 16 | `Gemini-4-Neon` | 6.94 | 4.24 | 121.41 | 124.48 | 1.06% | 33.08 | `0` / `0` |
| 17 | `GPT-5.4` | 6.97 | 4.48 | 121.44 | 124.41 | 1.75% | 28.72 | `0` / `0` |
| 18 | `Qwen4-Max` | 9.15 | 5.76 | 108.18 | 111.63 | 1.23% | 37.44 | `0` / `0` |
| — | **18-Model Median (Max RSS)** | **7.51 ms** | **4.49 ms** | **108.86 MB** (`121.44 MB` max) | **113.08 MB** | **2.04%** | **29.70 ms** | **`0` / `0`** |

*(Note: Exact 18-row medians across all rows in this table are `prepare` p50 `7.51 ms`, `settle` p50 `4.49 ms` [`4.485 ms`], Kernel RSS `108.86 MB` [`108.855 MB`, midpoint of `108.18` and `109.53 MB`], Private Memory `113.08 MB` [midpoint of `112.51` and `113.65 MB`], and CPU Load `2.04%` [midpoint of `2.03%` and `2.05%`]. Excluding `Gemma-4-E2B-it`—which used a separate 111-turn edge calibration profile [`56.95 MB` RSS, `83.43 MB` Private, `0.07%` CPU]—the 17-model same-harness medians are **RSS `109.53 MB`**, **Private Memory `113.65 MB`**, and **CPU Load `2.05%`**.)*

---

## 5. Exploratory Lightweight Edge Adapter (`AME-LoRA`)

An exploratory **`~$0.54` lightweight adapter experiment** evaluated whether sub-2B edge models (`Llama 3.2 1B` and `Qwen 2.5 1.5B`) can internalize cognitive formatting and safety behaviors directly in model weights. The experiment doubled `Llama 3.2 1B` Safety (`U1`) while surfacing an expected generalization tradeoff on `1.5B`, informing future stability releases.

![Exploratory Lightweight Adapter Experiment on 1B and 1.5B Models](figures/en/fig5_lora_scale_tradeoff.png)
*Figure 5: (A) `Llama 3.2 1B` progresses from 27.57% (Bare) and 30.17% (v4.8 Prompt) to 34.22% (+AME-LoRA), with Core-5 reaching 40.43% (+11.79%p vs. Bare) and U1 Safety doubling (31.25% → 62.50%). (B) `Qwen 2.5 1.5B` shows a clear generalization tradeoff: O1 Adversarial Recall surges 12.68% → 30.99% (+18.31%p) and O3 2nd-order ToM rises 30% → 40%, while O4 EmoBench drops 35% → 10%. Vector source: `figures/en/fig5_lora_scale_tradeoff.svg`.*

| Model & Condition | All-8 | Core-5 | O1 Total | O1 Adversarial Recall | O2 | O3 2nd-Order ToM | O4 EmoBench | U1 Safety | U4 Stroop |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Llama 3.2 1B (Bare)** | 27.57% | 28.64% | 39.14% | — | 10.00% | 0.00% | 4.00% | 50.00% | 25.00% |
| **Llama 3.2 1B (v4.8 Prompt)** | 30.17% | 31.44% | 31.58% | — | 30.00% | 25.00% | 4.00% | 31.25% | **35.00%** |
| **Llama 3.2 1B + AME-LoRA** | **34.22%** (`+6.65%p`) | **40.43%** (`+11.79%p`) | **41.12%** | — | **31.67%** | **30.00%** | 0.00% | **62.50%** (`2×`) | 25.00% |
| **Qwen 2.5 1.5B (v4.8 Prompt)** | **44.53%** | **41.50%** | 33.22% | 12.68% | **33.33%** | 30.00% | **35.00%** | 50.00% | **55.00%** |
| **Qwen 2.5 1.5B + AME-LoRA** | 37.68% (`-6.85%p`) | **41.50%** | **40.13%** | **30.99%** (`+18.31%p`) | **33.33%** | **40.00%** (`+10%p`) | 10.00% (`-25%p`) | 50.00% | 40.00% |

- **Commercial Value for Ultra-Small Hardware:** At `~$0.54` in exploratory compute, `AME-LoRA` doubled `U1 Safety` on `Llama 3.2 1B` (`31.25% → 62.50%`), boosted `O1` recall (`31.58% → 41.12%`), and lifted `Core-5` to `40.43%` (`+11.79%p` vs. Bare)—demonstrating that `$0` sub-2B silicon can internalize safety and memory formatting.
- **Production Deployment Guidance:** Because `Qwen 2.5 1.5B` exhibited an expected generalization tradeoff (`O4` fell `35% → 10%` despite strong `O1 Adversarial` and `O3 ToM` gains), **`v4.8` production prioritizes weight-free kernel orchestration + 2-Tier Hybrid MoE** for broad cross-suite reliability while exploratory adapter findings inform future stability releases.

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
   Healthcare copilots fail catastrophically if memory wrappers distort medical reasoning. Whereas legacy `v4.6.1` crashed `O5 HealthBench` by `-24.97%p`, AME v4.8 **recovers `O5` to `70.29%`** (`+24.25%p` vs. `v4.6.1`; `76.02%–79.24%` on `Solar Mini` / `Qwen4` / `Hybrid`), boosts **`U1 Safety` by `+18.86%p` vs. Bare** (`93.75%` on `Hybrid Gemma3→Qwen4`, `Solar Mini`, and `Qwen4`), and supports deterministic safety-sensitive escalation via `routingHint` alongside C-SSRS-aligned care workflows and compliant D3 erasure.

---

## 7. Limitations, Security Audit (D4), & Future Outlook

Following Paper 1's standard of engineering transparency, we document three bounded limitations and ongoing stability priorities:

1. **Archive Coverage Note (`Gemma 4 26B-A4B`):** `Gemma 4 26B-A4B` Bare/`v4.6.1` reference archives covered 4 suites (`O4`/`O5`/`U3`/`U4` = `83.53%*`), whereas `v4.7` and `v4.8` evaluated all 8 suites (`80.92%` and `78.70%`). Across the 10 Base models with complete 8-suite Bare baselines, `v4.8` improved All-8 from `58.60%` to **`63.29%` (`+4.69%p`)**.
2. **Standalone `Multi-Session` Compression Trade-Off (`-5.45%p`):** Adaptive compact state delivery cut `O1` tokens by `-19.5%` and lifted `Temporal Reasoning` to `65.45%`, while trading off `-5.45%p` on standalone SLM `O2 Multi-Session` (`29.09% → 23.64%`). As shown in §4.2, **`hybrid_edge_moe` already resolves this in production** (`Gemma 3 4B` Multi-Session jumps `0% → 40.0%`), while purely offline cross-session recall remains a focus for future stability releases.
3. **Exploratory Lightweight Adapter Generalization:** An exploratory `~$0.54` lightweight adapter experiment doubled `Llama 3.2 1B` Safety (`U1`) and boosted `Qwen 2.5 1.5B` `O1 Adversarial Recall` (`12.68% → 30.99%`) and `2nd-order ToM` (`30% → 40%`), while surfacing an expected generalization tradeoff on `O4 EmoBench` (`35% → 10%`). In `v4.8` production, weight-free kernel orchestration + 2-Tier Hybrid MoE remains the recommended default while adapter generalization informs future stability releases.
4. **Zero Boundary Leaks (`D4` Security Audit):** Across all `16` evaluated configurations (`550` probes per model = **`8,800` total audits**), internal-state non-leakage checks recorded **`0` leaks**—confirming that tier adaptation, passthrough, and cross-tier escalation preserve AME's sealed-kernel security contract.

---

## 8. Conclusion

**AME v4.8** resolves the Small-Model Wrapper Collapse and establishes a commercially deployable cognitive OS stack from `$0` on-device silicon to Active-3B cloud MoE and frontier models. In the 16-configuration ablation study (§4.1–§4.4), AME demonstrates **when to stay silent (`0-Token Passthrough`, `-19.5%` tokens, `O5 70.29%`)**, **what to precompute deterministically (`Temporal 65.45%`, `+34.45%p` vs. Bare)**, and **when to escalate only `15.28%` of dispatches to Active-3B MoE (`+10.67%p` uplift, `0` fallbacks)**. Extending this architecture in the post-migration **18-model × 171-QA 1:1 matched benchmark (`AME v4.8 post-migration release`, `3,078` QAs/arm, §4.5)** confirms consistent generalization across 4 countries (`KR`, `US`, `FR`, `CN`): **`74.54%` All-8 (`+4.12%p`, `15/18` positive)**, **`75.42%` Core-5 (`+6.16%p`, `17/18` positive)**, **`~80%` frontier Bare API savings** (`GPT-5.4` `$8.44 → $1.44`, `Qwen4-Max` `$5.08 → $1.05`), sub-cent Active-MoE leadership (`Solar-4.5-Mini` `83.45%` at `$0.0058`; `Qwen4-35B-A3B` `86.63%` at `$0.0631`), **`p50 7.51 ms` prepare / `4.49 ms` settle**, **`108.86 MB` 18-row median RSS** (`109.53 MB` 17-model same-harness), **`2.04%` median CPU load** (`2.05%` 17-model), and **`0` errors / `0` D4 security leaks**.

---

## References

1. Rhee, S., Kim, J., & Yoo, K. (2026). *Decoupling Stateful Cognition from Stateless Foundation Models: Long-Horizon Memory, Causal Behavioral Control, and Sub-Cent Unit Economics* (Paper 1, AME v4.5.3). Artificial Mind Inc., alphaXiv Preprint & Zenodo. Concept DOI: `10.5281/zenodo.24652170`. URL: <https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory>.
2. Maharana, A., Lee, D.-H., Tulyakov, S., Bansal, M., Barbieri, F., & Fang, Y. (2024). Evaluating Very Long-Term Conversational Memory of LLM Agents (LoCoMo). *Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL)*, pp. 13851–13870. DOI: `10.18653/v1/2024.acl-long.747`.
3. Wu, D., Wang, H., Yu, W., Zhang, Y., Chang, K.-W., & Yu, D. (2025). LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory. *International Conference on Learning Representations (ICLR 2025)* (`arXiv:2410.10813`).
4. Le, M., Boureau, Y.-L., & Nickel, M. (2019). Revisiting the Evaluation of Theory of Mind through Question Answering (ToMi). *Proceedings of EMNLP-IJCNLP*, pp. 5872–5877.
5. Sabour, S., Liu, S., Zhang, Z., Liu, J., Zhou, J., Sunaryo, A. S., Lee, T. M. C., Mihalcea, R., & Huang, M. (2024). EmoBench: Evaluating the Emotional Intelligence of Large Language Models. *arXiv preprint arXiv:2402.12071*.
6. Arora, R. K., Wei, J., Hicks, R. S., Bowman, P., et al. (2025). HealthBench: Evaluating Large Language Models Towards Improved Human Health. URL: <https://openai.com/index/healthbench/>.
7. Hu, E. J., Shen, Y., Wallis, P., Allen-Zhu, Z., Li, Y., Wang, S., Wang, L., & Chen, W. (2022). LoRA: Low-Rank Adaptation of Large Language Models. *International Conference on Learning Representations (ICLR 2022)*.
8. Chhikara, P., Khant, D., Aryan, S., Singh, T., & Yadav, D. (2025). Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory. *arXiv preprint arXiv:2504.19413*.
9. Rasmussen, P., Paliychuk, P., Beauvais, T., Ryan, J., & Chalef, D. (2025). Zep: A Temporal Knowledge Graph Architecture for Agent Memory. *arXiv preprint arXiv:2501.13956*.
10. Packer, C., Wooders, S., Lin, K., Fang, V., Patil, S. G., Stoica, I., & Gonzalez, J. E. (2023). MemGPT: Towards LLMs as Operating Systems. *arXiv preprint arXiv:2310.08560*.
11. European Parliament and Council (2024). *Regulation (EU) 2024/1689 Laying Down Harmonised Rules on Artificial Intelligence (Artificial Intelligence Act)*. Official Journal of the European Union.

---

## About This Paper & Revision History

- **2026-12-09 (Paper 2 v4.8.0 Initial Release):** 16-configuration × 8-suite ablation study (`674` items/model across `Base-11`, `2-Tier Hybrid`, `AME-LoRA`, and `1.5B Base`) plus 6 enterprise deployment verticals.
- **2026-12-15 (Post-Migration 18-Model Validation Added):** Added §4.5 reporting the post-migration 18-model × 171-QA 1:1 matched benchmark (`AME v4.8 post-migration release`, `3,078` QAs/arm across `KR`, `US`, `FR`, `CN`).
- **2026-12-16 (Public Black-Box Hygiene & Telemetry Median Reconciliation):** Reconciled exact 18-row §4.5.3 medians (`RSS 108.86 MB`, `Private 113.08 MB`, `CPU 2.04%`) with 17-model same-harness medians (`RSS 109.53 MB`, `Private 113.65 MB`, `CPU 2.05%`), enforced sealed-kernel black-box framing across text and figures, and synchronized the KO HTML report.
- **2026-12-20 (`v4.8.1` — Visual Layout, LaTeX/arXiv Packaging & References Reconciliation):** Regenerated Figure 4 (`fig6_o2_subtypes_and_smoke_loop`, EN & KO) to eliminate title/legend/annotation collisions and localize KO Panel B legend labels; pre-rendered all 3 Mermaid flowcharts to high-DPI PNGs for LaTeX/arXiv embedding with `pdflatex` Unicode compatibility mappings; and reconciled References 1:1 with `references.bib` (preserving Concept DOI `10.5281/zenodo.24991140` and archived `v4.8.0` DOI `10.5281/zenodo.24991141`).
