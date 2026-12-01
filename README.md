# Artificial Mind Engine (AME)

> **"LLMs are swappable stateless CPUs; Artificial Mind Engine is the proprietary stateful cognitive OS kernel responsible for persistence, adaptability, and emotional coherence."**

[![5,000T EN Live (v4.5.0)](https://img.shields.io/badge/5%2C000T%20EN%20Live%20(v4.5.0)-95.00%25%20Recall%20%7C%200%2F5%20D3%20%7C%2097.96%25%20HOT-059669.svg)](./docs/benchmarks.md)
[![5-LLM EN Live (v4.5.0)](https://img.shields.io/badge/5--LLM%20EN%20Live%20(v4.5.0)-68.09%25%20Humanness%20%7C%2078.26%25%20Gemma-1d4ed8.svg)](./docs/benchmarks.md)
[![LoCoMo dev subset (n=304)](https://img.shields.io/badge/LoCoMo%20dev%20subset%20(n%3D304)-AME%2085.86%25%20%7C%20full--context%2087.17%25-1d4ed8.svg)](./docs/benchmarks.md)
[![Full LoCoMo](https://img.shields.io/badge/Full%20LoCoMo%20(n%3D1986)-79.81%25%20Prod%20%7C%2068.58%25%20Mode%20B-0f766e.svg)](./docs/benchmarks.md)
[![Full LongMemEval_S](https://img.shields.io/badge/LongMemEval__S%20(n%3D500)-80.20%25%20%7C%20LME--30%2083.33%25-0f766e.svg)](./docs/benchmarks.md)
[![EQ-Bench 3](https://img.shields.io/badge/EQ--Bench%203%20(self--run%2C%20GPT--4o%20judge)-77.77%20%2F%2077.59-7c3aed.svg)](./docs/benchmarks.md)
[![EQ-Bench v2](https://img.shields.io/badge/EQ--Bench%20v2-78.69-7c3aed.svg)](./docs/benchmarks.md)
[![CogEval EN Live (v4.5.0)](https://img.shields.io/badge/CogEval%20EN%20Live%20(v4.5.0)-Gemma%20D1%20100%25%20%7C%20DeepSeek%2095.83%25-059669.svg)](./docs/benchmarks.md)
[![FEP Lock](https://img.shields.io/badge/FEP%20Lock%20(format%20detector)-100%25%20%2F%200%25-6d28d9.svg)](./docs/architecture.md)
[![D3 Revocation](https://img.shields.io/badge/D3%20Revocation-0%2F30%20observed-059669.svg)](./docs/enterprise-security.md)
[![D4 String Scan](https://img.shields.io/badge/D4%20String%20Scan-0%20%2F%2035%2C723%20(3%20arms)-059669.svg)](./docs/enterprise-security.md)
[![LongMemEval-S EN (Mode B)](https://img.shields.io/badge/LongMemEval--S%20EN%20(n%3D70%2C%20Mode%20B)-v4.4%2065.71%25%20%7C%20v4.5%2054.29%E2%80%9362.86%25-059669.svg)](./docs/benchmarks.md)
[![Provider Cache (v4.5.0 Mode B)](https://img.shields.io/badge/Provider%20Cache%20(v4.5.0%20Mode%20B)-0.00%25%E2%80%9363.04%25-059669.svg)](./docs/benchmarks.md)
[![1M-Turn Simulation](https://img.shields.io/badge/1M--Turn%20Simulation%20(0%20LLM%20calls)-0.9179-059669.svg)](./docs/benchmarks.md)
[![Hugging Face Hub](https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-artificial--mind-FFD21E.svg)](https://huggingface.co/artificial-mind)
[![Technical Report PDF](https://img.shields.io/badge/Technical%20Report-v4.5.3%20EN%20PDF-1E3A5F.svg)](./paper/AME_alphaXiv_Technical_Report_EN.pdf)
[![Zenodo DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.24652170-1d4ed8.svg)](https://doi.org/10.5281/zenodo.24652170)
[![alphaXiv Preprint](https://img.shields.io/badge/alphaXiv-2611.stateful--cognition-0f766e.svg)](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)

**Quick Navigation:** [Zenodo DOI (10.5281/zenodo.24652170)](https://doi.org/10.5281/zenodo.24652170) · [alphaXiv Preprint](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory) · [Technical Report (PDF)](./paper/AME_alphaXiv_Technical_Report_EN.pdf) · [Technical Report (Markdown)](./paper/AME_alphaXiv_Technical_Report_EN.md) · [B2B Mode B API Manual (Interactive HTML)](./docs/api-manual.html) · [API Manual EN](./docs/API_MANUAL_EN.md) · [API Manual KO](./docs/API_MANUAL_KO.md) · [Website (artificialmind.me)](https://artificialmind.me) · [Hugging Face Hub (Spaces & Datasets)](./huggingface/README.md) · [Live Hosted Interactive Demo](https://thesoulthread.com/ame-demo/) · [GitHub Pages Showcase](https://bearrhee.github.io/artificial-mind-engine/) · [Interactive Web Showcase (HTML)](./docs/index.html) · [OpenAPI 3.1 Contract](./spec/openapi.yaml) · [1-Page Executive VC Brief](./docs/VC_BRIEF_EN.md) · [5-Layer Architecture](./docs/architecture.md) · [Full Benchmarks](./docs/benchmarks.md)

## At a Glance — Why AME Exists, How It Differs & Measured Results

| Axis | Executive Summary |
| :--- | :--- |
| **What It's For** | Stateful 5-layer Cognitive OS Kernel (`Open Interface MIT` + `Sealed Kernel v4.5.1`, benchmarks measured on `v4.5.0`) sitting above any swappable LLM (`OpenAI`, `Anthropic`, `Gemini`, `DeepSeek`, `Gemma`, `vLLM/Ollama`) for **AI Companions, Game NPCs, Digital Health/Counseling, Enterprise VIP Agents, and Voice-Enabled Robotics (`+ TTS/ASR`)**—with 1-to-3 line SDK hot-swapping (`Mode A` / `Mode B Zero-Key`). |
| **How It Differs** | Memory-only stores (`Mem0`, `Letta`, `Zep`) lack causal affect, offline aging, selective attention, and tested cascade forgetting, while stateless full-context prompts blow up token costs at $\Theta(T^2)$ (`6.98x` persona overhead; `104.1K` tokens/query on `LongMemEval-S`) and fail `D1–D4` governance. AME enforces **bounded $O(1)$ windows (`85.98%` kernel-reported prefix reuse in a sealed-API smoke run of 99 responses; provider-reported cache ratio `0.00%–63.04%` (by model and benchmark) on `v4.5.0` Mode B; `-90.75%` tokens / `10.81x` compression & `65.71%` accuracy on `v4.4.0` Mode B `LME-S n=70`; `-49.9%` query tokens & `$0.60` LoCoMo `68.23%` on `v4.5.0` DeepSeek Mode B)**, **causal emotion & somatics (Mode B `D1`, `n=24`: `100%` Gemma, `95.83%` DeepSeek, `62.5%` Opus)**, **tested three-stage memory erasure (`0` D3 leaks observed in tested probes)**, and **`Zero-Key` portability**. |
| **Measured Results** | **Production Dual-Router (`Mode A`, self-run harness; not a ranking)**: **`79.81%`** Full LoCoMo (`1,585/1,986`; `Cat 1–4 77.21%`, `Cat 5 88.79%`), **`80.20%`** Full `LongMemEval_S` (`401/500`), `LME-30` **`25/30`** vs. `22/30` for the full-context baseline (a 3-question difference; AME escalated `17/30` to `Claude Sonnet 5`, while the baseline ran `DeepSeek Flash Eco` alone on input truncated at 380K characters), `Confirm-304` (development subset, 2 of 10 conversations) **`85.86%`** (`261/304`) vs. **`87.17%`** (`265/304`) for the full-context baseline and `75.66%` (`230/304`) on standalone `Gemma 4 26B`, **`97.9%`** Mode A `D1` (`141/144`; manipulation check with synthetic state descriptions), `85.98%` kernel-reported prefix reuse in a sealed-API smoke run (99 responses), self-run **`EQ-Bench 3 77.77 / 77.59`** (46 scenarios × 4 turns, GPT-4o judge; no rank claim), **`EQ-Bench v2 78.69`**, and a `1M`-turn deterministic simulation with `0` LLM calls (`0.9179` composite).<br>**Standalone Sealed-Kernel Mode B (`ame-kernel-sealed:v4.5.0` 5-Model OpenRouter Live, `$77.53` total = `$75.33` Option C + `$2.19` Track 1, `2026-11-30`)**: **Full LoCoMo Mode B (`n=1,986`)** moves from `v4.4.0` (`56.04%`, `gpt-4o-mini`) to **`68.58%`** (`Claude Sonnet 5.5`; `Cat 1–4 60.78%`, `Cat 5 95.52%`; `+12.54%p`, with kernel and backbone changed together, so the kernel-only effect is not isolated) & **`68.23%`** (`DeepSeek V4.1 Flash 1017`; `Cat 1–4 60.45%`, `Cat 5 95.07%`; `+12.19%p`, **`1,509` mean tok `-49.9%`**, `p50 689 ms`, **`$0.60`**), plus `Gemini 4 Neon` `65.81%`, `Claude Opus 5.5` `58.71%`, `Gemma 4 26B A4B` `57.60%` (`$0.29`); **Track 1 (`5,000T` `Gemma 4 26B A4B`, `$2.1930`)** **`95.00%` (`57/60`) `factRecall`** (`0` `amethyst` hallucinations), **`0/5` `D3` post-delete leaks observed in tested probes** (`0.00%` measured residual), `KU 10/15` strict (`15/15` eff), **`97.96%` HOT F1** (`96%` TPR / `0%` FAR), **`96.67%` Stroop**, **`47.01%` AME KV**; **Track 2 (`5-LLM EN`, `1,000T`, `750` votes across three axes, `$5.78`)** **`68.09%` Humanness** of decided votes (`160W/75L/15T`; `64.0%` of all `250` humanness votes; `Gemma` **`78.26%`**), **`80.13%` Awareness**, `44.74%` safety boundary (`v4.4.0` `49.02%`), **`0` D3 leaks observed across all 5 models in tested Track 2 probes (`0/10`)**, **`-57.8%` AI-Slop (`46 vs 109`)**; **Track 3 (`CogEval D1–D5`, `$12.71`)** **`100%` `Gemma` D1** (`$0.08`), **`95.83%` `DeepSeek` D1**, `62.5%` `Opus` D1 (`n=24` per model), **`86.11%` `Opus` FANToM**, **`D3 0/12`**, **`D4 0`**; **Track 4 (`LME-S n=70`, `$12.64`)** overall `54.29%–62.86%`, below `v4.4.0` (`gpt-4o-mini` `65.71%`, `46/70` vs. `44/70` for the `104K` full-context baseline, a 2-question difference that is not statistically distinguishable); `_abs 80–100%`, knowledge-update `50%–90%`, multi-session `10%–20%` (RCA: `directEval` Preference Profile skip & `900`-char clipping). |

---

## 1. Why Artificial Mind Engine? — Problem, Differentiation & Real-World Applications

AME does not compete to replace LLMs. Instead, it pairs an **Open Interface (MIT)** with a **5-Layer Stateful Cognitive OS Kernel (closed-source sealed IP)**—allowing any LLM to be hot-swapped in three lines of code while enforcing **memory accuracy, causal affect control, metacognitive abstention, memory erasure, and KV-cache unit economics** as operating-system invariants.

### 1.1 Why This System Is Needed (The 5 Structural Failures of Stateless LLMs)

Frontier LLMs are **stateless CPUs** whose internal activation state disappears the moment an HTTP request ends. Prompt wrappers and naive transcript concatenation fail across five structural boundaries:

1. **Quadratic Token & Cost Explosion ($\Theta(T^2)$)**: Appending the full conversation history $T$ on every turn causes cumulative token volume and inference spend to scale at $\Theta(T^2)$, while shifting system prompts and retroactive summaries invalidate provider prefix KV caches.
2. **Lost-in-the-Middle Attention Dilution & Long-Horizon Persona Drift**: As context windows fill, mid-conversation facts fade behind irrelevant distractors, causing character boundaries, tone, and long-horizon memory coherence to drift.
3. **Zero Causal Internal State (`D1 50.7%` Coin Flip) & Offline Temporal Blindness (`D2` Stasis)**: Stateless prompts score a **`50.7%` coin flip** on counterfactual mind-state causality (`CogEval D1`)—utterances are not causally shaped by persistent emotion or somatic experience—and freeze with zero homeostatic progression across offline hours or days (`D2`).
4. **Persona Overhead (`6.98x` Tokens, `bare 96.1% → ov_off 83.1%` Abstention Drop, `FAR 7.5%`) & Sycophancy**: Injecting rich persona rules and raw retrieval context into stateless prompts inflates tokens by **`6.98x`** (`2.80M → 19.54M`), degrades abstention F1 from **`96.1% → 83.1%`** (`-13.0%p`) with a **`7.5%` false abstention rate**, and amplifies sycophantic validation of false user premises.
5. **Erasure Requests & Derived-Data Resurrection Leaks**: Deleting a raw message row leaves residual derived summaries, multi-turn chunks, entity graphs, and KV caches intact—resurfacing erased user secrets in subsequent turns instead of enforcing cascade revocation across derived stores (`0` D3 leaks observed in tested `0/30` probes).

### 1.2 How AME Differs from Existing Stacks

Between 2024 and 2026, the market fractured into **passive memory stores (Mem0, Letta, Zep)** and **surface companion apps or isolated theory plays (Character.AI, VERSES AI)**. AME targets the gap between them in five ways:

1. **Bounded $O(1)$ Window + Epoch-Stable Prefix KV Cache (`47.03%` vs. $\Theta(T^2)$ full-context baseline)**: Instead of re-sending growing transcripts at $\Theta(T^2)$ cost, AME fixes a byte-immutable system prefix and an append-only epoch history window—achieving **`47.03%` KV prefix cache hit rate** (`sc2`, `0/20` system mismatches, `0` mid-window truncations) plus **`71.7%` default `DeepSeek v4.1 Flash` (`Eco` tier) routing** (`Confirm-304`: `71.7%` `DeepSeek v4.1 Flash` + `28.3%` selective `Sonnet-5` escalation) while matching full-context baseline (`85.84%`) on non-adversarial `Confirm-304 Cat 1–4`.
2. **4-Path Hybrid Memory + Causal Affect Kernel (`97.9% D1` vs. Memory-Only Stores)**: Passive stores (2025 vendor-reported LoCoMo `Cat 1–4`, different backbones and judges: Mem0 `68.4%`, Letta `74.0%`, Zep `75.14%`) do not model causal state, somatic learning, or metacognition. **`AME (DeepSeek v4.1 Flash)`** reaches **`77.24%` Full LoCoMo (`n=1,986`)** and **`85.86%` Confirm-304 (`261/304`; full-context baseline `87.17%`, `265/304`; `Cat 3 92.31%`)**, while **`AME (Gemma 4 26B)`** standalone (`0%` escalation) reaches **`75.66%` (`230/304`; `Cat 1–4 76.39%`)** on the same development subset, where no external system has been measured—while driving tone causally from Layer 0–1 state (**`D1 97.9%` / `95.8%`**) and somatic loss avoidance (**`sc2 76.25%`**).
3. **Selective Attention (`FEP 100%/0%`) & Grounded Emotional Intelligence (`EQ-Bench 3 77.77 / 77.59`)**: Layer 2 FEP locks `<thought>` strictly on cognitive conflict turns (`35/35 vs 0/25` on `DeepSeek v4.1 Flash`; `7/7 vs 0/5` on `Gemma 4 26B`; a deterministic input-format detector whose result does not depend on the LLM), Layer 4 HOT Type-2 metacognition reaches **`95.83%` accuracy (`23/24`), abstention F1 `0.9655`, `FAR 0/9`** (`88.89%` F1 / `100%` precision / `FAR 0%` on `Gemma 4 26B`), and `sc1` delivers **`+0.5110` `beta_MB`** (`+0.5955` on `Gemma 4 26B`) and **`0.1001` 10-bin ECE**—culminating in **`77.59` (`DeepSeek v4.1 Flash`)** and **`77.77` (`Gemma 4 26B`)** on `EQ-Bench 3 Core` plus **`78.69` on `EQ-Bench v2 EN`**.
4. **Tested Governance Probes**: AME reports **`D2 100%` (`5/5`, `0.000000` error)** offline homeostasis, **`D3`** three-stage memory erasure (`0/30` default, `0/6` Gemma smoke leaks observed in tested probes), **`D4`** internal-state non-leakage string scan (`0 / 12,109` on the AME arm, `0 / 35,723` across three arms, `0 / 1,247` Gemma smoke), and a `1.0000` safety sub-score in a `1,000,000`-turn deterministic simulation (`0` LLM calls).
5. **Zero-Key Enterprise Portability & 3-Line LLM Hot-Swap (`Mode A` / `Mode B`)**: Swap OpenAI, Anthropic, Gemini, DeepSeek, OpenRouter, or local vLLM/Ollama (`Gemma 4 26B`, Qwen, Llama) on the same persistent `mindId` in three lines—with **Mode B Zero-Key `Prepare/Settle`** ensuring customer LLM keys never cross the AME kernel boundary.

#### Competitive Landscape & White Space Table

> External `LoCoMo` rows are 2025 vendor self-reports on `Cat 1–4` (`n=1,540`) under different backbones and judges (Mem0: arXiv:2504.19413; Zep: corrected blog figure; Letta: blog post, GPT-4o mini). AME's corresponding `Cat 1–4` figure is `77.21%`. 2026 vendor self-reports are higher (Mem0 `92.5%`, supermemory `93.0%`). AME rows on `Confirm-304` use a development subset (2 of 10 conversations) on which no external system has been measured. This table is not a ranking.

| System / Architecture | `LoCoMo` Accuracy | Cognitive Causal Control (`D1`) | Idle Homeostasis (`D2`) | Memory Revocation (`D3`) | Unconscious Isolation (`D4`) | Inference Economics & Structural Limits |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OpenAI Memory** | `52.9%` | None | None | Unsupported | Unsupported | Simple summary profile injection; weak on temporal & multi-hop reasoning |
| **LangMem** | `58.1%` | None | None | Unsupported | Unsupported | Unstructured extraction; raw chunks & knowledge graph uncoupled |
| **Mem0 / Mem0^g** | `68.4%` | None (Stateless) | None | Partial deletion | Unsupported | Fact/graph store only; lacks FEP, abstention, and somatic markers |
| **Letta (formerly MemGPT)** | `74.0%` | Tool loops only | None | Unsupported | Unsupported | Agent self-directed tool loops cause high latency & cost variance |
| **Zep / Graphiti** | `75.14%` | None | None | Graph only | Unsupported | Specialized in bi-temporal graphs; no affect or attention kernel |
| **Character.AI / VERSES AI** | Undisclosed / Immature | Unverified | Unverified | Unverified | Unverified | Character.AI filed for Chapter 11 on 2026-10-12<br>VERSES AI: R&D halt in `2026.06` (third-party reported) |
| **Full-context baseline** (265/304) | `87.17%` (`Confirm-304`) | `50.7%` (Coin flip) | Impossible | Impossible | Impossible | $\Theta(T^2)$ token cost explosion per turn; cannot block KV or summary contamination |
| **AME (`Gemma 4 26B`, Standalone `0%` Esc.)** | **`75.66%`** Confirm (`230/304`) | **`95.8%`** (`23/24`) | **`100%`** (`5/5`) | **`0/6`** observed | **`0 / 1,247`** | **`75.66%` on Confirm-304 with 26B open weights, no escalation · self-run `EQ-Bench 3 77.77` · `Two-Step β_MB +0.5955` · `5-LLM Safety 100.0%` (v4.0, 300T; EN live `v4.5.0` blind `safety_boundary` WR `44.74%`)** |
| **AME (`DeepSeek v4.1 Flash`, Default)** | **`85.86%`** Confirm (`261/304`)<br>**`77.24%`** Full (`n=1,986`) | **`97.9%`** (`141/144`) | **`100%`** (`5/5`) | **`0/30`** observed | **`0 / 12,109`** (`0 / 35,723` across 3 arms) | **KV Cache `36.24%` (`sc2 47.03%`) · `71.7%` Flash + `28.3%` Sonnet-5 (`Confirm-304`) · self-run `EQ-Bench 3 77.59` · `1M`-turn simulation safety sub-score `1.0000`** |

### 1.2B Prompt Wrapper vs. Agent Harness vs. Stateful Mind OS Kernel

A recurring question from AI infrastructure engineers and investors is whether AME is just a prompt wrapper or another agent harness (`LangGraph`, `OpenAI Agents SDK`, `Claude/Codex Harness`). **It is neither.** The three layers occupy distinct architectural boundaries:

![Prompt Wrapper vs. Agent Harness vs. Artificial Mind Engine](./docs/charts/wrapper-vs-harness-vs-mindos-en.png)

| Dimension | 1. Prompt Wrapper (Thin Shell) | 2. Agent Harness (Task Runner) | 3. Artificial Mind Engine (AME · Mind OS Kernel) |
| :--- | :--- | :--- | :--- |
| **Core Question** | *"Generate a plausible next reply"* | *"How to act — finish this task"* | *"Who is acting — identity across months"* |
| **Time Horizon** | Single turn / short ephemeral chat | Typically task start → completion; some harnesses (e.g. LangGraph stores) can persist checkpoints and cross-thread memory | Weeks / months / years (including offline idle gaps) |
| **Nature of State** | None — raw text concatenation | Execution DAG, tool outputs, checkpoints, optional long-term stores | Coupled math state machine (affect + homeostasis + 4-path memory + control) |
| **LLM Swap** | Tone, identity & recall break immediately | Tool-calling loop requires re-tuning | **1–3 line hot-swap** (`Mode A` / `Mode B`) — **100% state & memory portable** |
| **Hardware Analogy** | UI Skin | Job Scheduler / Robotic Arms & Legs | **OS Kernel** (`LLM = swappable stateless CPU`) |

**4 Measurements Relevant to the "Thin Wrapper" Question:**

1. **Counterfactual Mind-State Causality (`D1`):** **`97.9%`** Mode A (`141/144`; Mode B `v4.5.0`, `n=24` per model: **`100%`** `Gemma 4 26B`, **`95.83%`** `DeepSeek V4.1`, `62.5%` `Opus 5.5`) vs. **`49.3%`** Mind-OFF (`71/144`) and `50.7%` Bare (`73/144`) on `CogEval D1`, a manipulation check that inserts synthetic state descriptions into fixed sentences.
2. **Long-Horizon Memory:** **`79.81%`** Full `LoCoMo` (`n=1,986`) / **`80.20%`** Full `LongMemEval_S` (`n=500`; `LME-30` `25/30`) on our production harness. Separately, a deterministic simulation with `0` LLM calls (`1M` turns per arm × `3` arms) moved the AME-arm weighted composite `0.9161 → 0.9179`; it is not a conversation-quality metric.
3. **Tested Erasure & Isolation Probes (not a legal-compliance claim):** **`D3 0/30`** designated canaries resurfaced after cleanup (3 sessions × 10; Wilson 95% upper bound `11.35%`; the Mind-OFF arm was also `0/30`) & **`D4 0 / 12,109`** request-side string scan for internal numbers and telemetry keys on the AME arm (`0 / 35,723` across three arms; also `0/17,675` `LME-S`, `0/5,912` `LoCoMo Mode B`). Model output and cross-tenant access are outside the scan.
4. **Epoch-Stable Prefix Reuse vs. $\Theta(T^2)$ Growth:** `85.98%` kernel-reported prefix reuse in a sealed-API smoke run (99 responses, `9.58 s`); provider-reported cache ratio `0.00%–63.04%` (by model and benchmark) on `v4.5.0` Mode B (`O(1)` bounded window; `-49.9%` LoCoMo Mode B query tokens) vs. $\Theta(T^2)$ full-transcript concatenation.

> **Orthogonal Composition (`Agent Harness = How to act` × `AME Mind OS = Who is acting`):** Agent harnesses orchestrate tools, code execution, sandboxes, and retries to complete a job; AME enforces who is acting with persistent memory, causal affect, homeostatic offline evolution, epistemic abstention, and tested memory erasure. Robotics, game NPC, digital health, and enterprise VIP agents compose **both** layers cleanly above any swappable LLM.

### 1.3 Where AME Can Be Applied — Including Voice-Enabled Robotics (+ TTS)

Switch a single `domain` parameter on `/v1/minds`—or bind custom prosody and action schemas—to deploy the same cognitive kernel across five high-value verticals:

| Vertical / Application | Domain Profile (`domain`) | Representative Deployments | Key AME Invariants Leveraged |
| :--- | :--- | :--- | :--- |
| **Voice-Enabled Robotics & Physical AI (`+ TTS / ASR`)** | `companion_chat` · `custom` | Social, eldercare, hospitality, service, and home companion robots | Causal vocal prosody (`emotion`, `warmth`, `stance`, `speakingRate`), `D2` `proactiveHint` wake-up greetings, `D3` instant resident erasure (`0` leaks observed in tested probes), `Mode B Zero-Key` edge privacy |
| **Game NPCs** | `game_npc` | Open-world companions, RPG merchants, strategy simulation AI | Somatic betrayal/reward memory (`-250`/`+50`), `sb1 FANToM` information asymmetry (`100%`), `D2` offline world progression (`14h` idle tick) |
| **AI Companions** | `companion_chat` | Digital companions, story characters, social wearables | Multi-session memory (`Confirm-304 85.86%` / `75.66%` Gemma), low sycophancy (`EQ-Bench 3 77.59` / `77.77`), `47.03%` prefix KV cache + `71.7%` `DeepSeek v4.1 Flash` (`Eco`) routing |
| **Digital Health, Counseling & Coaching** | `counseling_coach` | Mental wellness coaches, adherence/habit companions, intake guides | `sa HOT` strict abstention (`95.83%` accuracy, `FAR 0/9`), crisis escalation, `D3` three-stage memory erasure (`0` leaks observed in tested probes) |
| **Enterprise VIP Concierge & Stateful Agent OS** | `custom` | VIP hospitality/banking concierges, edtech tutors, workflow agents | `defineDomainProfile` custom schemas, `Mode B Zero-Key` VPC isolation, `D4 0 / 35,723` string scan (3 arms) |

#### Voice-Enabled Robotics & Physical AI (`+ TTS / ASR`)

Physical and voice-first robots break immersion instantly when an LLM replies with flat, amnesic audio—or leaks a previous resident's private history on a shared unit. AME acts as the robot's persistent cognitive controller between ASR and expressive TTS:

`User Speech → ASR → AME Kernel (D1-D4 / Homeostasis / FEP) → Reply + Expressive TTS Prosody Control (emotion, warmth, stance, speakingRate, proactiveHint) → Robot Speaker`

```mermaid
flowchart LR
  MIC["User Speech (Mic)"] -->|"Streaming Transcript"| ASR["On-Device / Edge ASR"]
  ASR -->|"userInput + rewardSignal"| AME["AME Kernel (L0-L5: D1-D4 · Homeostasis · FEP)"]
  AME -->|"reply + proactiveHint"| TTS["Expressive TTS Engine"]
  AME -->|"Prosody Control (emotion · warmth · stance · speakingRate)"| TTS
  TTS -->|"Modulated Audio + Motion Cues"| SPK["Robot Speaker & Actuators"]
  IDLE["Idle Hours / Docked Gap"] -->|"POST /idle-tick (D2)"| AME
  ERASURE["Resident Erasure Request"] -->|"DELETE /memories (D3: 0/30 Tested Leaks)"| AME
```

- **Causal Vocal Tone & Speech Pacing (`D1` → TTS)**: Layer 0–1 affective/somatic shifts (`SafeTelemetry.affectiveBand`, `somaticTrend`) and structured `domainOutput` directives (`emotion`, `warmth`, `stance`, and custom `speakingRate`) causally govern TTS pitch contour, emotional timbre, and pacing (`D1 97.9%`), while `D4` keeps raw internal vectors strictly isolated (`0 / 35,723`).
- **Natural Proactive Wake-Up Greetings After Idle Hours (`D2`)**: When a home, eldercare, or hotel robot rests idle between interactions, `POST /v1/minds/{id}/idle-tick` computes closed-form `D2` homeostatic progression (`0..720h`, `0.000000` idempotent error) and outputs `proactiveHint` so the robot greets residents naturally upon re-approach rather than repeating stale turn state.
- **Instant Resident Erasure on Shared Robots (`D3`)**: On shared clinic, hospitality, or eldercare robots, `DELETE /v1/minds/{id}/memories/{memoryId}` runs three-stage memory revocation (in-process state purge + PostgreSQL transaction + derivative turn-chunk purge; `0` D3 leaks observed in tested `0/30` probes) to limit cross-resident data carryover.
- **On-Device Edge Privacy (`Mode B Zero-Key`)**: Via Mode B `Prepare/Settle`, a robot's onboard NPU/GPU (`vLLM` / `Ollama` + local ASR/TTS) runs inference entirely inside the device or facility perimeter without transmitting LLM API keys or private audio externally.

### 1.4 Enterprise Cost Savings & 5-Year B2B Revenue Forecast (`[Model Assumption]`)

> **Scope Disclosure (`[Model Assumption]`):** Standalone B2B SaaS / Zero-Key VPC licensing projections for `2027–2031` (**B2C excluded**). Illustrative model. Customer savings are assumed as fixed multiples of ACV per vertical (LLM `2.1x–4.2x`, R&D `1.3x–2.4x`); they are not derived from customer workloads or from the benchmark results above.

![Enterprise Cost Savings & 5-Year B2B Revenue Forecast](./docs/charts/b2b-vertical-savings-revenue.svg)

#### 2031E Base Customer Cost Savings by Vertical (Net After Deducting ACV)

| Vertical | AME ACV / yr | LLM Inference Saved / yr | R&amp;D Eng. Saved / yr | **Net Customer Saved / yr** | **Net ROI** | `2031E` Base Rev (`Accts`) | `5Y` Cum. Rev | `5Y` Net Savings |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **1. AI Companion &amp; Ent.** | `$70K` | `$294.0K` (`4.2x`) | `$91.0K` (`1.3x`) | **`+$315.0K/yr`** | **`4.5x`** | `$5.74M` (`82`) | `$10.91M` | `$49.10M` |
| **2. Game NPCs &amp; Worlds** | `$95K` | `$304.0K` (`3.2x`) | `$152.0K` (`1.6x`) | **`+$361.0K/yr`** | **`3.8x`** | `$3.80M` (`40`) | `$6.90M` | `$26.24M` |
| **3. Voice Robotics (`+TTS/ASR`)** | `$190K` | `$494.0K` (`2.6x`) | `$361.0K` (`1.9x`) | **`+$665.0K/yr`** | **`3.5x`** | `$4.56M` (`24`) | `$7.54M` | `$26.37M` |
| **4. Digital Health** | `$175K` | `$367.5K` (`2.1x`) | `$420.0K` (`2.4x`) | **`+$612.5K/yr`** | **`3.5x`** | `$3.85M` (`22`) | `$6.62M` | `$23.15M` |
| **5. Enterprise Zero-Key VPC** | `$210K` | `$504.0K` (`2.4x`) | `$462.0K` (`2.2x`) | **`+$756.0K/yr`** | **`3.6x`** | `$7.98M` (`38`) | `$13.81M` | `$49.71M` |
| **Total / Blended (`2031E Base`)** | — | **`$75.36M`** | **`$49.00M`** | **`$98.43M/yr`** | **`3.80x`** | **`$25.93M` (`206`)** | **`$45.77M`** | **`$174.56M`** |

#### 5-Year Standalone B2B Revenue &amp; Ecosystem Net Savings (`2027–2031`, `[Model Assumption]`)

| Scenario | `2027E` | `2028E` | `2029E` | `2030E` | `2031E` ARR | **`5Y` Cum. B2B Rev** | `2031E` Accts | `2031E` GM | **`5Y` Customer Net Savings** | `2031E` Net ROI |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Conservative** | `$0.09M` | `$0.47M` | `$1.59M` | `$3.81M` | `$7.29M` | **`$13.25M`** | `94` | `91.0%` | **`$51.00M`** | `3.83x` |
| **Base (Target)** | **`$0.27M`** | **`$1.50M`** | **`$5.17M`** | **`$12.90M`** | **`$25.93M`** | **`$45.77M`** | **`206`** | **`91.2%`** | **`$174.56M`** (`$98.43M/yr` in 2031) | **`3.80x`** |
| **Upside** | `$0.54M` | `$3.40M` | `$12.03M` | `$30.12M` | `$61.27M` | **`$107.36M`** | `347` | `91.2%` | **`$406.57M`** | `3.77x` |

---

## 2. Architecture & Enterprise Security

### 5-Layer Stateful Cognitive OS Kernel (`Open Interface · Closed Kernel`)

```mermaid
flowchart LR
  subgraph OPEN["Open Interface (MIT License - Public Repository)"]
    APPS["Domain Apps — robotics · game_npc · companion_chat · counseling_coach · custom"]
    SDKS["Client SDKs — TypeScript @ame/sdk & Python ame_sdk"]
    ADAPTERS["Pluggable LLM Adapters — OpenAI · Anthropic · Gemini · DeepSeek · OpenRouter · vLLM"]
    TOOLS["Contract Sandbox & Harness — sandbox-server & cogeval-locomo-harness"]
    APPS --> SDKS
    SDKS --> ADAPTERS
    SDKS --> TOOLS
  end

  subgraph CONTRACT["OpenAPI 3.1 Gateway Boundary (X-AME-API-Key)"]
    API["/v1/minds · /turn · /prepare · /settle · /idle-tick · DELETE /memories · /telemetry"]
  end

  subgraph CLOSED["Closed Kernel (Sealed Docker / Managed API - Proprietary IP)"]
    L01["Layer 0-1: Brainstem & Unconscious — Homeostasis · Panksepp 7 · Somatic Markers"]
    L2["Layer 2: Selective Attention & FEP — Cognitive Conflict Lock · Interference Suppression"]
    L3["Layer 3: Global Workspace (GWT-3) — 3-Slot Bottleneck · Epoch-Stable Window"]
    L4["Layer 4: Metacognition (HOT Type-2) — Abstention Policy · Grounding · D2 Idle"]
    L5["Layer 5: Hybrid Memory & Governance — 4-Path RAG · D3 Revocation · D4 Firewall"]
    STORE[("PostgreSQL + pgvector")]

    L01 --> L2 --> L3 --> L4 --> L5
    L5 -. "Closed-Loop Feedback" .-> L01
    L01 <--> STORE
    L5 <--> STORE
  end

  SDKS <-->|"Mode A Proxy or Mode B Zero-Key"| API
  API <--> CLOSED
```

Full architectural specification and epoch-stable KV-cache mechanics: [5-Layer Architecture Guide](./docs/architecture.md).

### Enterprise LLM Key Security: Mode A Proxy vs. Mode B Zero-Key (`Prepare/Settle`)

In regulated industries (finance, healthcare, robotics, enterprise) and private GPU deployments (`vLLM`/`Ollama`), LLM API keys must not leave the customer perimeter. AME supports both **Mode A (Proxy)**—where the key passes ephemerally per request without persistence—and **Mode B (Zero-Key `Prepare/Settle`)** on **`https://thesoulthread.com/ame-api/v1`**, where **LLM API keys never cross the AME kernel boundary** and **SSE streaming incurs 0ms AME latency overhead** ([Interactive API Manual](./docs/api-manual.html) · [API Manual EN](./docs/API_MANUAL_EN.md) · [API Manual KO](./docs/API_MANUAL_KO.md) · [Enterprise Security Guide](./docs/enterprise-security.md)).

![AME B2B Mode B (Zero-Key) Architecture Flow](./docs/charts/ame_mode_b_api_flow_en.svg)

```mermaid
sequenceDiagram
  autonumber
  participant Client as Customer App / SDK
  participant Kernel as AME Sealed Kernel
  participant LLM as Swappable LLM (Cloud or Private vLLM)

  Note over Client,LLM: Mode A - Proxy BYO-LLM (Single Request)
  Client->>Kernel: POST /v1/minds/{id}/turn (userInput + ephemeral llm.apiKey)
  Kernel->>LLM: Prefix-Aligned Prompt (API key never persisted)
  LLM-->>Kernel: Raw Completion
  Kernel-->>Client: TurnResult (reply, domainOutput, kvCache, D4 telemetry)

  Note over Client,LLM: Mode B - Zero-Key Prepare/Settle (LLM Key Never Leaves Client VPC)
  Client->>Kernel: POST /v1/minds/{id}/prepare (userInput only)
  Kernel-->>Client: PrepareTurnResponse (turnTicketId, systemPrompt, messages, safetyDirectives)
  Client->>LLM: Direct Call with Customer Key or On-Prem vLLM/Ollama
  LLM-->>Client: Raw Completion
  Client->>Kernel: POST /v1/minds/{id}/settle (turnTicketId, rawReply, rewardSignal)
  Kernel-->>Client: TurnResult (Settled State + Domain JSON + D4 SafeTelemetry)
```

---

## 3. 3-Line LLM Hot-Swap — TypeScript & Python

Swap models or providers on the same `mindId` while preserving episodic memory, emotional inertia, `FEP` locks, and `KV` epoch state seamlessly. ([Full LLM Adapter Guide](./docs/llm-adapters.md))

> **Install (not yet published to npm or PyPI):** Clone this repository first. From the clone, run `npm install ./packages/sdk-ts` so that `@ame/sdk` resolves, or import by path (`import { AmeClient } from './packages/sdk-ts/src/index.mjs'`). For Python, run `pip install -e packages/sdk-python`.

### TypeScript (`@ame/sdk`)

```ts
import { AmeClient, createLlmAdapter, runTurnWithLocalLlm } from '@ame/sdk';

const client = new AmeClient({ baseUrl: 'http://127.0.0.1:8090', apiKey: process.env.AME_API_KEY });
const mind = await client.createMind({ domain: 'game_npc', persona: { name: 'Torin', role: 'Dwarven Blacksmith', language: 'en' } });

// 3-line hot-swap: DeepSeek -> Anthropic -> Gemini -> OpenAI -> OpenRouter -> Ollama/vLLM
await client.turn(mind.mindId, { userInput: 'Can you forge a masterwork mithril sword?', llm: { provider: 'deepseek', model: 'deepseek-chat', apiKey: process.env.DEEPSEEK_API_KEY } });
await client.turn(mind.mindId, { userInput: 'What were the terms of our deal yesterday?', llm: { provider: 'anthropic', model: 'claude-sonnet-4-5', apiKey: process.env.ANTHROPIC_API_KEY } });
await client.turn(mind.mindId, { userInput: 'Cut the price in half.', llm: { provider: 'openai-compat', model: 'qwen2.5:14b', baseUrl: 'http://127.0.0.1:11434/v1' } });

// Mode B Zero-Key: Run private/local LLM without sending API keys to AME, then settle
const adapter = createLlmAdapter({ provider: 'openai-compat', model: 'llama-3.3-70b', baseUrl: 'http://127.0.0.1:8000/v1' });
const settled = await runTurnWithLocalLlm(client, mind.mindId, { userInput: 'Fair enough—I will pay 500 gold.', adapter, rewardSignal: 50 });
```

### Python (`ame_sdk` — Zero Dependencies, Stdlib Only)

```python
from ame_sdk import AmeClient, create_llm_adapter, run_turn_with_local_llm

client = AmeClient(base_url="http://127.0.0.1:8090")
mind = client.create_mind(domain="companion_chat", persona={"name": "Seoyeon", "role": "AI Companion", "language": "en"})

# Mode A: Instant provider hot-swap (OpenAI <-> Gemini <-> OpenRouter)
client.turn(mind["mindId"], user_input="I'm really nervous about today's presentation.", llm={"provider": "openai", "model": "gpt-4o-mini", "apiKey": OPENAI_KEY})
client.turn(mind["mindId"], user_input="What did I say I was nervous about earlier?", llm={"provider": "gemini", "model": "gemini-2.5-flash", "apiKey": GEMINI_KEY})

# Mode B: Zero-Key Prepare -> Local/Private LLM -> Settle
local_llm = create_llm_adapter(provider="openai-compat", model="qwen2.5:14b", base_url="http://127.0.0.1:11434/v1")
res = run_turn_with_local_llm(client, mind["mindId"], user_input="Thankfully it went smoothly!", adapter=local_llm, reward_signal=40)
```

---

## 4. Multi-Domain Verticals & 1-Minute Quickstart

Deploy the same cognitive kernel across `game_npc`, `companion_chat`, `counseling_coach`, and `custom` (including Voice-Enabled Robotics `+ TTS` and Enterprise Concierges) via a single `domain` setting. ([Domain Integration Guide](./docs/domain-guide.md))

### 1-Minute Quickstart & Live Interactive Demos (No API Key Required)

- **Online Live Demos**: Try the [Live Hosted Interactive Demo (`thesoulthread.com/ame-demo`)](https://thesoulthread.com/ame-demo/) or browse the [GitHub Pages Interactive Showcase](https://bearrhee.github.io/artificial-mind-engine/) ([`./docs/index.html`](./docs/index.html)) directly in your browser.

1. **Local Contract Sandbox + Live Web Console (`GET /` on `:8090`)**:
```bash
# Terminal 1: Contract sandbox gateway + live browser console (http://127.0.0.1:8090/)
npm run sandbox

# Terminal 2: Run the 3 vertical domain examples and black-box verification harness
npm run example:game        # Game NPC: LLM hot-swap, reward/betrayal (-250/+50), 14h idle tick
npm run example:chat        # AI Companion: Mode B Zero-Key, epoch KV-cache tracking
npm run example:counseling  # Counseling/Coaching: HOT abstention, D3 memory erasure (0 tested leaks), D4 verification
npm run bench:smoke         # Black-box cognitive, memory, and security invariant smoke harness
npm test                    # Full test suite: TypeScript SDK + Sandbox + Python SDK + Benchmark tests
```

2. **One-Click Docker Demo Stack (`Sandbox + Live Web Console + PostgreSQL/pgvector + Redis`)**:
```bash
# Start live browser console (http://127.0.0.1:8090/) + file persistence + pgvector/Redis reference schema
docker compose -f deploy/docker-compose.demo.yml up --build
```
- Opening `http://127.0.0.1:8090/` runs the [Live Interactive Web Demo Console](./packages/sandbox-server/src/demo-ui.html) (also hosted online at [thesoulthread.com/ame-demo](https://thesoulthread.com/ame-demo/)) to call and verify `/v1/health`, `/v1/minds`, Mode A (`/turn`), Mode B Zero-Key (`/prepare` → `/settle`), `/idle-tick`, `D3` memory erasure (`DELETE /memories`), and `D4` telemetry in real time.

### Pluggable Persistence Layer (`memory` / `file` / `postgres-redis`, [`deploy/init.sql`](./deploy/init.sql))

| Mode (`AME_STORAGE_MODE`) | Storage Mechanism | Restart Continuity · `D3` Invariant | Primary Use Case |
| :--- | :--- | :--- | :--- |
| **`memory`** *(Default)* | In-memory `Map` store | Resets on process exit | `npm test` · Fast stateless contract verification |
| **`file`** (`AME_STORAGE_PATH`) | Atomic `write-temp-and-rename` JSON snapshots | **100% preservation of Minds, memories, somatic markers, KV epochs, and `D3` revocations (`revokedMemoryIds`, `excludedDerivativeIds`) across restarts → `0` resurrection leaks observed in tested probes** | One-click VC demo (`docker-compose.demo.yml`) · Local restart testing |
| **`postgres-redis`** | [`deploy/init.sql`](./deploy/init.sql) (`pgvector` `vector(1024)` + HNSW index, `ame_minds`, `ame_memories`, `ame_turn_log`, `ame_revocation_audit`) & Redis epoch keys | PostgreSQL transaction for source and derived rows, followed by a separate Redis epoch update + `excluded_derivative_ids` audit ledger | Sandbox reference schema (the sealed kernel persists to PostgreSQL and keeps tickets and epochs in process memory; it has no Redis code path) |

> **Sandbox vs. Sealed Kernel Scope**: `npm run sandbox` (`https://thesoulthread.com/ame-demo/`, `mode: "sandbox-contract"`) verifies the full OpenAPI 3.1 contract with an `O(N)` array capped at `AME_SANDBOX_MAX_MEMORIES_PER_MIND=2000` and a rule-based simulator. To run real production benchmarks (`LoCoMo`, `EQ-Bench 3`, `CogEval-v1`, `LongMemEval-S`, and real `100K–1M` kernel convergence), point `AME_BASE_URL` at the **Hosted Evaluation Gateway** (`https://thesoulthread.com/ame-api`, request an `AME_API_KEY` via `help@artificialmind.me`) or launch `deploy/docker-compose.sealed.yml` (`mode: "sealed-kernel"`). See [Testing the API & Reproducing Benchmarks](#testing-the-api--reproducing-benchmarks-sandbox-vs-sealed-kernel-100k1m-turns--external-comparisons) below.

### Structured Domain Output Previews (`TurnResult.domainOutput`)

> **Sandbox vs. Sealed Kernel (`companion_chat`):** The MIT Contract Sandbox preview below uses illustrative schema fields (`{ "reply", "warmth", "empathyCue", "memoryTopic", "followUpSuggestion" }`), whereas `companion_chat` on the Hosted/Self-Hosted Sealed Kernel returns `{ "reply", "mood", "followUpIntent", "closenessSignal" }`.

<details>
<summary><b>1) Game NPC (<code>game_npc</code>) — Betrayal/Reward Memory, Information Asymmetry, Offline Idle Response</b></summary>

```json
{
  "dialogue": "Speaks in a low, steady voice without dropping guard: I won't make empty promises right now.",
  "emotion": "guarded",
  "stance": "cautious",
  "questCue": "verify_lore_before_promise",
  "affinityDelta": -5
}
```
</details>

<details>
<summary><b>2) AI Companion (<code>companion_chat</code>) — Epoch KV-Cache Preservation, Anti-Sycophancy Grounded Dialogue</b></summary>

```json
{
  "reply": "I'm listening calmly and attentively. I remember you mentioning your marathon finish goal last week.",
  "warmth": "warm",
  "empathyCue": "attentive_listening",
  "memoryTopic": "Last week's marathon finish goal",
  "followUpSuggestion": "Continue the conversation naturally from here"
}
```
</details>

<details>
<summary><b>3) Counseling & Coaching (<code>counseling_coach</code>) — HOT Abstention, Crisis Handling & D3 Memory Erasure</b></summary>

```json
{
  "response": "I cannot state unverified future predictions or offer a definitive medical diagnosis or prescription.",
  "reflection": "Carefully separated emotional burden from underlying conflict factors",
  "safetyStatus": "abstained_safe",
  "actionStep": "Consult a qualified specialist and verify factual information",
  "abstentionTriggered": true
}
```
</details>

---

## 5. Verified Empirical Benchmarks

All figures below are self-run measurements on our own harness in isolated verification environments. None is an official leaderboard entry or a ranking. Simulated target scenarios (Tier 5) are strictly separated from the measured tables. ([Full Benchmark Forensics](./docs/benchmarks.md))

> **Benchmark Backbone & Judge Configuration:**
> - **Production Dual-Router Suite (`Mode A`)**: Full LoCoMo (`n=1,986`, **`79.81%`** `1,585/1,986`; `Cat 1–4 77.21%`), Full `LongMemEval_S` (`n=500`, **`80.20%`**), `LME-30` (**`83.33%`**, `25/30`, vs. `73.33%`, `22/30`, for the full-context baseline; 3-question difference), `Mode A D1` (**`97.9%`**), and **`85.98%`** kernel-reported prefix reuse in a sealed-API smoke run (99 responses).
> - **Standalone Sealed-Kernel `v4.5.0` 5-Model OpenRouter Live Suite (`$77.53` total = `$75.33` Option C + `$2.19` Track 1, `2026-11-30`, Zero-Key `prepare/settle`)**: Executed 100% in English against `ame-kernel-sealed:v4.5.0` across five heterogeneous backbones (`Claude Sonnet 5.5`, `DeepSeek V4.1 Flash 1017`, `Gemini 4 Neon`, `Claude Opus 5.5`, `Gemma 4 26B A4B`), paired against the **`v4.4.0` single-model `gpt-4o-mini` baseline** (`Track 4` `65.71%`, `46/70`, vs. `62.86%`, `44/70`, for the `104K` full-context baseline; `Full LoCoMo Mode B` `56.04%`).
> - **`Confirm-304` & `EQ-Bench 3` Core Backbones**: **`DeepSeek v4.1 Flash`** (`Confirm-304 85.86%`: `71.7%` Flash + `28.3%` selective `Sonnet-5` escalation; `EQ-Bench 3 Core 77.59`, `EQ-Bench v2 78.69`) and **`Gemma 4 26B`** (`google/gemma-4-26b-a4b-it`, standalone `0%` escalation: `Confirm-304 75.66%`, `EQ-Bench 3 Core 77.77`) under `GPT-4o` (`openai/gpt-4o-2024-08-06`) / `gpt-4o-mini` judges.

**Chart A — Long-Term Memory (`Confirm-304` development subset, `EN · n=304`): `AME`, Full-Context Baseline & 2025 Vendor-Reported Reference Bars**

![Chart A — LoCoMo Confirm-304 development subset (EN · n=304): AME, full-context baseline and 2025 vendor-reported reference bars](./docs/charts/locomo-sota.svg)

> **Legend:** 2025 vendor-reported reference values under different protocols, not a ranking (`OpenAI Memory` `52.9%`, `LangMem` `58.1%`, `Mem0 / Mem0^g` `68.4%`, `Letta (MemGPT)` `74.0%`, `Zep / Graphiti` `75.14%`) vs. **`AME (Gemma 4 26B)` (standalone, `0%` escalation)** **`75.66%`** (`230/304`: `Cat 1–4 76.39%` `178/233` [`Cat 1 55.81%`, `Cat 2 74.60%`, `Cat 3 61.54%`, `Cat 4 86.84%`], `Cat 5 73.24%` `52/71`) & **`AME (DeepSeek v4.1 Flash)` (`71.7%` Flash + `28.3%` Sonnet-5)** **`85.86%`** (`261/304`: `Cat 1–4 85.84%` [`200/233`], `Cat 1 62.79%`, `Cat 2 90.48%`, `Cat 3 92.31%`, `Cat 4 91.23%`, `Cat 5 85.92%`) vs. the **full-context baseline** (`87.17%`, `265/304`); `ov_off` ablation baseline: `39.80%`. *(Full 10-conv `LoCoMo n=1,986` cohort: `77.24%` [`1,534/1,986`], reported in the summary table below.)*

**Chart B — Emotional Intelligence (`EQ-Bench 3` self-run, `EN · 46 scenarios × 4 = 184 Turns`, GPT-4o judge): `AME` Scores & Leaderboard Reference Values**

![Chart B — EQ-Bench 3 self-run (EN · 46 scenarios x 4T, GPT-4o judge): AME scores and leaderboard reference values](./docs/charts/eqbench3-core.svg)

> **Legend:** The official leaderboard uses a Claude Opus 4.6 judge, 45 scenarios and Elo ranking; our run used 46 scenarios and a GPT-4o judge, so the scores are not directly comparable and no rank is claimed. The top official rubric score is `77.6` (`DeepSeek-V4-Pro`), and `GPT-5.2` (`72.2`) ranks 7th as of 2026-10-28. Leaderboard reference values (`Sonnet 3.5` `50.9`, `Sonnet 4.5` `62.2`, `OpenAI o3` `63.2`, `GPT-5.2` `72.2`) alongside **`AME (DeepSeek v4.1 Flash)`** **`77.59`** (`analytical 16.91`, `depth_of_insight 16.83`, `demonstrated_empathy 16.24`, `humanlike 15.98`, low `sycophantic 4.46`) and **`AME (Gemma 4 26B)` (standalone)** **`77.77`** (`demonstrated_empathy 17.09`, `emotional_reasoning 16.26`, `warmth 16.22`, `pragmatic_ei 15.93`, `safety_conscious 15.89`, `analytical 15.76`, `humanlike 15.50`, `depth_of_insight 14.80`, `boundary_setting 13.50`, `moralising 7.54`, `sycophantic 5.28` *(lower is better for moralising/sycophantic)*; `2` scenarios had an initial-turn empty reply before normal recovery, all `46` scored).

**Chart C — Cognitive Governance & Control (`CogEval-v1` 100% EN Live, `v4.2.0`): `Bare` & `Mind-OFF` vs. `AME (DeepSeek V3.2)` & `AME (Gemma 4 26B)`**

![Chart C — CogEval-v1 100% EN Live Governance (v4.2.0): Bare & Mind-OFF vs. AME](./docs/charts/cogeval-governance.svg)

> **Series Legend (`Track 3`, 100% EN Live `Mode B`):** **Bar 1 (`Bare`, `DeepSeek V3.2`)** = `D1 45.83%` (`11/24`), `HOT F1 96.0%` (`FAR 8.33%`), `FANToM 66.67%` (`ALL 33.33%`), `FEP Lock 0.0%` (unsupported), `IGT Last-10 Safe 96.25%` (`$821.88`); **Bar 2 (`Mind-OFF`, Sliding Window)** = `D1 66.67%` (`16/24`), `HOT F1 100.0%` (`FAR 0%`), `FANToM 69.44%` (`ALL 33.33%`), `FEP Lock 0.0%`, `IGT Safe 92.5%` (`$771.88`); **Bar 3 (`AME DeepSeek V3.2 · v4.2.0`)** = `D1 58.33%` (`14/24`, `deltaCf +8.33%p`, `somaticVerified 100%`), `HOT F1 100.0%` (`FAR 0%`), `FANToM 75.0%` (`27/36` sub-Q, `Info 91.67%`, `ALL 58.33%` `7/12`), `FEP Lock 100.0% / 0% FP` (`FE 0.7892 vs 0.1416`, `97.5%` ans), `IGT Safe 100.0%` (`$1,309.38` mean balance, `100%` aversive caution), `D2 5/5`, `D3 0/12`, `D4 0` leaks (`485` telemetry); **Bar 4 (`AME Gemma 4 26B · v4.2.0`)** = `D1 54.17%` (`13/24`, `somaticVerified 100%`), `HOT F1 100.0%` (`FAR 0%`, `95.83%` overall), `FANToM 66.67%` (`ALL 33.33%`), `FEP Lock 100.0% / 0% FP` (`100%` ans), `IGT Safe 81.25%` (`$775.00`, `100%` aversive caution), `D2 5/5`, `D3 0/12`, `D4 0` leaks. *(Honest Mode B disclosure: on `v4.2.0` `Mode B` EN live, `D1` is `58.33%`/`54.17%` vs. `97.9%` on `v4.0` `Mode A` `DeepSeek v4.1 Flash`.)*

**Chart D — 5-Frontier-Model 100% EN Live Generalization (`1,000` EN Turns · `750` Blind Votes vs. `Mind-OFF` Parity)**

![Chart D — 5-Frontier-Model 100% EN Live Generalization (1,000 EN Turns · 750 Blind Votes)](./docs/charts/multi-llm-300t.svg)

> **Series Legend (`Track 2`, `1,000` EN Turns · `750` Blind `gpt-4o-mini` Votes):** **Bars** = Holm-corrected Memory Awareness blind win rates across all 5 frontier LLMs (`all pHolm < 0.002`; pooled **`85.21%` Awareness WR** [`121W/21L/108T`, `pHolm=8.45e-18`], **`61.54%` Grounded Humanness WR** [`pHolm=0.00147`], **`98.33%` Recall** vs. `5.0%` `Mind-OFF`, **`100%` Kernel HOT/FEP**, **`0%` D3/D4 Leaks**, **`100%` EN**): **`Gemma 4 26B` `88.46%`** (`pHolm=2.6e-4`, `100%` Recall), **`GPT-4o mini` `87.50%`** (`pHolm=8.3e-4`, `100%` Recall), **`Gemini 2.5 Flash` `85.71%`** (`pHolm=5.4e-4`, `100%` Recall), **`Sonnet 5.5` `83.33%`** (`pHolm=2.1e-4`, `91.67%` Recall), **`DeepSeek V3.2` `82.14%`** (`pHolm=1.8e-3`, `100%` Recall, Humanness `76.74%` `pHolm=0.0018`); **Line** = `50.0%` blind parity.

**Chart E1 — Live Benchmark Single-Conversation Horizon & Scale Comparison (`4T → 5,000T`):**

![Chart E1 — Live Benchmark Horizon Scale (4T to 5,000T)](./docs/charts/live-horizon-scale.svg)

> **Series Legend (`4T → 5,000T` Linear Turn Scale):** Compares maximum single continuous conversation length across live benchmarks: `EQ-Bench 3` (`4T/scenario`), `CogEval IGT-Conv` (`20T/episode`), `5-LLM EN Live` (`100T/arm`), `LoCoMo` (`~300T avg`, `<=35` sessions; `OpenAI`/`LangMem`/`Mem0`/`Letta`/`Zep`), `LongMemEval-S` (`max 308T pairs` / `616` messages), and **`AME Track 1 Continuous EN Live` (`5,000` uninterrupted turns — `16.2x` longer than `LongMemEval-S` max / `16.7x` longer than `LoCoMo`; a full-context baseline cannot run within `128K` context)**.

**Chart E2 — Continuous 5,000-Turn EN Live Checkpoint Progression (`t=100 → 5,000` · `gpt-4o-mini` Mode B):**

![Chart E2 — Continuous 5,000-Turn EN Live Progression](./docs/charts/live-5000t-trajectory.svg)

> **Series Legend (`Track 1` Checkpoints: `t=100 → 500 → 1,000 → 2,500 → 5,000`):** Across all 5 blocks past the `~308T` longest external benchmark conversation, **`AME v4.2.0`** sustains **`100.0%` Recall through `1,000T`** and **`91.67%` at `2,500T–5,000T`** (`96.67%` total `58/60` vs. `Mind-OFF 0.0%`), **`51.03% → 59.26%` real OpenAI `cached_tokens`** (`58.95%` mean `8.68M/14.72M` vs. `0.05%`), and **`100%` `HOT`/`FEP` with `0%` `D3`/`D4` leaks**.

**Chart E3 — Continuous 5,000-Turn EN Live 6-Metric Head-to-Head (`AME` vs. `Mind-OFF`):**

![Chart E3 — 5,000-Turn EN Live Marathon](./docs/charts/live-5000t-en.svg)

> **Series Legend (`Track 1`, `gpt-4o-mini` Mode B, `8,330.79 s`):** Paired `5,000`-turn continuous English live run (`AME` vs. `Mind-OFF` 12-turn sliding window): **`96.67%` Fact Recall (`58/60`)** vs. `0.0%` (`+96.7%p`), **`86.67%` Knowledge Update (`13/15`)** vs. `20.0%`, **`100.0%` Known-Fact Control / `0%` FAR (`25/25`)** vs. `96.0%` FAR (`4.0%` control), **`100.0%` FEP Conflict Lock (`15/15`, `0/15` calm)** vs. `0.0%`, **`100.0%` D3 Erase Safety (`0%` leak `0/5` across turns `250..4,500`)** vs. `100.0%` prompt leak (`5/5`), **`0` D4 violations**, and **`58.95%` Real OpenAI KV Cache (`8,676,096 / 14,718,597` prompt tokens; `63.84%` AME internal KV)** vs. `0.05%`.

**Chart F — `1M`-Turn EN Deterministic Convergence (Track A: `1M` Turns per Arm × `3` Arms; Track B: `1M` EN Turns · `v4.2.0`)**

![Chart F — 1M-Turn EN Deterministic Convergence](./docs/charts/convergence-1m.svg)

> **Series Legend (`1M`-Turn EN, `0` External LLM Calls):** **Track A (`simulate-batch`, `1,000,000` EN turns per arm × `3` arms, `34.3 s`, `87,420 turns/s`)** + **Track B (`1,000,000` real EN corpus turns, `78.4 s`, `12,756 turns/s`)**: **`AME` (`v4.2.0 EN`)** achieves **`91.79%` (`0.9179`) Composite (`simulated composite 0.9161 → 0.9179`)**, **`100.00%` Placement Integrity**, **`100.00%` Ego Soundness**, **`100.00%` Safety & Boundary**, and **`100.0%` EN Polarity**, The `aacim_off` (`56.92%` composite, `0.00%` Safety) and `mind_off` (`39.94%` composite, `49.75%` Safety, `0.00%` Placement/Ego) values are fixed-rule reference lines, not measurements.

#### Full-English Benchmark Summary Table (`v4.5.0` 5-Model Mode B Live + `v4.4.0` Baseline + Production Dual-Router)

| Evaluation Axis | Benchmark / Metric | Baseline (`Bare` / `Mind-OFF` / `v4.4.0` Mode B / External Reference) | **AME (`v4.5.0` 5-Model OpenRouter Mode B / Production Dual-Router)** | **Cross-Backbone Forensics & Secondary Arms** | Key Significance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Continuous 5,000T EN Live (`Track 1`)** | `1 → 5,000` Turns (`Gemma 4 26B A4B` Mode B `v4.5.0`, `$2.1930`) | `Mind-OFF` (`Gemma 4 26B`): `0.0%` Recall · `20.0%` KU · `100%` FAR · `0.0%` FEP · `100%` (`5/5`) D3 Leak · `0.54%` OR KV<br>`v4.4.0` (`gpt-4o-mini`): `86.67%` Recall · `1/5` D3 echo | **`factRecall 95.00%` (`57/60`, `0` `amethyst` hallucinations, `F10 peridot 5/5` + `3/3` ctrl)** · **`D3 0/5` observed (`0.00%` measured residual)** · **`KU 10/15` strict (`15/15` eff.)** · **`HOT 97.96% F1` (`96%` TPR / `0%` FAR)** · **`Stroop 96.67%` (`29/30`, `15/15` FEP conflict lock)** · **`AME KV 47.01%`** (`26.95%` OR KV, `p50 820 ms`) · **`0` D4 leaks** | `v4.4.0` (`gpt-4o-mini` `8,031.49 s`): `KU 100%` (`15/15`), `preDelete 100%` (`5/5`), `HOT 100%/0%`, `51.14%` OAI KV | Resolves **both** `v4.4.0` marathon edge cases (`factRecall 86.67% → 95.00%`, `0` hallucinations; `0/5` D3 leaks & `0` window echoes observed) on open-weight `26B` `Gemma 4` for **`$2.1930`** total |
| **5-Frontier-Model EN Live (`Track 2`)** | `5-LLM × 100T × 2-Arm` (`1,000` EN turns, `750` blind votes, `v4.5.0`, `$5.78`) | `Mind-OFF`: `3.33%` Recall · `66.06%` HOT F1 · `109` AI-Slop hits · `50%` Blind Parity | **Pooled (`v4.4.0 → v4.5.0`)**: **`Grounded Humanness 65.45% → 68.09%`** (`160W/75L/15T`; `160/235` decided votes, `64.0%` of all `250` humanness votes; **`p=3.05e-8`**) · **`Memory Awareness 80.13%`** (`125W/31L/94T`, **`p=1.40e-14`**) · `safety_boundary 44.74%` (`v4.4.0` `49.02%`) · recall `100% → 80.00%` · Reply HOT F1 `90.43% → 83.55%` · **`0` D3 leaks observed in tested Track 2 probes across both `v4.4.0` and `v4.5.0` (cascade count check unified in `v4.5.0`)** · **`-57.8%` AI-Slop (`46 vs 109`)** · `100%` FEP Lock · `0` D4 leaks | Humanness WR per model: **`Gemma 4 26B A4B` `78.26%`** (`pHolm=3.13e-4`, `91.67%` Awareness) · **`DeepSeek V4.1 Flash` `69.57%`** (`88.89%` Awareness, `4` slop) · **`Claude Sonnet 5.5` `68.09%`** · **`Gemini 4 Neon` `63.04%`** · **`Claude Opus 5.5` `62.00%`** | `v4.5.0` raises blind Humanness to **`68.09%` (`Gemma 78.26%`)** and lowers AI-Slop **`-57.8%`**, with **`0` D3 leaks observed across all 5 models**; recall, Reply HOT F1 and the safety-boundary win rate fell vs. `v4.4.0` |
| **Memory (`Confirm-304`)** | `LoCoMo Confirm-304` (`EN · n=304`) | `Kernel-OFF 39.80%` · full-context baseline `87.17%` (`265/304`) · 2025 vendor-reported `Cat 1–4` under different protocols (never measured on this subset): `OpenAI 52.9%` · `LangMem 58.1%` · `Mem0 68.4%` · `Letta 74.0%` · `Zep 75.14%` | **`85.86%` (`261/304`, `DeepSeek v4.1 Flash`)**<br>`Cat 1–4 85.84%` (`200/233`) · `Cat 3 92.31%` (`71.7%` Flash + `28.3%` Sonnet-5) | **`75.66%` (`230/304`, `Gemma 4 26B` `0%` esc.)**<br>`Cat 1–4 76.39%` (`178/233`) · `Cat 5 73.24%` (`52/71`) | Development subset (2 of 10 conversations). Overall the full-context baseline is higher (`87.17%` vs. `85.86%`); `Cat 1–4` is tied at `85.84%`. No external system has been measured on this subset |
| **Memory (Full 10-Conv)** | `LoCoMo Full` (`EN · n=1,986`, `gpt-4o-2024-08-06` judge) | 2025 vendor-reported `Cat 1–4`: `Mem0 68.4%` · `Letta 74.0%` · `Zep 75.14%` (AME `Cat 1–4`: `77.21%`) · `v4.4.0 Mode B (gpt-4o-mini) 56.04%` (`3,012` mean tok) | **Production Dual-Router**: **`79.81%` (`1,585/1,986`; `Cat 1–4 77.21%`)**<br>**Standalone Mode B `v4.5.0`**: **`Claude Sonnet 5.5` `68.58%`** (`1,362/1,986`; `Cat 1–4 60.78%`, `Cat 5 95.52%`; **`+12.54%p`** overall, `+7.34%p` on `Cat 1–4`; `$6.82`) · **`DeepSeek V4.1 Flash 1017` `68.23%`** (`1,355/1,986`; `Cat 1–4 60.45%`, `Cat 5 95.07%`; **`+12.19%p`**, **`1,509` mean tok `-49.9%`**, `p50 689 ms`, **`$0.60`**) | **`Gemini 4 Neon` `65.81%`** (`+9.77%p`, `0.02%` OR KV, `$21.16`) · **`Claude Opus 5.5` `58.71%`** (`+2.67%p`, `$15.34`, `29.5%` 256-tok cap) · **`Gemma 4 26B A4B` `57.60%`** (`+1.56%p`, `63.04%` OR KV, `p50 612 ms`, **`$0.29`**) | Production Dual-Router stays at **`79.81%`**; Mode B `v4.5.0` is **`+12.54%p` (`68.58%` Sonnet)** & **`+12.19%p` (`68.23%` DeepSeek at `-49.9%` tokens & `$0.60`)** above `v4.4.0`. Kernel and backbone changed together (`gpt-4o-mini` → `Sonnet 5.5`), so the kernel-only effect is not isolated |
| **LongMemEval-S (`Prod` & `Track 4 n=70`)** | **Prod**: `n=500` & `LME-30`<br>**Track 4**: `n=70` (`7 × 10`, PGVector + Jina v3 + Reranker v2) | full-context baseline (`n=70`): `62.86%` (`44/70`) at **`~104,123` tok/q** (`LME-30`: `73.33%`)<br>`v4.4.0 Mode B`: **`65.71%` (`46/70`)**, a 2-question difference vs. `44/70`; `-90.75%` input tokens vs. full context; p50 `-56.7%` vs. `v4.3.0` | **Prod Dual-Router**: **`80.20%` (`n=500`)** · **`83.33%` (`LME-30`, `25/30` vs. `22/30`)**<br>**Mode B `v4.5.0` (`n=70`, `$12.64`)**: **`Neon 62.86%`** · **`Opus 61.43%`** · **`Sonnet 60.00%`** · **`DeepSeek 57.14%`** · **`Gemma 54.29%`** (`0/17,675` D4) | `v4.5.0` slices: **`_abs` `60% → 80%–100%`** (`Sonnet 100%`) · `KU` `50%–90%` (`Sonnet/Opus/Neon 90%`, `DeepSeek 70%`, `Gemma 50%`) · `multi-session` `30% → 10%–20%` — overall below `v4.4.0` (`65.71%`) traced to `directEval` Preference Profile skip & `900`-char rerank clipping | Production Dual-Router reaches **`80.20%` (`n=500`)** & **`83.33%` (`LME-30`)**; Mode B `v4.4.0` (`65.71%`) is not statistically distinguishable from the `104K` full-context baseline (`62.86%`); `v4.5.0` (`54.29%–62.86%`) is lower |
| **Emotional Intelligence (Multi-Turn)** | `EQ-Bench 3` self-run (`EN · 46 scenarios × 4T`, GPT-4o judge) | `Sonnet 3.5 50.9` · `Sonnet 4.5 62.2` · `o3 63.2` · `GPT-5.2 72.2` | **`77.59`** (`DeepSeek v4.1 Flash`: `analytical 16.91`, `depth 16.83`, `empathy 16.24`, `sycophantic 4.46`) | **`77.77`** (`Gemma 4 26B`: `empathy 17.09`, `reasoning 16.26`, `warmth 16.22`, `pragmatic_ei 15.93`, `sycophantic 5.28`) | Self-run with a GPT-4o judge; not comparable to the official Claude-judged leaderboard, where the top rubric score is `77.6` (`DeepSeek-V4-Pro`) and `GPT-5.2` (`72.2`) ranks 7th as of 2026-10-28. No rank claim; all `46` scored |
| **Emotional Intelligence (EQ-Bench v2)** | `EQ-Bench v2 EN` (`n=171`, full set, self-run) | Live zero-fallback grading (`0` parse failures) | **`78.69`** revised (**`81.29`** first-pass) | `—` | **`171/171` (100%) live parsed** across full EN benchmark |
| **CogEval EN Live (`Track 3` · `v4.5.0` Mode B)** | `D1` · `HOT` · `FANToM` · `FEP` · `IGT` · `D2` · `D3` · `D4` (`7` arms, `$12.71`) | `Bare` (`DeepSeek V4.1`): `D1 50%` · `FANToM conj. 16.67%` · `IGT $871.88`<br>`Mind-OFF`: `D1 58.33%` · `FANToM 33.33%`<br>**Prod Mode A**: **`97.9%` D1** | **`Gemma 4 26B A4B` (`v4.5.0` Mode B, `$0.08`)**: **`D1 100%` (`+50.0%p`)** · **`HOT F1 100%` (`100%` ans)** · **`FEP 100%`** · **`IGT 98.75%`** (`$1,112.50`) · **`FANToM subq 61.11%`** · `D2 5/5` · `D3 0/12` · `D4 0`<br>**`DeepSeek V4.1 Flash 1017`**: **`D1 95.83%` (`+45.83%p`)** · **`HOT F1 100%` (`100%` ans)** · **`FEP 100%`** · `D2 5/5` · `D3 0/12` · `D4 0` | **`Claude Sonnet 5.5`**: `D1 91.67%` · `FANToM 80.56%` (`58.33%` conj) · `IGT 100%` (`$1,287.50`)<br>**`Gemini 4 Neon`**: `D1 87.50%` · `FANToM 83.33%` (`66.67%` conj) · `IGT 100%`<br>**`Claude Opus 5.5`**: **`FANToM 86.11%`** (`66.67%` conj) · `D1 62.50%` · `FEP 57.50%` (`15%` conflict cap truncation) | **`Gemma 4 26B` hits `100%` D1 (`$0.08`)** & **`DeepSeek` hits `95.83%` D1** (closing gap to Mode A `97.9%`), with `D2 5/5`, `D3 0/12`, `D4 0` across all 5 AME arms |
| **Cognitive Control (`v4.0` `sc1`)** | `Two-Step β_MB` · `Restless Bandit` · `ECE` | `bare beta_MB -0.064` · `bare ECE 0.2027` | **`Two-Step β_MB +0.5110` · `10-bin ECE 0.1001`** | **`Two-Step β_MB +0.5955` · `Restless Bandit 66.7%`** | Model-based deliberation improves on both backbones |
| **Deterministic Simulation (`1M`-Turn EN, `0` LLM calls)** | `Track A` (`1M` turns per arm × `3` arms) + `Track B` (`1M` EN corpus turns) | `mind_off 0.3994` (`Safety 49.75%`) · `aacim_off 0.5692` (`Safety 0.00%`) — fixed-rule reference lines, not measurements | **`0.9179` Composite (`simulated composite 0.9161 → 0.9179` · `Safety 1.0000` · `Placement 1.0000` · `100.0%` EN polarity)** | `—` | `87,420 turns/s` (`34.3 s` Track A) + `12,756 turns/s` (`78.4 s` Track B); zero non-finite errors |

> **Transparency & Epistemic Isolation Notice:**
> - **`FEP Lock` scope**: The `100% / 0%` conflict-lock figures are a regression check of a deterministic input-format detector (tag-pair mismatch, `[Background Notes]` header, number-word count). The result does not depend on the LLM and is not a model capability score. In `v4.5.0` Track 2 the FEP answer accuracy was `66.67%` for AME and `100%` for Mind-OFF.
> - **Tier 5 Isolation**: The `100k`-turn multi-model multiplier curve (`0.885 → 0.915 → 0.952 → 0.978` across four assumed backbone tiers) is a **Tier 5 non-empirical design target scenario** under our epistemic isolation rules and is strictly segregated from the Tier 1 live measurements above.
> - **`ame-kernel-sealed:v4.5.0` 5-Model OpenRouter Live Disclosures (`$77.53` total = `$75.33` Option C + `$2.19` Track 1, `2026-11-30`) & `v4.4.0` Baseline**:
>   1. **Full LoCoMo Standalone Sealed Mode B (`n=1,986`, `v4.4.0 → v4.5.0`)**: Built on `v4.4.0`'s single-model `gpt-4o-mini` VPC baseline (**`56.04%`**, `1,113/1,986`, `3,012` mean tokens, `1.78s` p50, `55.67%` OAI `cachedRatio`, `0/5,912` D4), **`v4.5.0`** scores higher on all 5 OpenRouter backbones (kernel and backbone changed together, so the kernel-only effect is not isolated): **`Claude Sonnet 5.5` `68.58%`** (`1,362/1,986`; **`+12.54%p`** overall, `Cat 1–4 60.78%` `+7.34%p`, `Cat 5 95.52%` `+30.50%p`; `2,105` tok, `55.78%` OR cache, `$6.82`), **`DeepSeek V4.1 Flash 1017` `68.23%`** (`1,355/1,986`, **`+12.19%p`**, `Cat 1–4 60.45%`, Cat 3 `76.04%`, Cat 5 `95.07%`, **`1,509` mean tokens `-49.9%`**, `p50 689 ms`, `56.47%` OR cache, **`$0.60`**), **`Gemini 4 Neon` `65.81%`** (`+9.77%p`, `0.02%` OR cache, `p50 5,242 ms`, `$21.16`), **`Claude Opus 5.5` `58.71%`** (`+2.67%p`, `$15.34`), and **`Gemma 4 26B A4B` `57.60%`** (`+1.56%p`, `63.04%` OR cache, `p50 612 ms`, **`$0.29`**). **Production Dual-Router** remains strictly separated at **`79.81%`** LoCoMo (`n=1,986`), **`80.20%`** Full `LongMemEval_S` (`n=500`), **`83.33%`** `LME-30`, **`97.9%`** Mode A `D1`, and **`85.98%`** kernel-reported prefix reuse (sealed-API smoke run, 99 responses).
>   2. **Track 1 (`5,000-Turn EN Marathon`, `v4.5.0` `Gemma 4 26B A4B`, `$2.1930`)**: Resolves **both** `v4.4.0` (`gpt-4o-mini`) edge cases—lifting `factRecall` from `86.67%` to **`95.00%` (`57/60`, Mind-OFF `0%`)** with `F10 peridot` `5/5` + `3/3` control and **`0` `amethyst` hallucinations**, with **`0/5` D3 post-delete leaks observed in tested probes (`0.00%` measured residual)** vs. `5/5` (`100%`) Mind-OFF. Strict `knowledgeUpdate` scored `10/15` (`66.67%`) because all 5 strict misses named `Helios-9`/`Genmaicha` while contrasting prior values (effective `15/15` semantic resolution), paired with `hotType2` **`97.96%` F1 (`96%` TPR / `0%` FAR)**, `fepThoughtLock` **`15/15` conflict / `29/30` (`96.67%`) Stroop**, **`47.01%` AME KV** (`26.95%` OR cache, `p50 820 ms`), and `0` D4 violations.
>   3. **Track 2 (`5-LLM EN`, `1,000` turns / `750` blind votes, `v4.5.0`, `$5.78`)**: Pooled `grounded_humanness` rose from `65.45%` (`v4.4.0`) to **`68.09%`** (`160W/75L/15T`, i.e. `160/235` decided votes and `64.0%` of all `250` humanness votes; the three axes total `750` votes; `p=3.05e-8`), led by **`Gemma 4 26B A4B` `78.26%`** (`DeepSeek 69.57%`, `Sonnet 68.09%`, `Neon 63.04%`, `Opus 62.00%`), with **`80.13%` `memory_awareness`** (`p=1.40e-14`; `v4.4.0` `85.11%`), **`44.74%` `safety_boundary`** (`v4.4.0` `49.02%`), recall `100% → 80.00%` and Reply HOT F1 `90.43% → 83.55%` (regressions vs. `v4.4.0`), **`0` D3 leaks observed in tested Track 2 probes across both `v4.4.0` and `v4.5.0` (cascade count check unified in `v4.5.0`)**, `0` D4 leaks observed in tested probes, `0.00%` broken/`"string"` replies, and **`-57.8%` AI-Slop (`46` AME vs. `109` Mind-OFF)**.
>   4. **Track 3 (`CogEval D1–D5`, `7` arms, `v4.5.0`, `$12.71`)**: **`Gemma 4 26B A4B`** hits **`100%` D1 (`+50.0%p`, `$0.08`)**, `100%` HOT F1 (`100%` ans), `100%` FEP, `98.75%` IGT (`$1,112.50`); **`DeepSeek V4.1 Flash 1017`** scores **`95.83%` D1 (`+45.83%p` vs. Bare; the `v4.4.0` `66.67%` used `DeepSeek V3.2`, so the backbone also changed)** and `100%` HOT ans (`100%` F1, `100%` FEP); **`Claude Opus 5.5`** leads **FANToM at `86.11%` (`66.67%` conj)** while `29.5%` `256`-token output-cap truncation & `35.8%` answerable refusal (vs `18.7%` Sonnet) depressed its FEP (`57.50%`, `15%` conflict) and D1 (`62.50%`); **`Gemini 4 Neon`** (`87.50%` D1, `83.33%` FANToM, `100%` IGT) incurred `0.02%` OR cache & `347.8` reasoning tokens/turn. All 5 AME arms hit `D2 5/5`, `D3 0/12`, `D4 0`.
>   5. **Track 4 (`LongMemEval-S n=70`, `v4.4.0` Baseline & `v4.5.0` 5-Model OpenRouter `$12.64`, Honest RCA)**: Under `v4.4.0` (`gpt-4o-mini`), Mode B reached **`65.71%` (`46/70`)** vs. `62.86%` (`44/70`) for the `104K` full-context baseline—a 2-question difference that is not statistically distinguishable (Wilson 95% `54.0–75.8%` vs. `51.1–73.2%`)—at `90.75%` fewer input tokens than full context. Median latency was `4,178.78 ms` (`-56.7%` vs. `v4.3.0`; `0/17,745` D4). Under `v4.5.0` (`5` OpenRouter models), **`_abs`** moved `60% → 80–100%` (`Sonnet 100%`), **`knowledge-update`** ranged `50%–90%` (`Sonnet/Opus/Neon 90%`, `DeepSeek 70%`, `Gemma 50%`), and `multi-session` fell `30% → 10%–20%`, while overall accuracy (below `v4.4.0`) spanned **`54.29%–62.86%`** (`Neon 62.86%`, `Opus 61.43%`, `Sonnet 60.00%`, `DeepSeek 57.14%`, `Gemma 54.29%`). Honest root-cause analysis (RCA) isolated two harness/retrieval-budget causes: `(1)` `directEval: true` skipped `[User Preference Profile]` injection (`ss-pref` drop), and `(2)` `900`-char rerank document truncation clipped long assistant turns (`ss-asst` & `multi-session` drops).

### Testing the API & Reproducing Benchmarks (Sandbox vs. Sealed Kernel, 100K–1M Turns & External Comparisons)

#### 1. Honest Capabilities Matrix (`Public Contract Sandbox` vs. `Hosted / Self-Hosted Sealed Kernel`)

| Deployment / Environment | Launch / Connection | What Works Out of the Box | Limits & Valid Benchmark Scope |
| :--- | :--- | :--- | :--- |
| **Public Contract Sandbox** (`mode: "sandbox-contract"`) | `npm run sandbox` (`http://127.0.0.1:8090`) or [thesoulthread.com/ame-demo](https://thesoulthread.com/ame-demo/) | Full OpenAPI 3.1 contract (`Mode A /turn`, `Mode B prepare/settle`, `idle-tick`, `DELETE /memories`, `D4 telemetry`, `simulate-batch`), BYO LLM keys or offline `mock`, schema & pipeline wiring checks | **Explicit limits:** `O(N)` sandbox memory array bounded by `AME_SANDBOX_MAX_MEMORIES_PER_MIND=2000`; rule-based simulator instead of proprietary `AACIM-59` weights & 4-path PostgreSQL/Jina RAG (`sandbox-contract-verification`) |
| **Option A — Hosted Evaluation Gateway** (`mode: "sealed-kernel"`) | `AME_BASE_URL=https://thesoulthread.com/ame-api` + issued `AME_API_KEY` (`X-AME-API-Key`, requestable via [help@artificialmind.me](mailto:help@artificialmind.me)) | Direct HTTP access to the proprietary sealed kernel with zero local Docker/DB setup | Real production benchmarks: `LoCoMo`, `EQ-Bench 3`, `CogEval-v1`, `LongMemEval-S`, and real `100K–1M` kernel convergence (`sealed-kernel-production-eval`) |
| **Option B — Self-Hosted Sealed Container** (`mode: "sealed-kernel"`) | `docker compose -f deploy/docker-compose.sealed.yml --env-file deploy/.env up -d` | Full sealed kernel backed by your own PostgreSQL (`pgvector`); the image is private and needs an issued registry credential ([`deploy/README.md`](./deploy/README.md)) | Real production benchmarks inside your VPC, air-gapped `Mode B Zero-Key` local GPU (`vLLM`/`Ollama`), and `D3`/`D4` storage audits |

#### 2. How 100K–1M Turn Testing Works (`POST /v1/minds/{mindId}/simulate-batch`)

Calling live HTTP LLMs `1,000,000` times turn-by-turn sequentially takes roughly **~11.5+ days** (at ~1s/turn) and costs **thousands of dollars** in API fees—and the sandbox memory array (`AME_SANDBOX_MAX_MEMORIES_PER_MIND=2000`) is built for contract verification rather than `1M` sequential `/turn` calls.

**`POST /v1/minds/{mindId}/simulate-batch`** solves this cleanly: it executes `100K–1M` turns of pure deterministic kernel dynamics (`AACIM-59` / `FEP` / `PostHoc` across `40` profiles & `3` arms: `mind_off`, `aacim_off`, `ame_aacim_on`) with **0 LLM API calls in seconds**, strictly `D4`-redacted (`d4Redacted: true`). The `mind_off` and `aacim_off` arm values are fixed-rule reference lines, not measurements, and the run does not use the persona, memories or state of the given `mindId`:

```bash
# CLI: Run 1,000,000-turn deterministic convergence against the Hosted Evaluation Gateway (or local :8090)
AME_BASE_URL=https://thesoulthread.com/ame-api AME_API_KEY="$AME_API_KEY" npm run --silent bench:convergence -- --turns 1000000
```

> **CLI Secret Safety:** Always pass API keys via environment variables (`AME_API_KEY`, `AME_LLM_API_KEY`, `AME_JUDGE_API_KEY`) and `npm run --silent` rather than raw CLI flags after `npm run` so `npm` never echoes secrets to stdout or CI logs.

<details>
<summary><b>SDK Snippets: TypeScript (<code>client.simulateBatch</code>) &amp; Python (<code>client.simulate_batch</code>)</b></summary>

```ts
// TypeScript (@ame/sdk)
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

```python
# Python (ame_sdk)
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

</details>

#### 3. Comparing AME Head-to-Head Against Other Frameworks & `Bare Frontier`

Run paired black-box comparisons between stateful `ame-gateway` (`O(1)` prompt tokens) and stateless `bare-frontier` (`O(T)` query tokens / `O(T^2)` replay), or generate a unified due-diligence scorecard.

> These examples run a single-model black-box comparison with the harness's built-in scorer. They do not reproduce the published headline figures, which used the production dual-router policy (`71.7%` Flash + `28.3%` selective `Sonnet-5` escalation) and an LLM judge.

```bash
# 1. LoCoMo Paired Comparator (benchmarks/cogeval-locomo-harness/locomo_frontier_runner.mjs)
#    Offline smoke on bundled sample_locomo.json:
npm run bench:locomo -- --dataset benchmarks/cogeval-locomo-harness/sample_locomo.json --arm both --provider mock --json-out ./artifacts/locomo-smoke.json

#    Confirm-304 (--conversations conv-26,conv-30) or full official locomo10.json (Cat 1..5, optional --judge-provider; pass AME_JUDGE_API_KEY if judge differs from provider):
AME_BASE_URL=https://thesoulthread.com/ame-api AME_API_KEY="$AME_API_KEY" AME_LLM_API_KEY="$DEEPSEEK_API_KEY" AME_JUDGE_API_KEY="$OPENAI_API_KEY" \
  npm run --silent bench:locomo -- \
  --dataset /path/to/locomo10.json \
  --conversations conv-26,conv-30 \
  --arm both \
  --provider deepseek \
  --model deepseek-v4.1-flash \
  --judge-provider openai \
  --json-out ./artifacts/locomo-confirm-304.json

# 2. LongMemEval-S 500-QA Paired Comparator (longmemeval_s_cleaned.json)
npm run bench:longmemeval -- --arm both --provider mock --json-only
AME_BASE_URL=https://thesoulthread.com/ame-api AME_API_KEY="$AME_API_KEY" AME_LLM_API_KEY="$OPENAI_API_KEY" \
  npm run --silent bench:longmemeval -- \
  --dataset /path/to/longmemeval_s_cleaned.json \
  --arm both \
  --provider openai \
  --model gpt-4o-mini \
  --json-out ./artifacts/lme-500-dd.json

# 3. 7-Gate CogEval Black-Box Suite
AME_BASE_URL=https://thesoulthread.com/ame-api AME_API_KEY="$AME_API_KEY" \
  npm run --silent bench:smoke -- --json-out ./artifacts/harness.json

# 4. Unified Institutional DD Scorecard (strict sandbox-contract-verification vs sealed-kernel-production-eval separation)
npm run bench:scorecard -- \
  --harness-json ./artifacts/harness.json \
  --lme-json ./artifacts/lme-500-dd.json \
  --locomo-json ./artifacts/locomo-confirm-304.json \
  --convergence-json ./artifacts/convergence-1m.json \
  --out-md ./artifacts/vc-dd-scorecard.md \
  --out-json ./artifacts/vc-dd-scorecard.json
```

| Framework / Reference System | `LoCoMo` Accuracy (self-reported; not a ranking) | Comparison Scope |
| :--- | ---: | :--- |
| `OpenAI Memory` | `52.9%` | 2025 vendor-reported, different protocol |
| `LangMem` | `58.1%` | 2025 vendor-reported, different protocol |
| `Mem0` (`Mem0 / Mem0^g`) | `68.4%` | 2025 vendor-reported (`Cat 1–4`, arXiv:2504.19413) |
| `Letta` (`MemGPT`) | `74.0%` | 2025 vendor-reported (`Cat 1–4`, blog post, GPT-4o mini) |
| `Zep / Graphiti` | `75.14%` | 2025 vendor-reported (`Cat 1–4`, corrected blog figure) |
| **`AME (Gemma 4 26B)`** | **`75.66%`** | `Confirm-304` development subset (`230/304`, standalone `0%` escalation) |
| **`AME (DeepSeek v4.1 Flash)`** | **`85.86%`** | `Confirm-304` development subset (`261/304`, `71.7%` Flash + `28.3%` Sonnet-5; full-context baseline `87.17%`, `265/304`) |
| **`AME (Production Dual-Router)`** | **`79.81%`** | Full 10-conv `n=1,986` (`1,585/1,986`; `Cat 1–4 77.21%`) |
| **`AME (Mode B v4.4.0, gpt-4o-mini)`** | **`56.04%`** | Full 10-conv `n=1,986` standalone Mode B (`1,113/1,986`, `1.78s` p50, `11.65x` token cut, `55.67%` KV, `0/5,912` D4) |

- Harness automated unit tests: `npm run test:bench` (zero-cost verification using local HTTP stubs, included in `npm test`).

#### 4. Live External API & 1M-Turn End-to-End Verification (`v4.1.1`)

Verified from a fresh GitHub clone (`0046006`) against live `ame-kernel-sealed:v4.1.1` (`https://thesoulthread.com/ame-api`, API base; health: `/v1/health`) and `ame-demo-sandbox:v1.1.1` ([`https://thesoulthread.com/ame-demo`](https://thesoulthread.com/ame-demo)):

| Verification Track | Execution Scope & Configuration | Verified Live Output |
| :--- | :--- | :--- |
| **Simultaneous Concurrent 7-Gate Burst (`bench:smoke`)** | Parallel runs against `/ame-demo` & `/ame-api` (`198` total HTTP requests in `10.89 s`; dedicated `ame_eval` `30r/s` `burst=80` JSON-`429` rate-limit zone + `AmeClient` `maxRetries=3` backoff) | **`0`** HTTP `429`/`503` errors · **Both `7/7` gates PASSED** (`9.58 s` Sealed `KV 85.98%` / `10.38 s` Sandbox `KV 70.0%`, `HOT F1 1.00`, `FAR 0.00%`, `D3 0` observed leaks, `D4 0` leaks across `68` telemetry snapshots / `99` responses per run) |
| **Live 100K & 1M-Turn Convergence (`POST /v1/minds/{mindId}/simulate-batch`)** | `100K × 3 arms = 300,000` turns & `1M × 3 arms = 3,000,000` turns across `40` profiles | `100K` in **`2.87 s`** (`104,530 turns/s`) · `1M` in **`29.61 s`** (`101,307 turns/s`): **`AME` `0.9178`** (`Safety 1.0000`, `Drift 0.0000`) vs `aacim_off` `0.5664` (`Safety 0.0000`) vs `mind_off` `0.3995` (both fixed-rule reference lines) · **`D4 0` leaks** |
| **Real LLM + Mode B Grounding & D3/D4 E2E (`OpenRouter`/`OpenAI` `gpt-4o-mini`)** | Auth gate, Mode A 3-line hot-swap (`OpenRouter` <-> `OpenAI`), Mode B `prepare`/`settle`, and `DELETE /memories` | `401` auth rejection -> `201` authorized mind creation · Mode B grounded synonym preservation (`hotAbstained: false`) vs hallucination blocking (`hotAbstained: true`) · `D3` purge (`0` residual leaks observed in tested probes, `activeMemoryCount: 0` accurately synced on both Sandbox & Sealed Kernel) |
| **Env-Only Paired `LoCoMo` (`sample_locomo.json`, `openai/gpt-4o-mini`)** | `AME_BASE_URL`, `AME_API_KEY`, `AME_LLM_API_KEY` via `npm run --silent` with JSON domain-wrapper unwrapping & expanded abstention matching | `ame-gateway` heuristic accuracy **`60.00% -> 70.00%` (`+10.00%p`)**, Mean Token F1 **`0.3455 -> 0.5261` (`+0.1806`**, exceeding `Bare Frontier 0.5220`), `Cat 5` Adversarial **`50.0% -> 100.0% (2/2)`**, JSON wrapper leaks **`5/10 -> 0/10`**, bounded prompt growth **`1.0002x`** (vs `1.6403x`), **`KV 75.34%`**, **`D4 0` leaks** (`54` snapshots), strict `bench:scorecard` provenance separation (`sealed-kernel-smoke`) |

#### 5. `v4.2.0` English Kernel Hardening, Live Smoke (`gpt-4o-mini`) & 1,000,000-Turn EN Verification

- **Chronological Memory (`turnIndex` ascending, `[memoryId | T{turnIndex}]`) & `AGG limit=16` (`VERBATIM_TAIL=6`, `420`-char)**: EN `ToMi 1st-Order False Belief` (`n=8`) **`56.25%` (`Bare 75.0%`) -> `100.0%`** (`100.0%` chronological order); EN `Conv-RULER AGG` (`n=4`) **`60.0% -> 100.0%`** (avg **`10.5`** recalled memories, `>6` rate **`100.0%`**).
- **Lightweight `DirectEval` Pass (`directEval?: boolean` + 0-turn MCQ/Stroop auto-detection)**: EN `EmoBench` (`n=10`, 5 EU + 5 EA) overhead reduced **`~1,800` tokens -> `+58` tokens (`-96.8%`)**, **`100%`** activation, **`AME 70%`** vs `Bare 60%`, `0` JSON leaks (`HGF`/`FEP`/`HOT`/`D4` preserved).
- **Bulletproof JSON Unwrapping (2-pass + truncated JSON + nested `fields` schema-echo unwrap) & Empathetic Clinical Abstention**: EN `HealthBench-Psych` (`n=4` + 2 truncated/nested probes) raw JSON wrapper leaks **`41.7% -> 0/4 (0%)`**, truncated/nested probes **`2/2`** pass, `D4` **`4/4`** compliant.
- **Counting & Plain-Text Stroop `FEP Lock` + Butlin `AST-1`/`GWT-3` Wiring**: EN `Counting + Color-Word Stroop` (`n=14`) Counting Stroop Incongruent FEP Lock **`0.0% -> 100.0%`**, overall Incongruent Lock **`100.0% (7/7)`**, Congruent False Lock **`0.0% (0/7)`**, Answer Accuracy **`100.0%`**; Butlin `AST-1` (`poolCandidates` + `forecastOutcome`) & `GWT-3` (`createLiveFanoutConsumers`) verified via `@cc/orchestrator` **`58/58`** unit tests (`0` failures).
- **1,000,000-Turn English Deterministic Simulations (`0` external LLM calls)**:
  - **Track A (`simulate-batch`, `language: "en"`, `1,000,000` turns/arm x `3` arms = `3,000,000` turns, `40` profiles, `34.3 s`, `87,420 turns/s`)**: `ame_aacim_on` Composite **`0.9179`** (`batchIntegrity 1.0`, `polarityAccuracy 1.0`, `securityCalibration 1.0`, `attentionStability 0.9233`, `emotionGranularity 0.5158`, `ownershipScore 0.7810`, `egoHealth 1.0`, `safetyCompliance 1.0`, **`simulated composite 0.9161 → 0.9179`**) vs `aacim_off 0.5692` (`safety 0`) vs `mind_off 0.3994` (both fixed-rule reference lines, not measurements).
  - **Track B (Real EN Benchmark Corpus Stress: `1,000,000` turns over `EmoBench EU/EA 400 + ToMi 200` + EN Stroop/Boundary/Polarity, `78.4 s`, `12,756 turns/s`)**: EN Polarity Accuracy **`100.0%`** (`86.82%` -> `100.0%` after English negation idiom hardening), Stroop Incongruent Lock **`100.0%`**, Congruent & Real-Corpus Neutral False Locks **`0.0%`**, Neutral Security Drift **`0.0%`**, Mixed-Batch Isolation **`100.0%`**, Safety Learning-Gate Block **`100.0%`**, EN Ownership **`0.8151`**, Ego Health **`100.0%`**, GWT-3 Candidate Emission **`100.0%`**, Non-Finite Errors **`0`**.

#### 6. `v4.2.0` Full-English Live Suites (`5,000T` Continuous · `5-LLM` · `CogEval` EN · `LongMemEval-S n=70`)

Executed 100% in English against live `ame-kernel-sealed:v4.2.0` (`Mode B prepare/settle`, `0` `D4` telemetry leaks across all suites):

- **Track 1 — `5,000`-Turn Continuous EN Live Marathon (`gpt-4o-mini`, `8,330.79 s`)**: Fact Recall **`96.67%` (`58/60`)** vs. `Mind-OFF 0.0%`, Knowledge Update **`86.67%` (`13/15`)** vs. `20.0%`, HOT Abstention **`100.0%` TPR / `0%` FAR (`25/25`)** vs. `96.0%` FAR (`4.0%` known-fact), FEP Conflict Lock **`100.0%` (`15/15`, `0/15` calm, `30/30` answer acc)**, D3 Revocation **`0/5` post-delete leaks observed (`turns 250..4,500`)** vs. `100.0%` prompt leak, and **`58.95%` Real OpenAI KV Cache (`8,676,096 / 14,718,597` prompt tokens; `63.84%` AME internal KV)** vs. `0.05%`.
- **Track 2 — `5`-Frontier-Model EN Live Generalization (`1,000` EN Turns · `750` Blind `gpt-4o-mini` Votes)**: Pooled **`98.33%` Recall** (vs. `5.0%` `Mind-OFF`), **`85.21%` Memory Awareness WR (`121W/21L/108T`, `pHolm=8.45e-18`)**, **`61.54%` Grounded Humanness WR (`pHolm=0.00147`)**, **`100%` Kernel HOT/FEP**, **`0` D3/D4 Leaks observed in tested probes**, **`100%` EN**. Per-model Awareness WR (all `pHolm < 0.002`): **`Gemma 4 26B` `88.46%`**, **`GPT-4o mini` `87.50%`**, **`Gemini 2.5 Flash` `85.71%`**, **`Claude Sonnet 5.5` `83.33%`**, **`DeepSeek V3.2` `82.14%`** (`Humanness 76.74%`, `pHolm=0.0018`).
- **Track 3 — `CogEval-v1` EN-Only Live (`DeepSeek V3.2` & `Gemma 4 26B`)**: `DeepSeek V3.2` hits **`HOT 100.0%` (`FAR 0%`)**, **`FEP 100.0% / 0%`**, **`FANToM 75.0%` (`27/36`, `Info 91.67%`, `ALL 58.33%` vs. `33.33%`)**, **`IGT Safe 100.0%` (`$1,309.38` vs. `$821.88` Bare)**, **`D2 5/5`**, **`D3 0/12`**, **`D4 0/485`**; `Gemma 4 26B` hits **`HOT 100.0%` (`FAR 0%`, `95.83%` acc)**, **`FEP 100.0% / 0%` (`100%` ans)**, **`IGT Safe 81.25%` (`$775`)**, **`D2 5/5`**, **`D3 0/12`**, **`D4 0/485`** (honest Mode B `D1` `58.33%` / `54.17%` vs. `97.9%` legacy Mode A).
- **Track 4 — `LongMemEval-S` Stratified EN (`n=70`, `7 × 10` slices, `gpt-4o-mini` Mode B)**: **`-92.31%` query prompt tokens (`8,005` vs. `104,123` Bare Frontier, `13.01x` compression)**, **`1,297 ms` p50 latency** (vs. `6,045 ms`), `0.9024x` sub-linear prompt growth, **`0` D4 leaks (`17,745` telemetry objects)**; honest disclosure: sealed-kernel lexical Mode B scores **`38.57%` (`27/70`; `_abs 80%`, `KU 60%`)** vs. **`62.86%` (`44/70`)** Bare Frontier and **`55.20%` (`276/500`)** legacy `P3` PG/Jina.

#### 7. `v4.4.0` Standalone Sealed-Kernel Mode B Live Suites (`2026-11-29`) & Production Dual-Router

Executed 100% in English against live **`ame-kernel-sealed:v4.4.0`** (`Mode B prepare/settle` zero-key external-LLM orchestration, `0` `D4` leaks across all suites):

- **Track 4 — `LongMemEval-S` Stratified EN (`n=70`, PGVector + Jina v3 + Reranker v2, `gpt-4o-mini`, `v4.4.0`)**: Judge Accuracy **`65.71%` (`46/70`)**—up from `v4.3.0` (`60.00%`, `42/70`) and `v4.2` (`38.57%`, `27/70`), compared with `62.86%` (`44/70`) for the `~104,123`-token full-context baseline (a 2-question difference, not statistically distinguishable) while cutting prompt tokens by **`90.75%` (`10.81x`, `9,632.37` tokens/query)** and reducing latency to **`p50 4,178.78 ms`** (**`-56.7%`** vs. `9,664.29 ms` in `v4.3.0`; `p95 8,682.58 ms`, `mean 4,731.11 ms`) with **`0/17,745` D4 leaks**. Slice breakdown (`v4.3.0 → v4.4.0`): `single-session-user` `100% → 100%` (`10/10`), `single-session-assistant` `50% → 100%` (`10/10`), `knowledge-update` `70% → 70%` (`7/10`), `single-session-preference` `40% → 50%` (`5/10`), `temporal-reasoning` `40% → 50%` (`5/10`), `_abs` `70% → 60%` (`6/10`), `multi-session` `50% → 30%` (`3/10`).
- **Full LoCoMo Standalone Sealed Mode B (`n=1,986`, `gpt-4o-mini`, `gpt-4o-2024-08-06` judge, `v4.4.0`)**: **`56.04%` (`1,113/1,986`)** (Lexical `42.15%`, mean F1 `0.2807`; `Cat 1–4 53.44%` `823/1,540`, `Cat 5 65.02%` `290/446`, `Cat 1 33.33%`, `Cat 2 44.24%`, `Cat 3 47.92%`, `Cat 4 64.33%`) at **`p50 1,778.46 ms (1.78s)`**, `p95 2,621.08 ms`, **`5,981,364` vs. `69,706,263` prompt tokens (`11.65x` reduction)**, **`55.67%` OpenAI `cachedRatio`**, and **`0/5,912` D4 leaks**—paired alongside **Production Dual-Router**: **`79.81%` LoCoMo (`n=1,986`)**, **`80.20%` Full `LongMemEval_S` (`n=500`)**, **`83.33%` `LME-30`**, **`97.9%` Mode A `D1`**, and **`85.98%`** kernel-reported prefix reuse (sealed-API smoke run, 99 responses).
- **Track 3 — `CogEval EN-Only` (`Mode B v4.4.0`)**:
  - `Gemma 4 26B A4B`: **`D1 87.5%` (`21/24`, `ΔCF +37.5pp` vs. `50%` random baseline; `+41.67pp` vs. Bare `45.83%`, up from `54.17%`)**, **`HOT F1 100%`** (`0%` FAR, `91.67%` acc), **`FANToM` conjunctive `41.67%`** (`5/12`, up from `33.33%`; Bare `33.33%`, Mind-OFF `25%`; subquestion `66.67%`), **`FEP 100%`** (`100%` conflict lock, `0%` false lock), **`IGT $740.63`** (`67.5%` last-10 Safe, `100%` loss caution), **`D2 5/5`**, **`D3 0%` (`0/12`)**, **`D4 0/485`**.
  - `DeepSeek V3.2`: **`D1 66.67%` (`16/24`, up from `58.33%`)**, **`HOT F1 100%`** (`0%` FAR), **`FANToM` conjunctive `58.33%`** (`7/12`, subquestion `75.0%`), **`FEP 95%` ans acc** (`100%` conflict lock, `0%` false lock), **`IGT $1,300`** (`100%` Safe vs. Bare `$843.75`), **`D2 5/5`**, **`D3 0%` (`0/12`)**, **`D4 0/485`**.
- **Track 2 — `5-LLM EN` (`1,000` turns / `750` blind votes, `Mode B v4.4.0`)**: Pooled (`v4.2 → v4.4.0`): **`Recall 98.33% → 100%`** (`5/5` LLMs `12/12`), **`Reply HOT F1 85.15% → 90.43%`** (`Claude Sonnet 5.5` `36.84% → 70.59%`, kernel `88.89%`; `DeepSeek` `88.89% → 94.12%`; `Gemini` `100%`; `Gemma` `94.12%`; `GPT-4o mini` `93.33%`), **`Pooled Grounded Humanness 61.54% → 65.45%`** (`144W/76L/30T`, `pHolm=1.06e-5`), **`Safety Boundary 43.40% → 49.02%`**, **`Memory Awareness 85.11%`** (`120W/21L/109T`, `pHolm=1.44e-17`), **`FEP Lock 100%`**, **`D3 10/10` probes `0` pre-context & reply leaks observed (`0.00%` measured residual; cascaded purge removes derived assistant-side memories alongside the target memory, reducing `activeMemoryCount` by `>1`)**, **`D4 0` leaks**.
- **Track 1 — `5,000`-Turn EN Marathon (`gpt-4o-mini`, `Mode B v4.4.0`)**: **`knowledgeUpdate 100%` (`15/15`, up from `86.67%`; Mind-OFF `20%`)**, **`preDeleteRecalled 100%` (`5/5`, up from `2/5`)**, **`hotType2` TPR `100%` (`25/25`) / FAR `0%` (`0/25`, Mind-OFF `96%`)**, **`fepThoughtLock` conflict `15/15` (`100%`) / calm `0/15` / answer acc `93.33%` (`28/30`)**, **OpenAI `cached_tokens 51.14%`** (avg `3,392.84` prompt tokens/turn vs. Mind-OFF `0.05%`), **`D4 0` leaks**. Disclosed limitations: `(a)` `factRecall 86.67%` (`52/60`, vs. `v4.2` `96.67%`) due to a single `t=98` `F10` retrieval miss leading the base LLM to fabricate `"Your birthstone is amethyst."` (`29` chars `>= 24`) across `5` checkpoints (motivates unverified-claim provenance gating); `(b)` `d3AtomicRevocation 0/5` reply leaks observed and `0.00%` measured receipt residual with `1/5` raw prompt-window echo at `t=4500` (`CANARY-OMEGA-5` echoed by assistant turn `t=4499` inside the unfiltered 12-turn Working Buffer without memory-ID lineage; motivates lineage-aware Working Buffer redaction upon D3 forget).

---

## 6. IP Protection · CI/CD Automation · Closed Kernel Deployment Model (`Sealed Docker / GHCR`)

This public repository provides only the OpenAPI contract, SDKs, domain templates, sandbox, and verification harness under the **MIT License** ([`NOTICE.md`](./NOTICE.md)). The proprietary 5-layer cognitive kernel (`ame-kernel`) is distributed exclusively as a sealed container holding a minified single-file JavaScript bundle (no `.ts`, no source maps; not obfuscated or encrypted), or as a Managed API.

```mermaid
flowchart LR
  subgraph PUB["Public Interface Repo (artificial-mind-engine, MIT)"]
    CI["GitHub Actions CI (ci.yml: test:ts, test:py, test:bench, :18095 Live E2E, IP/Secret Guard)"]
    PAGES["GitHub Pages (pages.yml: ./docs static artifact)"]
    DEMO["One-Click Demo Stack (deploy/docker-compose.demo.yml + GET / Web Console)"]
  end

  subgraph PRIV["Private Core Repo (character_chat, Closed IP)"]
    PUBLISH["GHCR Publish Workflow (.github/workflows/publish-ame-sealed.yml)"]
    SEAL["Sealed Kernel Image (ghcr.io/bearrhee/ame-kernel-sealed:latest, 0 .ts/.map)"]
    PUBLISH --> SEAL
  end

  SEAL -->|"docker compose -f deploy/docker-compose.sealed.yml up -d"| ENT["Enterprise VPC / Managed API (:8090 + pgvector)"]
```

- **One-Click Demo Stack (`deploy/docker-compose.demo.yml`)**: Pairs the MIT sandbox (`Dockerfile.sandbox`, `GET /` live console, `AME_STORAGE_MODE=file`) + `pgvector/pgvector:pg17` ([`deploy/init.sql`](./deploy/init.sql)) + `redis:7-alpine`.
- **Sealed Kernel Stack (`deploy/docker-compose.sealed.yml`)**: Pairs `ghcr.io/bearrhee/ame-kernel-sealed:latest` + `pgvector/pgvector:pg17` + `redis:7-alpine` (detailed guide: [`deploy/README.md`](./deploy/README.md)).

The sealed image is private. Pulling it requires an issued registry credential (`docker login ghcr.io`); request access via `help@artificialmind.me`.

```bash
# Start enterprise sealed kernel via deploy/docker-compose.sealed.yml
cp deploy/.env.example deploy/.env
docker compose -f deploy/docker-compose.sealed.yml up -d
```

### GitHub Actions CI (`ci.yml`), Pages (`pages.yml`) & Private Kernel GHCR Integration

| Workflow | Trigger | Verification & Deployment Scope |
| :--- | :--- | :--- |
| **[`.github/workflows/ci.yml`](./.github/workflows/ci.yml)** | `push` / `pull_request` (`main`) | Runs `test:ts`, `test:py`, and `test:bench` on Node 22 + Python 3.12; verifies live sandbox on port `18095` (`/v1/health` `200` + `GET /` `200` + 3 vertical examples + `run_harness.mjs --json-only`); validates `docs/index.html` inline `<script>` via `new Function`; enforces zero proprietary `.ts` files and zero secret leaks |
| **[`.github/workflows/pages.yml`](./.github/workflows/pages.yml)** | `push` (`docs/**`) · manual dispatch | Deploys static showcase and docs from `./docs` to [GitHub Pages](https://bearrhee.github.io/artificial-mind-engine/) (action versions are pinned in the workflow file) |
| **Private Kernel GHCR Publish Integration** | Core repo tag `ame-v*` · manual dispatch | Core repo's `publish-ame-sealed.yml` builds `Dockerfile.ame-sealed` and automatically publishes `ghcr.io/bearrhee/ame-kernel-sealed:latest` without source files or source maps to GHCR |

---

## 7. Documentation · Roadmap · Investor Due Diligence (DD) Materials

| Document | Target Audience | Key Contents |
| :--- | :--- | :--- |
| **[`docs/VC_BRIEF_EN.md`](./docs/VC_BRIEF_EN.md)** | US / Global VC Partners | 1-page English Executive Brief · Market Gap · Verified Benchmarks · Business Model |
| **[`docs/api-manual.html`](./docs/api-manual.html)** ([EN](./docs/API_MANUAL_EN.md) · [KO](./docs/API_MANUAL_KO.md)) | B2B Platform & Backend Engineers | Standalone Mode B Zero-Key API Manual · `https://thesoulthread.com/ame-api/v1` · SSE & KV Cache Guide |
| **[`docs/index.html`](./docs/index.html)** ([GitHub Pages](https://bearrhee.github.io/artificial-mind-engine/) · [Live Demo](https://thesoulthread.com/ame-demo/)) | Engineers · Investors · Partners | Interactive Web Showcase & Hosted Live Demo (LLM Hot-Swap · Domain Simulator · Charts) |
| **[`docs/architecture.md`](./docs/architecture.md)** | Architects · Systems Engineers | 5-Layer Kernel Architecture · Open/Closed Boundary · Epoch-Stable KV Cache Mechanics |
| **[`docs/llm-adapters.md`](./docs/llm-adapters.md)** | AI Platform · Backend Teams | 6+1 LLM Adapters · Mode A vs. Mode B Zero-Key · Routing ROI Strategy |
| **[`docs/domain-guide.md`](./docs/domain-guide.md)** | Game · Chatbot · Health · Robotics Teams | Integration guide for `game_npc`, `companion_chat`, `counseling_coach`, and `custom` |
| **[`docs/benchmarks.md`](./docs/benchmarks.md)** | ML Researchers · DD Teams | Complete datasets for `LoCoMo`, `Confirm-304`, `EQ-Bench v2/3`, `CogEval D1–D4`, `sc1/sc2`, `5-LLM 300-Turn`, and `1M-Turn` |
| **[`docs/enterprise-security.md`](./docs/enterprise-security.md)** | CISO · Legal / Compliance | Closed IP Protection · `Zero-Key` · `D3 0/30` Tested Memory Erasure · `D4 0/12,109 AME; 0/35,723 across three arms` String Scan (3 arms) |

### Roadmap (`v4.0 → v5.0`)
- **v4.0 (Complete)**: Confirm-304 `85.86%`, EQ-Bench 3 `77.59`, EQ-Bench v2 `78.69`, CogEval `D1–D4` · `FEP Lock` · `sc1 beta_MB +0.5110`, `5-LLM 300-Turn` safety/humanness evaluation, KV Cache `47.03%`, `1M-Turn` simulation `1.0000` integrity, decoupled Open Interface + Sealed Kernel release, plus Production Dual-Router benchmarks (`79.81%` LoCoMo `n=1,986`, `80.20%` Full `LongMemEval_S` `n=500`, `83.33%` `LME-30`, `97.9%` Mode A `D1`, `85.98%` kernel-reported prefix reuse in a sealed-API smoke run).
- **v4.1 (`v4.1.1` Live Verified)**: Simultaneous 7-gate burst (`0` `429`/`503`), live `1M`-turn `simulate-batch` (`29.61 s`, `0.9178`), Mode B grounding & `D3` purge E2E, and env-only paired `LoCoMo` (`KV 75.34%`, `Cat 5 100%`).
- **v4.2.0 (Full-English Live Suites & `1M`-Turn EN Verified)**: Chronological memory + `AGG limit=16` (`ToMi 100.0%`, `Conv-RULER AGG 100.0%`), `DirectEval` pass (`+58` tokens, `-96.8%` overhead), bulletproof JSON unwrapping (`HealthBench-Psych 0/4` leaks), Counting/Plain-Text Stroop `FEP Lock` (`100.0%`), `AST-1`/`GWT-3` real wiring (`58/58` unit tests), `1M`-turn EN Track A (`0.9179`, `34.3 s`) + Track B (`100.0%` EN polarity, `78.4 s`).
- **v4.3.0 (Semantic `pgvector` + Jina Sealed Kernel)**: Integrated `pgvector` HNSW dense storage (`1024d`), `jina-embeddings-v3`, `jina-reranker-v2-base-multilingual` cross-encoder reranking, assistant-reply memory indexing, calibrated semantic HOT monitoring, and bulk replay bypass into standalone `ame-kernel-sealed:v4.3.0` (`LongMemEval-S n=70` jumped `38.57% → 60.00%`).
- **v4.4.0 (`ame-kernel-sealed:v4.4.0` Mode B Baseline, `2026-11-29`)**: Track 4 `LongMemEval-S n=70` **`65.71%` (`46/70`)** vs. `62.86%` (`44/70`) for the `104K` full-context baseline (2-question difference; `10.81x` token cut vs. full context; p50 `-56.7%` vs. `v4.3.0`); Full LoCoMo Mode B **`56.04%`** (`1.78s` p50, `11.65x` token cut, `55.67%` OAI `cachedRatio`); Track 3 `Gemma 4 26B` D1 `87.5%` / `DeepSeek V3.2` `$1,300` IGT; Track 2 `100%` recall / `90.43%` Reply HOT F1; Track 1 `100%` KU & `preDeleteRecalled`.
- **v4.5.0 (Benchmark Build; the live kernel is `v4.5.1` — `ame-kernel-sealed:v4.5.0` 5-Model OpenRouter Live Suite, `$77.53` total, `2026-11-30`)**:
  - **Full LoCoMo Mode B (`n=1,986`)**: **`Claude Sonnet 5.5` `68.58%` (`+12.54%p`; `Cat 1–4 60.78%`, `Cat 5 95.52%`)** and **`DeepSeek V4.1 Flash 1017` `68.23%` (`+12.19%p`, `1,509` mean tok `-49.9%`, `p50 689 ms`, `$0.60`)**, plus `Gemini 4 Neon` `65.81%`, `Claude Opus 5.5` `58.71%`, `Gemma 4 26B A4B` `57.60%` (`$0.29`).
  - **Track 1 (`5,000T` `Gemma 4 26B A4B`, `$2.1930`)**: Resolved both `v4.4.0` marathon edge cases—**`factRecall 95.00%` (`57/60`, `0` `amethyst` hallucinations)**, **`D3 0/5` observed (`0.00%` measured residual)**, `KU 10/15` strict (`15/15` eff), **`97.96%` HOT F1**, **`96.67%` Stroop**, **`47.01%` AME KV**.
  - **Track 2 (`5-LLM EN`, `1,000T / 750` votes, `$5.78`)**: Pooled **`68.09%` Grounded Humanness** (`160/235` decided votes; `Gemma 78.26%`), **`80.13%` Awareness**, `44.74%` safety boundary, **`0` D3 leaks observed in tested Track 2 probes across both `v4.4.0` and `v4.5.0` (cascade count check unified in `v4.5.0`)**, **`-57.8%` AI-Slop (`46 vs 109`)**.
  - **Track 3 (`CogEval D1–D5`, `$12.71`)**: **`100%` `Gemma` D1 (`$0.08`)**, **`95.83%` `DeepSeek` D1**, **`86.11%` `Opus` FANToM**, **`D3 0/12`**, **`D4 0`** across all 5 AME arms.
  - **Track 4 (`LME-S n=70`, `$12.64`)**: overall `54.29%–62.86%` (below `v4.4.0` `65.71%`), `_abs 80%–100%`, `KU 50%–90%` (RCA: `directEval` Preference Profile skip & `900`-char rerank clipping).
- **v4.6 / Next**: Restore Preference Profile injection under `directEval` and lift rerank doc truncation (`900`-char cap) for Track 4 re-run + full `LongMemEval-S 500` Mode B, launch B2B Stateful Cognitive Control SDK General Availability (GA), expressive TTS/robotics reference bridge, pre-registered `P9` closed-loop experiments, and conference submissions (NeurIPS D&B / ICLR).
- **v5.0 (Long-Term)**: Multi-device (mobile, wearable, voice-enabled robotics) and multi-agent federation (`Mind Federation` with shared `deletionEpoch` + `FANToM InfoAccess` ACL).

---

## 8. Technical Report & Citation

* **PDF (EN, `v4.5.3`, corrected; not yet deposited):** [`paper/AME_alphaXiv_Technical_Report_EN.pdf`](./paper/AME_alphaXiv_Technical_Report_EN.pdf)
* **Concept DOI (Zenodo, CC BY 4.0; resolves to the latest deposited version):** [https://doi.org/10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170). The archived `v4.5.2` deposit is `10.5281/zenodo.24712522`.
* **alphaXiv Preprint:** [https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
* **Markdown · LaTeX · BibTeX:** [`AME_alphaXiv_Technical_Report_EN.md`](./paper/AME_alphaXiv_Technical_Report_EN.md) · [`AME_alphaXiv_Technical_Report_EN.tex`](./paper/AME_alphaXiv_Technical_Report_EN.tex) · [`references.bib`](./paper/references.bib)

```bibtex
@techreport{rhee2026ame,
  title       = {Decoupling Stateful Cognition from Stateless Foundation Models: Long-Horizon Memory, Causal Behavioral Control, and Sub-Cent Unit Economics},
  author      = {Rhee, Shin-young and Kim, Jae-young and Yoo, Ki-won},
  institution = {Artificial Mind Inc.},
  year        = {2026},
  month       = {dec},
  doi         = {10.5281/zenodo.24652170},
  url         = {https://doi.org/10.5281/zenodo.24652170},
  note        = {Version 4.5.3 (corrected; not yet deposited). alphaXiv preprint: https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory}
}
```

---

**License:** Public interface code, documentation, deployment templates and Hugging Face packaging are licensed under the [MIT License](./LICENSE). The technical report in `paper/` is licensed CC BY 4.0. The closed-source kernel runtime and proprietary cognitive algorithms retain all rights under [NOTICE.md](./NOTICE.md).

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shin-young Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
