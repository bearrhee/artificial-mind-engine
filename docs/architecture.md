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

### 6.4 Sovereign Local-GPU Retrieval & Multimodal Grounding (`AMB 11/11 Active Self-Run`, `21,612` Queries)

Because the AME cognitive kernel decouples memory indexing, epistemic tiering, temporal grounding, and reranking from any proprietary cloud embedding API, enterprises can pair the sealed kernel with **sovereign self-hosted GPU open-weight retrieval (`API $0`)**: `Qwen/Qwen3-Embedding-4B` (dense text), `Qwen/Qwen3-VL-Embedding-2B` (multimodal visual/document pages), and `BAAI/bge-reranker-v2-m3` / `Qwen/Qwen3-Reranker-0.6B` (cross-encoder reranking). Note that the live hosted API (`https://artificialmind.me/ame-api`) currently runs CPU `BM25+` + `FastEmbed` visual sidecar; Track A `Qwen3-4B + BGE` requires self-hosted GPU sidecars.

Evaluated across **11/11 active Agent Memory Benchmark (`agentmemorybenchmark.ai`) datasets (`21,612` total queries)** — self-run on a locally patched AMB harness (resume/budget cap, Windows filename handling; zero changes to AMB dataset prompts or scoring formulas — locally patched `openai.py` routed OpenRouter with global `reasoning=low` on both answer & judge LLMs and JSON-parse retry) with opt-in AME adapter flags (`google/gemini-3.1-pro-preview` `reasoning=low` answer LLM and `google/gemini-2.5-flash-lite` judge per published AMB spec) and compared against published AMB tables (not a third-party audit; independent verification pending; `0` paid B2B contracts today) — **AME stands at 6× #1 Overall (3 Solo #1 + 3 Tied #1), 1× #2, 1× #3, and 8/11 Top-3** (`109` ranked entries = `98` published baselines + `11` AME):

- **Solo #1 (3):** `LoCoMo` **`92.34%`** (`1,422/1,540`, #1/15 — beats `hindsight 92.01%`, `569.1 ms`, `18,559` ctx tok) · `PrecisionMemBench` **`88.31%`** (`68/77`, #1/13 — beats `hindsight-cloud 85.71%`) · `LifeBench` (`en`, `2,003Q`) **`79.78%`** (`1,598/2,003`, #1/4 — `+8.24%p` over `hindsight 71.54%`, `hybrid-search 60.96%`, `MemOS 55.22%`).
- **Tied #1 (3):** `PersonaMem 32k` **`86.59%`** (`510/589`, Tied #1/4 with `hindsight`) · `Recall-Eval` (`2/6 splits`: `sharegpt-en` **`100.00%`**, `sharegpt-zh` **`100.00%`**, each `100/100`, Tied #1/5).
- **Top-3 & Multimodal / Legal Retrieval (5):** `BEAM 100K` **`65.62%` uniform 400Q `reasoning=low` rubric avg** (binary pass `283/400 = 70.75%`, Solo #2/5 — beats `Honcho 63.00%`, `LIGHT 35.80%`, `RAG 32.30%`, behind `hindsight 73.37%`; uniform 400Q `reasoning=off` `57.73%` / `254/400 = 63.50%`, `#3/5`; supersedes prior mixed-regime spliced `65.04%`) · `LongMemEval-S` **`89.80%`** (`449/500`, macro avg `87.18%`, #3/24) · `ATM-Bench Retrieval` **`85.78%` R@10** (`R@100 94.98%`, #5/9; standalone visual+RRF fusion script alongside text-only AME server run `84.88%`, which also places #5/9) · `LegalBench-RAG/mini` **`60.18%` 4-corpus macro char Recall@5** (`516/776 = 66.49%` non-zero hit queries, Solo #5/11; client-side 2-stage doc-locking adapter `AME_LEGAL_L1L2`, beats Cohere/OpenAI/Nemotron/Qwen3-8B) · `ViDoRe V3 (8/8)` **`53.00%` nDCG@10** (`14,514Q`, 6 languages, #7/14 vs. mixed EN/6-lang published AMB table, `EN-5 63.59%`; standalone visual+RRF fusion script with offline RRF weight tuning [not held-out], whereas text-only AME server run `49.54%` would rank #10/14).
- **Retraction & Excluded Scope:** SupportBench Nextcloud (prior 76.32%) was voluntarily withdrawn pending clean re-evaluation after an internal 3-model audit detected prompt-example overlap in the evaluation adapter. Excluded datasets: 4 remaining `Recall-Eval` splits (`funes-memory`, `swe-chat-pt`, `swe-chat-zh`, `thomasmustier-pi-sessions` — not run on `Qwen3-4B+BGE`; earlier AME stacks scored `53.8%–86.0%`) and unrun `BEAM 10M`.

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
