# Artificial Mind Engine (AME) B2B API Integration Manual (EN)

> **Version:** `v4.5.1` (`OpenAPI 3.1`) · **Production SaaS:** `https://thesoulthread.com/ame-api` · **Keyless Sandbox:** `https://thesoulthread.com/ame-demo` · **Interactive Web Manual:** [`docs/api-manual.html`](./api-manual.html) · **Korean Manual:** [`API_MANUAL_KO.md`](./API_MANUAL_KO.md)

AME is a **Stateful Cognitive OS Kernel** sitting above swappable stateless LLMs—enforcing persistent hybrid memory, causal affect (`D1`), offline circadian homeostasis (`D2`), atomic memory erasure (`D3`), unconscious vector isolation (`D4`), and epoch-aligned KV prefix caching as operating-system invariants.

With **Mode B (Zero-Key `Prepare → Direct Stream → Async Settle`)**, **customer LLM API keys never leave your infrastructure**, and **AME adds 0ms of streaming latency overhead** on user-facing SSE responses.

---

## 1. Mode B (Zero-Key) Architecture Flow

![AME B2B Mode B (Zero-Key) Architecture Flow (Light Editorial)](./charts/ame_mode_b_api_flow_en.svg)

<details>
<summary>View Original Dark-Theme Reference Diagram (KO)</summary>

![AME B2B Mode B (Zero-Key) Architecture Flow (Dark Reference)](./charts/ame_mode_b_api_flow_dark_ko.png)

</details>

### 3-Step Execution Loop

1. **Step 1 — `POST /v1/minds/{mindId}/prepare` (Sync ~20–80ms, Zero LLM Key Sent)**
   - Send only `userInput`, optional `rewardSignal`, and `outcomeTags`.
   - AME returns the prefix-aligned `Static Prefix(systemPrompt)` + `Volatile Tail(<system-reminder>)` + `promptCacheKey` + `providerCacheHints`, along with `turnTicketId`, `fepThoughtLock`, `hotAbstention`, `somaticHint`, and `domainOutputContract`.
2. **Step 2 — Direct Customer-Key SSE Streaming Call (0ms AME Streaming Tax)**
   - Stream directly from your chosen LLM (`OpenAI`, `Anthropic`, `Gemini`, `DeepSeek`, or private `vLLM`/`Ollama`) using your own credentials.
3. **Step 3 — `POST /v1/minds/{mindId}/settle` (Async Post-Stream)**
   - Submit `turnTicketId`, `rawReply`, and token `usage` (`promptTokens`, `completionTokens`, `cachedTokens`) asynchronously to commit memory, affect, epochs, and usage metrics.

---

## 2. Environments, Authentication, Idempotency & Rate Limits

| Environment | Base URL | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| **Production B2B SaaS** | `https://thesoulthread.com/ame-api` | Live Mode B / Sealed Kernel (`v4.5.1`) | `X-AME-API-Key` or `Authorization: Bearer` |
| **Hosted Keyless Sandbox** | `https://thesoulthread.com/ame-demo` | OpenAPI 3.1 contract testing & live console | Public / optional key |
| **Local Contract Sandbox** | `http://127.0.0.1:8090` | Local `npm run sandbox` integration & CI | Optional `AME_API_KEY` |

- **Auth Headers:** `X-AME-API-Key: <YOUR_AME_API_KEY>` or `Authorization: Bearer <YOUR_AME_API_KEY>`.
- **Idempotency:** Pass `Idempotency-Key: <uuid>` on `POST` mutations to prevent duplicate turn commits on retries.
- **Rate Limits:** Responses emit `X-RateLimit-Limit` and `X-RateLimit-Remaining`. On HTTP `429`, honor `Retry-After` (built into `@ame/sdk` and `ame_sdk`).

---

## 3. Complete Endpoint Reference (`spec/openapi.yaml` — 15 HTTP Operations)

| Method & Path | Auth | Purpose |
| :--- | :---: | :--- |
| `GET /v1/health` | Public | Gateway health, runtime mode (`sealed-kernel` / `sandbox-contract`), and version (`4.5.1`) |
| `GET /v1/livez` | Public | Lightweight liveness probe (`{ ok: true, status: "alive" }`) |
| `GET /v1/readyz` | Public | Readiness probe verifying storage and kernel state (`{ ok: true, status: "ready" }`) |
| `GET /v1/usage` | Required | Aggregated tenant Minds, turns, `promptTokens`, `completionTokens`, `cachedTokens`, and cache savings |
| `GET /v1/minds` | Required | Paginated Mind list (`?limit=50&offset=0`, D4-redacted summaries) |
| `POST /v1/minds` | Required | Create an isolated persistent Mind (`game_npc`, `companion_chat`, `counseling_coach`, `custom`) |
| `GET /v1/minds/{mindId}` | Required | Retrieve Mind metadata and `SafeTelemetry` |
| `DELETE /v1/minds/{mindId}` | Required | Permanently delete a Mind instance and purge its state |
| `POST /v1/minds/{mindId}/prepare` | Required | **Mode B Step 1**: Compute prefix-stable prompt package, `providerCacheHints`, and `turnTicketId` |
| `POST /v1/minds/{mindId}/settle` | Required | **Mode B Step 2**: Settle raw LLM completion and `usage` into memory, affect, and `domainOutput` |
| `POST /v1/minds/{mindId}/turn` | Required | **Mode A Proxy**: Single-request atomic prepare → ephemeral BYO-key LLM call → settle |
| `POST /v1/minds/{mindId}/idle-tick` | Required | **D2**: Offline circadian/homeostatic progression (`0..720h`) and `proactiveHint` |
| `DELETE /v1/minds/{mindId}/memories/{memoryId}` | Required | **D3**: Triple atomic memory revocation (Postgres + Redis epoch + derivative purge, `0.00%` residual) |
| `GET /v1/minds/{mindId}/telemetry` | Required | **D4**: Public telemetry snapshot with unconscious vectors strictly redacted (`d4Redacted: true`) |
| `POST /v1/minds/{mindId}/simulate-batch` | Required | Deterministic `100K–1M` turn convergence benchmark across 3 arms with zero LLM calls |

---

## 4. Quickstart Integration Snippets (`@ame/sdk` & `ame_sdk`)

### TypeScript (`@ame/sdk`) Mode B with `applyCacheHints`

```ts
import { AmeClient, applyCacheHints } from '@ame/sdk';

const ame = new AmeClient({
  baseUrl: 'https://thesoulthread.com/ame-api',
  apiKey: process.env.AME_API_KEY, // <YOUR_AME_API_KEY>
  authMode: 'bearer',
});

const prep = await ame.prepare(mindId, { userInput: 'Hey, remember my favorite tea?' });
const cacheHints = applyCacheHints(prep, 'openai'); // injects prompt_cache_key
```

### Python (`ame_sdk`) Mode B with `apply_cache_hints`

```python
import os
from ame_sdk import AmeClient, create_llm_adapter, run_turn_with_local_llm

client = AmeClient(
    base_url=os.environ.get("AME_BASE_URL", "https://thesoulthread.com/ame-api"),
    api_key=os.environ["AME_API_KEY"],  # <YOUR_AME_API_KEY>
    auth_mode="bearer",
)
mind = client.create_mind("companion_chat", {"name": "Aria", "role": "Companion", "language": "en"})
adapter = create_llm_adapter("openai", "gpt-4o-mini", api_key=os.environ["OPENAI_API_KEY"])  # <YOUR_LLM_API_KEY>
result = run_turn_with_local_llm(client, mind["mindId"], "Hello Aria!", adapter)
```

- **OpenAPI Spec:** [`spec/openapi.yaml`](../spec/openapi.yaml)
- **Enterprise Security & D3/D4:** [`docs/enterprise-security.md`](./enterprise-security.md)
- **Contact:** [help@artificialmind.me](mailto:help@artificialmind.me)
