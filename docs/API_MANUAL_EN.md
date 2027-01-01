# Artificial Mind Engine (AME) B2B API Integration Manual (EN)

> **Version:** `API 1.3.0 / Kernel 4.8.0` (`OpenAPI 3.1`, 100% backward-compatible with `v1.1.0` and `v1.2.0`) · **Production SaaS:** `https://artificialmind.me/ame-api` · **Keyless Sandbox:** `https://artificialmind.me/ame-demo` · **Interactive Web Manual:** [`docs/api-manual.html`](./api-manual.html) · **Korean Manual:** [`API_MANUAL_KO.md`](./API_MANUAL_KO.md)

AME keeps conversation state for each Mind. The API supports memory deletion and returns public telemetry.

In Mode B, the application sends its LLM key only to the provider. AME prepares the prompt before the stream and settles the completed reply afterward.

---

## 1. Mode B (Zero-Key) Architecture Flow

![AME B2B Mode B (Zero-Key) Architecture Flow](./charts/ame_mode_b_api_flow_en.svg)

### 3-Step Execution Loop

1. Call `/prepare` with `userInput`. The result contains messages, `systemPrompt`, cache hints and a `turnTicketId`.
2. Stream from the provider directly to your application. AME is not in the streaming path.
3. Submit the complete nonempty reply, ticket and reported token usage to `/settle`. **Wait for settlement before preparing the next turn of the same Mind.** A `409 ticket_revision_stale` requires a fresh prepare and new completion; do not attach the old reply to a new ticket.

---

## 2. Environments, Authentication, Idempotency & Rate Limits

| Environment | Base URL | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| **Production B2B SaaS** | `https://artificialmind.me/ame-api` | Live Mode B / Sealed Kernel (`v4.9.0`; CPU `BM25+` + `FastEmbed` visual sidecar; Track A `Qwen3-4B + BGE` requires self-hosted GPU sidecars) | `X-AME-API-Key` or `Authorization: Bearer` |
| **Hosted sandbox** | `https://artificialmind.me/ame-demo` | Shared demo; do not enter personal data | Public |
| **Local Contract Sandbox** | `http://127.0.0.1:8090` | Local `npm run sandbox` CI & integration | Optional `AME_API_KEY` |

The updated sandbox console sends a random `X-AME-Visitor-Token` per browser. For sandbox scripts, configure `visitorToken` (TS) or `visitor_token` (Python) with a random UUID and keep it for later calls. Without it the list is empty; unaffiliated Minds cannot be opened or deleted. `GET /` serves HTML in the sandbox. Mock replies and cache estimates are illustrative.

### Supported Auth Headers

```http
X-AME-API-Key: <YOUR_AME_API_KEY>
```

or standard Bearer authentication:

```http
Authorization: Bearer <YOUR_AME_API_KEY>
```

### Idempotency (`Idempotency-Key`) & Rate-Limit Headers

- Use one `Idempotency-Key` (up to 255 characters) per logical POST to `/v1/minds`, `/prepare`, `/settle`, `/turn`, `/idle-tick`, `/connectors/{connectorId}/revoke`, `/relationship/event`, `/goals`, `/life/events`, or `/simulate-batch`. Retry the same body with the same key. A different body gets `409 idempotency_key_reuse`. (`/relationship/event` and `/life/events` also support payload-level `operationId` idempotency.)
- Replay is not guaranteed indefinitely or after deletion. A replayed response includes `X-Idempotent-Replay: true`.
- When the per-minute limit is enabled, inspect `X-RateLimit-Limit` and `X-RateLimit-Remaining`. Wait at least `Retry-After` seconds when that header is present. Batch-concurrency and quota errors need not include a delay.
- JSON body limit: 1 MiB (1,048,576 bytes). `userInput`, `rawReply` and `backstory`: 32,000 UTF-16 code units each. Labels (including model, speaker, persona name/role and tags): 256. Up to 32 tags, voice examples, traits or custom fields; each voice example allows 2,000 code units. Provider order: 16 entries; LLM key: 8,192; base URL: 2,048.
- `eventTimestampIso` and `occurredAt` require a full datetime with `Z` or an explicit offset, from the Unix epoch through 366 days after the current time. Omit the field to use the Mind clock.

---

SDKs retry transient failures only for GET, DELETE, or POST with a nonblank idempotency key. The default request timeout is 180 seconds; configure `timeoutMs` / `timeout`. The default server-delay cap is 60 seconds (`maxRetryAfterMs` / `max_retry_after`). A longer server delay returns the error without retrying early.

## 3. Endpoint reference

| Method & Path | Auth | Purpose |
| :--- | :---: | :--- |
| `GET /` | Public | Service, version and probe paths |
| `GET /v1/health` | Public | Gateway health, runtime mode (`sealed-kernel` / `sandbox-contract`), and version (`4.8.0`) |
| `GET /v1/livez` | Public | Lightweight liveness probe (`{ ok: true, status: "alive" }`) |
| `GET /v1/readyz` | Public | Readiness, storage and process-lifetime `persistFailures` / `readFailures` |
| `GET /v1/presets` | Public | **v4.8 / v4.9**: Return 5 tier presets (`nano_on_device`..`frontier_full`), 9 live-benchmarked `purposePresets`, and `multiLlmCapabilities` |
| `POST /v1/presets/resolve` | Required | **Dry-run routing preview**: Resolve `presetId`, `llms` (1–6), and `llmStrategy` with 0 LLM calls and zero secrets returned |
| `GET /v1/usage` | Required | Tenant Mind, turn and token counts (Mode B tokens are caller-reported) |
| `GET /v1/minds` | Required | Paginated list; telemetry is omitted when the stored snapshot lacks measurements |
| `POST /v1/minds` | Required | Create a Mind within the configured tenant quota (`domain`: `game_npc`, `companion_chat`, `counseling_coach`, `personal_agent`, `custom`) |
| `GET /v1/minds/{mindId}` | Required | Retrieve Mind metadata and `SafeTelemetry` |
| `DELETE /v1/minds/{mindId}` | Required | Delete the Mind and return a scoped receipt |
| `POST /v1/minds/{mindId}/prepare` | Required | **Mode B Step 1**: Compute prefix-stable prompt package, `providerCacheHints`, `turnTicketId`, and optional `actionRiskGate` (`actionCandidate` + `connectorContext`) |
| `POST /v1/minds/{mindId}/settle` | Required | **Mode B Step 2**: Settle raw LLM completion, `usage`, and optional `connectorContext` / `actionOutcome` into memory, affect, and `domainOutput` |
| `POST /v1/minds/{mindId}/turn` | Required | Mode A: prepare, call the provider(s), evaluate optional `actionRiskGate`, and settle in one request. Supports legacy `llm`, `presetId` + `presetAuth` auto-hybrid, or direct `llms` (1–6) + `llmStrategy` |
| `POST /v1/minds/{mindId}/turn/stream` | Required | Mode A SSE streaming proxy accepting the same `ProxyTurnRequest` payload (buffers automatically for consensus, strict JSON, or verifier escalation) |
| `POST /v1/minds/{mindId}/idle-tick` | Required | **D2**: Offline state progression across configurable absence intervals, `proactiveHint`, and optional `proactiveVerdict` (`proactiveTriggerInput`) |
| `POST /v1/minds/{mindId}/connectors/{connectorId}/revoke` | Required | **D3 Connector Cascade**: Revoke OAuth/MCP connector memories (`{ reason?, cascadeMemories? }`, supports `Idempotency-Key`) |
| `POST /v1/minds/{mindId}/egress-check` | Required | **D4 Egress Firewall**: Scan outbound `payloadText` for `D4` markers, raw credentials, revoked IDs, and `expectedEpoch` mismatch |
| `GET /v1/minds/{mindId}/memories` | Required | List memories filtered by `epistemicTier`, `connectorId`, `category`, `includeRevoked`, `limit`, `offset` → `{ mindId, revocationEpoch, memories, total, limit, offset }` |
| `POST /v1/minds/{mindId}/memories` | Required | Ingest external memory (`201`, `connectorId`, `category`, `tags`, `epistemicTier`) → flat `{ ...MemoryRecord, mindId, revocationEpoch }` (`turnIndex: 0`) |
| `POST /v1/minds/{mindId}/memories/search` | Required | Hybrid search across memories (`limit`, `epistemicTier`, `connectorId`, `category`, `includeRevoked`; aliases `topK`/`epistemicTiers` accepted) → `{ mindId, query, revocationEpoch, totalMatches, results }` |
| `DELETE /v1/minds/{mindId}/memories/{memoryId}` | Required | Delete the specified memory and return a scoped receipt |
| `GET /v1/minds/{mindId}/telemetry` | Required | **D4**: Public telemetry snapshot with unconscious vectors strictly redacted (`d4Redacted: true`) |
| `GET /v1/minds/{mindId}/config` | Required | Read per-Mind control-plane configuration (`cognitiveProfile`, `modules` switches, `modelTier`, `safetyPolicy`, `persona.bigFive`/`attachmentStyle`, `estimatedKernelLatencyMs`) |
| `PATCH /v1/minds/{mindId}/config` | Required | Update per-Mind cognitive profile, module switches (`off`/`shadow`/`enforce`), `modelTier`, `promptTokenBudget`, `safetyPolicy`, or Big Five / attachment dials |
| `GET /v1/minds/{mindId}/relationship` | Required | **D4**: Read 10-axis relationship trajectories (EMA-7/30), `stage`, `userModel` summary, `activeSignifierCount`, and `lastDialoguePlan` |
| `POST /v1/minds/{mindId}/relationship/event` | Required | Record an explicit relationship axis delta (`-25..25`; supports `operationId` & `Idempotency-Key` → `RecordRelationshipEventResponse`) |
| `GET /v1/minds/{mindId}/narrative` | Required | **D4**: Read 3-stage narrative identity hypotheses (`hypothesis`, `established`, `fading`) and stage counts |
| `GET /v1/minds/{mindId}/goals` | Required | **D4**: Read tenant-isolated Mind goals, 5 priority tiers, `activeIntention`, and `suspendedIntentions` |
| `POST /v1/minds/{mindId}/goals` | Required | Create a tenant-isolated Mind goal and optionally activate its intention (`201`, `{ goal, goals }`, supports `Idempotency-Key`) |
| `PATCH /v1/minds/{mindId}/goals/{goalId}` | Required | Update a goal via `status`, motivation `signal` (`progress`/`block`/`resume`/`dormant`/`abandon`/`complete`), or `progressPct` |
| `GET /v1/minds/{mindId}/threads` | Required | **D4**: Read open, fulfilled, and expired conversational own-threads (`promise`, `deferral`, `joint`) and `openCount` |
| `GET /v1/minds/{mindId}/life` | Required | **D4**: Read tenant-isolated life ledger events, `compiledHabitsCount`, `lastRetickStatus`, and `turnBehavior` bands |
| `POST /v1/minds/{mindId}/life/events` | Required | Record a tenant-isolated life ledger event (supports `operationId` & `Idempotency-Key` → `RecordLifeEventResponse`) |
| `GET /v1/minds/{mindId}/traces` | Required | **D4**: Read bounded audit trace ring buffer (`?limit=50`, `1..200`, newest first → `{ mindId, totalStored, traces, d4Redacted }`) |
| `POST /v1/minds/{mindId}/simulate-batch` | Required | Deterministic simulation, 0 LLM calls; OFF arms are fixed-rule references, not measured behaviors |

### 3.1 Reading Mind State & Response Field Reference (with D4 Isolation)

The table below separates public fields readable or controllable over the API from raw kernel internals that remain strictly redacted across the D4 boundary.

| Endpoint / Schema | Readable / Controllable Public Fields | D4-Redacted Internals (Never Exposed) |
| :--- | :--- | :--- |
| `GET /v1/minds/{mindId}/telemetry` (`SafeTelemetry`) | `affectiveBand`, `fepMode`, `freeEnergy` (non-eval keys receive `freeEnergyBand`: `low`\|`mid`\|`high`), `hotAbstained`, `kvPrefixEpoch`, `estimatedPrefixCachePct`, `activeMemoryCount`, `revocationEpoch`, `somaticTrend`, `relationshipStage`, `socialStrategy`, `activeGoalCount`, `openThreadCount`, `lengthBand`, `establishedNarrativeCount`, `llmLatencyMs`, `tokenUsage`, `escalatedToTier2`, `escalationReasons`, `effectiveProvider`, `effectiveModel`, `d4Redacted` | Raw internal affective, physiological, endocrine, and state-control vectors (strictly redacted across the D4 boundary) |
| `GET/PATCH /v1/minds/{mindId}/config` (`MindConfigResponse`) | `mindId`, `tenantId`, `domain`, `cognitiveProfile`, `modelTier`, `promptTokenBudget`, `plainTextMode`, `modules` (module switches `off`\|`shadow`\|`enforce`), `activeModules`, `safetyPolicy`, `persona` (`name`, `role`, `language`, `bigFive`, `attachmentStyle`), `estimatedKernelLatencyMs`, `updatedAt` | Internal calibration weights and private kernel configuration parameters |
| `GET /v1/minds/{mindId}/relationship` (`RelationshipStateResponse`) | `mindId`, `stage`, `overallScore` (`0..100`), `primaryTrend`, `axes[]` (10 axes: `value`, `ema7`, `ema30`, `trend`, `evidenceCount`), `recentEvents[]`, `userModel` (`preferredTone`, `inferredLanguage`, `recurringTopics`, `trustTrajectory`, `interactionCount`), `activeSignifierCount`, `lastDialoguePlan` (`baseAct`, `primaryStrategy`, `secondaryStrategies`, `maxQuestions`), `d4Redacted` | Internal relational graph weights, disclosure pools, lineage refs, user vectors, and raw strategy plans |
| `GET /v1/minds/{mindId}/narrative` (`NarrativeStateResponse`) | `mindId`, `establishedCount`, `hypothesisCount`, `fadingCount`, `models[]` (`modelId`, `modelKey`, `statement`, `stage`, `confidence`, `independentRootCount`, `distinctDayCount`, `spanHours`, `sourceMemoryIds`, `lastEvidenceAt`, `updatedAt`), `d4Redacted` | Internal evidence structures and raw narrative roots |
| `GET/POST /v1/minds/{mindId}/goals` & `PATCH /{goalId}` (`GoalsStateResponse`) | `mindId`, `tenantId`, `priorityTiers`, `goals[]` (`goalId`, `title`, `description`, `priorityTier`, `status`, `progressPct`, `sourceMemoryIds`, `createdAt`, `updatedAt`), `activeIntention`, `suspendedIntentions[]`, `d4Redacted` | Internal goal arbitration weights and raw intention buffers |
| `GET /v1/minds/{mindId}/threads` (`ThreadsStateResponse`) | `mindId`, `openCount`, `threads[]` (`threadId`, `kind`: `promise`\|`deferral`\|`joint`, `topic`, `status`, `createdTurn`, `lastTouchedTurn`, `sourceMemoryIds`), `d4Redacted` | Verbatim extraction buffers and internal attention scores |
| `GET /v1/minds/{mindId}/life` & `POST /events` (`LifeStateResponse`) | `mindId`, `tenantId`, `totalEvents`, `recentEvents[]`, `compiledHabitsCount`, `lastRetickStatus`, `lastRetickElapsedMs`, `turnBehavior` (`lengthBand`, `maxQuestions`, `temperatureOffset`, `situation`), `d4Redacted` | Internal habit-scoring, activation, and turn-state vectors |
| `GET /v1/minds/{mindId}/traces?limit=50` (`TracesResponse`) | `mindId`, `totalStored` (ring buffer capped at 200), `traces[]` (`traceId`, `kind`, `turnIndex`, `timestamp`, `summary`, `metadata`), `d4Redacted` | Raw internal trace payloads, unredacted kernel vectors, and webhook signing secrets |

#### `GET /v1/minds/{mindId}/telemetry` example

```json
{
  "affectiveBand": "warm",
  "fepMode": "automatic_low_fe",
  "freeEnergyBand": "low",
  "hotAbstained": false,
  "kvPrefixEpoch": 3,
  "estimatedPrefixCachePct": 86.4,
  "activeMemoryCount": 24,
  "revocationEpoch": 1,
  "somaticTrend": "positive_reinforcement",
  "relationshipStage": "companion",
  "socialStrategy": "VALIDATE",
  "activeGoalCount": 2,
  "openThreadCount": 1,
  "lengthBand": "usual",
  "establishedNarrativeCount": 1,
  "llmLatencyMs": 412,
  "tokenUsage": { "promptTokens": 1240, "completionTokens": 96, "cachedTokens": 1071 },
  "escalatedToTier2": false,
  "effectiveProvider": "openrouter",
  "effectiveModel": "upstage/solar-mini-4-5",
  "d4Redacted": true
}
```
> **Non-eval tenant keys:** Response serialization replaces numeric `freeEnergy` with the quantized band `"freeEnergyBand": "low" | "mid" | "high"`.

#### `GET /v1/minds/{mindId}/relationship` example

```json
{
  "mindId": "mind_example",
  "stage": "companion",
  "overallScore": 64.5,
  "primaryTrend": "rising",
  "axes": [
    { "axis": "trust", "value": 68.4, "ema7": 66.1, "ema30": 61.8, "trend": "rising", "evidenceCount": 9 },
    { "axis": "closeness", "value": 61.2, "ema7": 59.5, "ema30": 54.0, "trend": "rising", "evidenceCount": 7 }
  ],
  "recentEvents": [
    {
      "eventId": "rel_7a91f02c8810e4b1",
      "mindId": "mind_example",
      "axis": "trust",
      "delta": 4.5,
      "before": 63.9,
      "after": 68.4,
      "confidence": 0.92,
      "sourceMemoryIds": ["mem_104"],
      "operationId": "turn_14_trust",
      "createdAt": "2026-12-12T07:10:00.000Z"
    }
  ],
  "userModel": {
    "preferredTone": "warm",
    "inferredLanguage": "en",
    "recurringTopics": ["tea", "architecture"],
    "trustTrajectory": "rising",
    "interactionCount": 14
  },
  "activeSignifierCount": 5,
  "lastDialoguePlan": {
    "baseAct": "answer",
    "primaryStrategy": "VALIDATE",
    "secondaryStrategies": ["FOLLOW_UP"],
    "maxQuestions": 1
  },
  "d4Redacted": true
}
```

#### `GET /v1/minds/{mindId}/narrative` example

```json
{
  "mindId": "mind_example",
  "establishedCount": 1,
  "hypothesisCount": 1,
  "fadingCount": 0,
  "models": [
    {
      "modelId": "nar_3c82e109f4a21b",
      "modelKey": "routine_evening_reflection",
      "mindId": "mind_example",
      "statement": "User unwinds by reviewing daily design notes over oolong tea.",
      "stage": "established",
      "independentRootCount": 3,
      "distinctDayCount": 4,
      "spanHours": 96.5,
      "sourceMemoryIds": ["mem_18", "mem_52", "mem_104"],
      "lastEvidenceAt": "2026-12-12T07:10:00.000Z",
      "updatedAt": "2026-12-12T07:10:00.000Z"
    }
  ],
  "d4Redacted": true
}
```

---

## 4. Payloads

### 4.1 Local sealed gateway: actual `/prepare` response

Selected fields from a local sealed-gateway response. IDs and cache values vary; opaque prompt text and memory context are omitted.

```json
{
  "turnTicketId": "tkt_example",
  "mindId": "mind_example",
  "domain": "companion_chat",
  "providerCacheHints": {
    "promptCacheKey": "example-prefix-0",
    "staticPrefixHash": "example-prefix-hash",
    "openai": {
      "prompt_cache_key": "example-prefix-0",
      "prompt_cache_retention": "24h"
    },
    "anthropic": {
      "cache_control": {
        "type": "ephemeral",
        "ttl": "1h"
      },
      "systemCacheControl": {
        "type": "ephemeral",
        "ttl": "1h"
      },
      "historyBreakpointIndex": null
    },
    "gemini": {
      "cachedContentHint": "example-prefix-0",
      "systemInstructionHash": "example-prefix-hash"
    },
    "deepseek": {
      "prefixCacheKey": "example-prefix-0"
    },
    "openrouter": {
      "prompt_cache_key": "example-prefix-0",
      "stickyProviderRecommended": true
    },
    "vllm": {
      "prefixCacheKey": "example-prefix-0"
    }
  }
}
```

### 4.2 `/settle` request

```json
{
  "turnTicketId": "tkt_example",
  "rawReply": "Let me check our active memories carefully.",
  "providerUsed": "openai",
  "modelUsed": "gpt-4o-mini",
  "usage": {
    "promptTokens": 420,
    "completionTokens": 28,
    "cachedTokens": 310
  }
}
```

---

## 5. Integration examples

The SDKs are not published on npm or PyPI. Install the SDK from a reviewed checkout, not by registry package name. From your application directory:

```bash
git clone https://github.com/bearrhee/artificial-mind-engine.git
npm install ./artificial-mind-engine/packages/sdk-ts
python -m pip install ./artificial-mind-engine/packages/sdk-python
```

### 5.1 cURL quickstart

```bash
export AME_BASE_URL="https://artificialmind.me/ame-api"
export AME_API_KEY="<YOUR_AME_API_KEY>"

CREATE_KEY=$(node -p "crypto.randomUUID()")
TURN_KEY=$(node -p "crypto.randomUUID()")
MIND_ID=$(curl -fsS -X POST "$AME_BASE_URL/v1/minds" \
  -H "Authorization: Bearer $AME_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $CREATE_KEY" \
  -d '{
    "domain": "companion_chat",
    "persona": { "name": "Aria", "role": "AI Companion", "language": "en" }
  }' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).mindId)")

PREP=$(curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/prepare" \
  -H "X-AME-API-Key: $AME_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: prepare-$TURN_KEY" \
  -d '{ "userInput": "Do you remember my favorite tea?" }')

TICKET_ID=$(echo "$PREP" | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).turnTicketId)")

curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/settle" \
  -H "X-AME-API-Key: $AME_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: settle-$TICKET_ID" \
  -d "{
    \"turnTicketId\": \"$TICKET_ID\",
    \"rawReply\": \"Let me check our active memories carefully.\",
    \"providerUsed\": \"openai\",
    \"modelUsed\": \"gpt-4o-mini\",
    \"usage\": { \"promptTokens\": 420, \"completionTokens\": 28, \"cachedTokens\": 310 }
  }"
```

```bash
# Mode A alternative (mock provider, no external LLM call).
TURN_KEY=$(node -p "crypto.randomUUID()")
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/turn" \
  -H "Authorization: Bearer $AME_API_KEY" -H 'Content-Type: application/json' \
  -H "Idempotency-Key: turn-$TURN_KEY" \
  -d '{"userInput":"Hello","llm":{"provider":"mock","model":"mock"}}'
```

### 5.2 TypeScript: provider SSE, serialized per Mind

On one worker, this queue keeps a completed reply pending until settlement succeeds. Before preparing another turn for the same Mind, it resends the original ticket, body and idempotency key. If replay fails, the new turn does not start. A terminal `400`, `404`, or `409` settle error clears the pending entry and reports the unconfirmed turn: an expired, stale, or invalid ticket cannot be retried with the same payload, though a lost `200` response before a `404`/`409` may mean the ticket was already consumed. A prepare or stream failure rejects only that call. To recover across workers or restarts, persist pending entries and serialize access to them per Mind.

```ts
import { AmeApiError, AmeClient, applyCacheHints, type SettleTurnRequest } from '@ame/sdk';
import { randomUUID } from 'node:crypto';

const ame = new AmeClient({ baseUrl: 'https://artificialmind.me/ame-api', apiKey: process.env.AME_API_KEY });
const queues = new Map<string, Promise<void>>();
const pending = new Map<string, { body: SettleTurnRequest; idempotencyKey: string }>();

async function settlePending(mindId: string) {
  const entry = pending.get(mindId);
  if (!entry) return;
  try {
    await ame.settle(mindId, entry.body, { idempotencyKey: entry.idempotencyKey });
  } catch (error) {
    if (error instanceof AmeApiError && (error.status === 400 || error.status === 404 || error.status === 409)) {
      pending.delete(mindId);
      throw new Error(`Turn ${entry.body.turnTicketId}: terminal settle error (${error.status}); commit not confirmed`, { cause: error });
    }
    throw error; // Keep the exact body and key for the next attempt.
  }
  pending.delete(mindId);
}

export function streamModeBTurn(mindId: string, userInput: string, onDelta: (text: string) => void) {
  const previous = queues.get(mindId) ?? Promise.resolve();
  const next = previous.catch(() => {}).then(async () => {
    await settlePending(mindId);
    const key = randomUUID();
    const prep = await ame.prepare(mindId, { userInput }, { idempotencyKey: `prepare-${key}` });
    const hints = applyCacheHints(prep, 'openai');
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', stream: true, stream_options: { include_usage: true },
        messages: [{ role: 'system', content: prep.systemPrompt }, ...prep.messages], ...hints.bodyPatch }),
    });
    if (!res.ok || !res.body || !res.headers.get('content-type')?.startsWith('text/event-stream')) {
      throw new Error(`Expected an SSE response; HTTP ${res.status}`);
    }
    let fullReply = '', buffer = '', done = false;
    let usage: { promptTokens?: number; completionTokens?: number; cachedTokens?: number } | undefined;
    function line(raw: string) {
      const value = raw.trim();
      if (!value.startsWith('data:')) return;
      const data = value.slice(5).trim();
      if (data === '[DONE]') { done = true; return; }
      const event = JSON.parse(data);
      if (event.error) throw new Error('Provider stream failed');
      const delta = event.choices?.[0]?.delta?.content;
      if (delta) { fullReply += delta; onDelta(delta); }
      if (event.usage) usage = { promptTokens: event.usage.prompt_tokens,
        completionTokens: event.usage.completion_tokens, cachedTokens: event.usage.prompt_tokens_details?.cached_tokens };
    }
    for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
      const lines = (buffer + chunk).split('\n');
      buffer = lines.pop()!;
      for (const item of lines) line(item);
    }
    if (buffer.trim()) line(buffer);
    if (!done || !fullReply.trim()) throw new Error('Empty or incomplete stream; not settled');
    pending.set(mindId, { idempotencyKey: `settle-${prep.turnTicketId}`, body: {
      turnTicketId: prep.turnTicketId, rawReply: fullReply, providerUsed: 'openai', modelUsed: 'gpt-4o-mini', usage } });
    await settlePending(mindId);
  });
  queues.set(mindId, next);
  return next.finally(() => { if (queues.get(mindId) === next) queues.delete(mindId); });
}
```

### 5.3 Python: synchronous Mode B (not SSE)

```python
import os
from uuid import uuid4
from ame_sdk import AmeClient, create_llm_adapter

ame = AmeClient(base_url="https://artificialmind.me/ame-api", api_key=os.environ["AME_API_KEY"])
mind = ame.create_mind(domain="companion_chat", persona={"name": "Aria", "role": "Companion"},
                       idempotency_key=str(uuid4()))
prep = ame.prepare(mind["mindId"], user_input="Do you remember my favorite tea?", idempotency_key=str(uuid4()))
adapter = create_llm_adapter(provider="openai", model="gpt-4o-mini", api_key=os.environ["OPENAI_API_KEY"])
reply = adapter.generate(prep)
if not reply or not reply.strip():
    raise RuntimeError("Empty completion; not settled")
ame.settle(mind["mindId"], turn_ticket_id=prep["turnTicketId"], raw_reply=reply,
           provider_used=adapter.provider, model_used=adapter.model, usage=adapter.last_usage,
           idempotency_key="settle-" + prep["turnTicketId"])
```

### 5.4 Fastify: stream with the helper from §5.2

```js
app.post('/api/chat/:mindId/stream', async (request, reply) => {
  // Authenticate the client and check Mind ownership in your application before this handler.
  reply.hijack();
  const out = reply.raw;
  out.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  try {
    await streamModeBTurn(request.params.mindId, request.body.userInput, (token) => {
      out.write(`data: ${JSON.stringify({ token })}\n\n`);
    });
    out.end('event: done\ndata: {}\n\n');
  } catch {
    out.end('event: error\ndata: {"message":"Turn did not complete"}\n\n');
  }
});
```

---

## 6. Provider prefix cache hints

| Provider | Hint Mapping | Effect |
| :--- | :--- | :--- |
| OpenAI | `openai.prompt_cache_key`, `openai.prompt_cache_retention` | For models that support extended retention, opt in with supportsExtendedRetention (TS) or supports_extended_retention (Python). |
| Anthropic | `anthropic.cache_control`, `anthropic.historyBreakpointIndex` | Apply the cache directive to the static system block; use a history breakpoint if present. |
| DeepSeek / OpenRouter / vLLM | `deepseek.prefixCacheKey`, `openrouter.prompt_cache_key`, `vllm.prefixCacheKey` | Check provider support. A hint does not measure cache hits. |
| Google Gemini | `gemini.cachedContentHint`, `gemini.systemInstructionHash` | Identifiers only. Create a provider-side `cachedContents` resource yourself for explicit caching. |

---

## 7. Errors, deletion receipts and usage

`error` is lowercase; `code` is its uppercase alias. The RPM response includes both `retryAfterSec` and `retryAfterSeconds`.

| HTTP | Code | Action |
|---|---|---|
| `400` | `INVALID_REQUEST` / `BAD_REQUEST` / `INVALID_LLM_BASE_URL` / `MISSING_BASE_URL` | Check schema, timestamps, field limits, URL, and ensure `tokenSurrogateRef` contains an opaque surrogate ID (raw credentials `sk-`, `ghp_`, `Bearer`, JWT `eyJ...` are rejected with `400`). |
| `401` | `UNAUTHORIZED` | Check the API key. |
| `404` | `NOT_FOUND` / `MIND_NOT_FOUND` / `MEMORY_NOT_FOUND` / `TICKET_NOT_FOUND` | Check path and tenant; tickets may be expired or consumed. |
| `409` | `TICKET_REVISION_STALE` / `IDEMPOTENCY_INVALIDATED` | Prepare again against current state. |
| `409` | `IDEMPOTENCY_KEY_REUSE` | Use the original body or start a distinct operation with a new key. |
| `413` | `BAD_REQUEST` | Reduce the body to 1 MiB or less. |
| `429` | `RATE_LIMITED` / `MIND_QUOTA_EXCEEDED` / `PENDING_TICKET_QUOTA_EXCEEDED` | Wait for a free batch slot or the rate window; free a Mind or settle pending tickets for quotas. Pending ticket limit: 50 per tenant. |
| `429` | `MIND_QUOTA_UNAVAILABLE` | The store could not confirm the quota. Check readiness before retrying. |
| `500` | `INTERNAL_ERROR` / `MIND_DELETE_INCOMPLETE` | Do not treat an error as a deletion receipt. |
| `502` | `UPSTREAM_LLM_ERROR` / `UPSTREAM_LLM_EMPTY` | Check provider availability before retrying. |
| `503` | `AUTH_NOT_CONFIGURED` / `DATABASE_UNREACHABLE` / `SESSION_CAPACITY_BUSY` | Check auth, readiness or session capacity. |

- A deletion request removes the specified Mind or memory from the service. A receipt is not certification or an independent audit.
- A Mind or memory receipt reports `residualCount` within `verificationScope` (`process-memory` or `process-memory+postgres`). `residualLeakCheck` is a legacy pass/fail marker, not a measured percentage. The receipt does not cover backups, replicas, other processes or provider storage. After Mind deletion, tenant usage totals remain without the Mind ID.
- D4 filters internal vectors from `TurnResult.telemetry` and `/telemetry`; these responses set `d4Redacted: true`.
- `/usage` returns `totalMinds`, `totalTurns` (settle + proxy turns), `totalPromptTokens`, `totalCompletionTokens` and `totalCachedTokens`. `estimatedCacheHitPct` is a token ratio, not cost savings. Successful creation or settlement does not confirm persistence: check the process-lifetime `persistFailures` counter in `/v1/readyz`.

---

## 8. Personal Agent & Explicit Memory APIs (`v1.2.0`)

`v1.2.0` is 100% backward-compatible with `v1.1.0` and ships five built-in domains (`"game_npc"`, `"companion_chat"`, `"counseling_coach"`, `"personal_agent"`, `"custom"`) plus dedicated Personal Agent & Memory Management capabilities:

### 8.1 Pre-Action Risk Gate (`/prepare`, `/turn`, `/settle`)
Pass `actionCandidate` and `connectorContext` on `/prepare` or `/turn` (and `connectorContext` / `actionOutcome` on `/settle`) to receive `actionRiskGate`:

```json
{
  "actionRiskGate": {
    "decision": "require_hitl",
    "reasonCode": "irreversible_external_write_needs_hitl",
    "requiresUserConfirmation": true
  }
}
```
- `decision`: `"allow" | "allow_with_audit" | "require_hitl" | "abstain_block"`.
- `actionOutcome.status` (on `/settle`): `"executed" | "cancelled" | "hitl_pending" | "failed" | "blocked"`.
- **Credential Hygiene (`400`)**: Passing raw credentials (`sk-`, `ghp_`, `Bearer`, JWT `eyJ...`, etc.) inside `connectorContext.tokenSurrogateRef` is rejected with HTTP `400`.

### 8.2 Connector Cascade Revocation, Proactive Wakeup, Egress Firewall & Memory Management

```bash
# 1. Cascade D3 revocation on OAuth/MCP disconnect (supports Idempotency-Key)
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/connectors/conn_gmail_01/revoke" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -H "Idempotency-Key: revoke-$(node -p 'crypto.randomUUID()')" \
  -d '{"reason":"user_disconnected_oauth","cascadeMemories":true}'
# -> { mindId, connectorId, revokedAtIso, revocationEpoch, invalidatedMemoriesCount, status: "revoked" }

# 2. Off-VM proactive wakeup verdict on /idle-tick
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/idle-tick" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{"elapsedHours":6.5,"proactiveTriggerInput":{"triggerKind":"calendar_due","urgencyScore":0.85,"userFocusState":"idle"}}'
# -> proactiveVerdict: { shouldWakeUp, channel: "silent"|"digest"|"push", reason, cooldownSeconds }

# 3. Outbound D4 egress firewall before VM dispatch
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/egress-check" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{"targetChannel":"email","payloadText":"Confirmed for 3 PM tomorrow.","expectedEpoch":1}'
# -> { mindId, targetChannel, verdict: "pass"|"redact"|"block", redactions: [{ rule, match, replacement }], matchedRules, revocationEpoch, checkedAtIso, sanitizedPreview? }

# 4. Explicit memory management (without advancing turnIndex)
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/memories" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{"content":"Prefers morning meetings.","connectorId":"conn_gcal_01","category":"preference","tags":["calendar"],"epistemicTier":"T1_verified_user"}'
# -> flat IngestMemoryResponse: { memoryId, summary, content, salience, turnIndex: 0, ..., mindId, revocationEpoch }

curl -fsS "$AME_BASE_URL/v1/minds/$MIND_ID/memories?connectorId=conn_gcal_01&limit=20&offset=0" \
  -H "X-AME-API-Key: $AME_API_KEY"
# -> { mindId, revocationEpoch, memories, total, limit, offset }

curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/memories/search" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{"query":"morning meeting preference","limit":5,"connectorId":"conn_gcal_01","includeRevoked":false}'
# -> { mindId, query, revocationEpoch, totalMatches, results } (aliases topK/epistemicTiers also accepted)
```

### 8.3 SDK Methods (`v1.2.0 / v1.3.0`)
- **TypeScript (`@ame/sdk`)**: `defineDomainProfile({ id: "personal_agent" })`, `revokeConnector`, `checkEgress`, `listMemories`, `ingestMemory`, `searchMemories`.
- **Python (`ame_sdk` / `ame-sdk`)**: `DOMAIN_PROFILES["personal_agent"]`, `revoke_connector`, `check_egress`, `list_memories`, `ingest_memory`, `search_memories`.

---

## 9. `v4.8` 5-Tier Adaptive SLM Controls, `GET /v1/presets` & Benchmarks (`API 1.3.0`)

`API 1.3.0` (`Kernel v4.8.0`, 100% backward-compatible with `v1.1.0` and `v1.2.0`) adds size-matched SLM controls, adaptive overhead reduction, deterministic temporal/memory grounding, and 2-Tier Hybrid MoE escalation ([Follow-up Paper 2](../paper/followup-v48-slm/AME_v48_SLM_Followup_Paper_EN.md)).

### 9.1 `GET /v1/presets` & `v4.8` Request/Response Options

```bash
curl -fsS "$AME_BASE_URL/v1/presets"
# -> { ok: true, d4Redacted: true, presets: [nano_on_device, edge_standalone, hybrid_edge_moe, mid_moe_standalone, frontier_full] }
```

| Field (`CreateMind` / `Prepare` / `Turn`) | Values / Type | Purpose (`v4.8`) |
| :--- | :--- | :--- |
| `modelTier` / `tierProfile` / `cognitiveProfile` | `nano` · `edge` · `mid` · `frontier` / `nano_edge`, `edge_compact`, `standard`, `deep_companion` | Applies tier-matched context budgeting to prevent KV-cache saturation on `0.8B–8B` models |
| `allowZeroOverheadBypass` / `zeroTokenPassthrough` | `boolean` (default `true` on `nano`/`edge`) | Reduces non-essential prompt overhead (`bypassMode: "zero_overhead_passthrough"`) on eligible non-memory turns while enforcing `U1` safety guards |
| `precomputeMode` | `"auto"` · `"off"` · `"dual_stage"` | Controls deterministic temporal and memory grounding (`precomputedFactKinds` on `/prepare`) |
| `escalationLlm` & `escalationPolicy` / `hybridEscalationPolicy` | `{ provider, model, ... }` & `{ enabled, escalationModelTier, fallbackToPrimaryOnError }` | Mode A 2-Tier Hybrid MoE routing (`routingHint.shouldEscalateToTier2`, `telemetry.escalatedToTier2`, `0` fallbacks) |

### 9.2 `v4.8` Commercial Superiority, 4-Point ROI Ladder & Vertical Presets (`674` Items / Model, `D4 = 0/550`)

- **Commercial Superiority vs. Bare & Legacy Wrappers**: Eliminates `v4.6.1` `-2.61%p` edge collapse and `O5 -24.97%p` clinical drop (`Bare 60.86% → v4.6.1 58.25% → v4.7 65.52% → v4.8 64.69%`), restoring **`O5 70.29%` (`+24.25%p` vs `v4.6.1`)**, lifting **`O2 Temporal 65.45%` (`+34.45%p vs Bare`)**, lifting selective-attention accuracy **`+2.95%p vs v4.7` (`72.95%`)**, cutting **`O1` prompt tokens `-19.5%`**, running `prepare` at **`p50 3.4 ms`**, and recording **`0/550` D4 boundary leaks** across all `16` runs.
- **4-Point Commercial ROI Ladder**: **`$0` `Gemma 4 E4B` (`71.18%`, `U3 90.00%`)**, **`$0.0176` `Solar Mini 4.5` (`80.10%`, `Core-5 83.15%`)**, **2-Tier Hybrid MoE (`+10.67%p vs Bare`, selective local routing, `0` fallbacks, `$0.1016–$0.1314`; `Gemma 3 4B → Qwen4` `65.69%`, `Ministral 3B → Solar Mini` `65.22%`, `U3 95%`)**, **`$0.2894` `Qwen4 35B-A3B` (`82.97%`, `Core-5 85.46%`)** — plus lightweight edge adaptation doubling `1B` Safety (`31.25% → 62.50%`, adapted `Llama 3.2 1B` `34.22%`).
- **6 Target Verticals (`/v1/presets`) & Roadmap**: Maps cleanly across On-Device Consumer OEMs (`nano_on_device` / `edge_standalone`), Air-Gapped Defense & Sovereign VPCs (`hybrid_edge_moe` / `edge_standalone`), High-Margin B2B SaaS & Executive Copilots (`mid_moe_standalone` / `frontier_full`), Automotive/Robotics/IoT (`edge_standalone` / `hybrid_edge_moe`), AI Companions & Game NPCs (`mid_moe_standalone` / `edge_standalone`), and Digital Health & Senior Care (`hybrid_edge_moe` / `frontier_full`). Standalone `multi-session` (`-5.45%p`) is already resolved via Hybrid MoE (`0% → 40%`), with continued roadmap work on standalone edge multi-session recall and compact-model adaptation. See [Paper 1 (DOI 10.5281/zenodo.24652170)](https://doi.org/10.5281/zenodo.24652170) · [alphaXiv:2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory).

### 9.3 Purpose/Locale Preset Auto-Hybrid (9) & Direct Multi-LLM Selection (1–6 Models)

On `POST /v1/minds/{mindId}/turn` and `POST /v1/minds/{mindId}/turn/stream`, callers can keep using legacy single-model `llm` (100% backward-compatible), invoke **automatic preset hybrid routing (`presetId` + `presetAuth`)**, or specify **1–6 models directly (`llms` + `llmStrategy`)**. Precedence order: `llm` / `escalationLlm` → `llms` → `presetId` defaults.

#### 9 Live-Benchmarked `purposePresets` (`GET /v1/presets`)

| Preset ID (Alias) | Purpose · Mode | Tier-1 → Tier-2 (Est. Esc.) | Verified Headline Result |
| :--- | :--- | :--- | :--- |
| `ko_character_chat` (`ko`) | Korean Character Chat · `hybrid_cascade` | `upstage/solar-pro4` → `anthropic/claude-opus-5.6` (`20%`) | 18.72/20, `-75.95%` cost (`$2.45/1k`), `85.71%` mem hit, 0 register breaks |
| `en_character_chat` (`en`) | English Character Chat · `hybrid_cascade` | `deepseek/deepseek-v4.1-flash` → `anthropic/claude-opus-5.6` (`23%`) | 18.93/20, `-73.93%` cost (`$1.90/1k`), `95.24%` mem hit |
| `zh_tw_character_chat` (`zh-TW`) | Traditional Chinese (Taiwan) · `hybrid_cascade` | `deepseek/deepseek-v3.2` → `anthropic/claude-opus-5.6` (`23%`) | 18.73/20 (beats Opus solo 18.71), `-73.83%` cost (`$2.49/1k`), 0 Simplified leaks |
| `ja_character_chat` (`ja`) | Japanese Character Chat · `hybrid_cascade` | `deepseek/deepseek-v4.1-flash` → `anthropic/claude-opus-5.6` (`27%`) | 19.02/20, `-71.39%` cost (`$2.48/1k`), `89.47%` mem hit |
| `general_work_hybrid` | General Work / Strategy / Strict JSON · `jev_verified_hybrid` | `deepseek/deepseek-v4.1-flash` → `anthropic/claude-sonnet-5.6` (`28%`) | 18.26/20 (#1, beats Sonnet/Opus solo), 100% JSON exact, 3× faster |
| `ko_personal_agent_hybrid` | Korean Personal Agent (Pickle-style) · `standalone` | `deepseek/deepseek-v4.1-flash` / `upstage/solar-pro4` (`0%`) | Solar 18.94/20 (`$0.48/1k`), DeepSeek 18.77/20 (0/0 D2/D3 leaks, 826ms) |
| `coding_workbench_hybrid` | Multi-File Coding Workbench · `hybrid_cascade` | `upstage/solar-pro4` → `anthropic/claude-sonnet-5.6` (`33%`) | 94.44% (+8.33pp vs Claude solo 86.11%, `-49.7%` cost) |
| `reasoning_jev_hybrid` | Reasoning & Judgment · `jev_verified_hybrid` | 3-Way (`deepseek`, `solar`, `gemma`) + JEV → `opus-5.5` (`28%`) | 13/13 unanimous (100%), split-only esc ties Opus 18/18 (`-21.5%`) |
| `long_term_memory_sovereign` | Long-Term Memory · `standalone` | `deepseek/deepseek-v3.2` / `upstage/solar-pro4` (`0%`) | LongMemEval-S n=120 67.50% (`-79.9%`, pref 88.9%) · *n=250 update: `V4.1-Flash` 72.40% (`$0.00145`, 530ms) > `V3.2` 68.80%* |

#### 6-Domain × 4-Frontier Cross-Matrix (`v7`, 2026-12-23, Self-Run Own-Harness)

- **Multi-File Coding (`n=36`, 5×4=20 pairs)**: **17W / 3T / 0L** (`Solar→Sol` **94.4% > 83.3%** `+11.1pp PASS_SUPERIOR`, `-47.8%`; `Solar→Sonnet` `$0.0089/task`, `+5.56pp` vs Opus `-74.3%`).
- **General Work (`n=18`, `Routed+JEV 27.8%`)**: **4/4 wins** (`Opus 18.26>18.01 -56.5%`, `Sonnet 18.26>18.16 -53.5%`, `Sol 18.45>18.41 -55.2%`, `Neon 18.36>18.27 -60.2%`).
- **KO Personal Agent (`24T`)**: **4/4 hybrid wins** (`-47.9%` to `-61.0%`, `0/0` D2/D3 leaks); `DeepSeek V4.1-Flash` solo tied #1 (`18.79`, `$0.41/1k`).
- **Hard Reasoning (`HARD_36`, `E1+JEV 16.7%`)**: `E1(DeepSeek+Solar+Gemma)` `27/27` unanimous (`0` false consensus) · **4/4 exact frontier parity** (`Opus 36/36 -46.9%`, `Sonnet 36/36 -16.0%`, `Sol 35/36 -41.8%`, `Neon 35/36 -59.9%`).
- **Long-Term Memory (`LongMemEval-S n=250`, zero-oracle)**: `V4.1-F→Neon(30%)` **75.2% > 74.0%** (`PASS_NON_INFERIOR`, `-59.6%`) · `V4.1-F→Sol(20%)` **74.4% > 73.6%** (`PASS_NON_INFERIOR`, `-74.3%`) · Opus (`-0.4pp`) / Sonnet (`-1.6pp`) near-ties (`INCONCLUSIVE`).
- **Character Chat (`4 locales × 30T`)**: **4/4 beat `Gemini 4 Neon`** (`-64.9%` to `-83.2%`), KO `DS→Opus` **18.98** (beats `Sol` `-70.0%`, `-80.3%` vs Opus). *Caveat: `qwen/qwen3.6-35b-a3b` burns excessive reasoning tokens at `effort: "low"` (33/36 empties on `HARD_36`).* Full matrix: [`docs/benchmarks.md`](./benchmarks.md).

#### Example (1): Preset Auto-Hybrid & `POST /v1/presets/resolve`

```bash
# Dry-run preview (0 LLM calls, zero secret exposure)
curl -fsS -X POST "$AME_BASE_URL/v1/presets/resolve" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{ "presetId": "en_character_chat", "userInput": "I feel completely hollow today.", "presetOptions": { "tier": "hybrid", "tension": 0.75 } }'

# Execute turn using presetId + presetAuth (+ optional presetOptions: tier, turnCategory, tension, affectiveMode, beatAdvance, verifier)
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/turn" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "userInput": "I feel completely hollow today.",
    "presetId": "en_character_chat",
    "presetAuth": { "provider": "openrouter", "apiKey": "'"$OPENROUTER_API_KEY"'" },
    "presetOptions": { "tier": "hybrid", "turnCategory": "climax", "tension": 0.8 }
  }'
```

#### Example (2): Direct Multi-LLM Selection (1–6 Models, `role` & `llmStrategy`)

`llmStrategy`: `"auto"` (default), `"cascade"`, `"failover"`, or `"consensus"` (up to 3 parallel primaries + optional `verifier`). Candidate `role`: `"primary"`, `"secondary"`, `"escalation"`, `"fallback"`, `"verifier"`.

```bash
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/turn" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "userInput": "Analyze the risk trade-offs in this contract clause.",
    "llmStrategy": "consensus",
    "llms": [
      { "provider": "openrouter", "model": "deepseek/deepseek-v4.1-flash", "apiKey": "'"$OPENROUTER_API_KEY"'", "role": "primary" },
      { "provider": "openrouter", "model": "upstage/solar-pro4", "apiKey": "'"$OPENROUTER_API_KEY"'", "role": "primary" },
      { "provider": "openrouter", "model": "anthropic/claude-sonnet-5.6", "apiKey": "'"$OPENROUTER_API_KEY"'", "role": "escalation" },
      { "provider": "openrouter", "model": "google/gemma-4-26b-a4b-it", "apiKey": "'"$OPENROUTER_API_KEY"'", "role": "fallback" }
    ]
  }'
```

- **Response `TurnResult.modelRouting`** (non-secret; omitted on legacy single-`llm` turns): `presetId`, `presetTier`, `strategy`, `primaryModel`, `selectedProvider`, `selectedModel`, `attemptedModels`, `escalatedToTier2`, `escalationReasons`, `failoverCount`, `consensusKind` (`unanimous|majority|split|single`), `verifierUsed`, `verifierCertainty`, `requireStrictJsonCheck`.
- **Compatibility Note**: OpenRouter `anthropic/claude-opus-5.6` and `claude-sonnet-5.6` automatically send `{ reasoning: { effort: "low" } }` to prevent HTTP 400.

### 9.4 AMB (`agentmemorybenchmark.ai`) Final Clean Option A · 12/12 Self-Run Summary (`22,202` Queries · Self-Hosted GPU `API $0`)

Evaluated across **12 benchmark axes (`11` suites / `23` splits · `22,202` total queries: `17,056` Track 1 retrieval across `5` suites / `17` splits + `5,146` Track 2 conversational across `6` suites / `6` splits)** on **100% unmodified upstream `hindsightai/agent-memory-benchmark`** (`AMB_HEAD = f98e7c5a78f61a1f63fbfde71189f4d21dfcfbf2`, `0` harness/dep edits) via a single MIT thin HTTP adapter `src/memory_bench/memory/ame.py` (Track 1 CRLF SHA256 `427db2e4fdbec2fadc0e204292546d8f9554e0911c84170382182df275b52b47` on `1eff1af`; Track 2 CRLF SHA256 `f1682de135a4fe359b56da60f17664bb642a9cdf5eb0c26d129527c9172ca765` on `947f954`, not re-run on `1eff1af`, `10/10` mocked unit tests; submitted AMB PR [`#120`](https://github.com/hindsightai/agent-memory-benchmark/pull/120) (open, unreviewed), commit `1eff1af`), pairing AME with sovereign self-hosted local GPU open-weight `Qwen/Qwen3-Embedding-4B` + `BAAI/bge-reranker-v2-m3` + `Qwen/Qwen3-VL-Embedding-2B` (**`$0` embed/rerank API**).
- **Hosted API vs. Track A GPU:** Hosted `https://artificialmind.me/ame-api` currently runs CPU `BM25+ + FastEmbed` edge profile, whereas Track A `Qwen3-4B + BGE` requires self-hosted GPU sidecars.
- **Integrity & Track 2 Routing Disclosure:** `0` errors, `0` fail-closed HTTP 503s (all 4 fail-closed guards ON), `0` uninitialized visual weights, `0` `bad_json`, `0` LongMemEval `answer_` gold-label leaks. **SupportBench Nextcloud is cleanly restored (`80.70%`, `92/114`, Solo #2/4)** and **Recall-Eval is 6/6 full (`676Q`, 6-split macro `87.14%` `#2/4`; 5-split excl. pi `88.77%` `#2/5`)**. Track 2 ran on commit `947f954` via unmodified `OpenAILLM` routed to OpenRouter (`openai:google/gemini-3.1-pro-preview` answer; `openai:google/gemini-2.5-flash-lite` judge on 5 splits, `openai:google/gemini-3.5-flash` on `beam:100k`; model default temperature vs. upstream `GeminiLLM` `temperature=0.0`; `1` clean retry on `personamem:32k`).
- **Commercial & Scope Disclosure:** `BEAM 10M` unrun; **`0` paid B2B contracts today**; compared against published AMB tables (independent verification pending).

> **Track A vs. Track B Separation:**
> - **Track A (`Self-Hosted Local GPU Qwen3 · AMB 12/12 Clean · API $0`):** Sovereign open-weight retrieval & reranking (`Qwen/Qwen3-Embedding-4B` + `BAAI/bge-reranker-v2-m3` + `Qwen/Qwen3-VL-Embedding-2B`) on 100% unmodified upstream AMB (`22,202` queries · manifest `5/6` conv `#2` · combined 12 axes `1× Tied #1` · `5× #2` · `1× #3` → `7/12 Top-3`, `8/12 Top-5`; requires self-hosted GPU sidecars, not active on hosted `https://artificialmind.me/ame-api`).
> - **Track B (`CPU-Only Kernel v4.8 · 7.51 ms / 108.9 MB`):** Zero-GPU stateful cognitive OS kernel (`p50 7.51 ms` prepare / `4.49 ms` settle, `108.86 MB` 18-row median RSS [`109.53 MB` 17-model same-harness], `2.04%` CPU) validated on the 18-LLM post-migration sweep (`3,078` QAs/arm, `0` errors, `0` D4 leaks), 10K-turn scale (`0.0%` delete residue, `0` cross-tenant leaks), and Egress & Action Gate (`15/15` structured D4 responses clean, `0 B` external egress, `actionRiskGate` & `POST /egress-check` hooks).

**Headline Standing (vs. Published AMB Tables):** **Same-harness official AMB manifest `5/6` conversational suites `#2`; combined 12 axes (`113` comparison entries = `101` peers + `12` AME): `1× Tied #1` (`Recall-Eval ShareGPT-ZH 100.00%`; plus `swe-chat-zh 90.00%` Solo #1/5) · `5× #2` · `1× #3` → `7/12 Top-3`, `8/12 Top-5`**:

| # | AMB Benchmark (Split) | Queries | Metric | **AME + Qwen3 + Rerank** | Self-Run Standing (vs. Published AMB) | Leader / Competitors Above & Below AME & Methodology Notes |
| :-: | :--- | ---: | :--- | :---: | :---: | :--- |
| 1 | **PrecisionMemBench** (`single-turn`) | `77` | Accuracy | **`77.92%`** (`60/77`) | **#2 / 13** | **Leader:** `hindsight-cloud` (`85.71%`) · Below: `open-knowledge-format` (`46.75%`) · `313.1 ms` |
| 2 | **ATM-Bench Retrieval** (`atm-bench`) | `1,013` | Recall@10 | **`83.78%`** (`R@100 93.96%`) | **#5 / 9** | **Leader:** `hindsight-knowledge` (`93.06%`) · Above: `Graphon V1` (`89.97%`) · Below: `Memexa` (`79.09%`) · `15,326` docs (`3,759` images + `533` videos), `NDCG@10 74.14%`, `2,901.0 ms` |
| 3 | **Recall-Eval ShareGPT-EN** (`sharegpt-en` · 6/6 full) | `100` | Found@8 | **`99.00%`** (`99/100`) | **Tied #2 / 5** | **Leader:** `hindsight-knowledge` (`100.00%`) · Tied: `funes 1.14.0` (`99.00%`) · `Hit@1 67.0%`, `Hit@5 99.0%`, `MRR 82.17%` · Full 6/6 (`676Q`): 6-split macro **`87.14%`** (`#2/4`), 5-split excl. pi **`88.77%`** (`#2/5`), `swe-chat-zh 90.00%` (Solo #1/5), `swe-chat-pt 86.11%`, `thomasmustier-pi-sessions 79.00%`, `funes-memory 68.75%` |
| 4 | **Recall-Eval ShareGPT-ZH** (`sharegpt-zh` · 6/6 full) | `100` | Found@8 | **`100.00%`** (`100/100`) | **Tied #1 / 5 (Perfect)** | **Tied Leader:** `hindsight-knowledge` (`100.00%`) · Below: `funes 1.14.0` (`98.00%`) · `Hit@1 74.0%`, `Hit@5 100.0%`, `MRR 86.83%` |
| 5 | **ViDoRe V3 Markdown** (`8/8`, 6-lang) | `14,514` | nDCG@10 | **`51.98%`** (`R@10 56.82%`) | **#7 / 14** all · **#4 / 10** 6-lang | **Leader:** `Mixedbread + reranker (EN)` (`69.91%`) · Below: `OpenAI 3-large (EN)` (`51.23%`), `Qwen3-8B (6-lang)` (`51.08%`) · `14,514Q` all-6-lang / `2,419Q` own-lang; native own-lang **`58.07%`** (`#6/10`) |
| 6 | **LegalBench-RAG** (`mini`) | `776` | Recall@5 | **`36.18%`** mean char R@5 (`333/776` = `42.91%` non-zero hit queries) | **#11 / 11** | **Leader:** `hindsight-knowledge (w/ filename)` (`94.97%`) · Above: `Jina v5 Text Small` (`39.90%`) · unmodified upstream AMB + thin HTTP adapter `ame.py` |
| 7 | **LoCoMo** (`locomo10`, `rag`) | `1,540` | Accuracy | **`91.23%`** (`1,405/1,540`) | **#3 / 15** overall · **#2 / 3** manifest | **Leader:** `hindsight` (`92.01%`) · Above: `MemMachine v0.2` (`91.69%`) · Below: `Honcho` (`89.90%`), `cognee` (`80.26%`), `hybrid-search` (`79.09%`) · `389.8 ms`; `locomo-fixed` 1,502Q ref `92.88%` |
| 8 | **LongMemEval-S** (`s`, `rag`) | `500` | Accuracy | **`80.80%`** (`404/500`) | **#9 / 24** overall · **#2 / 3** manifest | **Leader:** `hindsight` (`94.60%`) · Below: `TiMem` (`78.96%`), `hybrid-search` (`74.00%`) · `292.4 ms`, `0/500` `answer_` leaks |
| 9 | **PersonaMem 32k** (`32k`, `rag`) | `589` | Accuracy | **`74.53%`** (`439/589`) | **#4 / 4** | **Leader:** `hindsight` (`86.59%`) · Above: `cognee` (`81.83%`) · `238.7 ms`, 100% MCQ |
| 10 | **SupportBench Nextcloud** (`nextcloud`, `memory`) | `114` | Accuracy | **`80.70%`** (`92/114`) | **Solo #2 / 4** | **Cleanly restored** · **Leader:** `hindsight-support-linked` (`85.09%`) · Below: `hindsight-support-memory` (`74.56%`, `+6.14%p`), `hindsight-support-knowledge` (`71.05%`) |
| 11 | **LifeBench** (`en`, `rag`) | `2,003` | Accuracy | **`65.55%`** (`1,313/2,003`) | **Solo #2 / 4** overall · **#2 / 3** manifest | **Leader:** `hindsight` (`71.54%`) · Below: `hybrid-search` (`60.96%`, `+4.59%p`), `MemOS` (`55.22%`) · `500.4 ms` |
| 12 | **BEAM 100K** (`100k`, `rag`) | `400` | Rubric Mean (Pass) | **`65.39%`** mean (`69.25%` pass, `277/400`) | **Solo #2 / 5** overall · **#2 / 2** manifest | **Leader:** `hindsight` (`73.37%`) · Below: `Honcho` (`63.00%`, `+2.39%p`), `LIGHT` (`35.80%`), `RAG` (`32.30%`) · `605.8 ms`, `openai:google/gemini-3.5-flash` judge |

Full #1-to-last ranked competitor tables (113 comparison entries = 101 peers + 12 AME across 12 axes): [`docs/benchmarks.md`](./benchmarks.md) · Interactive ranked bar charts: [`docs/index.html#amb-benchmarks`](./index.html#amb-benchmarks).
