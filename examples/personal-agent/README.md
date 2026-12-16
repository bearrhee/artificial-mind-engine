# Personal Agent Example (`Muse` — Enterprise v1.2.0)

Demonstrates the native **`personal_agent`** domain on top of the Artificial Mind Engine (AME) v1.2.0 Gateway using **Mode B Zero-Key** (`prepare` / `settle`), connector memory ingestion, pre-action HITL risk gating, outbound D4 egress firewall checks, connector-scoped D3 cascade revocation, and deterministic proactive idle wakeups.

## What This Example Exercises

1. **Gateway Health & `personal_agent` Mind Creation**: Checks `GET /v1/health` (`apiVersion: 1.2.0`, `personal_agent` domain advertised) and provisions an isolated `personal_agent` Mind (`Muse`).
2. **External Connector Memory Ingestion (`POST /memories`)**: Ingests Slack (`connectorId: "slack"`) and Google Calendar (`connectorId: "gcal"`) context with `turnIndex === 0` (does not advance conversation turn count), then verifies `listMemories` & `searchMemories`.
3. **Action Risk Gate (`prepare` / `settle`)**: Submits an `actionCandidate` (`stripe.payout`, `riskLevel: "irreversible"`, `reversibility: "irreversible"`) with an opaque `connectorContext.tokenSurrogateRef`, asserting `actionRiskGate.decision === "require_hitl"` and `requiresUserConfirmation === true`.
4. **D4 Egress Firewall (`POST /egress-check`)**: Confirms clean drafts return `verdict: "pass"`, while payloads containing D4 internal markers (`<thought>`, `private_*`) or raw credentials (`Bearer eyJ...`) return `verdict: "block"`.
5. **Connector-Scoped D3 Cascade Revocation (`POST /connectors/{connectorId}/revoke`)**: Revokes `"slack"` (`cascadeMemories: true`), verifying `invalidatedMemoriesCount >= 1`, `revocationEpoch` increment, `searchMemories` exclusion by default, `actionRiskGate.decision === "abstain_block"` (`CONNECTOR_REVOKED`), and `checkEgress` blocking leaked Slack secrets.
6. **Proactive Homeostatic Wakeup (`POST /idle-tick`)**: Evaluates `proactiveTriggerInput` for `calendar_due` (`channel: "push"`, `shouldWakeUp: true`) vs. `heartbeat` during `sleeping` (`channel: "silent"`, `shouldWakeUp: false`).

```text
Ingest (Slack + GCal) ──► turnIndex === 0, searchable via /memories/search
Prepare (stripe.payout) ──► actionRiskGate.decision === "require_hitl"
Egress Check (D4 / Cred) ──► clean="pass" | D4/secret="block"
Revoke Connector (slack) ──► D3 cascade purge + abstain_block + egress block
Idle Tick (Proactive)    ──► calendar_due="push" | sleeping heartbeat="silent"
```

## Quickstart (Zero-Key Sandbox Mode)

From the repository root:

```bash
# Direct run (auto-starts an ephemeral local sandbox if 127.0.0.1:8090 is offline):
node examples/personal-agent/run.mjs

# Or run against an already running sandbox / sealed gateway:
npm run sandbox
AME_BASE_URL=http://127.0.0.1:8090 node examples/personal-agent/run.mjs
```

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `AME_BASE_URL` | `http://127.0.0.1:8090` | AME Gateway / Sandbox base URL (falls back to embedded sandbox if unset & offline) |
| `AME_API_KEY` | `dev-sandbox-key` | Gateway API key (`X-AME-API-Key`) |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` | _(unset -> mock)_ | Optional BYO-LLM key for Mode B generation |
