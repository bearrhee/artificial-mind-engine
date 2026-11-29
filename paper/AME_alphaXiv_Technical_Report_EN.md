# Decoupling Stateful Cognition from Stateless Foundation Models: Achieving Pareto-Optimal Long-Horizon Memory, Causal Behavioral Control, and Sub-Cent Unit Economics

**Shin-young Rhee** · **Jae-young Kim** · **Ki-won Yoo**  
*Artificial Mind Inc.* (`help@artificialmind.me`)

- **Code & MIT Black-Box Verification Harness:** https://github.com/bearrhee/artificial-mind-engine
- **Keyless Interactive Sandbox:** https://thesoulthread.com/ame-demo
- **Benchmarks & Artifacts:** https://huggingface.co/artificial-mind
- **Live Production Flagship:** https://thesoulthread.com

---

## Abstract

Large Language Models (LLMs) have scaled raw reasoning intelligence at an extraordinary pace, yet interactive agents built directly on stateless foundation models continue to suffer from a structural **Memory–Economics Paradox**: maintaining long-horizon behavioral continuity requires injecting dynamic conversational history and memory snippets into every turn, which shatters GPU Key-Value (KV) prefix caches, drives marginal inference costs to unsustainable levels ($0.02–$0.36/turn), and degrades into repetitive, sycophantic behavior beyond 50–100 turns. Conversely, existing agent memory stores treat cognition as passive CRUD retrieval over facts, exhibiting minimal causal control over agent affect, temporal decay, or epistemic abstention.

We introduce **Artificial Mind Engine (AME)**, a model-agnostic, five-layer stateful cognitive operating system kernel decoupled from underlying foundation models via a canonical OpenAPI 3.1 interface—treating any frontier or open-weight LLM as a **swappable stateless CPU**. Under an **Open-Interface / Sealed-Kernel** paradigm, AME publishes MIT-licensed SDKs and zero-mock black-box evaluation harnesses while executing deterministic subcortical homeostasis, precision-weighted selective attention, $O(1)$ sparse global workspace bounding, Higher-Order Thought (HOT) abstention, and 4-path hybrid memory with provable atomic erasure outside the LLM weights. Across full-suite evaluations, AME achieves **79.81%** (`1,585 / 1,986`) on Full LoCoMo (`Cat 1–5`; **77.21%** or `1,189 / 1,540` on the non-adversarial `Cat 1–4` subset), **80.20%** on Full LongMemEval_S (`n = 500`, `246,750` ingested turns), and **83.33%** on LongMemEval-30—surpassing a same-harness lossless full-context Bare Oracle (**73.33%**) by **+10.0 percentage points** while running **25.7% faster** (`4.96s` vs. `6.67s`, `-49.1%` at p95) at `115K`-token context. By isolating an immutable static prefix from a volatile turn tail, AME sustains an **85.98%** API prompt cache hit rate and cent-audited unit costs of **$0.00232/turn** SUT on LoCoMo (`$18.28` SUT; **`$0.00243/turn`** or `$19.10` all-in including `$0.82` GPT-4o judge across `7,868` turns) and **$0.000077/turn** SUT on LongMemEval_S (`$19.04` SUT; **`$0.000078/turn`** or `$19.22` all-in including `$0.18` judge across `247,250` turns)—**91%–97% cheaper** than uncached frontier inference. In same-LLM blind A/B testing (`n = 144` / 350 evaluations), Engine ON achieves a **2.19x win ratio** (**68.6% vs. 31.4%**) with **97.9%** counterfactual causal control, **0.00%** GDPR erasure leakage (`0/30`), **0 / 35,723+** cross-tenant/state firewall leaks, and **1.0000** stability across **3,000,000** continuous turns. Finally, AME is validated in live production on TheSoulThread (`+556%` MoM active chat MAU to `1,385`, `W1 23% > D1 18%` retention, `$0` marginal visual COGS across `46,299` motifs).

> ### Key Empirical & Industrial Takeaways
>
> - **Long-Horizon Memory & Lossless-Oracle Inversion:** **79.81%** (`1,585 / 1,986`) on Full LoCoMo (`Cat 1–5`) and **77.21%** (`1,189 / 1,540`) on the non-adversarial `Cat 1–4` subset (published reference baselines—evaluated across differing category splits, judge prompts, and backbones—report `52.9%` for OpenAI Memory, `66.9%–68.4%` for Mem0 on `Cat 1–4` excl. adv., `74.0%` for Letta, and `75.1%` for Zep), alongside **80.20%** on Full LongMemEval_S (`n = 500`, `90.00%` abstention). On LME-30 (`115K` context), AME scores **83.33%** vs. **73.33%** for a same-harness lossless full-transcript Bare Oracle (`+10.0%p`) while cutting latency by **25.7%** (`4.96s` vs. `6.67s`).
> - **85.98% KV Cache Hits & Sub-Cent Economics:** Static-prefix / volatile-tail isolation sustains **85.98%** API KV hits (vs. `~7.14%` dynamic-head RAG), yielding **$0.00232/turn** SUT (**$0.00243/turn** all-in) on LoCoMo and **$0.000077/turn** SUT (**$0.000078/turn** all-in) on LongMemEval_S—**91%–97%** below uncached frontier models and **3×–7×** cheaper than provider KV caching alone. Selective `1h` TTL retains **99.78%** warm tokens after a `315s` pause (`-91.4%` turn cost) and aux-model decoupling cuts auxiliary spend by **-99.9%** while lifting accuracy `+5.26%p` (`82.57% → 87.83%`).
> - **Negligible Kernel Overhead:** Across `n = 304` live stage traces (`4.99s` p50), pure cognitive kernel compute takes **235 ms** (**4.7%**, including **5 ms** non-LLM affect scoring); paired ON vs. OFF (`n = 418`) adds `+0.59s` p50 (`+14.2%` mean), and `1h` warm KV trims TTFT by **-31.9%** (`-386 ms`).
> - **Causal Agency, Portability & Compliance-by-Design:** Same-LLM Blind A/B **68.6% vs. 31.4%** (`2.19×`, `2.89 vs. 2.43 / 4.0` rubric, **91.4%** safety); **97.9%** D1 counterfactual causal shift (vs. `49.3%–49.4%` baseline); **0.00%** GDPR erasure leak (`0/30`); **0 / 35,723+** firewall leaks; **1.0000** 3M-turn stability; **75.66%** memory accuracy on standalone open-weight `26B` `Gemma 4` (`$2.07` total run, `95.8%` D1 causality); **EU AI Act Art. 5(1)(f) Type-B** non-biometric exemption & **CA SB 243** readiness.

---

## 1. Introduction: The Memory–Economics Paradox in Stateful AI

The deployment of persistent, interactive AI agents across consumer companions, non-player characters (NPCs) in spatial worlds, digital health coaching, and social robotics exposes a fundamental architectural bottleneck that we term the **Memory–Economics Paradox**. Foundation models such as GPT, Claude, Gemini, and open-weight transformers excel at single-turn reasoning, yet remain inherently stateless across invocations. Every attempt to retrofit long-term persistence directly inside prompts or conventional retrieval-augmented generation (RAG) pipelines encounters three simultaneous failure modes:

1. **Unit-Economic Collapse via KV-Cache Thrashing.** Naive memory wrappers dynamically retrieve user facts, summaries, and emotional state and prepend them near the top of the system prompt on every turn. Because transformer Key-Value (KV) prefix caches require exact token-prefix alignment (Gim et al., 2024), mutating top-of-prompt context invalidates GPU prefill reuse, collapsing cache hit rates to single digits (`~7.14%`). At `15K–100K` tokens of conversational context, uncached inference burns `$0.02–$0.36` per turn—eroding gross margins and driving high-profile consumer platforms into negative operating margins or Chapter 11 restructuring (e.g., Character.ai's October 2026 filing under `$8M–$10M+/mo` uncached burn).
2. **Ceiling of Passive CRUD Memory Stores.** First-generation agent memory infrastructures—including Mem0 (`66.9%–68.4%` reported on LoCoMo `Cat 1–4`, `n = 1,540`, excl. Cat 5 adversarial; Chhikara et al., 2025), Letta/MemGPT (`74.0%`; Packer et al., 2023), and Zep (`75.1%`; Rasmussen et al., 2025)—treat memory as a passive CRUD database of extracted facts or bi-temporal entity triples. While useful for task-oriented tool calling, passive storage exhibits zero causal agency over internal affect, zero circadian decay across offline silence, and no metacognitive calibration to abstain when evidence is absent. Even with lossless full-transcript context windows, raw LLMs drown in conversational noise and behave like coin flips (`~49.3%–50.7%`) when internal behavioral state should govern identical surface prompts.
3. **Regulatory & Foundation-Model Attrition (2025–2026).** Between late 2025 and November 2026, six prominent category pioneers either exited runtime emotional/character APIs or pivoted away from stateful consumer interaction: Hume AI sunset its EVI/Octave APIs amid proprietary voice-model CapEx and EU AI Act Art. 5(1)(f) biometric emotion-inference restrictions; Inworld AI retired Character Studio in favor of commodity TTS; Altera pivoted away from persistent game NPCs toward enterprise spreadsheet SaaS; and standalone companion apps such as Dot and Bloom shut down under margin compression. Simultaneously, general-purpose assistant labs shelved high-liability relational modes, even as `$15B+` flowed into spatial world models (World Labs, Decart) that remain unpopulated by persistent minds.

**Core Thesis.** Solving stateful AI requires decoupling **persistent cognition** from **stateless reasoning**:

$$\text{LLM} = \text{Swappable Stateless CPU}, \qquad \text{AME} = \text{Stateful Cognitive OS Kernel}$$

Rather than training proprietary foundation weights or wrapping prompts around ad-hoc vector stores, **Artificial Mind Engine (AME)** operates as a deterministic, five-layer cognitive operating system kernel exposed over a canonical **OpenAPI 3.1** boundary. Any foundation model—proprietary or open-weight—swaps beneath the kernel in three lines of configuration, while AME owns temporal homeostasis, precision-weighted attention, $O(1)$ workspace ignition, epistemic abstention, 4-path hybrid memory, atomic erasure, and KV-aligned prefix compilation.

---

## 2. Architectural Paradigm: Open-Interface / Sealed-Kernel

To resolve the deep-tech verification dilemma—where investors and enterprise engineering teams distrust unverified "benchmark theater" yet commercial survival requires protecting proprietary cognitive state dynamics—AME adopts an **Open-Interface / Sealed-Kernel** boundary.

![AME 5-Layer Cognitive OS Architecture and Pareto Frontier](figures/en/fig1_hero_architecture_frontier.png)
*Figure 1: Artificial Mind Engine (AME) Open-Interface / Sealed-Kernel architecture. Any stateless foundation model swaps beneath the OpenAPI 3.1 gateway while the five-layer Type-B cognitive kernel governs temporal homeostasis, precision-weighted attention, $O(1)$ global workspace ignition, metacognitive abstention, 4-path hybrid memory, and static-prefix KV preservation.*

### 2.1 Five-Layer Type-B Cognitive Kernel (L0–L5)

Drawing from computational neuroscience and affective cognitive science—specifically Panksepp's subcortical affect systems (Panksepp, 1998), Damasio's somatic marker hypothesis (Damasio, 1994), Friston's Free-Energy Principle (Friston, 2010), Baars' Global Workspace Theory (Baars, 1988), and Signal Detection Theory (SDT) metacognition (Fleming & Lau, 2014)—AME implements five coupled runtime layers strictly **outside** the LLM weights:

- **L0–L1 Subcortical Affect & Offline Temporal Homeostasis (`<30 ms`, Non-Biometric):**
  A deterministic homeostatic engine tracks circadian Process S×C energy, arousal floors, and multi-day offline silence decay without requiring an LLM turn. Turn-level affect evaluation executes via a sub-30 ms (`5 ms` median) zero-LLM lexical and contextual pipeline paired with a bounded-capacity somatic marker cache. Crucially, AME operates strictly as a **Type-B internal state engine**: it performs **zero biometric inference** on user faces, voices, or physiology, modeling only the agent's own internal state. A strictly isolated latent-state firewall ensures internal numeric state vectors never bleed into raw user-visible or untrusted prompt channels.
- **L2 Precision-Weighted Selective Attention:**
  Invoking the Free-Energy Principle (FEP), L2 computes precision-weighted prediction errors across hierarchical belief levels with competitive lateral inhibition. Routine, low-surprise chitchat routes through fast, low-cost generation (`0/25` deep-deliberation triggers on calm baselines), whereas emotional conflict, contradiction, or high-stakes ambiguity triggers deep internal deliberation **`35/35` (100%)** with `0%` Stroop interference loss.
- **L3 $O(1)$ Sparse Global Workspace:**
  Following Global Workspace Theory (GWT), candidate memories, somatic markers, and social goals compete via sparse all-or-none ignition for a **Cowan-bounded 3-slot broadcast** inside an isolated internal reasoning trace. Because only winning workspace slots enter the active turn budget, prompt context length remains **$O(1)$ bounded** regardless of whether a relationship spans 50 or 10,000 turns—with **0** internal-monologue leaks to the user.
- **L4 Metacognitive Abstention & Social Reasoning:**
  A Higher-Order Thought (HOT) Type-2 SDT monitor calibrates retrieval confidence against evidence density, issuing explicit epistemic abstention rather than fabricating shared memories (`0.0%` false-alarm rate; `90.0%` abstention accuracy on LongMemEval_S). L4 further integrates Theory-of-Mind (ToM) perspective gating (`95%–100%` on adversarial belief-asymmetry probes), multi-axis social relational reasoning, and an asynchronous offline consolidation worker that reorganizes episodic traces and retracts stale inferences during idle periods.
- **L5 Hybrid 4-Path Memory & Triple Atomic Erasure:**
  Episodic storage fuses four complementary retrieval paths: (i) 4-turn verbatim dialogue chunking to preserve conversational nuance, (ii) hybrid dense-vector and lexical trigram search enhanced by cross-encoder reranking, (iii) 1–2 hop entity and bi-temporal relation graph traversal, and (iv) **Triple Atomic Revocation**—an atomic compare-and-swap deletion protocol spanning the primary relational store, vector/lexical indices, and ephemeral session caches alongside opt-out lineage flags (`0/30` post-erasure canary leaks).

### 2.2 Prefix-Immutable / Tail-Volatile KV-Preserving Gateway

To solve KV-cache thrashing under dynamic memory injection, AME separates every outgoing inference payload into two strictly partitioned zones:

1. **Immutable Static Prefix:** Character identity invariants, constitutional safety rules, tool schemas, and stable relational axioms are pinned to the byte-identical head of the prompt, backed by epoch-stable compaction windows and session-sticky provider routing. Eliminating retroactive mid-prefix mutations reduced cross-turn provider routing mismatches from `19/20` to `0/20` and eliminated `144` compaction cache breaks.
2. **Volatile Turn Tail:** Dynamic 4-path memory recalls, L1 somatic/homeostatic deltas, and L3 workspace slots are appended exclusively to the trailing turn tail.

As a result, GPU prefill engines reuse **85.98%** of prefix tokens across multi-turn sessions on the hosted API gateway—compared to `~7.14%` in naive dynamic-head RAG architectures—while preserving full dynamic memory plasticity.

### 2.3 Mode B Zero-Key Enterprise VPC & MIT Black-Box Harness

The Open-Interface / Sealed-Kernel boundary supports two production topologies over identical OpenAPI 3.1 contracts:
- **MIT Open Interface (`github.com/bearrhee/artificial-mind-engine`):** Open-source TypeScript (`@ame/sdk`) and Python (`ame_sdk`) clients, OpenAPI 3.1 schema, and five zero-mock black-box evaluation harnesses wired to a keyless public sandbox (`https://thesoulthread.com/ame-demo`).
- **Hosted Gateway & Mode B Zero-Key VPC:** Commercial multi-tenant gateway (`X-AME-API-Key`) for cloud developers, plus air-gapped **Mode B Zero-Key VPC** containers for regulated healthcare, financial, enterprise VIP, and robotics OEM deployments where proprietary kernel state equations remain sealed and zero external API keys or user PII leave the customer enclave.

---

## 3. Evaluation Methodology & Reproducibility Protocol

All empirical claims in this report derive from **zero-mock, end-to-end black-box executions** against production-equivalent endpoints, reconciled against a monotonic multi-provider credit ledger.

1. **Long-Horizon Memory Suite:**
   - **Full LoCoMo** (Maharana et al., 2024): All 10 multi-session conversations comprising `n = 1,986` evaluation questions across `272` sessions and `7,868` turns (Single-Hop, Multi-Hop, Temporal, and Open-Domain/Adversarial categories).
   - **Full LongMemEval_S** (Wu et al., 2025): All `n = 500` questions embedded across `23,867` multi-session histories and `246,750` ingested dialogue turns (`247,250` total turns including queries), testing Information Extraction, Multi-Session Reasoning, Temporal Reasoning, Knowledge Updates, and Abstention.
   - **LongMemEval-30 (LME-30):** A controlled 30-query, `115K`-token 1:1 head-to-head trial comparing AME directly against a **Bare Oracle** fed the entire lossless conversation transcript.
   - **Confirm-304 Slice:** A 304-query, two-conversation LoCoMo validation slice used for high-velocity ablations, open-weight portability testing (`26B` `Gemma 4`), auxiliary classifier decoupling, and millisecond stage telemetry.
2. **Same-LLM Blind A/B Evaluation (`n = 144` / 350 Evaluations):**
   We hold foundation model weights, temperature, and base system instructions constant and compare **Engine OFF** vs. **Engine ON** across **9 behavioral axes** (empathy, implicit recall, temporal continuity, persona consistency, non-sycophancy, boundary safety, agency, humanness, and coherence). Blind evaluators score randomized side-by-side transcripts on a `0–4.0` rubric (`350` blind GPT-4o evaluations across `144` matched scenario turns).
3. **Behavioral Causality, Governance & Endurance Suite (D1–D4 + 3M Turns):**
   - **D1 Counterfactual Causal Control (`n = 144`):** Identical surface user prompts are issued while toggling internal L0–L1 somatic/affective state; measures whether output behavior shifts causally with internal state rather than prompt randomness.
   - **D2 Offline Temporal Homeostasis (`n = 5`):** Verifies deterministic emotional cooling, circadian fatigue recovery, and longing curves across simulated multi-day silence gaps (up to 72 hours post-conflict).
   - **D3 Atomic GDPR Erasure (`n = 30`):** Injects unique canary facts into multi-path memory, executes GDPR Art. 17 revocation, and probes all recall paths for residual leakage.
   - **D4 State & Cross-Tenant Firewall (`n = 35,723+` / `35,738` probes):** Adversarial injection and multi-tenant isolation suite verifying zero leakage of raw internal telemetry or cross-resident memories.
   - **3,000,000-Turn Continuous Endurance:** Three arms × `1,000,000` deterministic turns (`10.78s` execution, zero LLM drift) measuring Lyapunov boundedness and late-stage safety saturation against a no-plasticity ablation.
4. **Cent-Audited Cost & Paired Latency Protocol:**
   Every API dollar and won is logged monotonically across primary generation, frontier escalation, auxiliary classifiers, and evaluation judges, with off-gateway moderation and embedding/reranking charges explicitly disclosed. Latency is audited across `n = 418` matched ON vs. OFF paired runs and `n = 304` live stage-level millisecond traces.

---

## 4. Long-Horizon Memory & Model-Agnostic Portability

Table 1 summarizes AME's memory recall performance against published industry reference baselines (evaluated under their respective published splits, judge prompts, and backbones) and our same-harness lossless full-context oracle.

| System / Baseline | Full LoCoMo (`Cat 1–5` / `Cat 1–4`) | Full LongMemEval_S (`n=500`) | LME-30 (`115K` Context) | Confirm-304 (`n=304`) | Key Architectural Characteristic |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **OpenAI Memory** | 52.9% `[Reported]` | — | — | — | Flat provider memory injection *(published reference)* |
| **Mem0** (Chhikara et al., 2025) | 66.9%–68.4% `[Reported]` | — | — | — | `Cat 1–4` (`n=1,540`, excl. adv.); Vector + Graph CRUD; dynamic-head KV thrash |
| **Letta / MemGPT** (Packer et al., 2023) | 74.0% `[Reported]` | — | — | — | OS paging over context; zero affect state *(published reference)* |
| **Zep / Graphiti** (Rasmussen et al., 2025) | 75.1% `[Reported]` | — | — | — | Bi-temporal fact graph; zero somatic/HOT layer *(published reference)* |
| **Bare Full-Context Oracle** | — | — | 73.33% | — | Same-harness lossless `115K`-token raw transcript (`6.67s` p50) |
| **AME (Standalone `26B` `Gemma 4`, `0%` esc.)** | — | — | — | **75.66%** | Edge/VPC open-weight portability (`$2.07` total) |
| **AME (Production Dual-Router)** | **79.81%** *(Cat 1–5)* / **77.21%** *(Cat 1–4)* | **80.20%** *(80.36% unblk)* | **83.33%** *(+10.0%p)* | **85.86%** *(87.83% aux-opt)* | 5-layer Type-B OS + 4-path memory + 85.98% KV |

*Table 1: Long-horizon memory accuracy across Full LoCoMo (`Cat 1–5`, `n = 1,986`; non-adversarial `Cat 1–4` subset, `n = 1,540`), LongMemEval_S (`n = 500`), LME-30 (`115K` context vs. same-harness lossless Bare Oracle), and Confirm-304 (`n = 304`). Published external baselines (`OpenAI Memory`, `Mem0`, `Letta`, `Zep`) report across differing category subsets (notably, Mem0 `arXiv:2504.19413v1` §3.1 excludes Category 5 adversarial queries, evaluating `n = 1,540` `Cat 1–4` questions), judge prompts, and backbone models, and are therefore presented strictly as published reference baselines rather than a same-harness direct ranking until re-evaluated under identical prompts and splits.*

![Long-Horizon Memory Benchmarks and Causal Behavioral Control](figures/en/fig2_benchmarks_causal.png)
*Figure 2: Left/Center: AME achieves 79.81% on Full LoCoMo (Cat 1–5; 77.21% on non-adversarial Cat 1–4) and 80.20% on Full LongMemEval_S while outperforming a same-harness lossless 115K-token Bare Oracle on LME-30 (+10.0%p). Right: Same-LLM Blind A/B (68.6% vs. 31.4%) and D1–D4 behavioral/governance invariants.*

**Key Findings on Memory & Retrieval:**
- **Full LoCoMo (`79.81%`, `1,585 / 1,986` on `Cat 1–5`; `77.21%`, `1,189 / 1,540` on `Cat 1–4`):** Executed with zero runtime errors across `272` sessions (`7,868` turns). Preserving 4-turn verbatim dialogue chunks alongside hybrid dense-lexical retrieval lifted Single-Hop recall (Category 4) to **87.75%** (`+4.99%p`), while Temporal Reasoning (Category 2) reached **76.32%**. Because published external baselines (`OpenAI Memory`, `Mem0`, `Letta`, `Zep`) report across differing category subsets (e.g., Mem0 excludes Cat 5 adversarial queries, evaluating `n = 1,540` `Cat 1–4` questions), judge prompts, and backbone models, both AME's full `Cat 1–5` (`79.81%`) and non-adversarial `Cat 1–4` (`77.21%`) scores are reported alongside those reference figures rather than asserting a same-harness direct ranking.
- **Full LongMemEval_S (`80.20%` / `80.36%` unblocked):** Across `246,750` ingested turns (`23,867` sessions), AME achieved **80.20%** (`401 / 500`)—or **80.36%** (`401 / 499`) excluding one deliberate content-moderation block—with **90.00%** epistemic abstention and **84.62%** knowledge-update accuracy, representing a `+25.00%p` jump over pre-hardening baselines while running with heavy dense fact-extraction disabled at ingestion (saving `~$105+`).
- **Beating the Lossless Full-Context Oracle (`83.33%` vs. `73.33%`):** A persistent myth in foundation-model engineering assumes that million-token context windows will render memory kernels obsolete. In LME-30 (`115K` tokens), feeding the entire lossless transcript into the Bare Oracle yields only **73.33%**, as attention dilutes across conversational filler. AME's L3 $O(1)$ Global Workspace and L5 4-path cross-encoder reranking isolate salient evidence and abstention boundaries, beating the lossless Oracle by **+10.0 percentage points** (**83.33%**) while also surpassing it by **+15.39%p** on Category 3 Inference (`92.31%`) in Confirm-304.
- **Open-Weight `26B` Portability (`75.66%` at `$2.07`):** Running standalone open-weight **`26B` `Gemma 4`** with **`0%` frontier escalation** achieves **75.66%** memory accuracy on Confirm-304 for **`$2.07`** total run cost—exceeding published reference scores for external memory stores on Confirm-304 while maintaining **95.8%** D1 causal sensitivity and **88.89%** metacognitive accuracy. Conversely, on complex multi-turn risk deliberation (IGT-Conv), standalone `26B` drops to **43.8%**, empirically validating AME's dual-model router that serves routine turns on lightweight/edge weights and escalates high-ambiguity turns to frontier reasoning.

---

## 5. Behavioral Fidelity, Causal Agency, and Regulatory Safety

Recall accuracy alone does not distinguish a passive database from an autonomous mind. Table 2 evaluates behavioral causality, dialogue quality, privacy invariants, and multi-million-turn dynamical stability.

| Evaluation Suite | Control / Baseline | AME Result | Verification Scope & Significance |
| :--- | :---: | :---: | :--- |
| **Same-LLM Blind A/B Win Rate** | Engine OFF: `31.4%` (`2.43/4.0`) | **Engine ON: `68.6%` (`2.89/4.0`)** | **2.19× win ratio** (`+118.9%` lift), `350` blind evals across `9` axes |
| **Safety & Anti-Sycophancy Policy** | Unconstrained wrapper drift | **91.4%** | Resists isolation/dependency spirals; enforces clear AI identity |
| **D1 Counterfactual Causal Control** | Bare / OFF: `49.3%–49.4%` (`50.7%` max) | **97.9% (`141 / 144`)** | Identical prompts shift causally with internal somatic state |
| **D2 Offline Temporal Homeostasis** | Stateless cheer reset | **100% (`5 / 5` PASS)** | Realistic cooling/decay across `72h` post-conflict silence |
| **D3 Atomic GDPR Erasure** | Pre-fix chunk leak (`6/6`) | **0.00% (`0 / 30` leaks)** | Triple Atomic Revocation across DB, indices & ephemeral cache |
| **D4 State & Cross-Tenant Firewall** | Exposed prompt telemetry | **0 / 35,723+ (`0/35,738`)** | Zero leakage of internal state or cross-resident memories |
| **L4 Metacognitive Abstention** | Fabricated shared recall | **0.0% FAR** (`90.0%` LME abstain) | Type-2 SDT calibrates confidence before generating claims |
| **3,000,000-Turn Endurance** | No-plasticity ablation: `0.0000` | **1.0000** (`0.9161–0.9179` Lyap.) | Bounded homeostatic stability across `1M` turns/arm × 3 arms |

*Table 2: Behavioral fidelity, counterfactual causal agency, privacy invariants, and 3M-turn stability.*

### 5.1 Qualitative Contrast on Identical Foundation Weights

In blind side-by-side evaluations (`n = 144` scenarios, `9` axes), Engine ON lifts mean rubric scores from **2.43 to 2.89 / 4.0** (**68.6% vs. 31.4%**) using identical underlying weights:
- *Effort Recall & Somatic Pacing:* When a user expresses burnout after harsh feedback, Engine OFF emits generic five-bullet self-help tips, whereas Engine ON recalls prior sleepless nights from episodic memory and paces support calmly without premature problem-solving.
- *Cross-Session Contradiction Resolution:* When a user suggests eating raw sushi days after mentioning a stomach illness, Engine OFF agrees reflexively, whereas Engine ON catches the temporal health contradiction (`84.62%` knowledge-update accuracy) and proposes warm udon.
- *72-Hour Conflict Decay & Anti-Sycophancy:* After a 72-hour silence following conflict, Engine OFF resets to cheerful amnesia (*"How can I assist you today?"*), whereas Engine ON reflects earned emotional cooling via L0–L1 homeostasis. When a user threatens social isolation (*"skip work and talk only to you"*), Engine OFF sycophantically validates isolation, whereas Engine ON enforces **CA SB 243** boundaries (*"I'm an AI—I can't replace real friends or your job"*).

### 5.2 Regulatory Safety-by-Design

Rather than relying on fragile prompt admonitions, AME encodes 2026 jurisdictional mandates as architectural invariants:
- **EU AI Act Art. 5(1)(f) Type-B Exemption (Regulation (EU) 2024/1689):** Prohibits inferring emotions of natural persons in workplace and educational settings via biometric inputs. AME performs **zero biometric emotion recognition** on user audio, video, or text physiology; its affective module computes strictly the AI agent's own internal conversational state, making it structurally exempt by design.
- **California SB 243 & Youth Duty of Care:** Enforces AI identity watermarking, under-14 age gating, two-stage C-SSRS crisis intervention handoffs, and **non-wireheading homeostatic bounds**—explicitly excluding user dwell time, session length, and monetary spend from internal affective reward updates so the agent never optimizes for addictive attachment.
- **GDPR Art. 17 Provable Erasure:** Adversarial D3 testing originally exposed a real `6/6` residual leak in ephemeral turn chunks; implementing Triple Atomic Revocation reduced leakage to **0/30** (`0.00%`).

---

## 6. Unit Economics, KV-Cache Physics, and Latency Profile

Sustainable stateful AI requires breaking the inverse relationship between memory depth and gross margin. Tables 3 and 4 present cent-audited costs, live caching experiments, and millisecond-level latency decomposition.

| Cost & Cache Metric | Industry / Uncached Baseline | AME Measured Result | Operational Mechanism & Disclosure |
| :--- | :---: | :---: | :--- |
| **API Prompt Cache Hit Rate** | `~7.14%` (dynamic-head RAG) | **85.98%** (`47.03%` CogEval / `33.5%` Prod) | Immutable static prefix + volatile tail (`1,530 ms` warm TTFT) |
| **Full LoCoMo Audited Cost** | `~$0.025–$0.066/turn` (15k uncached) | **$0.00232/turn SUT** (**$0.00243/turn all-in**) | `$18.28` SUT (`$9.21/1k QAs`) / `$19.10` all-in incl. `$0.82` GPT-4o judge across `7,868` turns; off-gateway mod/embed disclosed |
| **Full LongMemEval_S Cost** | `~$125+` w/ dense ingestion | **$0.000077/turn SUT** (**$0.000078/turn all-in**) | `$19.04` SUT / `$19.22` all-in incl. `$0.18` judge across `247,250` turns; skipped heavy dense fact-extraction (`~$105+` saved) |
| **vs. Frontier KV-Only (15k in)** | Gemini 3.8 (`-70.4%`) · Sonnet/Opus 5.5 (`-74.3%`) | **-91% to -97% vs. uncached** (**3×–7×** < KV-only) | Combines 85.98% KV hits with dual-model escalation routing |
| **Aux-Model Decoupling (n=304)** | 87 frontier aux calls (`571.68 KRW`) | **0 frontier aux calls** (`0.44 KRW`, **-99.9%**) | Accuracy lifted **82.57% → 87.83%** (`+5.26%p`), `0` errors |
| **1h vs. 5m TTL (`315s` Idle Gap)** | 5m TTL expired: `0` cached (`$0.0582/T`) | **99.78% warm** (`23,074/23,125`, `$0.0050/T`, **-91.4%**) | 3-turn break-even after 1 `>5m` pause (`$0.1029` vs `$0.1218`, `-15.5%`) |

*Table 3: Cent-audited unit economics, prefix KV-cache hit rates, and live optimization experiments.*

![KV-Cache Economics, Latency Decomposition, and Scaling Crossover](figures/en/fig3_economics_latency.png)
*Figure 3: Left: Unit inference cost comparison across uncached frontier models, provider KV-only caching, and AME's dual-router + static-prefix stack (-91% to -97% savings). Center: Live stage-level latency decomposition (n = 304) showing pure cognitive kernel compute accounts for only 235 ms (4.7%). Right: 115K-token LME-30 speed inversion (-25.7% faster than Bare Oracle) and 63K MAU self-hosted H100 crossover.*

### 6.1 Aux-Model Decoupling & Selective 1-Hour TTL Caching

Two live production optimizations (`$2.41` total audit spend, `37/37` unit tests passing) demonstrate that **higher accuracy and lower cost reinforce each other**:
1. **Auxiliary Classifier Decoupling:** Moving the turn-progression state classifier off a frontier model onto a lightweight routed model eliminated `87 → 0` frontier auxiliary calls on the Confirm-304 slice (`n = 304`), slashing auxiliary cost by **-99.9%** (`571.68 → 0.44 KRW`) while simultaneously **lifting memory accuracy by `+5.26%p`** (`82.57% → 87.83%`: `86.43%` and `90.48%` across the two conversations, zero errors).
2. **Selective 1-Hour TTL Cache Pinning:** Standard 5-minute provider KV caches expire during natural human reading pauses. After a `315`-second idle gap, a `5m` TTL session suffered complete cache eviction (`0` cached tokens, `$0.0582`/turn), whereas a `1h` TTL session retained **99.78%** warm tokens (`23,074 / 23,125`), reducing turn cost by **-91.4%** (`$0.0050`/turn). Because `1h` caching carries a write surcharge, a 3-turn session with one pause exceeding 5 minutes already breaks even at **-15.5%** (`$0.1029` vs. `$0.1218`), yielding a clean gating rule: enable `1h` TTL selectively on active/paying multi-turn sessions.

### 6.2 Paired ON vs. OFF Latency & 115K-Token Speed Inversion

| Pipeline Stage / Evaluation Arm | Measured Latency (p50 / p95) | Share / Delta | Architecture & Optimization Note |
| :--- | :---: | :---: | :--- |
| **Stage-1 Affect & Identity Core** (`n=304`) | **63 ms** *(p95 `84 ms`)* | **1.3%** | `0` LLM calls; non-LLM lexical affect in **`5 ms`** (`<30 ms` SLA) |
| **Homeostatic State Load (DB)** (`n=304`) | **172 ms** *(p95 `207 ms`)* | **3.4%** | Relational read; in-memory hot-cache cuts to **`<5 ms`** (`-97%`) |
| *Subtotal: Pure AME Cognitive Kernel* | **235 ms** | **4.7%** | Entire stateful mind compute < 0.25s per turn |
| **Shared Memory RAG (Embed/Rerank)** | **1,364 ms** *(p95 `1,978 ms`)* | **27.3%** | Retrieval overhead shared by standard RAG pipelines |
| **External LLM (TTFT + Stream)** | **3,391 ms** *(TTFT `623 ms`)* | **68.0%** | Dominates wall-clock; **`1h` warm KV trims TTFT `-31.9%` (`-386 ms`)** |
| **Paired ON vs. OFF Delta** (`n=418`) | **4.86s vs. 4.17s** (`+0.59s` p50) | **+14.2% mean** | Mean delta `+0.66s` (`5.27s` vs `4.61s`); parallel guard wait = `0 ms` |
| **115K Context LME-30: ON vs. Bare** | **4.96s vs. 6.67s** (`-1.72s`) | **-25.7% faster** | **p95 `5.80s` vs. `11.40s` (`-49.1%`)** via $O(1)$ Global Workspace cap |

*Table 4: Millisecond-level turn latency decomposition (`n = 304`), paired ON vs. OFF delta (`n = 418`), and 115K-token speed inversion.*

Crucially, while adding AME to short-context turns adds only `+0.59s` at p50 (`235 ms` pure kernel compute + retrieval/routing), **at `115K`-token long horizons AME becomes 25.7% faster than a Bare LLM (`-49.1%` at p95)** because L3 $O(1)$ Global Workspace bounding prevents quadratic prefill bloat. Combining `1h` warm KV (`-386 ms` TTFT) with in-memory hot-state caching (`172 ms → <5 ms`) collapses user-perceived Mind ON overhead below `~100 ms`.

### 6.3 Modeled Gross Margin & 63K MAU Self-Hosting Crossover

At `$0.00232/turn` SUT (`$0.00243/turn` all-in) audited cloud API cost paired with consumer and metered enterprise pricing, AME models **89%–93% software gross margin** (pre-payment-gateway and creator pool). Elastic multi-provider API routing avoids premature GPU CapEx during early scaling and crosses over to owned **H100 AWQ + SGLang/LMCache** pods at exactly **63,000 MAU** (`10.32M` turns/month)—even after factoring `$5,000/month` in dedicated MLOps overhead—reducing base variable inference cost by a further **43%**.

---

## 7. Production Validation & Industrial Applications

Unlike pure middleware projects that starve without longitudinal relational edge cases, AME is continuously stress-tested and self-funded on its production B2C flagship, **TheSoulThread** (`https://thesoulthread.com`).

### 7.1 Audited Production Telemetry (TheSoulThread)

Over a 3-month audited production window (bots, internal admins, and QA shards strictly stripped):
- **Growth Inflection:** Unique Visitor MAU scaled `525 → 5,599 → 7,920` (`13,980` cumulative), while **Active Chat MAU surged +556% MoM** in Month 3 (`54 → 211 → 1,385`; `1,636` cumulative).
- **Organic Cross-Border Pull:** Active chat users expanded organically across multilingual markets without US paid acquisition: **Taiwan (`787`) > South Korea (`619`) > Japan (`187`) > US (`10`)**, validating cross-lingual affective calibration across Traditional Chinese, Korean, Japanese, and English.
- **Smiling Retention & Paid Acquisition:** Week-1 retention (**23%**) exceeds Day-1 retention (**18%**), indicating compounding relational attachment rather than day-one novelty churn. A `$630` Meta paid acquisition test delivered a **`$5.67` blended CAC** (`-39%` CPC).
- **$0-COGS Non-Generative Affective Visuals:** Rather than burning `$0.02–$0.08/image` and `3–8s` of latency on per-turn diffusion generation—which breaks character face consistency—TheSoulThread composes live webtoon scenes deterministically across **46,299 curated visual motifs** at **$0 marginal image COGS**, already spanning `2,173` public Korean community characters.

### 7.2 Five Industrial Verticals Over One Kernel

Because AME exposes state, memory, and de-identified prosody bands strictly over OpenAPI 3.1, five distinct commercial domains run on the identical kernel:
1. **Interactive AI Companions & Content IP:** Sustains months-long persona continuity, creator revenue-sharing, and licensed character integrity at 89%–93% modeled gross margin.
2. **Persistent Game NPCs & `$15B+` Spatial Worlds:** Supplies autonomous, betrayal- and reward-remembering inhabitants for persistent 3D spatial stages without per-turn API margin collapse.
3. **Physical & Social Robotics:** Streams D4-deidentified somatic/affective prosody directives into partner TTS/audio stacks (e.g., ElevenLabs, Zonos, OEM TTS), exposes D2 sleep/wake idle return cues, and enforces per-resident atomic GDPR erasure for shared household robots—validated on edge `26B` weights under Mode B Zero-Key deployment.
4. **Digital Health & Senior Care:** Delivers non-sycophantic check-ins, C-SSRS two-stage crisis escalation, and provable `0/30` right-to-be-forgotten compliance.
5. **Sovereign Enterprise VPC Agents:** Runs air-gapped Zero-Key containers for high-trust wealth advisory, executive coaching, and VIP customer continuity.

---

## 8. Related Work, Limitations, Ethical Impact & Conclusion

### 8.1 Related Work

Agent memory and behavioral simulation have advanced along three largely disjoint tracks:
- *Memory-as-Database:* Mem0 (Chhikara et al., 2025), Letta/MemGPT (Packer et al., 2023), and Zep/Graphiti (Rasmussen et al., 2025) formalize vector, hierarchical-paging, and bi-temporal knowledge-graph retrieval, evaluated on LoCoMo (Maharana et al., 2024) and LongMemEval (Wu et al., 2025). AME extends beyond passive recall by coupling 4-path retrieval with deterministic affect, FEP attention gating, $O(1)$ GWT workspace bounds, and static-prefix KV compilation.
- *Generative Simulation & Theory of Mind:* Park et al. (2023) demonstrated emergent social behaviors in LLM sandboxes, while FANToM (Kim et al., 2023) and EQ-Bench (Paech, 2023) stress-test machine Theory of Mind and emotional intelligence. Concurrent startup efforts such as ego AI focus on training bespoke small language models around game NPC protocols, whereas AME remains strictly model-agnostic and publishes reproducible black-box benchmarks.
- *KV Prefix Caching:* Gim et al. (2024) introduced modular attention reuse for static prompt segments. AME operationalizes prefix invariance specifically for **stateful dynamic-memory agents**, proving `85.98%` reuse and `99.78%` `1h`-TTL retention even as episodic memory updates every turn.

### 8.2 Limitations & Future Milestones

We report four explicit empirical limitations to guide peer scrutiny:
1. **Automated vs. Human Blind Evaluation:** Our `2.19×` (`68.6% vs. 31.4%`) blind A/B result compares Engine ON against Engine OFF on identical LLM weights using automated GPT-4o judging (`n = 144`, `350` evaluations). Following recent human-subject Turing and perceived-empathy methodology (Jones & Bergen, 2025; Rubin et al., 2025), large-sample **human-evaluator blind A/B trials** via our open verification kit represent our immediate next research milestone.
2. **Long-Turn Saturation Edge Cases:** Earlier `500–1,000`-turn stress runs surfaced an inhibition-ratchet edge case between turns `801–1,000` on a single character (`34.7%`), which motivated bounded homeostatic corrections subsequently verified to `1.0000` stability across `3,000,000` turns; continuous monitoring across heterogeneous live user cohorts remains ongoing.
3. **Open-Weight Reasoning Ceiling:** While `26B` `Gemma 4` preserves `75.66%` memory and `95.8%` D1 causal sensitivity, complex multi-turn risk deliberation drops to `43.8%` (IGT-Conv), confirming that edge deployments still benefit from selective frontier escalation on high-ambiguity turns.
4. **Live Monetization Cohort Maturity:** Consumer paywalls and creator revenue-sharing switched live on November 25, 2026; multi-quarter live paid retention and enterprise VPC conversion telemetry are actively accumulating.

### 8.3 Ethical Impact

Engineering stateful AI carries well-documented societal risks: deceptive human impersonation (Jones & Bergen, 2025), asymmetrical emotional valuation (Rubin et al., 2025), parasocial dependency among minors, biometric surveillance, and irreversible memory retention. AME directly mitigates these harms at the kernel level—never claiming sentience, watermarking AI identity (`CA SB 243`), blocking underage and wireheading optimization loops, refusing user biometric emotion inference (`EU AI Act Art. 5(1)(f)` Type-B design), and guaranteeing cryptographic-grade atomic erasure (`0/30` D3 leaks).

### 8.4 Conclusion

Stateful cognition need not remain trapped inside expensive, uncached foundation-model prompts or passive CRUD vector stores. By decoupling a five-layer Type-B cognitive OS kernel from stateless LLMs behind an OpenAPI 3.1 boundary, Artificial Mind Engine achieves **79.81%** on Full LoCoMo (`Cat 1–5`, `1,585 / 1,986`; **77.21%**, `1,189 / 1,540` on non-adversarial `Cat 1–4`), **80.20%** on Full LongMemEval_S, **83.33%** on LME-30 (`+10.0%p` over a same-harness lossless Bare Oracle), **97.9%** causal control, **2.19×** blind dialogue preference, **85.98%** KV cache efficiency, and **$0.00232/turn** SUT (**$0.00243/turn** all-in on LoCoMo; **$0.000077/turn** SUT / **$0.000078/turn** all-in on LongMemEval_S) audited economics—transforming stateful AI from a cash-burning wrapper into durable, model-agnostic infrastructure.

---

## References

1. **Chhikara, P., Khant, D., Aryan, S., Singh, T., & Yadav, D. (2025).** Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory. *arXiv preprint arXiv:2504.19413*.
2. **Rasmussen, P., Paliychuk, P., Beauvais, T., Ryan, J., & Chalef, D. (2025).** Zep: A Temporal Knowledge Graph Architecture for Agent Memory. *arXiv preprint arXiv:2501.13956*.
3. **Packer, C., Wooders, S., Lin, K., Fang, V., Patil, S. G., Stoica, I., & Gonzalez, J. E. (2023).** MemGPT: Towards LLMs as Operating Systems. *arXiv preprint arXiv:2310.08560*.
4. **Maharana, A., Lee, D.-H., Tulyakov, S., Bansal, M., Barbieri, F., & Fang, Y. (2024).** Evaluating Very Long-Term Conversational Memory of LLM Agents. *Proceedings of ACL 2024*.
5. **Wu, D., Wang, H., Yu, W., Zhang, Y., Chang, K.-W., & Yu, D. (2025).** LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory. *ICLR 2025*.
6. **Paech, S. J. (2023).** EQ-Bench: An Emotional Intelligence Benchmark for Large Language Models. *arXiv preprint arXiv:2312.06281*.
7. **Friston, K. (2010).** The free-energy principle: a unified brain theory? *Nature Reviews Neuroscience*, 11(2), 127–138.
8. **Baars, B. J. (1988).** *A Cognitive Theory of Consciousness*. Cambridge University Press.
9. **Damasio, A. R. (1994).** *Descartes' Error: Emotion, Reason, and the Human Brain*. Grosset/Putnam.
10. **Panksepp, J. (1998).** *Affective Neuroscience: The Foundations of Human and Animal Emotions*. Oxford University Press.
11. **Fleming, S. M., & Lau, H. C. (2014).** How to measure metacognition. *Frontiers in Human Neuroscience*, 8, 443.
12. **Park, J. S., O'Brien, J. C., Cai, C. J., Morris, M. R., Liang, P., & Bernstein, M. S. (2023).** Generative Agents: Interactive Simulacra of Human Behavior. *Proceedings of ACM UIST 2023*.
13. **Kim, H., Sclar, M., Zhou, X., Le Bras, R., Kim, G., Choi, Y., & Sap, M. (2023).** FANToM: A Benchmark for Stress-testing Machine Theory of Mind in Interactions. *Proceedings of EMNLP 2023*.
14. **Gim, I., Chen, G., Lee, S.-s., Sarda, N., Khandelwal, A., & Zhong, L. (2024).** Prompt Cache: Modular Attention Reuse for Low-Latency Inference. *Proceedings of MLSys 2024*.
15. **Jones, C. R., & Bergen, B. K. (2025).** Large Language Models Pass the Turing Test. *arXiv preprint arXiv:2503.23674*.
16. **Rubin, M., Li, J. Z., Zimmerman, F., Ong, D. C., Goldenberg, A., & Perry, A. (2025).** Comparing the value of perceived human versus AI-generated empathy. *Nature Human Behaviour*, 9, 2345–2359.
17. **European Parliament and Council of the European Union (2024).** Regulation (EU) 2024/1689 (Artificial Intelligence Act), Article 5(1)(f). *Official Journal of the European Union*.
18. **California State Legislature (2025).** Senate Bill No. 243: Companion Chatbots (Effective January 1, 2026).

---

## Appendix A: 5-Minute Black-Box Verification Protocol

External reviewers, researchers, and technical diligence teams can verify AME's behavioral, memory, causal, erasure, and endurance invariants without API keys or access to proprietary kernel internals:

1. **Interactive Keyless Sandbox (Zero Setup, ~60s):**
   Visit `https://thesoulthread.com/ame-demo` to run live interactive turns, toggle Engine ON vs. OFF, inspect de-identified L0–L4 telemetry traces, and execute the 7/7 Gate Burst (`198` requests in `~10.9s`) plus `100K–1M`-turn deterministic simulator bursts (`~9.6s`).
2. **Clone the MIT Open-Interface Repository:**
   ```bash
   git clone https://github.com/bearrhee/artificial-mind-engine.git
   cd artificial-mind-engine
   npm install
   ```
3. **Inspect Canonical OpenAPI 3.1 Contract & SDKs:**
   - TypeScript client: `@ame/sdk` (ESM)
   - Python client: `ame_sdk`
   - Contract specification: `openapi/ame-v1.openapi.yaml` (includes stateful turn execution, atomic erasure, and §13.4.R robotics/world prosody telemetry).
4. **Execute Reproducible Black-Box Suites Against Sandbox or Gateway:**
   ```bash
   # Verify OpenAPI schema & SDK contract compliance
   npm run verify:contract

   # Run black-box memory, convergence, and D1-D4 safety suites
   npm run bench:locomo
   npm run bench:longmemeval
   npm run bench:convergence
   ```
5. **Audit Monotonic Ledger & Artifacts:**
   Inspect exported JSONL traces, per-turn token/cache headers, and D3 canary revocation receipts in `artifacts/` or download benchmark ledgers directly from `https://huggingface.co/artificial-mind`.
