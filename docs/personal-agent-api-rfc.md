# Personal Agent API Extension RFC (`v5.2 / §13.5.P` — Proposed)

> [!IMPORTANT]
> **Specification Status — Proposed Backward-Compatible Extension (`RFC`):**
> The deployed, live OpenAPI 3.1 contract in [`spec/openapi.yaml`](../spec/openapi.yaml) remains **`v1.1.0`** (running on sealed kernel `v4.5.1`). **Do not break or mutate `v1.1.0` clients.**
> - **Day-1 Integration (Live Today on `v1.1.0`):** Use `domain: "custom"` + SDK `defineDomainProfile({ id: 'personal_agent' })`, Zero-Key `POST /v1/minds/{mindId}/prepare` & `POST /v1/minds/{mindId}/settle` (`turnTicketId`), off-VM `POST /v1/minds/{mindId}/idle-tick`, and `DELETE /v1/minds/{mindId}/memories/{memoryId}`.
> - **Proposed Extension (`v5.2 / §13.5.P`):** Adds native `personal_agent` domain support, structured pre-action risk gating (`ActionCandidate` / `ActionRiskGateVerdict`), `authd`/MCP connector binding & cascade revocation (`ConnectorContext` + `/connectors/{id}/revoke`), proactive wake-trigger evaluation on `/idle-tick` (`ProactiveTriggerInput` / `ProactiveTriggerVerdict`), and outbound `D4` verification (`/egress-check`).

---

## 1. Architectural Purpose (`How to act` × `Who is acting`)

Personal AI Agent runtimes—such as **Meta Muse** (Sep 2026, Muse Spark 1.3: `systemd-nspawn` isolated VM + Sentinel eBPF taint tracking + `authd` OAuth surrogate), Claude Cowork, Apple Siri Personal Context, and OpenClaw—solve **How to act** inside sandboxed execution environments. AME acts orthogonally as the decoupled **Stateful Mind OS Kernel (`Who is acting`)** over **Mode B Zero-Key**, bridging four runtime gaps:

1. **Action Risk Gate (`prepare`):** Couples Sentinel/VM tool execution with AME `HOT` epistemic abstention (`0% FAR`) and `FEP` conflict gating (`100%` conflict lock / `0%` calm false lock) before irreversible external actions.
2. **Connector-Scoped `D3` Revocation (`/connectors/{id}/revoke`):** Synchronizes `authd` OAuth token revocation or MCP connector removal with AME cryptographic/cascading memory deletion (`D3 0/30 · 0/12` observed leaks).
3. **Off-VM Homeostatic Wakeup (`/idle-tick`):** Replaces expensive cron/heartbeat LLM polling with zero-VM, zero-LLM `D2` circadian/homeostatic math (`0–720h`) and deterministic `ProactiveTriggerVerdict` wakeups.
4. **D4 Egress Firewall (`/egress-check`):** Screens outbound drafts, tool payloads, and emails against internal kernel state markers (`D4 0/12,109` requests; `0/35,723` across 3 arms) before the VM transmits them.

---

## 2. Backward Compatibility Matrix (`v1.1.0` Day-1 vs. `v5.2 / §13.5.P` RFC)

| Capability | Day-1 on Live `OpenAPI v1.1.0` | Proposed `v5.2 / §13.5.P` Extension | Backward Compatibility Guarantee |
| :--- | :--- | :--- | :--- |
| **Domain Selection** | `domain: "custom"` + `defineDomainProfile({ id: 'personal_agent' })` | `DomainId` adds enum value `personal_agent` | Existing `v1.1.0` `"custom"` payloads remain valid |
| **Pre-Action Risk Gate** | Pass `actionCandidate` inside `PrepareTurnRequest.metadata`; inspect `hotAbstention` & `fepThoughtLock` | Typed `actionCandidate` (`ActionCandidate`) on `PrepareTurnRequest`; typed `actionRiskGate` (`ActionRiskGateVerdict`) on `PrepareTurnResponse` | Optional additive fields; omitted by legacy clients |
| **Connector Binding & `D3` Revocation** | Track `connectorId` in `metadata`; call `DELETE /v1/minds/{mindId}/memories/{memoryId}` | Typed `connectorContext` (`ConnectorContext`) + `POST /v1/minds/{mindId}/connectors/{connectorId}/revoke` | Additive endpoint returning `RevocationReceipt`-compatible audit fields |
| **Proactive Idle Wakeup** | `POST /v1/minds/{mindId}/idle-tick` (`elapsedHours`, `reason`) → `proactiveHint` | Optional `proactiveTriggerInput` (`ProactiveTriggerInput`) → `proactiveVerdict` (`ProactiveTriggerVerdict`) | Legacy `IdleTickRequest` / `IdleTickResponse` fields unchanged |
| **Outbound D4 Check** | Inspected via `SafeTelemetry.d4Redacted: true` | Explicit `POST /v1/minds/{mindId}/egress-check` pre-dispatch endpoint | New additive endpoint; no impact on `/turn` or `/settle` |

---

## 3. Proposed OpenAPI 3.1 Extension Specification (`v5.2 / §13.5.P` YAML)

> [!NOTE]
> The YAML block below specifies only the proposed **additive** paths and schema extensions over [`spec/openapi.yaml` (`v1.1.0`)](../spec/openapi.yaml). Existing `v1.1.0` paths, required fields, and error codes (`400`, `401`, `404`, `409`, `413`, `429`, `500`, `503`) remain unchanged.

```yaml
openapi: 3.1.0
info:
  title: Artificial Mind Engine (AME) Gateway API — Personal Agent Extension RFC
  version: 5.2.0-rfc.13.5.P
  description: |
    Proposed backward-compatible OpenAPI 3.1 extension (§13.5.P) to spec/openapi.yaml (v1.1.0)
    for decoupled Personal AI Agent harnesses (systemd-nspawn / Firecracker VMs, Sentinel eBPF,
    authd OAuth surrogates, MCP/A2A connectors). All extensions are strictly additive.

paths:
  /v1/minds/{mindId}/connectors/{connectorId}/revoke:
    post:
      summary: Cascade D3 memory erasure when a personal-agent OAuth/MCP connector is revoked
      description: |
        Triggered when authd or the user disconnects an external connector (e.g., Gmail, Calendar,
        Slack, Stripe). Revokes all derived episodic/semantic memories scoped to connectorId and
        increments revocationEpoch while emitting an auditable receipt.
      parameters:
        - $ref: '#/components/parameters/SandboxVisitorToken'
        - $ref: '#/components/parameters/MindId'
        - $ref: '#/components/parameters/IdempotencyKey'
        - name: connectorId
          in: path
          required: true
          schema:
            type: string
            minLength: 1
            maxLength: 256
      requestBody:
        required: false
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ConnectorRevokeRequest'
      responses:
        '200':
          description: Scoped connector erasure receipt (D3)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ConnectorRevocationReceipt'
        '400':
          $ref: '#/components/responses/BadRequestError'
        '401':
          $ref: '#/components/responses/UnauthorizedError'
        '404':
          $ref: '#/components/responses/NotFoundError'
        '409':
          $ref: '#/components/responses/ConflictError'
        '429':
          $ref: '#/components/responses/RateLimitedError'
        '500':
          $ref: '#/components/responses/InternalError'
        '503':
          $ref: '#/components/responses/UnavailableError'

  /v1/minds/{mindId}/egress-check:
    post:
      summary: Verify outbound personal-agent payload against D4 internal-state non-leakage & policy guards
      description: |
        Called by the VM harness / Sentinel eBPF boundary prior to executing an external write
        (email send, webhook, calendar invite, API mutation) to verify zero kernel-internal leakage
        and confirm active revocationEpoch alignment.
      parameters:
        - $ref: '#/components/parameters/SandboxVisitorToken'
        - $ref: '#/components/parameters/MindId'
        - $ref: '#/components/parameters/IdempotencyKey'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/EgressCheckRequest'
      responses:
        '200':
          description: Egress inspection verdict (D4 clean or blocked)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/EgressCheckResponse'
        '400':
          $ref: '#/components/responses/BadRequestError'
        '401':
          $ref: '#/components/responses/UnauthorizedError'
        '404':
          $ref: '#/components/responses/NotFoundError'
        '409':
          $ref: '#/components/responses/ConflictError'
        '413':
          $ref: '#/components/responses/TooLargeError'
        '429':
          $ref: '#/components/responses/RateLimitedError'
        '500':
          $ref: '#/components/responses/InternalError'
        '503':
          $ref: '#/components/responses/UnavailableError'

components:
  schemas:
    # 1. Backward-compatible extension to v1.1.0 DomainId enum
    DomainIdV52:
      type: string
      enum: [game_npc, companion_chat, counseling_coach, personal_agent, custom]

    # 2. Pre-action candidate submitted on PrepareTurnRequest (optional extension)
    ActionCandidate:
      type: object
      required: [toolName, actionClass, irreversible]
      properties:
        actionId: { type: string, maxLength: 256 }
        toolName: { type: string, minLength: 1, maxLength: 256 }
        actionClass:
          type: string
          enum: [read_only, local_draft, external_communication, financial_or_state_mutation, credential_or_permission]
        irreversible: { type: boolean }
        targetConnectorId: { type: string, maxLength: 256 }
        targetPrincipal: { type: string, maxLength: 256 }
        vmTaintLabels:
          type: array
          maxItems: 32
          items: { type: string, maxLength: 128 }
        estimatedImpactUsd: { type: number, minimum: 0 }
        summary: { type: string, maxLength: 2000 }

    # 3. OAuth / authd / MCP connector context submitted on PrepareTurnRequest / SettleTurnRequest
    ConnectorContext:
      type: object
      required: [connectorId, providerType]
      properties:
        connectorId: { type: string, minLength: 1, maxLength: 256 }
        providerType:
          type: string
          enum: [oauth_authd, mcp_server, a2a_peer, local_vm_socket, custom]
        scopes:
          type: array
          maxItems: 64
          items: { type: string, maxLength: 256 }
        tokenSurrogateRef:
          type: string
          maxLength: 256
          description: Opaque authd surrogate ID; raw OAuth access/refresh tokens MUST NOT be sent.
        isolatedVmId: { type: string, maxLength: 256 }

    # 4. Verdict returned on PrepareTurnResponse alongside hotAbstention and fepThoughtLock
    ActionRiskGateVerdict:
      type: object
      required: [decision, riskScore, hotAbstained, fepLocked, rationale, requiredConfirmation]
      properties:
        decision:
          type: string
          enum: [allow, allow_with_audit, require_hitl, abstain_block]
        riskScore: { type: number, minimum: 0, maximum: 1 }
        hotAbstained: { type: boolean }
        fepLocked: { type: boolean }
        rationale: { type: string, maxLength: 1000 }
        requiredConfirmation:
          type: string
          enum: [none, soft_confirm, explicit_hitl_card, dual_approval]
        violatedPolicies:
          type: array
          items: { type: string, maxLength: 256 }
        turnTicketId: { type: string }

    # 5. Additive extensions to PrepareTurnRequest & PrepareTurnResponse
    PrepareTurnRequestPersonalAgentExt:
      allOf:
        - $ref: '../spec/openapi.yaml#/components/schemas/PrepareTurnRequest'
        - type: object
          properties:
            actionCandidate: { $ref: '#/components/schemas/ActionCandidate' }
            connectorContext: { $ref: '#/components/schemas/ConnectorContext' }

    PrepareTurnResponsePersonalAgentExt:
      allOf:
        - $ref: '../spec/openapi.yaml#/components/schemas/PrepareTurnResponse'
        - type: object
          properties:
            actionRiskGate: { $ref: '#/components/schemas/ActionRiskGateVerdict' }

    # 6. Proactive wakeup evaluation on /idle-tick (replaces uncoupled cron LLM polling)
    ProactiveTriggerInput:
      type: object
      properties:
        channel:
          type: string
          enum: [desktop_notification, mobile_push, wearable_audio, silent_digest]
        pendingExternalEvents: { type: integer, minimum: 0 }
        userQuietHoursActive: { type: boolean, default: false }
        minSalienceThreshold: { type: number, minimum: 0, maximum: 1, default: 0.65 }

    ProactiveTriggerVerdict:
      type: object
      required: [shouldWakeVm, triggerReason, priority, recommendedChannel]
      properties:
        shouldWakeVm: { type: boolean }
        triggerReason: { type: string, maxLength: 512 }
        priority: { type: string, enum: [none, low, normal, urgent] }
        recommendedChannel:
          type: string
          enum: [suppress, silent_digest, desktop_notification, mobile_push, wearable_audio]
        suggestedPromptSeed: { type: string, maxLength: 1000 }

    IdleTickRequestPersonalAgentExt:
      allOf:
        - $ref: '../spec/openapi.yaml#/components/schemas/IdleTickRequest'
        - type: object
          properties:
            proactiveTriggerInput: { $ref: '#/components/schemas/ProactiveTriggerInput' }

    IdleTickResponsePersonalAgentExt:
      allOf:
        - $ref: '../spec/openapi.yaml#/components/schemas/IdleTickResponse'
        - type: object
          properties:
            proactiveVerdict: { $ref: '#/components/schemas/ProactiveTriggerVerdict' }

    # 7. Connector revocation request & receipt (D3)
    ConnectorRevokeRequest:
      type: object
      properties:
        reason: { type: string, maxLength: 512 }
        purgeDerivedSummaries: { type: boolean, default: true }
        authdRevocationTimestamp: { $ref: '../spec/openapi.yaml#/components/schemas/EventTime' }

    ConnectorRevocationReceipt:
      type: object
      required: [revoked, mindId, connectorId, revokedMemoryCount, revocationEpoch, auditReceiptId, residualCount, verificationScope, residualLeakCheck]
      properties:
        revoked: { type: boolean }
        mindId: { type: string }
        connectorId: { type: string }
        revokedMemoryCount: { type: integer, minimum: 0 }
        revocationEpoch: { type: integer, minimum: 0 }
        auditReceiptId: { type: string }
        residualCount: { type: integer, minimum: 0 }
        verificationScope: { type: string, enum: [process-memory, process-memory+postgres] }
        residualLeakCheck: { type: string, enum: ["0.00%", "100.00%"] }

    # 8. Outbound D4 egress check request & response
    EgressCheckRequest:
      type: object
      required: [turnTicketId, outboundPayload, destinationChannel]
      properties:
        turnTicketId: { type: string, minLength: 1, maxLength: 256 }
        destinationChannel:
          type: string
          enum: [email, messaging, calendar, http_tool, file_export, a2a_message]
        connectorId: { type: string, maxLength: 256 }
        outboundPayload: { type: string, minLength: 1, maxLength: 65536 }
        expectedRevocationEpoch: { type: integer, minimum: 0 }

    EgressCheckResponse:
      type: object
      required: [allowed, d4Clean, revocationEpochValid, findings, auditReceiptId]
      properties:
        allowed: { type: boolean }
        d4Clean: { type: boolean }
        revocationEpochValid: { type: boolean }
        findings:
          type: array
          items:
            type: object
            required: [rule, severity, detail]
            properties:
              rule: { type: string }
              severity: { type: string, enum: [info, warn, block] }
              detail: { type: string }
        auditReceiptId: { type: string }
```

---

## 4. Migration Path for Harness Builders

1. **Today (`v1.1.0`):** Integrate using `domain: "custom"` + `defineDomainProfile({ id: 'personal_agent' })`, pass `actionCandidate` and `connectorContext` in `PrepareTurnRequest.metadata`, enforce `ActionRiskGate` via `hotAbstention` and `fepThoughtLock`, offload sleep intervals to `/idle-tick`, and execute `DELETE /v1/minds/{mindId}/memories/{memoryId}` on connector disconnect.
2. **Upon `v5.2 / §13.5.P` GA:** Switch `domain` to `"personal_agent"`, read typed `actionRiskGate` and `proactiveVerdict`, and call `/connectors/{id}/revoke` and `/egress-check` with zero breaking changes to existing `mindId` state.
