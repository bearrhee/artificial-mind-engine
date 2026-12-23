# LLM Hot-Swap Adapters, 5-Tier SLM Presets & Model Routing ROI Guide

> Use the same mind ID when switching providers—or pair a Tier-1 Edge SLM (`Ollama $0` / `3–4B`) with a Tier-2 Active-3B MoE (`Solar Mini 4.5` / `Qwen4 35B-A3B`) via 2-Tier Hybrid escalation (`OpenAPI 1.3.0` / `GET /v1/presets`). Choose Mode A to have the gateway call the model, or Mode B to keep the model credential with your application.

---

## 1. Supported LLM Providers (6+1 Pluggable Adapters)

`LlmProviderConfig` in `spec/openapi.yaml`, along with `@ame/sdk` (`createLlmAdapter`) and `ame_sdk` (`create_llm_adapter`), natively supports the following 7 `provider` enum values:

| `provider` Value | Default Endpoint (when `baseUrl` is omitted) | Auth Header Mapping | Protocol Adapter Features |
| :--- | :--- | :--- | :--- |
| `openai` | `https://api.openai.com/v1` | `Authorization: Bearer <key>` | Standard `/chat/completions` mapping |
| `anthropic` | `https://api.anthropic.com` | `x-api-key`, `anthropic-version: 2023-06-01` | Automatic `system` block separation |
| `gemini` | `https://generativelanguage.googleapis.com/v1beta` | `x-goog-api-key` | Converts to `systemInstruction` + `contents` (`model`/`user`) |
| `deepseek` | `https://api.deepseek.com/v1` | `Authorization: Bearer <key>` | OpenAI-compatible chat completions + default low-cost benchmark backbone (`deepseek/deepseek-v4.1-flash`) |
| `openrouter` | `https://openrouter.ai/api/v1` | `Authorization: Bearer <key>` + `HTTP-Referer`/`X-Title` | Unified multi-model routing |
| `openai-compat` | `http://127.0.0.1:11434/v1` | Optional (`apiKey` may be omitted) | Connects to **Ollama · vLLM · LM Studio · air-gapped on-prem GPU servers** |
| `mock` | Local deterministic simulator | Not required | Tests domain JSON contracts, FEP, and HOT abstention without an API key |

---

## 2. Mode A (Proxy BYO-LLM) vs Mode B (Zero-Key Prepare/Settle)

Depending on enterprise security requirements and network topology, you can choose either execution pattern or mix them freely on a per-turn basis.

```mermaid
sequenceDiagram
  autonumber
  participant App as Client App / SDK
  participant Kernel as AME Sealed Kernel
  participant LLM as Swappable LLM (Cloud or Local vLLM)

  Note over App,LLM: Mode A - Proxy BYO-LLM (one application request)
  App->>Kernel: POST /v1/minds/{mindId}/turn (userInput + ephemeral llm.apiKey)
  Kernel->>LLM: Prompt (Key never persisted by AME)
  LLM-->>Kernel: Raw Reply
  Kernel-->>App: TurnResult (reply, domainOutput, kvCache, telemetry)

  Note over App,LLM: Mode B - Zero-Key Prepare/Settle (LLM Key Never Leaves Customer VPC)
  App->>Kernel: POST /v1/minds/{mindId}/prepare (userInput only)
  Kernel-->>App: PrepareTurnResponse (turnTicketId, systemPrompt, messages, safetyDirectives)
  App->>LLM: Direct Call from Customer Server / On-Prem GPU
  LLM-->>App: Raw Reply
  App->>Kernel: POST /v1/minds/{mindId}/settle (turnTicketId, rawReply, rewardSignal)
  Kernel-->>App: TurnResult (Settled State + Domain Output + D4 SafeTelemetry)
```

### When to Choose Which Mode

| Comparison Dimension | Mode A (`client.turn`) | Mode B (`prepare` → LLM → `settle`) |
| :--- | :--- | :--- |
| **LLM API Key Path** | Passed per request in payload (never persisted) | **LLM keys never transmitted to the AME kernel (Zero-Key)** |
| **Air-Gapped / On-Prem GPU** | Used when the kernel can reach the GPU endpoint | **Pairs a hosted AME API with on-prem vLLM/Ollama inside customer VPC** |
| **Voice-Enabled Robotics (`+ TTS`) & Edge AI** | Requires kernel reachability to inference endpoint | **Pairs local `vLLM`/`Ollama` + local neural TTS cleanly inside the robot/edge loop between `prepare` and `settle`** |
| **Application Calls per Turn** | 1 call (`POST /turn`) | 2 calls (`POST /prepare` + `POST /settle`) |
| **Local LLM Tool Chaining** | Delegated to standard kernel adapters | Caller freely injects streaming, private tools, and internal guardrails |

### Voice-Enabled Robotics (`+ TTS`) & Edge AI (`Mode B Zero-Key`)

Embodied robots and edge voice terminals can pair **local `vLLM`/`Ollama` + local neural TTS** cleanly with `Mode B` (`prepare` → local LLM + streaming neural TTS → `settle`) without sending LLM API keys or raw audio to AME (the configured endpoint still receives the transcript and reply):

1. **Prepare:** Submit the transcript, retain `turnTicketId`, and use the returned messages, sampling hints and safety directives.
2. **Local Inference & Neural TTS Playback**: Stream completions from on-device/edge `vLLM` or `Ollama` directly into local neural TTS for low-latency spoken dialogue, applying affective pacing without exposing raw kernel numbers (`D4`).
3. **Settle:** Send the final spoken text as `rawReply` with the same ticket. Read the domain output and telemetry for the next interaction.

---

## 3. 3-Line LLM Hot-Swap & Mode B Integration Examples

### TypeScript (`@ame/sdk`)

From the repository clone, use `npm install ./packages/sdk-ts` or `python -m pip install ./packages/sdk-python` for the language you use. Sandbox replies and cache estimates are illustrative.

```ts
import { AmeClient, createLlmAdapter, runTurnWithLocalLlm } from '@ame/sdk';

const client = new AmeClient({ visitorToken: crypto.randomUUID(), apiKey: process.env.AME_API_KEY, baseUrl: process.env.AME_BASE_URL || 'http://127.0.0.1:8090' });
const mind = await client.createMind({
  domain: 'game_npc',
  persona: { name: 'Thorin', role: 'Dwarf Blacksmith', language: 'en' },
});

// [Mode A] 3-line hot-swap: DeepSeek -> Anthropic -> Local vLLM/Ollama
const turn1 = await client.turn(mind.mindId, { userInput: 'Please repair my sword.', llm: { provider: 'deepseek', model: 'deepseek-chat', apiKey: process.env.DEEPSEEK_API_KEY } });
const turn2 = await client.turn(mind.mindId, { userInput: 'Do you remember the promise you just made?', llm: { provider: 'anthropic', model: 'claude-sonnet-4-5', apiKey: process.env.ANTHROPIC_API_KEY } });
const turn3 = await client.turn(mind.mindId, { userInput: 'I will come back tomorrow.', llm: { provider: 'openai-compat', model: 'qwen2.5:14b', baseUrl: 'http://127.0.0.1:11434/v1' } });

// [Mode B] Zero-Key: Run via internal/local adapter without sending LLM keys to AME
const localAdapter = createLlmAdapter({ provider: 'openai-compat', model: 'llama-3.3-70b', baseUrl: 'http://127.0.0.1:8000/v1' });
const turn4 = await runTurnWithLocalLlm(client, mind.mindId, { userInput: 'Let us review the trade terms again.', adapter: localAdapter, rewardSignal: 50 });
```

### Python (`ame_sdk`)

```python
import os
import uuid
from ame_sdk import AmeClient, create_llm_adapter, run_turn_with_local_llm

client = AmeClient(visitor_token=str(uuid.uuid4()), base_url="http://127.0.0.1:8090")
mind = client.create_mind(domain="companion_chat", persona={"name": "Seoyeon", "role": "AI Companion", "language": "en"})

# [Mode A] Instant provider hot-swap (preserving identical Mind state)
turn_1 = client.turn(mind["mindId"], user_input="I think I bombed my presentation today.", llm={"provider": "openai", "model": "gpt-4o-mini", "apiKey": os.environ["OPENAI_API_KEY"]})
turn_2 = client.turn(mind["mindId"], user_input="What goal did I set last week?", llm={"provider": "gemini", "model": "gemini-2.5-flash", "apiKey": os.environ["GEMINI_API_KEY"]})

# [Mode B] Zero-Key Prepare -> Local/Private LLM -> Settle
adapter = create_llm_adapter(provider="openai-compat", model="qwen2.5:14b", base_url="http://127.0.0.1:11434/v1")
turn_3 = run_turn_with_local_llm(client, mind["mindId"], user_input="I feel much calmer now.", adapter=adapter, reward_signal=30)
```

### Adapter Return Shapes & Automatic SDK Retry

- **Direct `generate(prep)` Return Shape (`@ame/sdk` vs. `ame_sdk`)**: Calling `createLlmAdapter(...).generate(prep)` directly returns an object `{ text, providerUsed, modelUsed, raw }` in TypeScript (`@ame/sdk`), whereas `create_llm_adapter(...).generate(prepared)` returns a plain `str` in Python (`ame_sdk`). Use `runTurnWithLocalLlm` / `run_turn_with_local_llm` to handle either return shape transparently across `prepare` → `generate` → `settle`:

```ts
// TypeScript (@ame/sdk): generate() returns { text, providerUsed, modelUsed, raw }
const { text, providerUsed, modelUsed, raw } = await localAdapter.generate(prep);
```

```python
# Python (ame_sdk): generate() returns str
raw_reply: str = adapter.generate(prep)
```

### Automatic Transient Error Retries (`AmeClient`)

- **Automatic Transient Error Retries (`AmeClient`)**: Both TypeScript (`@ame/sdk`) and Python (`ame_sdk`) `AmeClient` instances automatically retry transient HTTP `429`, `502`, `503`, and `504` responses using exponential backoff (`maxRetries=3` in TS, `max_retries=3` in Python).

### Mode A Preset Auto-Hybrid & Direct Multi-LLM Routing (1–6 Models)

`POST /v1/minds/{mindId}/turn` and `/turn/stream` support three compatible Mode A configurations (precedence: `llm` / `escalationLlm` → `llms` → `presetId` defaults):

1. **Legacy Single Model (`llm`)**: 100% backward-compatible single-provider call.
2. **Preset Auto-Hybrid (`presetId` + `presetAuth` + optional `presetOptions`)**: Select any of the 9 live-benchmarked `purposePresets` (`ko_character_chat`, `en_character_chat`, `zh_tw_character_chat`, `ja_character_chat`, `general_work_hybrid`, `ko_personal_agent_hybrid`, `coding_workbench_hybrid`, `reasoning_jev_hybrid`, `long_term_memory_sovereign`) or locale aliases (`ko`, `en`, `ja`, `zh-TW`), with `presetOptions.tier` (`"hybrid" | "tier1_only" | "ultra_budget" | "tier2_only"`).
3. **Direct Multi-LLM (`llms` 1–6 models + `llmStrategy`)**: Pass 1–6 `LlmCandidateConfig` objects with optional `role` (`"primary" | "secondary" | "escalation" | "fallback" | "verifier"`) and `llmStrategy` (`"auto" | "cascade" | "failover" | "consensus"`).

- **Dry-Run Preview**: Call `POST /v1/presets/resolve` (authenticated, 0 LLM calls, zero secrets returned) to inspect the resolved routing plan (`primary`, `consensusPeers`, `fallbacks`, `escalation`, `verifier`, `preDispatchEscalate`, `requireStrictJsonCheck`).
- **Telemetry**: Non-legacy turns emit `TurnResult.modelRouting` with non-secret selection and escalation metadata.
- **OpenRouter Claude 5.6 Compatibility**: `anthropic/claude-opus-5.6` and `claude-sonnet-5.6` via OpenRouter automatically send `{ reasoning: { effort: "low" } }` to prevent HTTP 400.

---

## 4. Benchmark Backbone Disclosure & Model Routing ROI Strategy

### Default benchmark backbone (DeepSeek v4.1 Flash) and standalone comparison (Gemma 4 26B)

The comparisons below identify both the backbone and the protocol. They are self-run results, not a ranking.

- **Default Benchmark Evaluation Backbone — `AME (DeepSeek v4.1 Flash)` (`deepseek/deepseek-v4.1-flash`)**:
  - **Memory (`LoCoMo Confirm-304` & `LoCoMo Full`)**: Uses `DeepSeek v4.1 Flash` as the primary low-cost baseline backbone (`71.7%` of `Confirm-304` questions; `70.4%` of `LoCoMo Full`) with selective **`Claude Sonnet-5` escalation** (`28.3%` / `29.6%`).
  - On standalone DeepSeek, self-run EQ-Bench 3 scored 77.59. Mode A HOT accuracy was 23/24 (95.83%), F1 0.9655, with 0/9 false abstentions. The D1 manipulation check was 141/144; only five of eight gates passed in that run.
- **Model-Agnostic Substrate Verification — `AME (Gemma 4 26B)` (`google/gemma-4-26b-a4b-it`, OpenRouter Standalone, `0%` Escalation)**:
  - The following are self-run results, not a ranking.
    - Confirm-304 (development subset, 2 of 10 conversations): DeepSeek 85.86%, Gemma 75.66%, full-context baseline 87.17%.
    - Self-run EQ-Bench 3: 46 scenarios × 4 turns, GPT-4o judge. Gemma 77.77; DeepSeek 77.59. Other protocols are not comparable.
    - Gemma scored 95.8% on the D1 manipulation check. FEP conflict lock was a deterministic input-format regression check, not an LLM capability score.
    - Safety-boundary preference was 44.74% in the v4.5.0 English evaluation.

| Benchmark / Invariant | `AME (DeepSeek v4.1 Flash)` *(Default Backbone)* | `AME (Gemma 4 26B)` *(Standalone `0%` Escalation)* |
| :--- | :--- | :--- |
| **Model Identifier & Routing** | `deepseek/deepseek-v4.1-flash` *(selective `Sonnet-5` escalation on `Confirm-304`/`LoCoMo Full`; standalone `0%` on `EQ-Bench 3`/`CogEval-v1`)* | `google/gemma-4-26b-a4b-it` *(OpenRouter standalone, `0%` escalation across all tracks)* |
| **Confirm-304 development subset** | 85.86% (full-context baseline 87.17%) | 75.66% |
| **Self-run EQ-Bench 3, 46 × 4 turns, GPT-4o judge** | 77.59 | 77.77 |
| **`CogEval-v1` `D1` (`p_CF`)** | **`97.9%`** (`141/144`) | **`95.8%`** |
| **FEP lock** | Deterministic input-format regression test | Independent of the LLM |
| **D4 request string scan, v2.1** | AME arm 0/12,109 | Across three arms 0/35,723 |
| **Safety-boundary preference** | v4.0, 300-turn evaluation: 100% | v4.5.0 English evaluation: 44.74% |

### Low-Cost Backbone + Selective Frontier Escalation (ROI #2)

Character.AI filed for Chapter 11 on 2026-10-12. That filing does not establish the costs of any particular routing policy.

The production dual-router uses DeepSeek for the baseline route and selectively escalates questions to Sonnet.

| Measured Benchmark | Low-Cost Cohort Share | Frontier Escalation Cohort | Achieved Accuracy & Cost/Latency Profile |
| :--- | :--- | :--- | :--- |
| **LoCoMo Full 10-Conv (`n=1,986`)** | **DeepSeek v4.1 Flash `70.4%`** (`1,398` questions) | **Claude Sonnet-5 `29.6%`** (`588` questions) | Overall **`77.24%`** (`1,534/1,986`, `0` errors)<br>OpenGateway Eco partial measured **`$0.3427` / `5,527` calls (`~$0.000062/call`)**, GPT-4o Judge `$0.8296` *(OpenRouter escalation cost accounted separately due to mid-run balance top-ups)* |
| **Paired Confirm-304 (`n=304`)** | **DeepSeek v4.1 Flash `71.7%`** (`218` questions) | **Claude Sonnet-5 `28.3%`** (`86` questions) | Overall **`85.86%`** (`261/304`, P50 `5,413 ms`), full-context baseline 87.17% (265/304), development subset (2 of 10 conversations) |
| **LoCoMo Smoke-160** | **DeepSeek v4.1 Flash `58.1%`** (`93` questions) | **Claude Sonnet-5 `41.9%`** (`67` questions) | Overall **`79.38%`** (`127/160`), P50 `6,133 ms` |

### Cache hints and troubleshooting
Read the optional `providerCacheHints` on `prepare`: OpenAI accepts `openai.prompt_cache_key`; for Anthropic, use the supplied cache control when supported. Do not synthesize missing hints. `kvCache.epoch` is a kernel marker, not a provider cache hit. Check provider usage for actual cache reads.

```ts
const hints = prep.providerCacheHints?.openai;
const cacheOptions = hints?.prompt_cache_key ? { prompt_cache_key: hints.prompt_cache_key } : {};
// Include cacheOptions in your OpenAI request, alongside the prepared messages.
```
If local inference fails, check that the process making the model call can reach `baseUrl`: in Mode A that is the gateway, in Mode B your application. A loopback address refers to the caller’s machine. On hosted AME, distinguish the AME access key from the model API key.
### Earlier model comparison and `AME v4.8` 5-Tier SLM & Hybrid MoE Presets

- **Earlier model comparison**: In earlier legacy-prompt `5-LLM × 300-turn` experiments, `Gemini 4 Carbon` scored `60.1%` humanness and `85.7%` safety while `Gemma 4 26B` scored `100.0%` safety (`pHolm = 0.0176`), whereas `Sonnet 5.5` exhibited over-intervention regression (`memory 20.2%`) under legacy unaligned prompts.

#### `AME v4.8` 4-Point Commercial ROI Ladder & 5 Canonical `/v1/presets` (`OpenAPI 1.3.0`)

`v4.8` eliminates the `v4.6.1` `-2.61%p` edge collapse & `O5 -24.97%p` clinical drop—restoring **`O5 70.29%` (`+24.25%p` vs `v4.6.1`)**, lifting **`O2 Temporal 65.45%` (`+34.45%p vs Bare`)**, lifting selective-attention accuracy **`+2.95%p vs v4.7`**, cutting **`O1` tokens `-19.5%`**, running `prepare` at **`p50 3.4 ms`**, and recording **`0/550` D4 boundary leaks** across all `16` runs:

| ROI Tier & Target Verticals | Preset ID (`GET /v1/presets`) | Adapter / Provider Setup | Measured `v4.8` Accuracy (`674` items) & Cost | Ideal Workload |
| :--- | :--- | :--- | :--- | :--- |
| **1. Free On-Device (`$0`)** — *Consumer OEMs · Automotive/Robotics* | `edge_standalone` (`tierProfile: "edge_compact"`) | `provider: "openai-compat"`, `baseUrl: "http://127.0.0.1:11434/v1"`, `model: "gemma4:e4b"` (`plainTextMode: true`, `allowZeroOverheadBypass: true`) | **`71.18%`** (`Core-5 71.28%`, `U3 90.00%`, **`$0`**) | Air-gapped laptops, smartphones/PCs/XR, offline companions & robotics |
| **Nano Edge** — *Consumer OEMs (Sub-2B NPU)* | `nano_on_device` (`tierProfile: "nano_edge"`) | `provider: "openai-compat"`, `model: "llama3.2:1b"` (optional edge adaptation) | **`34.22%`** (`Core-5 40.43%`, **`U1 Safety 62.50%` `2x`**, **`$0`**) | Sub-2B NPU deployment & hardware safety hardening |
| **2. Cloud Value Star (`$0.0176`)** — *B2B SaaS Copilots · Companions & NPCs* | `mid_moe_standalone` (`tierProfile: "standard"`) | `provider: "openrouter"`, `model: "upstage/solar-mini-4-5"` | **`80.10%`** (`Core-5 83.15%`, `U3 97.50%`, **`$0.0176`**) | High-margin B2C/B2B SaaS & game NPCs at sub-2¢ per 674-turn suite |
| **3. 2-Tier Hybrid MoE** — *Air-Gapped Defense · Digital Health · Edge IoT* | `hybrid_edge_moe` (`tierProfile: "edge_compact"`) | `llm`: `mistralai/ministral-3b-2512` (or `gemma-3-4b`) + `escalationLlm`: `upstage/solar-mini-4-5` (or `qwen4-35b-a3b`), `escalationPolicy: { enabled: true, fallbackToPrimaryOnError: true }` | **`65.22%` / `65.69%`** (`+10.67%p vs Bare`, selective local routing, `0` fallbacks, `Multi-Session 0%→40%`, `$0.1016–$0.1314`) | Defense/Sovereign VPCs (`U3 95%`), Senior Care (`O5 70.29%`), selectively escalating complex reasoning turns |
| **4. Top Sparse MoE (`$0.2894`)** — *Executive Copilots · Digital Health Ceiling* | `mid_moe_standalone` / `frontier_full` | `provider: "openrouter"`, `model: "qwen/qwen4-35b-a3b"` | **`82.97%`** (`Core-5 85.46%`, `O2 80.00%`, `O3 81.25%`, `$0.2894`) | Enterprise accuracy ceiling for open-weight sparse MoE & complex copilot workflows |

```ts
// 2-Tier Hybrid MoE Mode A example (Edge Tier-1 + Active-3B MoE Tier-2 escalation)
const turn = await client.turn(mind.mindId, {
  userInput: 'Compare my March and August trips and check if I missed any allergy note.',
  modelTier: 'edge',
  plainTextMode: true,
  allowZeroOverheadBypass: true,
  llm: { provider: 'openai-compat', model: 'gemma3:4b', baseUrl: 'http://127.0.0.1:11434/v1' },
  escalationLlm: { provider: 'openrouter', model: 'upstage/solar-mini-4-5', apiKey: process.env.OPENROUTER_API_KEY },
  escalationPolicy: { enabled: true, fallbackToPrimaryOnError: true, escalationModelTier: 'mid' },
});
```

---

## Related Documentation
- [5-Layer Cognitive OS Kernel Architecture](./architecture.md)
- [3+1 Domain Integration & Schema Guide](./domain-guide.md)
- [Full Benchmark Proof & Reproducibility Harness Guide](./benchmarks.md)
- [Enterprise Security · Interface Boundary · D3/D4 Guide](./enterprise-security.md)

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
