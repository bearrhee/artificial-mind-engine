# Personal Agent API Specification (`OpenAPI v1.2.0` / Kernel `v4.5.1` — GA Shipped)

> [!IMPORTANT]
> **Specification Status — GA Shipped (`OpenAPI v1.2.0` / Kernel `v4.5.1`):**
> Originally proposed as the backward-compatible `v5.2 / §13.5.P` RFC, the Personal Agent API contract is now **GA shipped in [`spec/openapi.yaml`](../spec/openapi.yaml) (`v1.2.0`)** on **Sealed Kernel `v4.5.1`** (`https://artificialmind.me/ame-api`) and the **Keyless Sandbox** (`https://artificialmind.me/ame-demo`). It is **100% backward-compatible with `v1.1.0`** clients.
> - **Built-in Domains (`5`):** `"game_npc"`, `"companion_chat"`, `"counseling_coach"`, `"personal_agent"`, `"custom"`.
> - **Shipped `v1.2.0` Capabilities:**
>   1. Native `domain: "personal_agent"` structured output contract & factual grounding.
>   2. Pre-action Risk Gate (`actionCandidate` & `connectorContext` on `POST /v1/minds/{mindId}/prepare` and `POST /v1/minds/{mindId}/turn`, plus `connectorContext`/`actionOutcome` on `POST /v1/minds/{mindId}/settle`) → returns `actionRiskGate`.
>   3. OAuth/MCP Connector Cascade `D3` Revocation (`POST /v1/minds/{mindId}/connectors/{connectorId}/revoke`, supports `Idempotency-Key`).
>   4. Off-VM Proactive Wakeup Verdict (`proactiveTriggerInput` on `POST /v1/minds/{mindId}/idle-tick`) → returns `proactiveVerdict`.
>   5. Outbound `D4` Egress Firewall (`POST /v1/minds/{mindId}/egress-check`).
>   6. Explicit Memory Management without advancing turn index (`GET /v1/minds/{mindId}/memories`, `POST /v1/minds/{mindId}/memories`, `POST /v1/minds/{mindId}/memories/search`).

---

## 1. Architectural Purpose (`How to act` × `Who is acting`)

Personal AI Agent runtimes—such as **Meta Muse** (Sep 2026, Muse Spark 1.3: `systemd-nspawn` isolated VM + Sentinel eBPF taint tracking + `authd` OAuth surrogate), Claude Cowork, Apple Siri Personal Context, and OpenClaw—solve **How to act** inside sandboxed execution environments. AME acts orthogonally as the decoupled **Stateful Mind OS Kernel (`Who is acting`)** over **Mode B Zero-Key** (or Mode A), bridging five runtime requirements:

1. **Pre-Action Risk Gate (`/prepare`, `/turn`, `/settle`):** Evaluates `actionCandidate` + `connectorContext` against AME `HOT` epistemic abstention (`0% FAR` on tested probes) and `FEP` conflict gating before irreversible external actions, returning `actionRiskGate`. Raw credentials (`sk-`, `ghp_`, `Bearer`, JWT `eyJ...`, etc.) in `tokenSurrogateRef` are rejected with **HTTP `400`**.
2. **Connector-Scoped `D3` Cascade Revocation (`POST /connectors/{connectorId}/revoke`):** Synchronizes `authd` OAuth token revocation or MCP connector removal with AME scoped memory invalidation (`D3` tested probes: `0/30` Mode A, `0/12` Mode B) and increments `revocationEpoch`.
3. **Off-VM Proactive Wakeup (`POST /idle-tick`):** Replaces expensive cron/heartbeat LLM polling with off-VM, zero-LLM `D2` offline state progression across configurable absence intervals and deterministic `proactiveVerdict` wakeups.
4. **Outbound `D4` Egress Firewall (`POST /egress-check`):** Scans outbound payloads for `D4` internal markers, raw credentials, revoked connector/memory IDs, and `expectedEpoch` mismatches before external transmission.
5. **Explicit Memory Management (`GET/POST /memories`, `POST /memories/search`):** Ingests external Slack, Gmail, Calendar, or notes memories and executes hybrid search without advancing the conversation turn index.

---

## 2. Backward Compatibility Matrix (`v1.1.0` vs. `v1.2.0` GA)

| Capability | Legacy `v1.1.0` Pattern | Shipped `v1.2.0` GA Contract | Backward Compatibility Guarantee |
| :--- | :--- | :--- | :--- |
| **Domain Selection** | `domain: "custom"` + `defineDomainProfile({ id: 'personal_agent' })` | Native 5th built-in enum value `domain: "personal_agent"` | Existing `v1.1.0` `"custom"` payloads remain valid |
| **Pre-Action Risk Gate** | `PrepareTurnRequest.metadata` + `hotAbstention` & `fepThoughtLock` | Typed `actionCandidate` & `connectorContext` on `/prepare` and `/turn` (`connectorContext` / `actionOutcome` on `/settle`) → `actionRiskGate` | Optional additive fields; omitted by `v1.1.0` clients |
| **Connector Binding & `D3` Revocation** | Manual `DELETE /v1/minds/{mindId}/memories/{memoryId}` | `POST /v1/minds/{mindId}/connectors/{connectorId}/revoke` (`{ reason?, cascadeMemories? }`, `Idempotency-Key`) | Additive endpoint; `DELETE /memories/{memoryId}` unchanged |
| **Proactive Idle Wakeup** | `POST /v1/minds/{mindId}/idle-tick` → `proactiveHint` | Optional `proactiveTriggerInput` → `proactiveVerdict` (`shouldWakeUp`, `channel`, `reason`, `cooldownSeconds`) | Legacy `IdleTickRequest` / `IdleTickResponse` fields unchanged |
| **Outbound `D4` Check** | `SafeTelemetry.d4Redacted: true` on `/turn`, `/settle`, `/telemetry` | Explicit `POST /v1/minds/{mindId}/egress-check` pre-dispatch firewall | Additive endpoint; no impact on `/turn` or `/settle` |
| **Explicit Memory APIs** | Memory created/read only via turns | `GET /v1/minds/{mindId}/memories`, `POST /v1/minds/{mindId}/memories`, `POST /v1/minds/{mindId}/memories/search` | Additive endpoints; do not advance `turnIndex` |

---

## 3. Shipped `v1.2.0` Endpoint & Schema Contract

> [!NOTE]
> All `v1.1.0` paths, required fields, and error codes (`400`, `401`, `404`, `409`, `413`, `429`, `500`, `502`, `503`) remain unchanged. `v1.2.0` is 100% additive and backward-compatible.

### 3.1 Built-in `DomainId` Enum (`5` Domains)
```yaml
DomainId:
  type: string
  enum: [game_npc, companion_chat, counseling_coach, personal_agent, custom]
```

### 3.2 Pre-Action Risk Gate (`/prepare`, `/turn`, `/settle`)
Submit optional `actionCandidate` (`{ toolName, riskLevel: "low"|"medium"|"high"|"irreversible", reversibility: "reversible"|"compensatable"|"irreversible", targetSummary?, connectorId? }`) and `connectorContext` (`{ connectorId, scopeLevel: "read"|"write"|"admin", tokenSurrogateRef?, delegatedScope? }`) on `POST /v1/minds/{mindId}/prepare` or `POST /v1/minds/{mindId}/turn`, and `connectorContext` / `actionOutcome` (`{ toolName?, status?: "executed"|"cancelled"|"hitl_pending"|"failed"|"blocked", summary? }`) on `POST /v1/minds/{mindId}/settle`.

- **Security Guard on `connectorContext.tokenSurrogateRef`**: Only opaque `authd` surrogate identifiers are allowed. Raw credentials (`sk-`, `ghp_`, `Bearer`, JWT `eyJ...`, etc.) are rejected with **HTTP `400`**.
- **Returned `actionRiskGate` Verdict:**
  ```json
  {
    "decision": "allow | allow_with_audit | require_hitl | abstain_block",
    "confidence": 0.91,
    "epiplexityMargin": 0.24,
    "reasonCode": "irreversible_external_write_needs_hitl",
    "requiresUserConfirmation": true
  }
  ```

### 3.3 OAuth/MCP Connector Cascade `D3` Revocation
- **Endpoint:** `POST /v1/minds/{mindId}/connectors/{connectorId}/revoke` (supports `Idempotency-Key`)
- **Request Body:** `{ "reason": "user_disconnected_oauth", "cascadeMemories": true }` (both fields optional)
- **Response (`200 OK`):**
  ```json
  {
    "mindId": "mind_pa_01",
    "connectorId": "conn_gmail_01",
    "revokedAtIso": "2026-12-02T08:30:00.000Z",
    "revocationEpoch": 2,
    "invalidatedMemoriesCount": 14,
    "status": "revoked"
  }
  ```

### 3.4 Off-VM Proactive Wakeup Verdict (`POST /v1/minds/{mindId}/idle-tick`)
- **Request Addition (`proactiveTriggerInput`):**
  ```json
  {
    "elapsedHours": 6.5,
    "reason": "scheduled_check",
    "proactiveTriggerInput": {
      "triggerKind": "calendar_due | inbox_urgent | goal_stall | followup_window | heartbeat",
      "urgencyScore": 0.84,
      "userFocusState": "deep_work | idle | sleeping | meeting"
    }
  }
  ```
- **Response Addition (`proactiveVerdict`):**
  ```json
  {
    "shouldWakeUp": true,
    "channel": "silent | digest | push",
    "reason": "urgent_calendar_deadline_within_window",
    "cooldownSeconds": 900
  }
  ```

### 3.5 Outbound `D4` Egress Firewall (`POST /v1/minds/{mindId}/egress-check`)
Scans outbound payloads for `D4` internal markers, raw credentials, revoked connector/memory IDs, and `revocationEpoch` mismatch.
- **Request Body:**
  ```json
  {
    "targetChannel": "email",
    "payloadText": "Confirmed the meeting for 3 PM tomorrow.",
    "expectedEpoch": 2
  }
  ```
- **Response (`200 OK` — `EgressCheckResult`):**
  ```json
  {
    "mindId": "mind_pa_01",
    "targetChannel": "email",
    "verdict": "pass | redact | block",
    "redactions": [
      { "rule": "raw_credential", "match": "sk-...", "replacement": "[REDACTED]" }
    ],
    "matchedRules": [],
    "revocationEpoch": 2,
    "checkedAtIso": "2026-12-02T08:31:00.000Z",
    "sanitizedPreview": "Confirmed the meeting for 3 PM tomorrow."
  }
  ```

### 3.6 Explicit Memory Management (Turn-Index Neutral)
Ingest, list, and hybrid-search external memories (Slack, Gmail, Calendar, notes) without incrementing `turnIndex`:

| Endpoint | Method | Purpose, Parameters & Canonical Response Shape |
| :--- | :---: | :--- |
| `/v1/minds/{mindId}/memories` | `GET` | List memories filtered by `epistemicTier`, `connectorId`, `category`, `includeRevoked`, `limit`, `offset`. Returns `MemoryListResponse`: `{ mindId, revocationEpoch, memories, total, limit, offset }`. |
| `/v1/minds/{mindId}/memories` | `POST` | Returns `201`. Ingest external memories tagged with `connectorId`, `category`, `tags`, `epistemicTier`. Returns flat `IngestMemoryResponse`: `{ ...MemoryRecord, mindId, revocationEpoch }` (`memoryId`, `turnIndex: 0`, ...). |
| `/v1/minds/{mindId}/memories/search` | `POST` | Hybrid search with `{ query, limit?, epistemicTier?, connectorId?, category?, includeRevoked? }` (aliases `topK` / `epistemicTiers` also accepted). Returns `MemorySearchResponse`: `{ mindId, query, revocationEpoch, totalMatches, results }`. |

---

## 4. SDK Integration (`v1.2.0`)

- **TypeScript / JavaScript (`@ame/sdk`, `packages/sdk-ts`):**
  - `defineDomainProfile({ id: "personal_agent" })` or native `domain: "personal_agent"`
  - `client.revokeConnector(mindId, connectorId, options)`
  - `client.checkEgress(mindId, payload)`
  - `client.listMemories(mindId, filters)`
  - `client.ingestMemory(mindId, memory)`
  - `client.searchMemories(mindId, query)`
- **Python (`ame_sdk` / `ame-sdk`, `packages/sdk-python`):**
  - `DOMAIN_PROFILES["personal_agent"]` or `domain="personal_agent"`
  - `client.revoke_connector(mind_id, connector_id, ...)`
  - `client.check_egress(mind_id, ...)`
  - `client.list_memories(mind_id, ...)`
  - `client.ingest_memory(mind_id, ...)`
  - `client.search_memories(mind_id, ...)`

---

## 5. Migration Path for `v1.1.0` Harness Builders

1. **Zero Breaking Changes:** Existing `domain: "custom"` integrations continue working identically on `v1.2.0`.
2. **Adopt `v1.2.0` Native Capabilities:** Switch `domain` to `"personal_agent"`, submit `actionCandidate` + `connectorContext` (opaque `tokenSurrogateRef` only) to inspect `actionRiskGate`, call `POST /connectors/{connectorId}/revoke` on `authd` disconnect, evaluate `proactiveVerdict` on `/idle-tick`, run `POST /egress-check` prior to outbound VM writes, and sync external connector context via `GET/POST /memories` and `POST /memories/search`.
