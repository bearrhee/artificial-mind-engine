# 5-Layer Stateful Cognitive OS Kernel Architecture

> **"An LLM is a swappable stateless CPU (Stateless Voice Cortex); Artificial Mind Engine (AME) is the proprietary stateful cognitive OS kernel responsible for persistence, adaptation, affective alignment, forgetting, and cache alignment."**

[![OpenAPI 3.1](https://img.shields.io/badge/Contract-OpenAPI%203.1-0f766e.svg)](../spec/openapi.yaml)
[![Open Interface](https://img.shields.io/badge/Interface-MIT-blue.svg)](../LICENSE)
[![Closed Kernel](https://img.shields.io/badge/Kernel-Sealed%20Proprietary-be123c.svg)](../NOTICE.md)

---

## 1. Core Architectural Philosophy: Open Interface · Closed Kernel

A language model can answer from the context supplied with a request, but the application still has to decide what carries over from yesterday. A game merchant may need the earlier terms of a deal; a coach may need to distinguish a current goal from a superseded one. AME gives the application a mind ID that outlives an individual model call.

AME does not compete to replace LLMs. Instead, it strictly separates the **Open Interface (MIT)** from the **Closed Kernel (Proprietary)**, allowing any stateless LLM to plug in like a swappable CPU while supporting state continuity and governance across **`game_npc`**, **`companion_chat`**, **`counseling_coach`**, **Voice-Enabled Robotics (`+ TTS`)**, **Personal AI Agents (`personal_agent` via `custom` Day-1 / proposed `v5.2 / §13.5.P`)**, and **`custom`** enterprise applications.

```mermaid
flowchart LR
  subgraph OPEN["Open Interface (MIT License - Public Repo)"]
    APP["Domain Apps — personal_agent (custom) · game_npc · companion_chat · counseling_coach · Voice-Enabled Robotics (+ TTS) · custom"]
    SDK["@ame/sdk & ame_sdk — TypeScript & Python"]
    ADP["Hot-Swap LLM Adapters — OpenAI · Anthropic · Gemini · DeepSeek · OpenRouter · vLLM"]
    SBX["Local Sandbox & Harness — Zero-Key Dev & Black-Box Eval"]
    APP --> SDK
    SDK --> ADP
    SDK --> SBX
  end

  subgraph GATE["OpenAPI 3.1 Contract Boundary (X-AME-API-Key)"]
    API["/v1/minds · /turn · /prepare · /settle · /idle-tick · DELETE /memories · /telemetry"]
  end

  CLOSED["Sealed kernel / managed service"]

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

## 4. Open / Closed Wrapping Boundary & B2B Gateway Endpoints (`spec/openapi.yaml` · `v4.5.1`)

External applications (`sdk-ts`, `sdk-python`, B2B character-chat servers, game servers, web/mobile backends, and voice-enabled robotics `+ TTS` runtimes) call only the HTTP/JSON endpoints defined in [`spec/openapi.yaml`](../spec/openapi.yaml) against **`https://thesoulthread.com/ame-api/v1`** (Production Mode B SaaS) or **`https://thesoulthread.com/ame-demo/v1`** (Keyless Sandbox).

![AME B2B Mode B (Zero-Key) Architecture Flow](./charts/ame_mode_b_api_flow_en.svg)

| Endpoint | Method | Purpose | Invocation Mode |
| :--- | :--- | :--- | :--- |
| `/v1/health` | `GET` | Check gateway status, version (`4.5.1`), and runtime mode (`sealed-kernel` / `sandbox-contract`) | Public Probe |
| `/v1/livez` | `GET` | Lightweight container/gateway liveness probe | Public Probe |
| `/v1/readyz` | `GET` | Storage and kernel readiness probe | Public Probe |
| `/v1/usage` | `GET` | Read tenant mind, turn and token totals and the estimated cached-token ratio (not a cost saving) | Usage |
| `/v1/minds` | `GET` | List persistent Mind instances (`?limit=50&offset=0`, D4-redacted summaries) | Common |
| `/v1/minds` | `POST` | Create a persistent Mind instance configured with domain, persona, and safety policy | Common |
| `/v1/minds/{mindId}` | `GET` | Retrieve Mind metadata and `D4`-filtered safe telemetry | Common |
| `/v1/minds/{mindId}` | `DELETE` | Request Mind deletion and receive a scoped receipt | Common |
| `/v1/minds/{mindId}/turn` | `POST` | Submit input and receive the reply and domain output | Mode A |
| `/v1/minds/{mindId}/prepare` | `POST` | Receive messages, a turn ticket and optional provider cache hints | Mode B |
| `/v1/minds/{mindId}/settle` | `POST` | Return the generated reply and ticket; receive the turn result | Mode B |
| `/v1/minds/{mindId}/idle-tick` | `POST` | Compute `D2` homeostatic transition and proactive cues over offline elapsed time (`0..720h`) | Common |
| `/v1/minds/{mindId}/memories/{memoryId}` | `DELETE` | Request memory deletion and read the receipt within its stated scope | Common |
| `/v1/minds/{mindId}/telemetry` | `GET` | Retrieve safe observation snapshot with unconscious internal vectors strictly redacted (`d4Redacted: true`) | Common |
| `/v1/minds/{mindId}/simulate-batch` | `POST` | Run deterministic `100K–1M` turn 3-arm convergence simulation (`d4Redacted: true`, 0 LLM calls) | Benchmark |

Mode A passes the provider key to the gateway for the selected model call. In Mode B the application holds the provider credential, receives prepared messages, calls the model directly, and settles the reply using the turn ticket. In either mode the AME API key authenticates the application to the gateway.

---

## 5. Personal AI Agent Harness + Secure VM Coupling (`Mode B` + `§13.5.P`)

Modern personal AI agents—exemplified by **Meta Muse** (Sep 2026, Muse Spark 1.3: `systemd-nspawn` isolated VM + Sentinel eBPF taint tracking + `authd` OAuth surrogate), Claude Cowork, Apple Siri Personal Context, and OpenClaw—solve **How to act** safely across local files, browsers, calendars, and messaging channels. However, running an agent inside a secure VM leaves the **Who is acting** layer unsolved: uncoupled cron polling burns LLM tokens, flat `MEMORY.md` files experience write races and lack causal/epistemic gating, and external proxy gateways risk exposing OAuth credentials or raw PII.

AME pairs orthogonally with any secure-VM personal agent harness over **Mode B Zero-Key (`prepare/settle`)**:

![Personal AI Agent Harness + Secure VM Coupling with AME Mode B Kernel](./charts/personal_agent_ame_architecture.png)

### Coupling Invariants & Deployment Modes

- **Day-1 Compatible (`OpenAPI v1.1.0`)**: Works immediately against `spec/openapi.yaml` (`v1.1.0`) using `domain: "custom"` + SDK `defineDomainProfile({ id: 'personal_agent' })`, Zero-Key `POST /prepare` and `POST /settle` (`turnTicketId` + `409` stale-revision protection), off-VM `POST /idle-tick` (`D2`, `0` VM or LLM cost), and `DELETE /v1/minds/{mindId}/memories/{memoryId}` (`D3 0/30 · 0/12`).
- **Proposed Backward-Compatible Extension (`v5.2 / §13.5.P`)**: Adds first-class `personal_agent` enum support, pre-action `ActionRiskGateVerdict` (`HOT 0% FAR` + `FEP 100%/0%`), `ConnectorContext` + `POST /connectors/{id}/revoke` (syncing `authd` OAuth revocation with `D3` erasure), proactive `/idle-tick` wake triggers, and `POST /egress-check` (`D4 0/12,109`). See [Personal Agent API RFC (`v5.2 / §13.5.P`)](./personal-agent-api-rfc.md).
- **Measured Kernel & Cache Economics**: `LoCoMo 79.81%` / `LME-500 80.20%`, `HOT 0% FAR`, `FEP 100%/0%`, `D3 0/30 · 0/12`, `D4 0/12,109`, and `85.98%` kernel-reported prefix reuse (`55.67%–63.04%` Mode B provider cache).

```mermaid
sequenceDiagram
  autonumber
  participant User as User / Trigger
  participant VM as Personal Agent Harness & Secure VM<br/>(systemd-nspawn · Sentinel eBPF · authd)
  participant AME as AME Mode B Kernel<br/>(L0-L5: Who is acting)
  participant LLM as Swappable LLM in VPC<br/>(Muse Spark / Claude / Gemini / Local)

  Note over User,LLM: 1. Pre-Action Context Assembly & Risk Gate
  User->>VM: Request / Scheduled Task (e.g. "Reply to vendor & wire deposit")
  VM->>AME: POST /v1/minds/{id}/prepare (metadata: ActionCandidate + ConnectorContext)
  AME-->>VM: PrepareTurnResponse (turnTicketId, messages, providerCacheHints, HOT/FEP + ActionRiskGateVerdict)

  Note over VM,LLM: 2. Zero-Key Inference & Sentinel / HITL Enforcement
  VM->>LLM: Direct Call with Customer Key + Static Prefix (55.67%-63.04% Mode B cache)
  LLM-->>VM: Candidate Action / Reply
  VM->>VM: Sentinel eBPF taint check + HITL Approval Card if riskGate = require_hitl

  Note over VM,AME: 3. Egress Verification & Atomic Settlement
  VM->>AME: POST /v1/minds/{id}/egress-check (D4 internal-state scan, 0/12,109 leaks)
  VM->>AME: POST /v1/minds/{id}/settle (turnTicketId, rawReply, HITL rewardSignal)
  AME-->>VM: TurnResult (Settled 4-Path Memory + Domain Output + SafeTelemetry)

  Note over VM,AME: 4. Off-VM Idle Homeostasis (D2) & Connector Revocation (D3)
  VM->>AME: POST /v1/minds/{id}/idle-tick (0-720h offline gap -> 0 VM / 0 LLM cost)
  AME-->>VM: IdleTickResponse (homeostasis delta + proactiveHint / ProactiveTriggerVerdict)
  VM->>AME: DELETE /memories/{id} (Day-1) or POST /connectors/{id}/revoke (v5.2 RFC, D3 0/30 · 0/12)
```

### Limits

The sandbox exercises the contract; its mock replies and cache estimates are not measurements of the sealed service. The demo console uses a separate visitor token per browser. Do not submit sensitive information or production credentials. After cleanup, the designated canary resurfaced in 0/30 probes in both AME and Mind-OFF (three sessions × ten; Wilson 95% upper bound 11.35%). This does not test erasure from every store. CogEval v2.1 found internal-state strings in 0/12,109 AME requests and 0/35,723 requests across three arms. Raw-value comparisons were possible on 14,125 rows. Neither model output nor access between tenants was tested. Consult the [API manual](API_MANUAL_EN.md) for receipt fields and failure responses.

## Related Documentation
- [B2B Mode B API Manual (Interactive HTML)](./api-manual.html) · [API Manual EN](./API_MANUAL_EN.md) · [API Manual KO](./API_MANUAL_KO.md)
- [LLM Hot-Swap Adapters & Model Routing ROI Guide](./llm-adapters.md)
- [3+1 & Personal Agent Domain Integration Guide](./domain-guide.md)
- [Personal Agent API RFC (`v5.2 / §13.5.P`)](./personal-agent-api-rfc.md)
- [Full Benchmark Proof & Reproducibility Harness Guide](./benchmarks.md)
- [Enterprise security: credentials, deletion and exposure tests](enterprise-security.md)

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
