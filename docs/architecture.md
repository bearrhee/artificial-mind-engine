# 5-Layer Stateful Cognitive OS Kernel Architecture

> **"An LLM is a swappable stateless CPU (Stateless Voice Cortex); Artificial Mind Engine (AME) is the proprietary stateful cognitive OS kernel responsible for persistence, adaptation, affective alignment, forgetting, and cache alignment."**

[![OpenAPI 3.1](https://img.shields.io/badge/Contract-OpenAPI%203.1-0f766e.svg)](../spec/openapi.yaml)
[![Open Interface](https://img.shields.io/badge/Interface-MIT-blue.svg)](../LICENSE)
[![Closed Kernel](https://img.shields.io/badge/Kernel-Sealed%20Proprietary-be123c.svg)](../NOTICE.md)

---

## 1. Core Architectural Philosophy: Open Interface · Closed Kernel

A language model can answer from the context supplied with a request, but the application still has to decide what carries over from yesterday. A game merchant may need the earlier terms of a deal; a coach may need to distinguish a current goal from a superseded one. AME gives the application a mind ID that outlives an individual model call.

AME does not compete to replace LLMs. Instead, it strictly separates the **Open Interface (MIT)** from the **Closed Kernel (Proprietary)**, allowing any stateless LLM to plug in like a swappable CPU while supporting state continuity and governance across **`game_npc`**, **`companion_chat`**, **`counseling_coach`**, **`personal_agent`**, **Voice-Enabled Robotics (`+ TTS`)**, **Edge/On-Device SLMs (`0.8B ~ 35B-A3B`)**, and **`custom`** enterprise applications (`OpenAPI v1.3.0`, 100% backward-compatible with `v1.1.0` and `v1.2.0`).

```mermaid
flowchart LR
  subgraph OPEN["Open Interface (MIT License - Public Repo)"]
    APP["Domain Apps — personal_agent · game_npc · companion_chat · counseling_coach · Voice-Enabled Robotics (+ TTS) · custom"]
    SDK["@ame/sdk & ame_sdk — TypeScript & Python"]
    ADP["Hot-Swap LLM Adapters — OpenAI · Anthropic · Gemini · DeepSeek · OpenRouter · vLLM"]
    SBX["Local Sandbox & Harness — Zero-Key Dev & Black-Box Eval"]
    APP --> SDK
    SDK --> ADP
    SDK --> SBX
  end

  subgraph GATE["OpenAPI 3.1 Contract Boundary v1.3.0 (X-AME-API-Key)"]
    API["/v1/presets · /v1/minds · /turn · /prepare · /settle · /idle-tick · /egress-check · /connectors/{id}/revoke · /memories · /telemetry"]
  end

  CLOSED["Sealed kernel / managed service (v4.8.0)"]

  SDK <-->|"Mode A Proxy or Mode B Zero-Key"| API
  API <--> CLOSED
```

> [!NOTE]
> The kernel is distributed as a sealed container image; its source is not part of this repository.

### 1.1 Architectural Boundary: Prompt Wrapper vs. Agent Harness vs. Mind OS Kernel

AME is neither a thin prompt wrapper nor a tool-calling agent harness (`LangGraph`, `OpenAI Agents SDK`, `Claude/Codex Harness`, `Google ADK`, `Llama Stack`). It operates as an orthogonal OS kernel layer beneath any agent harness and above any swappable LLM CPU.

![Wrapper, task harness and persistent mind](../paper/figures/en/fig6_wrapper_vs_harness.png)

| Dimension | 1. Prompt Wrapper (Thin Shell) | 2. Agent Harness (Task Runner) | 3. Artificial Mind Engine (AME · Mind OS Kernel) |
| :--- | :--- | :--- | :--- |
| **Core Question** | *"Generate a plausible next reply"* | *"How to act — finish this task"* | *"Who is acting — identity across months"* |
| **Time Horizon** | Single turn / short ephemeral chat | Task start → completion (session exits) | Weeks / months / years (including offline idle gaps) |
| **Nature of state** | Prompt text for the current request | Task history, tool outputs and optional persistent stores | Conversation identity, preferences and recall across sessions |
| **Changing the model** | Prompt behavior can change | Tool behavior needs testing | Reuse the same mind ID; reply quality still depends on the chosen model |
| **Hardware Analogy** | UI Skin | Job Scheduler / Robotic Arms & Legs | **OS Kernel** (`LLM = swappable stateless CPU`) |

**What the comparisons measured:** The Mode A D1 manipulation check uses fixed sentences paired with synthetic state descriptions: AME 141/144, Mind-OFF 71/144 and Bare 73/144. These are not measurements of every prompt wrapper. Full LoCoMo recall was 1,585/1,986 (79.81%); the separate full LongMemEval_S result was 401/500 (80.20%).

- **Tested probes:** After cleanup, the designated canary reappeared in 0/30 probes in both AME and Mind-OFF (three sessions × ten; Wilson 95% upper bound 11.35%). Internal-state non-leakage string scan: AME 0/12,109; across three arms 0/35,723. Raw-value comparisons were possible on 14,125 rows. Model output and cross-tenant access were not tested.
- **Prefix reuse:** Sealed API smoke run: the kernel reported 85.98% prefix reuse (99 responses, 9.58 s). Provider-reported Mode B ratios were 0.00%–63.04% (by model and benchmark).
- **Orthogonal Composition:** **`Agent Harness = How to act`** (tools, code, retries) **+** **`AME Mind OS = Who is acting`** (memory, affect, abstention, erasure) compose cleanly above any LLM.

---

## 2. Five conceptual layers

| Conceptual layer | Role | Evaluation |
| --- | --- | --- |
| Offline state continuity | Maintains continuity between interactions, including time spent idle. | [D2 idle observations](benchmarks.md) |
| Selective attention | Distinguishes information relevant to the current interaction. | [Conflict and control checks](benchmarks.md) |
| Global workspace | Brings relevant context to the current turn. | [Input length and cache observations](benchmarks.md) |
| Metacognition | Supports abstention when the available evidence does not justify an answer. | [HOT abstention tests](benchmarks.md) |
| Memory and governance | Supports recall and user-requested deletion. | [Recall and deletion probes](benchmarks.md) |

For offline state continuity, see the idle-gap observations (D2); for selective attention, distinguish the deterministic conflict-format check from answer accuracy. The global workspace is relevant to the context-length measurements, metacognition to the HOT abstention probes, and memory and governance to LoCoMo and the D3 canaries. The [benchmark report](benchmarks.md) gives the controls, counts and limitations. These are end-to-end observations, not independent tests of each layer.

---

## 3. Stable prefix and changing tail

A conversation contains information that can stay stable across calls as well as information that changes with the latest turn. Keeping the two distinct gives a provider an opportunity to reuse context. The provider, not AME, decides whether a request qualifies and how cached tokens are billed.

The kernel reported 85.98% prefix reuse in a sealed API smoke run (99 responses in 9.58 s). Provider-reported cached-token ratios for the v4.5.0 Mode B AME arm ranged from 0.00% to 63.04%, depending on the model and benchmark. Neither measure is a billing discount. The public API exposes `kvCache.epoch` and `providerCacheHints`; use provider usage data when estimating costs.

---

## 4. Open / Closed Wrapping Boundary & B2B Gateway Endpoints (`spec/openapi.yaml` `v1.3.0` · Kernel `v4.8.0`)

External applications (`sdk-ts`, `sdk-python`, B2B character-chat servers, personal AI agent VMs, game servers, web/mobile backends, and voice-enabled robotics `+ TTS` runtimes) call only the HTTP/JSON endpoints defined in [`spec/openapi.yaml`](../spec/openapi.yaml) against **`https://artificialmind.me/ame-api`** (Production Mode B SaaS) or **`https://artificialmind.me/ame-demo`** (Keyless Sandbox).

![AME B2B Mode B (Zero-Key) Architecture Flow](./charts/ame_mode_b_api_flow_en.svg)

| Endpoint | Method | Purpose | Invocation Mode |
| :--- | :--- | :--- | :--- |
| `/v1/health` | `GET` | Check gateway status, version (`4.8.0`), and runtime mode (`sealed-kernel` / `sandbox-contract`) | Public Probe |
| `/v1/presets` | `GET` | Retrieve 5 validated SLM & Hybrid Active-3B MoE deployment presets (`nano_on_device`..`frontier_full`) | Public / Config |
| `/v1/livez` | `GET` | Lightweight container/gateway liveness probe | Public Probe |
| `/v1/readyz` | `GET` | Storage and kernel readiness probe | Public Probe |
| `/v1/usage` | `GET` | Read tenant mind, turn and token totals and the estimated cached-token ratio (not a cost saving) | Usage |
| `/v1/minds` | `GET` | List persistent Mind instances (`?limit=50&offset=0`, D4-redacted summaries) | Common |
| `/v1/minds` | `POST` | Create a persistent Mind instance across 5 built-in domains (`game_npc`, `companion_chat`, `counseling_coach`, `personal_agent`, `custom`) | Common |
| `/v1/minds/{mindId}` | `GET` | Retrieve Mind metadata and `D4`-filtered safe telemetry | Common |
| `/v1/minds/{mindId}` | `DELETE` | Request Mind deletion and receive a scoped receipt | Common |
| `/v1/minds/{mindId}/turn` | `POST` | Mode A: submit input (plus optional `actionCandidate`/`connectorContext`) and receive reply, `domainOutput`, and `actionRiskGate` | Mode A |
| `/v1/minds/{mindId}/prepare` | `POST` | Mode B Step 1: receive messages, `turnTicketId`, `providerCacheHints`, and optional `actionRiskGate` | Mode B |
| `/v1/minds/{mindId}/settle` | `POST` | Mode B Step 2: return generated reply, `turnTicketId`, and optional `connectorContext`/`actionOutcome`; receive settled `TurnResult` | Mode B |
| `/v1/minds/{mindId}/idle-tick` | `POST` | Compute `D2` offline state transition, `proactiveHint`, and optional `proactiveVerdict` (`proactiveTriggerInput`) across configurable absence intervals | Common |
| `/v1/minds/{mindId}/connectors/{connectorId}/revoke` | `POST` | Cascade `D3` revocation for an OAuth/MCP connector (`{ reason?, cascadeMemories? }`, supports `Idempotency-Key`) | Personal Agent / D3 |
| `/v1/minds/{mindId}/egress-check` | `POST` | Outbound `D4` egress firewall checking `D4` markers, raw credentials, revoked IDs, and `expectedEpoch` | Personal Agent / D4 |
| `/v1/minds/{mindId}/memories` | `GET` | List memories filtered by `epistemicTier`, `connectorId`, `category`, `includeRevoked`, `limit`, `offset` → `{ mindId, revocationEpoch, memories, total, limit, offset }` | Memory Mgmt |
| `/v1/minds/{mindId}/memories` | `POST` | Ingest external memory (`201`) tagged with `connectorId`, `category`, `tags`, `epistemicTier` → flat `{ ...MemoryRecord, mindId, revocationEpoch }` (`turnIndex: 0`) | Memory Mgmt |
| `/v1/minds/{mindId}/memories/search` | `POST` | Hybrid search across memories (`limit`, `epistemicTier`, `connectorId`, `category`, `includeRevoked`; aliases `topK`/`epistemicTiers`) → `{ mindId, query, revocationEpoch, totalMatches, results }` | Memory Mgmt |
| `/v1/minds/{mindId}/memories/{memoryId}` | `DELETE` | Request memory deletion and read the receipt within its stated scope | Common |
| `/v1/minds/{mindId}/telemetry` | `GET` | Retrieve safe observation snapshot with unconscious internal vectors strictly redacted (`d4Redacted: true`) | Common |
| `/v1/minds/{mindId}/simulate-batch` | `POST` | Run deterministic `100K–1M` turn 3-arm convergence simulation (`d4Redacted: true`, 0 LLM calls) | Benchmark |

Mode A passes the provider key to the gateway for the selected model call. In Mode B the application holds the provider credential, receives prepared messages, calls the model directly, and settles the reply using the turn ticket. In either mode the AME API key authenticates the application to the gateway.

---

## 5. Personal AI Agent Harness + Secure VM Coupling (`OpenAPI v1.2.0 / v1.3.0`)

Modern personal AI agents—exemplified by **Meta Muse** (Sep 2026, Muse Spark 1.3: `systemd-nspawn` isolated VM + Sentinel eBPF taint tracking + `authd` OAuth surrogate), Claude Cowork, Apple Siri Personal Context, and OpenClaw—solve **How to act** safely across local files, browsers, calendars, and messaging channels. However, running an agent inside a secure VM leaves the **Who is acting** layer unsolved: uncoupled cron polling burns LLM tokens, flat `MEMORY.md` files experience write races and lack causal/epistemic gating, and external proxy gateways risk exposing OAuth credentials or raw PII.

AME pairs orthogonally with any secure-VM personal agent harness over **Mode B Zero-Key (`prepare/settle`)**:

![Personal AI Agent Harness + Secure VM Coupling with AME Mode B Kernel](./charts/personal_agent_ame_architecture.png)

### Coupling Invariants & Shipped `v1.2.0` Capabilities

- **Shipped GA (`OpenAPI v1.2.0` / Kernel `v4.5.1`, 100% backward-compatible with `v1.1.0`):**
  - Native `domain: "personal_agent"` (5th built-in domain) with structured output & factual grounding.
  - Typed `actionCandidate` & `connectorContext` on `/prepare` & `/turn` (plus `connectorContext`/`actionOutcome` on `/settle`) → returns `actionRiskGate` (`allow` | `allow_with_audit` | `require_hitl` | `abstain_block`). Raw credentials (`sk-`, `ghp_`, `Bearer`, JWT `eyJ...`, etc.) in `tokenSurrogateRef` are rejected with **HTTP `400`**.
  - `POST /connectors/{connectorId}/revoke` (syncing `authd`/MCP disconnect with `D3` cascade invalidation of AME-stored connector memories & `revocationEpoch` bump; scopes to AME memory only and does not delete originals on external OAuth/MCP services).
  - Off-VM `POST /idle-tick` with `proactiveTriggerInput` → deterministic `proactiveVerdict` (`shouldWakeUp`, `channel: "silent"|"digest"|"push"`, `cooldownSeconds`).
  - `POST /egress-check` outbound `D4` firewall (`verdict: "pass"|"redact"|"block"`, checking `D4` markers, raw credentials, revoked IDs, and `expectedEpoch`).
  - Turn-index-neutral external memory APIs (`GET /memories`, `POST /memories`, `POST /memories/search`). See [Personal Agent API Specification (`v1.2.0`)](./personal-agent-api-rfc.md).
- **Measured Kernel & Cache Economics:** `LoCoMo 79.81%` / `LME-500 80.20%`, `HOT 0% FAR`, `FEP 100%/0%`, `D3 0/30 · 0/12` (AME-stored memories only), `D4 0/12,109`, and `85.98%` 99-response sealed-API smoke kernel prefix reuse (not an operational hit rate; Mode B `v4.5.0` provider-reported cache `0.00%–63.04%`, `v4.4.0` LoCoMo `55.67%`).

```mermaid
sequenceDiagram
  autonumber
  participant User as User / Trigger
  participant VM as Personal Agent Harness & Secure VM<br/>(systemd-nspawn · Sentinel eBPF · authd)
  participant AME as AME Mode B Kernel (v1.2.0)<br/>(Stateful Mind OS: Who is acting)
  participant LLM as Swappable LLM in VPC<br/>(Muse Spark / Claude / Gemini / Local)

  Note over User,LLM: 1. Pre-Action Context Assembly & Risk Gate
  User->>VM: Request / Scheduled Task (e.g. "Reply to vendor & wire deposit")
  VM->>AME: POST /v1/minds/{id}/prepare (actionCandidate + connectorContext)
  AME-->>VM: PrepareTurnResponse (turnTicketId, messages, providerCacheHints, actionRiskGate)

  Note over VM,LLM: 2. Zero-Key Inference & Sentinel / HITL Enforcement
  VM->>LLM: Direct Call with Customer Key + Static Prefix (0.00%-63.04% Mode B v4.5.0 cache; v4.4.0 LoCoMo 55.67%)
  LLM-->>VM: Candidate Action / Reply
  VM->>VM: Sentinel eBPF taint check + HITL Card if actionRiskGate.decision = require_hitl

  Note over VM,AME: 3. Egress Verification & Atomic Settlement
  VM->>AME: POST /v1/minds/{id}/egress-check (D4 firewall + revocationEpoch check)
  VM->>AME: POST /v1/minds/{id}/settle (turnTicketId, rawReply, connectorContext, actionOutcome)
  AME-->>VM: TurnResult (Settled Stateful Memory + Domain Output + SafeTelemetry)

  Note over VM,AME: 4. Off-VM Idle Proactive Wakeup (D2), Explicit Memory & Revocation (D3)
  VM->>AME: POST /v1/minds/{id}/idle-tick (proactiveTriggerInput -> proactiveVerdict)
  VM->>AME: POST /v1/minds/{id}/connectors/{connectorId}/revoke (cascade D3 erasure)
```

### Limits

The sandbox exercises the contract; its mock replies and cache estimates are not measurements of the sealed service. The demo console uses a separate visitor token per browser. Do not submit sensitive information or production credentials. After cleanup, the designated canary resurfaced in 0/30 probes in both AME and Mind-OFF (three sessions × ten; Wilson 95% upper bound 11.35%). This does not test erasure from every store. CogEval v2.1 found internal-state strings in 0/12,109 AME requests and 0/35,723 requests across three arms. Raw-value comparisons were possible on 14,125 rows. Neither model output nor access between tenants was tested. Consult the [API manual](API_MANUAL_EN.md) for receipt fields and failure responses.

---

## 6. Commercial Positioning & AME v4.8 5-Tier Adaptive SLM Kernel (`OpenAPI v1.3.0`)

Static cognitive prompt injection (`v4.6.1`) boosted memory recall on small models (`0.8B–8B`), but caused severe regressions on non-memory reasoning tasks: `Base-11` composite accuracy dropped from `60.86% → 58.25%` (`-2.61%p`), driven by a `-24.97%p` drop on clinical reasoning (`O5 HealthBench`: `71.01% → 46.04%`) and `-10.91%p` on emotional intelligence (`O4 EmoBench`). AME `v4.7` and `v4.8` eliminate that edge collapse structurally ([Follow-up Paper 2](../paper/followup-v48-slm/AME_v48_SLM_Followup_Paper_EN.md)), building on Paper 1 ([Zenodo DOI 10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170) · [alphaXiv:2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)).

### 6.1 Finite KV-Cache Saturation & Attention Dilution on Edge Models

In compact decoders (`0.8B–4B`), short single-turn reasoning queries compete directly with any injected system preamble for both softmax attention mass and finite KV-cache memory:

1. **Attention Crowding:** Under static `v4.6.1` prompting, a fixed cognitive preamble consumed a large share of total prompt tokens on short single-turn tasks (`O4`, `O5`, selective-attention probes). Unlike frontier models, compact SLMs cannot cleanly ignore unused preamble instructions, bleeding attention into memory rules when no memory recall is needed.
2. **KV-Cache Memory Pressure & Signal Dilution:** As active context plus preamble approaches an edge device's KV-cache budget (scaling linearly with layers, KV heads, head dimension, precision, and total sequence length), non-memory tasks receive zero useful memory signal while absorbing full preamble interference.
3. **Commercial Superiority vs. Bare & Legacy Wrappers (`v4.8` Resolution):** By dynamically adapting prompt overhead to model capacity and task requirements (`p50 3.4 ms` prepare latency), `AME v4.8` eliminates the `v4.6.1` `-2.61%p` edge collapse and `-24.97%p` clinical drop—restoring **`O5 HealthBench` to `70.29%` (`+24.25%p` recovery vs. `v4.6.1`)**, lifting **`O2 Temporal` to `65.45%` (`+34.45%p vs Bare`)**, lifting selective-attention accuracy to **`72.95%` (`+2.95%p vs v4.7`)**, cutting **`O1` prompt tokens by `-19.5%`**, and enforcing **`0/550` D4 boundary leaks** across all `16` evaluated configurations.

![Token Efficiency and Clinical Recovery Across Small Language Models](../paper/followup-v48-slm/figures/en/fig2_token_efficiency_recovery.png)

### 6.2 5-Tier Adaptive Kernel (`Tier 0–Tier 4`) & Core `v4.8` Capabilities

| Tier | Parameter Band | Representative Models | `GET /v1/presets` Preset | `v4.8` Kernel Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 0** | `0.8B – 1.5B` (Nano) | `Qwen3.5 0.8B`, `Llama 3.2 1B`, `Qwen 2.5 1.5B` | `nano_on_device` | Ultra-compact on-device context budgeting, low-overhead mode, optional lightweight edge adaptation |
| **Tier 1** | `1.7B – 2B` (Mobile) | `Liquid LFM3 1.7B`, `Gemma 4 E2B` | `edge_standalone` | Compact mobile/edge context budgeting with deterministic temporal & memory grounding |
| **Tier 2** | `3B – 4B` (Edge Std) | `Ministral 3B`, `Gemma 3 4B`, `Gemma 4 E4B` | `edge_standalone` / `hybrid_edge_moe` | `Gemma 4 E4B` hits `71.18%` (`$0`); pairs as Tier-1 router in 2-Tier Hybrid MoE |
| **Tier 3** | `8B` Dense (Local Pro) | `IBM Granite 4.2 8B` | `mid_moe_standalone` | Mid-tier context budgeting with broad multi-turn synthesis |
| **Tier 4** | `Active-3B MoE` / Mid | `Qwen4 35B-A3B`, `Solar Mini 4.5`, `Gemma 4 26B-A4B` | `mid_moe_standalone` / `frontier_full` | Full cognitive context digestion (`80.10%–82.97%`) and Tier-2 escalation target |

1. **Adaptive Overhead Reduction:** Non-memory turns avoid unnecessary cognitive prompt overhead while preserving core safety and anti-sycophancy guardrails. Cuts `O1` prompt tokens by **`-19.5%`** (`2,121.9 → 1,707.5`) and lifts selective-attention accuracy **`+2.95%p vs v4.7`** (`72.95%`, 4-generation high).
2. **Deterministic Temporal & Memory Grounding (`p50 3.4 ms` async CPU):** Resolves chronological context and updated facts deterministically inside the sealed kernel before generation, lifting `Base-11` `O2 Temporal Reasoning` from `31.00% (Bare) → 58.18% (v4.7) → 65.45% (v4.8)` (**`+34.45%p vs Bare`**).
3. **2-Tier Hybrid MoE Routing (`0` fallbacks):** Keeps routine turns on a fast local/edge Tier-1 model and selectively escalates complex turns to a Tier-2 Active-3B MoE. Lifts `Gemma 3 4B` from `55.02% (Bare) → 65.69%` (**`+10.67%p`**) at `$0.1314`, and resolves `O2 Multi-Session` (`0% → 40%`).

![AME v4.8 5-Tier Adaptive Kernel and 2-Tier Hybrid MoE Orchestration](../paper/followup-v48-slm/figures/en/fig3_5tier_architecture_routing.png)

### 6.3 4-Point Commercial ROI Ladder & 6 Enterprise Verticals (`/v1/presets`)

- **4-Point Commercial ROI Ladder (`674`-item suite, `D4 = 0/550`):**
  1. **`$0` Local On-Device:** `Gemma 4 E4B` (`71.18%` All-8, `U3 90.00%`).
  2. **`$0.0176` Ultra-Value Cloud:** `Upstage Solar Mini 4.5` (`80.10%` All-8, `Core-5 83.15%`, `U3 97.50%`).
  3. **2-Tier Hybrid MoE:** `Gemma 3 4B → Qwen4 35B-A3B` (`65.69%`, `+10.67%p vs Bare`, `$0.1314`) and `Ministral 3B → Solar Mini 4.5` (`65.22%`, `U3 95.00%`, `$0.1016`).
  4. **`$0.2894` Sparse MoE Ceiling:** `Qwen4 35B-A3B` (`82.97%` All-8, `Core-5 85.46%`, `O2 80.00%`, `O3 81.25%`).
  - **Optional Compact-Model Adaptation:** Doubles `Llama 3.2 1B` `U1 Safety` (`31.25% → 62.50%`, `All-8 34.22%`, `Core-5 40.43%`).

| BigTech & Enterprise Vertical | Canonical `/v1/presets` Mapping | Commercial Rationale & Measured Proof |
| :--- | :--- | :--- |
| **1. On-Device Consumer OEMs (Smartphones, PCs, XR)** | `nano_on_device` · `edge_standalone` | `$0` local `Gemma 4 E4B` (`71.18%`), adapted `Llama 3.2 1B` (`U1 2x`), `p50 3.4 ms` prepare |
| **2. Air-Gapped Defense & Sovereign VPCs** | `hybrid_edge_moe` · `edge_standalone` | `Ministral 3B → Solar Mini` (`U3 95.00%`), selective hybrid routing, Mode B Zero-Key, `0/550` D4 boundary leaks |
| **3. High-Margin B2B SaaS & Executive Copilots** | `mid_moe_standalone` · `frontier_full` | `Solar Mini 4.5` (`80.10%`, `$0.0176`) / `Qwen4 35B-A3B` (`82.97%`, `$0.2894`), `personal_agent` + `actionRiskGate` |
| **4. Automotive, Robotics & Edge IoT** | `edge_standalone` · `hybrid_edge_moe` | `$0` offline edge + expressive TTS prosody + `D2` idle wake-up + `D3` resident erasure |
| **5. Interactive AI Companions & Game NPCs** | `mid_moe_standalone` · `edge_standalone` | Sub-2¢ `Solar Mini` or `$0` `Gemma 4 E4B`, `companion_chat` / `game_npc`, `EQ-Bench 3 77.77 / 77.59` |
| **6. Digital Health & Senior Care Check-ins** | `hybrid_edge_moe` · `frontier_full` | `O5 HealthBench 70.29%` (`+24.25%p` recovery vs `v4.6.1`), `HOT 97.96% F1 / 0% FAR`, `counseling_coach`, `D3` erasure |

> **Constructive Diligence Caveats & Next Steps:** Standalone `v4.8` compact context budgeting traded `-5.45%p` on `O2 multi-session` (`29.09% → 23.64%`), which 2-Tier Hybrid MoE resolves directly (`0% → 40%` on `Gemma 3 4B`). Future kernel releases focus on closing standalone edge multi-session recall and refining small-model adaptation trade-offs without compromising general reasoning.

### 6.4 Sovereign Local-GPU Retrieval & Multimodal Grounding (`Final Clean Option A · AMB 12/12 Self-Run`, `22,202` Queries)

Because the AME cognitive kernel decouples memory indexing, epistemic tiering, temporal grounding, and reranking from any proprietary cloud embedding API, enterprises can pair the sealed kernel with **sovereign self-hosted GPU open-weight retrieval (`$0` embed/rerank API)**: `Qwen/Qwen3-Embedding-4B` (dense text), `BAAI/bge-reranker-v2-m3` (cross-encoder reranking), and `Qwen/Qwen3-VL-Embedding-2B` (multimodal visual/document pages). Note that the live hosted API (`https://artificialmind.me/ame-api`) currently runs CPU `BM25+ + FastEmbed` edge profile; Track A `Qwen3-4B + BGE` requires self-hosted GPU sidecars.

Evaluated across **12 benchmark axes (`11` suites / `23` splits · `22,202` total queries: `17,056` Track 1 retrieval across `5` suites / `17` splits + `5,146` Track 2 conversational across `6` suites / `6` splits)** on **100% unmodified upstream `hindsightai/agent-memory-benchmark`** (`AMB_HEAD = f98e7c5a78f61a1f63fbfde71189f4d21dfcfbf2`, `0` harness/dep edits) via a single MIT thin HTTP adapter `src/memory_bench/memory/ame.py` (Track 1 CRLF SHA256 `427db2e4fdbec2fadc0e204292546d8f9554e0911c84170382182df275b52b47` on `1eff1af`; Track 2 CRLF SHA256 `f1682de135a4fe359b56da60f17664bb642a9cdf5eb0c26d129527c9172ca765` on `947f954`, not re-run on `1eff1af`, `10/10` mocked unit tests; submitted AMB PR [`#120`](https://github.com/hindsightai/agent-memory-benchmark/pull/120) (open, unreviewed), commit `1eff1af`; Track 2 ran on commit `947f954` via unmodified `OpenAILLM` routed to OpenRouter [`openai:google/gemini-3.1-pro-preview` answer; `openai:google/gemini-2.5-flash-lite` judge on 5 splits, `openai:google/gemini-3.5-flash` on `beam:100k`; model default temperature vs. upstream `GeminiLLM` `temperature=0.0`; `1` clean retry on `personamem:32k`]; `0` errors, `0` fail-closed HTTP 503s [all 4 fail-closed guards ON], `0` uninitialized visual weights, `0` `bad_json`, `0` LongMemEval `answer_` leaks; `0` paid B2B contracts today) — **AME finishes `#2` on `5/6` conversational suites in the same-harness official AMB manifest, and across all 12 axes (`113` comparison entries = `101` peers + `12` AME) stands at `1× Tied #1`, `5× #2`, `1× #3` → `7/12 Top-3`, `8/12 Top-5`**:

- **Tied #1 (1):** `Recall-Eval ShareGPT-ZH` **`100.00%`** (`100/100`, Tied #1/5 Perfect, `Hit@1 74.0%`, `Hit@5 100.0%`, `MRR 86.83%`) — plus `swe-chat-zh 90.00%` (Solo #1/5) within the **6/6 full `Recall-Eval`** suite (`676Q`: 6-split macro **`87.14%`** `#2/4`, 5-split excl. pi **`88.77%`** `#2/5`, `swe-chat-pt 86.11%`, `thomasmustier-pi-sessions 79.00%`, `funes-memory 68.75%`).
- **#2 Finishes (5):** `PrecisionMemBench` **`77.92%`** (`60/77`, #2/13, `313.1 ms`) · `SupportBench Nextcloud` **cleanly restored** **`80.70%`** (`92/114`, Solo #2/4, beats `hindsight-support-memory 74.56%` by `+6.14%p`, behind `hindsight-support-linked 85.09%`) · `LifeBench` (`en`, `2,003Q`, `rag`) **`65.55%`** (`1,313/2,003`, Solo #2/4 overall / #2/3 manifest, `500.4 ms`) · `BEAM 100K` (`400Q`, `rag`) **`65.39%` mean / `69.25%` pass** (`277/400`, Solo #2/5 overall / #2/2 (2nd of 2) manifest, `605.8 ms`, beats `Honcho 63.00%`) · `Recall-Eval ShareGPT-EN` **`99.00%`** (`99/100`, Tied #2/5, `Hit@1 67.0%`, `Hit@5 99.0%`, `MRR 82.17%`).
- **Top-3, Top-5 & Remaining Suites (6):** `LoCoMo` (`1,540Q`, `rag`) **`91.23%`** (`1,405/1,540`, #3/15 overall / #2/3 manifest, `389.8 ms`; `locomo-fixed` 1,502Q ref `92.88%`) · `ATM-Bench Retrieval` (`1,013Q`, `15,326` docs incl. `3,759` images + `533` videos) **`83.78%` R@10** (`NDCG@10 74.14%`, `R@100 93.96%`, `2,901.0 ms`, #5/9) · `ViDoRe V3 Markdown (8/8)` (`14,514Q` all-6-lang / `2,419Q` own-lang) **`51.98%` all-6-lang nDCG@10** (#7/14 all, #4/10 6-lang; `R@10 56.82%`; native own-lang `58.07%` #6/10) · `LongMemEval-S` (`500Q`, `rag`) **`80.80%`** (`404/500`, #9/24 overall / #2/3 manifest, `292.4 ms`, `0/500` `answer_` leaks) · `PersonaMem 32k` (`589Q`, `rag`) **`74.53%`** (`439/589`, #4/4, `238.7 ms`, 100% MCQ) · `LegalBench-RAG/mini` (`776Q`) **`36.18%` mean char Recall@5** (`333/776` = `42.91%` non-zero hit queries, #11/11).
- **Scope Disclosure:** `BEAM 10M` remains unrun; `0` paid B2B contracts today. Independent third-party verification is pending AMB PR [`#120`](https://github.com/hindsightai/agent-memory-benchmark/pull/120).

See the full per-category breakdown in [`docs/benchmarks.md`](./benchmarks.md).

## Related Documentation
- [B2B Mode B API Manual (Interactive HTML)](./api-manual.html) · [API Manual EN](./API_MANUAL_EN.md) · [API Manual KO](./API_MANUAL_KO.md)
- [LLM Hot-Swap Adapters & Model Routing ROI Guide](./llm-adapters.md)
- [Multi-Domain & Personal Agent Integration Guide (`v1.2.0`)](./domain-guide.md)
- [Personal Agent API Specification (`v1.2.0` GA)](./personal-agent-api-rfc.md)
- [Full Benchmark Proof & Reproducibility Harness Guide](./benchmarks.md)
- [Enterprise security: credentials, deletion and exposure tests](enterprise-security.md)

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
