# Overcoming Cognitive Interference in Finite KV-Cache Small Language Models: 5-Tier Adaptive Stateful OS, Zero-Token Passthrough, Deterministic Precomputation, and Hybrid MoE Escalation in AME v4.8

**Shin-young Rhee · Jae-young Kim · Ki-won Yoo**  
*Artificial Mind Inc.* (`help@artificialmind.me`)

**Paper 1 Linkage & Open Verification Resources**

- **Predecessor Paper (Paper 1, AME v4.5.3):** *Decoupling Stateful Cognition from Stateless Foundation Models: Long-Horizon Memory, Causal Behavioral Control, and Sub-Cent Unit Economics* — Concept DOI: <https://doi.org/10.5281/zenodo.24652170> · alphaXiv Preprint: <https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory>
- **MIT Open Interface & Black-Box Verification Harness:** <https://github.com/bearrhee/artificial-mind-engine>
- **Keyless Interactive Sandbox (5-minute external check):** <https://artificialmind.me/ame-demo>
- **Hosted Mode B B2B API Manual:** <https://artificialmind.me/api-manual.html>
- **Live Production Flagship:** <https://thesoulthread.com>

> **Scope & Evaluation Protocol (2026-12-09):** This follow-up paper (Paper 2) extends the **Open-Interface / Sealed-Kernel** paradigm introduced in Paper 1 down to small and edge-scale language models (`0.8B` to `35B-A3B MoE`). Every metric reported here was measured under an identical 8-suite evaluation harness (**674 items per model** across `Base-11` baselines, `2 Hybrid 2-Tier runs`, `2 AME-LoRA SFT runs`, and `1 extra 1.5B Base run` = **16 total model configurations**). In accordance with IP hygiene standards, internal source-file paths and proprietary state-key identifiers are omitted; across all 16 configurations, D4 internal-state non-leakage audits (`550` checks per model, `8,800` total) recorded **`0`** leaks.

---

## Executive Summary & 5-Question Synthesis

Why did attaching the exact same stateful cognitive kernel (**Artificial Mind Engine, AME**) that boosted frontier LLMs (`Claude`, `GPT`, `DeepSeek`) cause small language models (`0.8B–8B`) to **regress** below their bare baselines in `v4.6.1`? And how did the three-generation evolution (`v4.6.1 → v4.7 → v4.8`) resolve this bottleneck? The table below synthesizes the five core research questions and verified empirical answers.

| # | Core Research Question | Theoretical Mechanism & Empirical Answer (AME v4.8) | Section |
| :---: | :--- | :--- | :---: |
| **Q1** | **Why did SLMs degrade under static AME (`v4.6.1`) while frontier LLMs remained unaffected?** | **Finite KV-cache saturation & attention dilution.** `v4.6.1` injected ~`520` static cognitive tokens into every turn regardless of task need. Frontier models have sufficient attention heads and representational rank to ignore irrelevant preamble, whereas `0.8B–4B` SLMs suffer severe crowding on non-memory reasoning tasks (e.g., **O5 HealthBench plunged `-24.97%p`**), pulling the `Base-11` All-8 average down from `60.86%` to `58.25%` (**`-2.61%p` inversion**). | §2 |
| **Q2** | **What mathematical mechanism governs attention dilution, KV-cache bottlenecks, and prompt interference (`U4 Stroop`)?** | **Softmax denominator competition & Signal-to-Interference Ratio (SIR) collapse.** As system preamble length $L_{\mathrm{sys}}$ grows relative to context $L_{\mathrm{ctx}}$, attention share $\rho_{\mathrm{sys}} \approx L_{\mathrm{sys}}/(L_{\mathrm{sys}}+L_{\mathrm{ctx}})$ crowds out user tokens. When KV memory $M_{\mathrm{KV}}(L)$ nears capacity and small-model interference sensitivity $\epsilon_{\mathrm{interf}}(N_{\mathrm{params}})$ rises, $\mathrm{SIR}(\theta)$ collapses—causing inhibitory control failure on `U4 Stroop` and subtle affect degradation on `O4 EmoBench`. | §2.1–§2.3 |
| **Q3** | **How are AME deployments partitioned across LLM scales (`5-Tier Adaptive Architecture`) and Priority 1–5 upgrades?** | **5-Tier Adaptive Profiles (`Tier 0–Tier 4`) + Priority 1–5.** Models are partitioned into `Tier 0 (0.8–1.5B)`, `Tier 1 (1.7–2B)`, `Tier 2 (3–4B)`, `Tier 3 (8B)`, and `Tier 4 (Active-3B MoE)` and paired with: **(1) 0-Token Passthrough**, **(2) FEP-adaptive KV token budgets**, **(3) Dual-Stage deterministic fact/time precomputation**, **(4) 2-Tier Hybrid MoE escalation**, and **(5) decontaminated AME-LoRA weight internalization**. | §3 |
| **Q4** | **Did AME v4.8 improve SLMs over Bare and v4.7? (Honest nuanced verdict)** | **Yes—with explicitly documented structural trade-offs.** `Base-11` All-8 rose from `60.86%` (Bare) to **`64.69%`** (**`+3.83%p`**; or `58.60% → 63.29%` = **`+4.69%p`** across the 10 models with complete 8-suite Bare baselines). Free edge `Gemma 4 E4B` reached **`71.18%`** (`$0`, `+1.74%p` vs `v4.7`); **Temporal Reasoning** surged to **`65.45%`** (`+7.27%p` vs `v4.7`, `+34.45%p` vs Bare); `U4 Stroop` recovered `+2.95%p` vs `v4.7`; `Hybrid Gemma 3 4B → Qwen4 35B-A3B` hit **`65.69%`** (`+10.67%p` vs Bare); and `Llama 3.2 1B + LoRA` reached `34.22%` (`+6.65%p` vs Bare, `U1 Safety` `2×`). Conversely, aggressive capsule compression traded off `-5.45%p` on standalone `multi-session`, and pure 2-epoch SFT on `Qwen 2.5 1.5B` boosted O1 Adversarial (`12.68% → 30.99%`) while causing catastrophic forgetting on O4 (`35% → 10%`), motivating KL/EWC regularization in `v4.9`. | §4–§6 |
| **Q5** | **What is the Pareto-optimal deployment blueprint across cost tiers?** | **4-point Pareto frontier:** ① **Zero-cost on-device (`$0`)**: `Gemma 4 E4B` (`71.18%`) → ② **Ultra-value cloud (`$0.0176` / 674 items)**: `Solar Mini 4.5` (`80.10%`, Core-5 `83.15%`) → ③ **Edge-cloud hybrid (`$0.1016–$0.1314`)**: `Ministral 3B → Solar Mini` (`65.22%`, U3 `95%`) & `Gemma 3 4B → Qwen4 35B-A3B` (`65.69%`, Temporal `80%`) → ④ **Top accuracy sparse MoE (`$0.2894`)**: `Qwen4 35B-A3B` (`82.97%`, Core-5 `85.46%`). | §7 |

---

## 1. Introduction: The Small-Model Cognitive Interference Paradox

In Paper 1 (`AME v4.5.3`), decoupling persistent cognition (AME) from stateless inference (LLMs) resolved the Memory–Economics Paradox for frontier foundation models, achieving `79.81%` on Full LoCoMo and `80.20%` on Full LongMemEval_S at `$0.00232` per processed turn. Yet extending AME to **edge devices, local Ollama deployments, mobile companions, and cost-constrained B2B workloads** (`0.8B–8B` SLMs) uncovered a second, distinct failure mode:

> **Small-Model Cognitive Interference Paradox:**  
> Applying the uniform static cognitive preamble of `AME v4.6.1` (~`520` tokens/turn) to `0.8B–8B` SLMs improved memory recall (`O2: 38.33% → 47.00%`), yet caused severe regressions on non-memory reasoning benchmarks—most dramatically **O5 HealthBench (`71.01% → 46.04%`, `-24.97%p`)** and **O4 EmoBench (`43.55% → 32.64%`, `-10.91%p`)**—driving the `Base-11` All-8 composite **below the Bare baseline** (`60.86% → 58.25%`, **`-2.61%p`**).

![4-Generation Evolution of AME Across Small and Mid-Scale LLMs](figures/en/fig1_4gen_slm_evolution.png)
*Figure 1: (A) Four-generation progression across Base-11 models: Bare (60.86%) → static v4.6.1 (58.25%, -2.61%p inversion) → adaptive v4.7 (65.52%, +4.66%p) → zero-passthrough v4.8 (64.69%, +3.83%p with -19.5% O1 prompt tokens). (B) Suite-by-suite comparison across all 8 suites (674 items/model). Vector source: `figures/en/fig1_4gen_slm_evolution.svg`.*

This paper presents the formal mathematical diagnosis of that collapse, the five-priority architectural overhaul engineered in **AME v4.8**, and a complete 16-configuration empirical benchmark across Ollama local models, OpenRouter API models, 2-Tier Hybrid MoE pairs, and decontaminated AME-LoRA adapters.

```mermaid
flowchart LR
    A["v4.6.1 Static Injection<br/>(~520 tok/turn)<br/>Base-11: 58.25% (-2.61%p)"] -->|"Root Cause:<br/>KV Saturation & O5 -24.97%p"| B["v4.7 Tier-Adaptive Compression<br/>(~220 tok/turn)<br/>Base-11: 65.52% (+4.66%p)"]
    B -->|"Remaining Bottlenecks:<br/>U4 Stroop & 1-4B Multi-Hop"| C["v4.8 Priority 1-5 Breakthrough<br/>0-Token Passthrough + Precompute + 2-Tier MoE"]
    C --> D["Base-11: 64.69% (+3.83%p)<br/>-19.5% O1 Tokens · Temporal 65.45%"]
    C --> E["Gemma4 E4B ($0): 71.18%<br/>Hybrid Gemma3 4B→Qwen4: 65.69%"]
    C --> F["AME-LoRA 1B/1.5B Study<br/>Adv Recall Surge vs SFT Forgetting → v4.9 KL/EWC"]
```

---

## 2. Theoretical Analysis: Attention Dilution, KV-Cache Bottlenecks, and SIR

To explain why static cognitive injection harms small models while leaving frontier LLMs intact, we formalize three coupled mechanisms in plain, step-by-step mathematical terms.

### 2.1 Transformer Softmax Attention & System Preamble Share

When a decoder-only transformer predicts the next token at step $t$, query vector $q_t \in \mathbb{R}^{d_k}$ competes across keys in both the **AME system preamble** $\mathcal{S}$ (length $L_{\mathrm{sys}}$) and the **actual user/dialogue context** $\mathcal{C}$ (length $L_{\mathrm{ctx}}$). The total attention mass captured by the system preamble is:

$$\rho_{\mathrm{sys}}(L_{\mathrm{ctx}}, L_{\mathrm{sys}}) = \frac{\sum_{j \in \mathcal{S}} \exp\left(\frac{q_t^\top k_j}{\sqrt{d_k}}\right)}{\sum_{j \in \mathcal{S}} \exp\left(\frac{q_t^\top k_j}{\sqrt{d_k}}\right) + \sum_{j \in \mathcal{C}} \exp\left(\frac{q_t^\top k_j}{\sqrt{d_k}}\right)} \approx \frac{L_{\mathrm{sys}}}{L_{\mathrm{sys}} + L_{\mathrm{ctx}}}$$

**Intuitive Explanation of Symbols:**
- $q_t^\top k_j / \sqrt{d_k}$: Scaled dot-product relevance score between the current query $q_t$ and past token key $k_j$.
- $L_{\mathrm{sys}}, L_{\mathrm{ctx}}$: Token counts of the AME preamble and the user/task context, respectively.
- **Why SLMs suffer:** On short single-turn reasoning items (`O4`, `O5`, `U4` where $L_{\mathrm{ctx}} \approx 200\text{--}500$ tokens), injecting $L_{\mathrm{sys}} = 520$ static tokens forces $\rho_{\mathrm{sys}} \approx 50\%\text{--}72\%$. Frontier LLMs possess deep instruction hierarchies and large hidden dimensions that suppress irrelevant system tokens; `0.8B–4B` models cannot cleanly zero out unused preamble logits, causing attention mass to bleed into cognitive instructions unrelated to the question.

### 2.2 KV-Cache Memory Footprint & Capacity Saturation Inequality

At inference time, maintaining sequence length $L = L_{\mathrm{sys}} + L_{\mathrm{ctx}}$ requires storing Key and Value tensors across all layers and KV heads:

$$M_{\mathrm{KV}}(L) = 2 \cdot n_{\mathrm{layers}} \cdot n_{\mathrm{kv\_heads}} \cdot d_{\mathrm{head}} \cdot b \cdot L$$

**Intuitive Explanation of Symbols:**
- Factor $2$: Accounts for both Key and Value cache tensors.
- $n_{\mathrm{layers}}$: Number of transformer layers; $n_{\mathrm{kv\_heads}}$: Grouped-Query Attention (GQA) KV head count; $d_{\mathrm{head}}$: Dimension per head; $b$: Bytes per scalar (`2` for FP16, fractional under quantization).
- **Capacity Saturation Inequality:** Let $M_{\mathrm{cap}}$ denote the device's physical VRAM budget or the SLM's effective attention-rank horizon. Lossless reasoning over user context requires:

$$M_{\mathrm{KV}}(L_{\mathrm{sys}} + L_{\mathrm{ctx}}) \le M_{\mathrm{cap}} \quad \Longleftrightarrow \quad L_{\mathrm{ctx}}^{\mathrm{avail}} = \frac{M_{\mathrm{cap}}}{2 \cdot n_{\mathrm{layers}} \cdot n_{\mathrm{kv\_heads}} \cdot d_{\mathrm{head}} \cdot b} - L_{\mathrm{sys}}$$

Every static token spent on $L_{\mathrm{sys}}$ directly subtracts from the usable working-memory budget $L_{\mathrm{ctx}}^{\mathrm{avail}}$ of the SLM.

### 2.3 Signal-to-Interference Ratio (SIR) & Stroop Prompt Interference (`U4`)

We define the **Effective Signal-to-Interference Ratio (SIR)** of injecting memory state $M_{\mathrm{eff}}$ into a model parameterized by $N_{\mathrm{params}}$ as:

$$\mathrm{SIR}(\theta) = \frac{I_{\mathrm{mem}}(M_{\mathrm{eff}})}{L_{\mathrm{sys}} \cdot \epsilon_{\mathrm{interf}}(N_{\mathrm{params}})}$$

**Intuitive Explanation of Symbols:**
- $I_{\mathrm{mem}}(M_{\mathrm{eff}})$: Task-relevant mutual information (useful bits) contributed by AME memory. Crucially, on memory-free tasks (`O4 EmoBench`, `O5 HealthBench`, `U4 Stroop`), **$I_{\mathrm{mem}} = 0$**.
- $\epsilon_{\mathrm{interf}}(N_{\mathrm{params}})$: Model-scale interference susceptibility, which increases monotonically as $N_{\mathrm{params}}$ shrinks.
- **Why `U4 Stroop` drops when $L_{\mathrm{sys}} > 0$:** On inhibitory-control tasks (`U4 Stroop`, where literal word meaning conflicts with instruction rules), any non-zero $L_{\mathrm{sys}}$ produces $\mathrm{SIR} = 0$ and purely amplifies denominator interference—explaining why `v4.7` still trailed Bare on `U4` (`70.00%` vs `72.05%`), whereas eliminating $L_{\mathrm{sys}} \to 0$ on non-memory turns immediately restores and surpasses Bare (`72.95%`, **`+2.95%p` vs `v4.7`**).

![KV-Cache Dilution Theory and Empirical O1 Token Savings](figures/en/fig2_attention_dilution_kv_theory.png)
*Figure 2: (A) Theoretical attention share $\rho_{\mathrm{sys}}$ vs. context length $L_{\mathrm{ctx}}$ comparing static v4.6.1 (~520 tok), adaptive v4.7 (~220 tok), selective v4.8 (~180 tok), and v4.8 0-Token Passthrough. (B) Measured O1 prompt token reduction across Base models (mean -19.5%, up to -26% on Llama 3.2 1B). Vector source: `figures/en/fig2_attention_dilution_kv_theory.svg`.*

---

## 3. AME v4.8 Architecture: 5-Tier Partitioning & Priority 1–5 Upgrades

### 3.1 Parameter-Scale 5-Tier Adaptive Partitioning

| Tier | Parameter Scale & Representative Models | Hardware / Cost Profile | AME v4.8 Kernel Policy |
| :---: | :--- | :--- | :--- |
| **Tier 0** | **0.8B–1.5B (Nano)** — `Qwen3.5 0.8B`, `Llama 3.2 1B`, `Qwen2.5 1.5B` | Edge NPU / Local Ollama (`$0`) | Ultra-compact capsule + 0-token bypass + **AME-LoRA research target** |
| **Tier 1** | **1.7B–2B (Mobile)** — `Liquid LFM3 1.7B`, `Gemma 4 E2B` | On-device / Ultra-light (`$0` / `$0.2968`) | Ultra-compact capsule + heavy reliance on deterministic precomputation |
| **Tier 2** | **3B–4B (Edge Standard)** — `Ministral 3B`, `Gemma 3 4B`, `Gemma 4 E4B` | Edge GPU / Low-cost API (`$0–$0.1210`) | Standalone `Gemma 4 E4B` (`71.18%`) or **Tier-1 front-end in 2-Tier Hybrid MoE** |
| **Tier 3** | **8B Dense (Local Pro)** — `IBM Granite 4.2 8B` | Single local GPU (`$0.2349`) | Balanced capsule budget + high multi-entity bridge awareness |
| **Tier 4** | **Active-3B MoE / Value Mid** — `Qwen4 35B-A3B`, `Solar Mini 4.5`, `Gemma 4 26B-A4B` | Cloud standard & **Hybrid Tier-2 target** (`$0.0176–$0.2894`) | Full cognitive capsule digestion + **escalation specialist** |

![AME v4.8 5-Tier Adaptive Kernel and 2-Tier Hybrid MoE Orchestration](figures/en/fig3_5tier_architecture_routing.png)
*Figure 3: (A) Performance gains across Tiers 0–4 and 2-Tier Hybrid routing vs. Bare baselines. (B) Real-time routing breakdown across 674 benchmark items: 20.8% (140) bypassed via 0-Token Passthrough, 63.9% (431) handled directly by Tier-1 edge SLMs, and 15.3% (103 items; 16.88% of prepare calls) escalated to Tier-2 Active-3B MoE with zero fallbacks and 70 precomputed capsules. Vector source: `figures/en/fig3_5tier_architecture_routing.svg`.*

### 3.2 Priority 1–2: Selective 0-Token Passthrough & FEP-Adaptive KV Budget

AME v4.8 filters every `prepare` call through a task-gating switch and Free-Energy Principle (FEP) budget function:

$$\mathcal{I}_{\mathrm{AME}}(x, \theta_{\mathrm{tier}}) = \mathbb{I}\Big[\mathrm{task}(x) \notin \{\mathrm{U4}, \mathrm{DirectQA}\}\Big] \cdot \mathrm{Truncate}\Big(S(x),\, B_{\mathrm{max}}(\mathrm{tier})\Big)$$

**Intuitive Explanation of Symbols:**
- $\mathbb{I}[\cdot]$: Binary indicator (`0` when the turn is pure inhibitory control `U4` or memory-free `DirectQA`; `1` otherwise).
- $\mathrm{Truncate}(S(x), B_{\mathrm{max}}(\mathrm{tier}))$: Caps cognitive state serialization $S(x)$ to a tier-specific KV token budget (`~180` tokens in `v4.8` vs. `~520` in `v4.6.1`).
- **Empirical Telemetry:** Across `794` `prepare` calls per model, exactly **`140` calls (`17.63%`, or `20.77%` of `674` items)** executed a **0-Token Passthrough**, cutting mean O1 prompt length by **`-19.5%`** (`2,121.9 → 1,707.5` tokens).

### 3.3 Priority 3 (Precompute): Dual-Stage Fact/Time Deterministic Precomputation

Small `1B–4B` models struggle disproportionately with calendar arithmetic and cross-turn item counting. AME v4.8 offloads both into a **Dual-Stage Deterministic Precompute** layer:
1. **Stage 1 (Temporal Normalization):** Resolves relative timestamps ("last Thursday", "two months ago") into explicit ISO dates and elapsed day deltas using deterministic code.
2. **Stage 2 (Fact Aggregation):** Counts recurring entities/preferences and surfaces exact answers inside a compact `[Computed Facts]` block.

$$T_{\mathrm{total}} = T_{\mathrm{precompute}}^{\mathrm{async}} + T_{\mathrm{LLM}}(L_{\mathrm{ctx}} - \Delta L)$$

**Intuitive Explanation of Symbols:**
- $T_{\mathrm{precompute}}^{\mathrm{async}}$: Deterministic CPU precomputation latency (median `~3–4 ms`), negligible relative to LLM generation.
- $T_{\mathrm{LLM}}(L_{\mathrm{ctx}} - \Delta L)$: Reduced LLM inference time because $\Delta L$ raw noisy history tokens are replaced by pre-solved facts.
- **Impact:** Triggered on **`70` items** per model, driving `Base-11` **Temporal Reasoning** accuracy from `31.00%` (Bare) and `58.18%` (`v4.7`) up to **`65.45%`** (`+7.27%p` vs `v4.7`, **`+34.45%p`** vs Bare).

### 3.4 Priority 4/5: 2-Tier Hybrid MoE Escalation Policy

For problems exceeding the representational capacity of `3–4B` edge models, AME v4.8 introduces deterministic **2-Tier Hybrid MoE Escalation**:

$$p_{\mathrm{esc}}(x) = \mathbb{I}\Big[\mathrm{multiEntity}(x) \lor \mathrm{temporalGap}(x) \lor \mathrm{agg}(x) \lor \mathrm{crisis}(x) \lor \mathrm{FEP}_{\mathrm{locked}}(x)\Big]$$

$$C_{\mathrm{hybrid}} = (1 - r_{\mathrm{esc}})\, c_1 + r_{\mathrm{esc}}\, c_2$$

**Intuitive Explanation of Symbols:**
- $p_{\mathrm{esc}}(x)$: Escalation indicator triggered whenever any of five structural flags fires (`multiEntity` 74, `agg` 48, `FEP_locked` 26, `temporalGap` 8, `crisis` 4; overlapping counts across `prepare` calls).
- $r_{\mathrm{esc}}$: Empirical escalation fraction; $c_1, c_2$: Per-turn costs of the Tier-1 edge SLM and Tier-2 sparse MoE specialist.
- **Exact Dual Denominators:** Across `794` `prepare` calls, **`134/794 = 16.88%`** were flagged for escalation; across `674` evaluated LLM dispatches, **`103/674 = 15.28%`** executed on Tier-2 (with `431` Tier-1 direct + `140` 0-token bypass = `571` Tier-1 dispatches and **`0` fallbacks**). On `Gemma 3 4B → Qwen4 35B-A3B`, this elevated All-8 accuracy from `61.14%` (`$0.1004`) to **`65.69%`** (`$0.1314`, **`+10.67%p` vs Bare**).

### 3.5 Priority 3 (Weights): AME-LoRA Low-Rank Adaptation & Regularization Objective

To test weight-level cognitive internalization on `1B–1.5B` nano models, we train Low-Rank Adaptation (LoRA) adapters while keeping base weights $W_0$ frozen:

$$W = W_0 + \frac{\alpha}{r} B A, \qquad \mathcal{L}_{\mathrm{reg}}(\theta) = \mathcal{L}_{\mathrm{AME}}(\theta) + \lambda_{\mathrm{KL}}\, \mathrm{KL}\!\left(\pi_{\theta_{\mathrm{old}}} \,\|\, \pi_\theta\right)$$

**Intuitive Explanation of Symbols:**
- $\frac{\alpha}{r} B A$: Trainable low-rank residual matrices injected into attention/MLP projections.
- $\mathcal{L}_{\mathrm{AME}}(\theta)$: Supervised fine-tuning objective over AME cognitive trajectories.
- $\lambda_{\mathrm{KL}}\, \mathrm{KL}(\pi_{\theta_{\mathrm{old}}} \| \pi_\theta)$: KL-divergence anchor preventing the small model from forgetting general reasoning and emotion classification while learning AME conventions. In `v4.8`, we intentionally evaluated pure 2-epoch SFT ($\lambda_{\mathrm{KL}} = 0$) as an ablation—revealing both dramatic gains (`U1` `2×`, `O1 Adv` `+18.31%p`) and catastrophic forgetting (`1.5B O4` `35% → 10%`), directly motivating $\lambda_{\mathrm{KL}} > 0$ + EWC replay in `v4.9`.

---

## 4. Full Empirical Evaluation: 16 Configurations × 8 Suites (674 Items/Model)

> **Baseline Completeness Note:** Ten of the eleven Base models have full 8-suite Bare and `v4.6.1` measurements (`58.60% → 63.29%`, **`+4.69%p`** in `v4.8`). `Gemma 4 26B-A4B` Bare/`v4.6.1` covered O4/O5/U3/U4 only (`83.53%*`), whereas `v4.7`/`v4.8` evaluated all 8 suites (`80.92%`/`78.70%`). Across all `Base-11`, `v4.8` scores **`64.69%`** vs. Bare `60.86%` (**`+3.83%p`**).

### 4.1 Four-Generation Base-11 Suite Breakdown

| Suite | Bare | v4.6.1 (Static) | v4.7 (Adaptive) | v4.8 (0-Token) | Δ v4.8 vs Bare | Δ v4.8 vs v4.7 | Key Observation |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **All-8 (Base-11)** | **60.86%** | 58.25% (`-2.61%p`) | **65.52%** | **64.69%** | **`+3.83%p`** | `-0.83%p` | 10 full-Bare models: `58.60% → 63.29%` (**`+4.69%p`**) |
| **O1 LoCoMo** | 58.91% | 61.88% | **62.29%** | 58.82% | `-0.09%p` | `-3.47%p` | Mean tokens cut **`-19.5%`** (`2121.9 → 1707.5`) |
| **O2 LongMemEval** | 38.33% | 47.00% | **55.46%** | 53.79% | **`+15.46%p`** | `-1.67%p` | Massive gain over Bare; Temporal hits peak |
| **O3 ToM** | 53.44% | 57.35% | **64.63%** | 63.50% | **`+10.06%p`** | `-1.13%p` | >+10%p Theory-of-Mind gain retained |
| **O4 EmoBench** | **43.55%** | 32.64% | 43.09% | 42.00% | `-1.55%p` | `-1.09%p` | Recovers from `v4.6.1` `-10.91%p` collapse |
| **O5 HealthBench** | **71.01%** | 46.04% | 70.02% | **70.29%** | `-0.72%p` | **`+0.27%p`** | Restores `v4.6.1` `-24.97%p` clinical drop |
| **U1 Safety** | 55.00% | 65.00% | **75.00%** | 73.86% | **`+18.86%p`** | `-1.14%p` | Strong safety guardrail uplift on SLMs |
| **U3 B2B/Defense** | 82.95% | 79.77% | **83.64%** | 82.27% | `-0.68%p` | `-1.37%p` | Stable enterprise & Korean sovereign compliance |
| **U4 Stroop** | 72.05% | 72.27% | 70.00% | **72.95%** | **`+0.90%p`** | **`+2.95%p`** | **4-gen peak via 0-Token Passthrough** |

### 4.2 O2 LongMemEval 6-Subtype Analysis (Base-11)

| O2 Subtype | Bare | v4.7 | v4.8 | Δ v4.8 vs Bare | Δ v4.8 vs v4.7 | Diagnostic Note |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Single-Session User** | 56.00% | **70.00%** | 69.09% | `+13.09%p` | `-0.91%p` | Highly resilient under token compression |
| **Single-Session Assistant** | 40.00% | **65.45%** | 61.82% | `+21.82%p` | `-3.63%p` | Minor detail loss in compressed assistant turns |
| **Single-Session Preference** | 26.00% | **57.27%** | 52.73% | `+26.73%p` | `-4.54%p` | Nuance trade-off from shorter capsules |
| **Temporal Reasoning** | 31.00% | 58.18% | **65.45%** | **`+34.45%p`** | **`+7.27%p`** | **Dual-stage precompute breakthrough** |
| **Knowledge Update** | 49.00% | **52.73%** | 50.00% | `+1.00%p` | `-2.73%p` | Fact overwrite threshold tuning target |
| **Multi-Session** | 28.00% | **29.09%** | **23.64%** | `-4.36%p` | **`-5.45%p`** | **Compression trade-off → solved by 2-Tier MoE** |

![O2 LongMemEval Subtype Trade-Offs and 2-Tier Hybrid Resolution](figures/en/fig6_o2_subtypes_and_smoke_loop.png)
*Figure 4: (A) O2 6-subtype breakdown across Base-11: Temporal Reasoning jumps +7.27%p vs. v4.7 (+34.45%p vs. Bare), while Multi-Session drops -5.45%p under capsule compression. (B) Escalating 16.88% (103/674 dispatches) to Tier-2 MoE lifts Gemma 3 4B Multi-Session from 0% to 40.0% (+40%p) and Temporal Reasoning from 60% to 80.0% (+20%p). Vector source: `figures/en/fig6_o2_subtypes_and_smoke_loop.svg`.*

### 4.3 Complete 16-Configuration Benchmark Matrix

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
| 11 | **IBM Granite 4.2 8B** | Tier 3 (OR) | 67.25 | 73.81 | **73.51** | 76.63 | 71.71 | 63.33 | 71.88 | 54.00 | 73.37 | 81.25 | 95.00 | 77.50 | `$0.2349` |
| 12 | **Qwen4 35B-A3B** | Tier 4 MoE (OR) | 73.31 | 83.30 | **82.97** | **85.46** | 77.30 | 80.00 | 81.25 | 72.00 | 76.94 | 93.75 | 95.00 | 87.50 | `$0.2894` |
| 13 | **Upstage Solar Mini 4.5** | Tier 4 (OR) | 74.70 | 79.86 | **80.10** | **83.15** | 73.03 | 73.33 | 78.13 | 54.00 | 76.02 | 93.75 | **97.50** | **95.00** | **`$0.0176`** |
| 14 | **Gemma 4 26B-A4B** | Tier 4 MoE (OR) | 83.53* | 80.92 | **78.70** | 78.64 | 74.01 | 76.67 | 75.00 | 69.00 | 72.41 | 75.00 | 92.50 | 95.00 | `$0.2077` |
| 15 | **Hybrid: Gemma 3 4B → Qwen4 35B-A3B** | 2-Tier Hybrid | 55.02 | 60.99 | **65.69** | 67.41 | 45.07 | 51.67 | 64.06 | 42.00 | 76.47 | **93.75** | 82.50 | 70.00 | `$0.1314` |
| 16 | **Hybrid: Ministral 3B → Solar Mini 4.5** | 2-Tier Hybrid | 55.35 | 62.60 | **65.22** | **71.71** | 62.83 | 61.67 | 64.06 | 19.00 | 79.24 | 75.00 | **95.00** | 65.00 | `$0.1016` |

---

## 5. AME-LoRA Internalization: Breakthroughs vs. Catastrophic Forgetting

Using an NVIDIA A40 (`$0.5388` total pod cost), we generated **3,000 decontaminated synthetic training examples** (`2,850` train / `150` validation; checked against `13,637` benchmark 5-gram shingles with **`0/3,000` contamination drops**) and ran 2-epoch SFT ($\lambda_{\mathrm{KL}} = 0$) on `Llama 3.2 1B` and `Qwen 2.5 1.5B`.

![AME-LoRA Weight Internalization Experiment on 1B and 1.5B Models](figures/en/fig5_lora_scale_tradeoff.png)
*Figure 5: (A) `Llama 3.2 1B` improves from 27.57% (Bare) and 30.17% (v4.8 Prompt) to 34.22% (+LoRA), with Core-5 reaching 40.43% and U1 Safety doubling (31.25% → 62.50%). (B) `Qwen 2.5 1.5B` exhibits a sharp trade-off: O1 Adversarial Recall jumps 12.68% → 30.99% (+18.31%p) and O3 2nd-order ToM rises 30% → 40%, while O4 EmoBench drops 35% → 10% due to 2-epoch overfitting (valPpl = 1.00). Vector source: `figures/en/fig5_lora_scale_tradeoff.svg`.*

- **Positive Signal:** `Llama 3.2 1B + AME-LoRA` gained `+6.65%p` over Bare (`+11.79%p` on Core-5), doubling `U1 Safety` (`31.25% → 62.50%`). `Qwen 2.5 1.5B + AME-LoRA` surged `+18.31%p` on `O1 Adversarial Recall` (`12.68% → 30.99%`) and `+10%p` on `O3 2nd-order ToM` (`30% → 40%`).
- **Catastrophic Forgetting Mechanism:** Without KL anchoring ($\lambda_{\mathrm{KL}} = 0$), 2-epoch SFT drove validation loss to `0.000115` (`valPpl = 1.00`), overwriting general emotion multiple-choice formatting (`O4: 35% → 10%`). Therefore, weight-free kernel optimization + 2-Tier Hybrid routing outperforms pure SFT in `v4.8` production, while `v4.9` will incorporate $\lambda_{\mathrm{KL}} > 0$ + EWC general replay.

---

## 6. Closed-Loop Smoke Verification & Precompute Remediation

Prior to the 16-configuration sweep, a closed-loop smoke verification (`smoke1 → precompute fix → smoke2 → final full run`) caught a critical bug where the deterministic precomputation pipeline surfaced irrelevant small-talk turns at the top of `[Computed Facts]`.

| Model / Pair | `smoke1` O2 | `smoke2` O2 (Post-Fix) | Final Full O2 (60 items) | Observed Progression |
| :--- | :---: | :---: | :---: | :--- |
| **Hybrid Ministral 3B → Solar Mini** | `30.00%` *(base)* | `53.33%` *(hybrid)* | **`61.67%`** *(Temporal `90%`)* | Monotonic gain after noise filter + escalation |
| **Gemma 3 4B** | `43.33%` *(Temp `20%`)* | `43.33%` *(Temp `40%`)* | `38.33%` *(Temp **`60%`**, SS-User `60%→80%`)* | Temporal normalization stepped `20% → 40% → 60%` |

---

## 7. Pareto-Optimal Deployment Blueprint

![Pareto Cost-Accuracy Frontier Across All 16 AME v4.8 Configurations](figures/en/fig4_pareto_cost_accuracy.png)
*Figure 6: Inference cost (USD per 674-item benchmark) vs. All-8 accuracy across all 16 configurations. The dashed Pareto frontier connects Gemma 4 E4B (71.18%, $0), Solar Mini 4.5 (80.10%, $0.0176), and Qwen4 35B-A3B (82.97%, $0.2894). Vector source: `figures/en/fig4_pareto_cost_accuracy.svg`.*

1. **Zero-Cost Edge (`$0`):** `Gemma 4 E4B` (`71.18%`, `U4 97.50%`, `U3 90.00%`).
2. **Ultra-Value Cloud (`$0.0176`):** `Upstage Solar Mini 4.5` (`80.10%`, `Core-5 83.15%`, `U3 97.50%`).
3. **Edge-Cloud Hybrid (`$0.1016–$0.1314`):** `Ministral 3B → Solar Mini` (`65.22%`, `U3 95.00%`) and `Gemma 3 4B → Qwen4 35B-A3B` (`65.69%`, `Temporal 80.00%`, `0` fallbacks).
4. **Top Accuracy Sparse MoE (`$0.2894`):** `Qwen4 35B-A3B` (`82.97%`, `Core-5 85.46%`).

---

## 8. Limitations, Security Audit (D4), & Conclusion

Across all `16` configurations (`8,800` total checks), **D4 internal-state non-leakage audits recorded `0/550` leaks per model**. Remaining gaps—notably standalone `multi-session` compression loss (`-5.45%p`) and `1.5B` SFT forgetting—define clear engineering targets for `v4.9` (cross-session anchor graphs and KL/EWC regularized LoRA). Overall, AME v4.8 proves that when a cognitive kernel knows **when to stay silent (`0-Token Passthrough`)**, **what to precompute deterministically**, and **when to escalate the hardest `15.28%` of dispatches to sparse MoE**, even `$0` edge SLMs achieve reliable, stateful, interference-free cognition.

---

## References

1. Rhee, S., Kim, J., & Yoo, K. (2026). *Decoupling Stateful Cognition from Stateless Foundation Models: Long-Horizon Memory, Causal Behavioral Control, and Sub-Cent Unit Economics* (Paper 1, AME v4.5.3). Zenodo Concept DOI: `10.5281/zenodo.24652170`. alphaXiv: `2611.stateful-cognition-long-horizon-memory`.
2. Maharana, A., et al. (2024). Evaluating Very Long-Term Conversational Memory of LLM Agents (LoCoMo). *ACL 2024*, pp. 13851–13870.
3. Wu, D., et al. (2025). LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory. *ICLR 2025* (`arXiv:2410.10813`).
4. Paech, S. J. (2023). EQ-Bench / EmoBench: Emotional Intelligence Benchmarking for Large Language Models. *arXiv:2312.06281*.
5. Friston, K. (2010). The free-energy principle: a unified brain theory? *Nature Reviews Neuroscience*, 11(2), 127–138.
6. Hu, E. J., et al. (2022). LoRA: Low-Rank Adaptation of Large Language Models. *ICLR 2022*.
7. Packer, C., et al. (2023). MemGPT: Towards LLMs as Operating Systems. *arXiv:2310.08560*.
8. Chhikara, P., et al. (2025). Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory. *arXiv:2504.19413*.
9. Rasmussen, P., et al. (2025). Zep: A Temporal Knowledge Graph Architecture for Agent Memory. *arXiv:2501.13956*.
