# 5-Layer Stateful Cognitive OS Kernel Architecture

> **"An LLM is a swappable stateless CPU (Stateless Voice Cortex); Artificial Mind Engine (AME) is the proprietary stateful cognitive OS kernel responsible for persistence, adaptation, affective alignment, forgetting, and cache alignment."**

[![OpenAPI 3.1](https://img.shields.io/badge/Contract-OpenAPI%203.1-0f766e.svg)](../spec/openapi.yaml)
[![Open Interface](https://img.shields.io/badge/Interface-MIT-blue.svg)](../LICENSE)
[![Closed Kernel](https://img.shields.io/badge/Kernel-Sealed%20Proprietary-be123c.svg)](../NOTICE.md)

---

## 1. Core Architectural Philosophy: Open Interface · Closed Kernel

A language model can answer from the context supplied with a request, but the application still has to decide what carries over from yesterday. A game merchant may need the earlier terms of a deal; a coach may need to distinguish a current goal from a superseded one. AME gives the application a mind ID that outlives an individual model call.

AME does not compete to replace LLMs. Instead, it strictly separates the **Open Interface (MIT)** from the **Closed Kernel (Proprietary)**, allowing any stateless LLM to plug in like a swappable CPU while supporting state continuity and governance across **`game_npc`**, **`companion_chat`**, **`counseling_coach`**, **`personal_agent`**, **Voice-Enabled Robotics (`+ TTS`)**, and **`custom`** enterprise applications (`OpenAPI v1.2.0`, 100% backward-compatible with `v1.1.0`).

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

  subgraph GATE["OpenAPI 3.1 Contract Boundary v1.2.0 (X-AME-API-Key)"]
    API["/v1/minds · /turn · /prepare · /settle · /idle-tick · /egress-check · /connectors/{id}/revoke · /memories · /telemetry"]
  end

  CLOSED["Sealed kernel / managed service (v4.5.1)"]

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
| Brainstem and homeostasis | Maintains continuity between interactions, including time spent idle. | [D2 idle observations](benchmarks.md) |
| Selective attention | Distinguishes information relevant to the current interaction. | [Conflict and control checks](benchmarks.md) |
| Global workspace | Brings relevant context to the current turn. | [Input length and cache observations](benchmarks.md) |
| Metacognition | Supports abstention when the available evidence does not justify an answer. | [HOT abstention tests](benchmarks.md) |
| Memory and governance | Supports recall and user-requested deletion. | [Recall and deletion probes](benchmarks.md) |

For brainstem and homeostasis, see the idle-gap observations (D2); for selective attention, distinguish the deterministic conflict-format check from answer accuracy. The global workspace is relevant to the context-length measurements, metacognition to the HOT abstention probes, and memory and governance to LoCoMo and the D3 canaries. The [benchmark report](benchmarks.md) gives the controls, counts and limitations. These are end-to-end observations, not independent tests of each layer.

---

## 3. Stable prefix and changing tail

A conversation contains information that can stay stable across calls as well as information that changes with the latest turn. Keeping the two distinct gives a provider an opportunity to reuse context. The provider, not AME, decides whether a request qualifies and how cached tokens are billed.

The kernel reported 85.98% prefix reuse in a sealed API smoke run (99 responses in 9.58 s). Provider-reported cached-token ratios for the v4.5.0 Mode B AME arm ranged from 0.00% to 63.04%, depending on the model and benchmark. Neither measure is a billing discount. The public API exposes `kvCache.epoch` and `providerCacheHints`; use provider usage data when estimating costs.

---

## 4. Open / Closed Wrapping Boundary & B2B Gateway Endpoints (`spec/openapi.yaml` `v1.2.0` · Kernel `v4.5.1`)

External applications (`sdk-ts`, `sdk-python`, B2B character-chat servers, personal AI agent VMs, game servers, web/mobile backends, and voice-enabled robotics `+ TTS` runtimes) call only the HTTP/JSON endpoints defined in [`spec/openapi.yaml`](../spec/openapi.yaml) against **`https://artificialmind.me/ame-api`** (Production Mode B SaaS) or **`https://artificialmind.me/ame-demo`** (Keyless Sandbox).

![AME B2B Mode B (Zero-Key) Architecture Flow](./charts/ame_mode_b_api_flow_en.svg)

| Endpoint | Method | Purpose | Invocation Mode |
| :--- | :--- | :--- | :--- |
| `/v1/health` | `GET` | Check gateway status, version (`4.5.1`), and runtime mode (`sealed-kernel` / `sandbox-contract`) | Public Probe |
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
| `/v1/minds/{mindId}/idle-tick` | `POST` | Compute `D2` homeostatic transition, `proactiveHint`, and optional `proactiveVerdict` (`proactiveTriggerInput`) over `0..720h` | Common |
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

## 5. Personal AI Agent Harness + Secure VM Coupling (`OpenAPI v1.2.0`)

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
  participant AME as AME Mode B Kernel (v1.2.0)<br/>(L0-L5: Who is acting)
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
  AME-->>VM: TurnResult (Settled 4-Path Memory + Domain Output + SafeTelemetry)

  Note over VM,AME: 4. Off-VM Idle Proactive Wakeup (D2), Explicit Memory & Revocation (D3)
  VM->>AME: POST /v1/minds/{id}/idle-tick (proactiveTriggerInput -> proactiveVerdict)
  VM->>AME: POST /v1/minds/{id}/connectors/{connectorId}/revoke (cascade D3 erasure)
```

### Limits

The sandbox exercises the contract; its mock replies and cache estimates are not measurements of the sealed service. The demo console uses a separate visitor token per browser. Do not submit sensitive information or production credentials. After cleanup, the designated canary resurfaced in 0/30 probes in both AME and Mind-OFF (three sessions × ten; Wilson 95% upper bound 11.35%). This does not test erasure from every store. CogEval v2.1 found internal-state strings in 0/12,109 AME requests and 0/35,723 requests across three arms. Raw-value comparisons were possible on 14,125 rows. Neither model output nor access between tenants was tested. Consult the [API manual](API_MANUAL_EN.md) for receipt fields and failure responses.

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
