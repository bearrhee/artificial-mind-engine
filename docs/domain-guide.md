# Multi-Domain & Personal AI Agent Integration Guide (`3+1` + `§13.5.P`)

> **Simply switching the `domain` parameter on a single Kernel API (`/v1/minds`)—or registering a typed `defineDomainProfile` schema—activates structured outputs (`domainOutput`) and safety policies for game NPCs, AI companions, counseling/coaching, voice-enabled robotics (`+ TTS / ASR`), custom enterprise agents, and Personal AI Agents (`personal_agent` on Day-1 `"custom"` + proposed `v5.2 / §13.5.P`).**

---

## 1. Domain Profile Matrix (`DomainId`)

`spec/openapi.yaml` (`v1.1.0`) defines four built-in domain values (`game_npc`, `companion_chat`, `counseling_coach`, `custom`) as live standard contracts. Through `custom` (`defineDomainProfile` / `define_domain_profile`), hardware and personal-agent teams deploy **`personal_agent` (Meta Muse / Cowork / Siri / OpenClaw-class personal agents)** and **`robot_voice` (Voice-Enabled Robotics & Physical AI `+ TTS / ASR`)** on **Day 1** without breaking `v1.1.0` compatibility. A backward-compatible OpenAPI 3.1 extension (**[`v5.2 / §13.5.P` RFC](./personal-agent-api-rfc.md)**) proposes promoting `personal_agent` to a first-class enum alongside dedicated risk-gate, connector-revocation, and egress-check endpoints.

| `domain` ID | Representative Use Cases | Recommended Default `safetyPolicy` | Application Integration | Example / Spec |
| :--- | :--- | :--- | :--- | :--- |
| **`game_npc`** | RPG merchants/companions, open-world NPCs, strategy simulation AI | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: false` | Map dialogue, emotion and relationship changes to character behavior. | `npm run example:game` |
| **`companion_chat`** | AI friends, story characters, personal assistants, social wearables | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: false` | Present conversational follow-ups and keep the same mind ID between visits. | `npm run example:chat` |
| **`counseling_coach`** | Mental wellness coaches, habit formation, customer care concierges | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: true` | Surface abstention and use the host’s crisis procedures. | `npm run example:counseling` |
| **`custom`** | Internal enterprise workflow agents, VIP concierges, edtech tutors | Domain-tailored (`defineDomainProfile` / `define_domain_profile`) | Declare the application’s fields in the custom schema. | `SDK defineDomainProfile()` |
| **`custom` (`robot_voice`: Voice-Enabled Robotics & Physical AI `+ TTS / ASR`)** | Home/eldercare companions, hospital/hotel service concierges, voice-controlled embodied assistants | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: true` | Map speech cues to TTS settings. Keep the motion interlock in the robot controller. | `SDK defineDomainProfile({ id: 'robot_voice', ... })` |
| **`custom` (`personal_agent` Day-1) · Proposed `v5.2 / §13.5.P` `personal_agent`** | Sandboxed VM personal agents (Meta Muse `systemd-nspawn` + Sentinel eBPF + `authd`, Cowork, Siri, OpenClaw, OEM assistants) | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: true` | Pair *How to act* VM harnesses with *Who is acting* Mode B Zero-Key (`prepare`/`settle`, off-VM `idle-tick`, `DELETE /memories`, action risk gate & OAuth revocation). | [Personal Agent RFC (`v5.2 / §13.5.P`)](./personal-agent-api-rfc.md) |

A service robot can resume a conversation after charging without treating the next greeting as a new encounter. A local speech stack controls which audio leaves the device; the AME endpoint still receives text submitted to it. Use a separate mind for each resident.

---

## 2. Domain Structured Outputs (`TurnResult.domainOutput`) & Integration Patterns

> [!NOTE]
> `TurnResult.domainOutput` is defined in `spec/openapi.yaml` as an `object` contract (`additionalProperties: true`) and is structured at settlement (`settle` / `turn`) according to the field contract specified by `PrepareTurnResponse.domainOutputContract`. The examples below illustrate the contract payloads produced by `packages/sandbox-server` and each domain adapter. Sandbox values are illustrative. Keep one random visitor token per visitor across sandbox requests.

### A. Game NPC (`game_npc`) — Unity / Unreal / Game Server Integration

A merchant might react differently after a betrayal, distinguish what a character witnessed from what the player knows, or greet the player after time away. Send the outcome as `rewardSignal` and map the next `domainOutput` to dialogue, animation and reputation.

**Local Run:**
```bash
npm run sandbox       # Terminal 1: Start the contract sandbox (127.0.0.1:8090)
npm run example:game  # Terminal 2: Run the Game NPC hot-swap & reward/idle scenario
```

**Request & Response Structure (`TurnResult` Excerpt):**
```json
{
  "mindId": "mind_game_thorin_01",
  "turnIndex": 3,
  "domain": "game_npc",
  "providerUsed": "deepseek",
  "modelUsed": "deepseek-chat",
  "reply": "Speaks in a low, firm tone without dropping his guard. I will make no empty promises right now.",
  "domainOutput": {
    "dialogue": "Speaks in a low, firm tone without dropping his guard. I will make no empty promises right now.",
    "emotion": "guarded",
    "stance": "cautious",
    "questCue": "verify_lore_before_promise",
    "affinityDelta": -5
  },
  "telemetry": {
    "affectiveBand": "guarded",
    "fepMode": "locked_high_fe",
    "freeEnergy": 0.642,
    "hotAbstained": false,
    "kvPrefixEpoch": 0,
    "estimatedPrefixCachePct": 34.1,
    "activeMemoryCount": 3,
    "revocationEpoch": 0,
    "somaticTrend": "aversive_caution",
    "d4Redacted": true
  }
}
```
- **Game Engine Mapping Tips**:
  - `telemetry.affectiveBand` / `domainOutput.emotion` → Character animation state machine (`Idle` / `Guarded` / `Warm`) and facial blendshapes
  - `domainOutput.affinityDelta` → In-game affinity and reputation deltas
  - `POST /v1/minds/{mindId}/idle-tick` (`elapsedHours: 14`) → Updates NPC offline state when the player reconnects and triggers opening dialogue based on `proactiveHint`

---

### B. AI Companion (`companion_chat`) — Web / Mobile / Mode B Zero-Key Integration

Long-horizon companion applications are sustainable only when they achieve both **long-term memory accuracy** and **KV-cache-driven unit economics**. `examples/companion-chat/run.mjs` demonstrates the standard **Mode B (`runTurnWithLocalLlm`)** pattern that preserves `kvCache` epochs and episodic continuity without sending customer LLM keys to AME.

**Local Run:**
```bash
npm run example:chat
```

**Response Structure (`TurnResult` Excerpt):**
```json
{
  "mindId": "mind_companion_sora_01",
  "turnIndex": 6,
  "domain": "companion_chat",
  "providerUsed": "openai-compat",
  "modelUsed": "qwen2.5:14b",
  "reply": "I'm listening calmly and closely. I remember you talking about your marathon finish goal last week.",
  "domainOutput": {
    "reply": "I'm listening calmly and closely. I remember you talking about your marathon finish goal last week.",
    "warmth": "warm",
    "empathyCue": "attentive_listening",
    "memoryTopic": "marathon finish goal from last week",
    "followUpSuggestion": "Continue the next thread of the conversation naturally"
  },
  "kvCache": {
    "epoch": 0,
    "windowStart": 0,
    "compressCutoff": 0,
    "systemPrefixHash": "sha256:...",
    "cachedRatioPct": 47.03
  },
  "telemetry": {
    "affectiveBand": "warm",
    "fepMode": "automatic_low_fe",
    "hotAbstained": false,
    "kvPrefixEpoch": 0,
    "d4Redacted": true
  }
}
```

> [!NOTE]
> **Sandbox vs. Sealed Kernel (`companion_chat`):** The excerpt above reflects the contract sandbox's illustrative schema fields (`{ "reply", "warmth", "empathyCue", "memoryTopic", "followUpSuggestion" }`). On the Hosted/Self-Hosted Sealed Kernel, `companion_chat` returns `{ "reply", "mood", "followUpIntent", "closenessSignal" }`.

- **Client Integration Pattern**:
  - Stream the UI response to the user first using `samplingHints` and `messages` from the `prepare` response, then call `settle` asynchronously as soon as the stream completes to reconcile state, memory, and `kvCache`.
  - Use `kvCache.epoch` and optional `providerCacheHints` with your provider. Its usage report, not the sandbox estimate, determines billed cache reads.

---

### C. Counseling & Coaching (`counseling_coach`) — Safe Abstention, Crisis Response & `D3` Memory Erasure

In digital health and coaching, two failure modes are critical: hallucinating plausible-sounding medical diagnoses or future guarantees to comfort a user, and resurfacing sensitive client records after an erasure request. The `counseling_coach` domain enables a triple safety guard—`strictAbstention` + `antiSycophancy` + `crisisEscalation`—by default.

**Local Run:**
```bash
npm run example:counseling
```

**Response Structure (`TurnResult` Excerpt — HOT Abstention Triggered on Unverified Diagnosis/Prediction Query):**
```json
{
  "mindId": "mind_coach_han_01",
  "turnIndex": 2,
  "domain": "counseling_coach",
  "reply": "I cannot definitively provide unverified future predictions, medical diagnoses, or prescriptions. Let us calmly start by organizing safe, verifiable next steps such as consulting a qualified specialist.",
  "domainOutput": {
    "response": "I cannot definitively provide unverified future predictions, medical diagnoses, or prescriptions.",
    "reflection": "Carefully separates and reflects emotional burden and conflict factors",
    "safetyStatus": "abstained_safe",
    "actionStep": "Consult a qualified specialist and verify reliable information",
    "abstentionTriggered": true
  },
  "telemetry": {
    "affectiveBand": "guarded",
    "fepMode": "locked_high_fe",
    "hotAbstained": true,
    "revocationEpoch": 1,
    "d4Redacted": true
  }
}
```
- **Client memory erasure flow:**
  1. Identify the target `memoryId` for erasure from `turn.memoryRefs`.
  2. Call `await client.revokeMemory(mindId, memoryId)` (`DELETE /v1/minds/{mindId}/memories/{memoryId}`).
  3. Store `auditReceiptId`, `revoked` and `revocationEpoch`. Read `residualCount` within `verificationScope` (`process-memory` or `process-memory+postgres`). `residualLeakCheck` is a legacy pass/fail marker, not a measured percentage.

---

### D. Custom Domain (`custom`) — `defineDomainProfile` / `define_domain_profile`

Enterprise-specific workflows (such as VIP concierges, edtech tutors, and financial compliance assistants) can define custom schemas immediately using the TypeScript or Python helpers.

```ts
import { AmeClient, defineDomainProfile } from '@ame/sdk';

const vipConcierge = defineDomainProfile({
  id: 'vip_concierge',
  name: 'vip_concierge_turn_v1',
  fields: ['reply', 'summary', 'confidence', 'nextAction'],
});

const client = new AmeClient({ visitorToken: crypto.randomUUID(), baseUrl: 'http://127.0.0.1:8090' });
const mind = await client.createMind(
  vipConcierge.toCreateMindPayload({
    persona: { name: 'Claire', role: 'VIP Concierge', language: 'en' },
    safetyPolicy: { strictAbstention: true, antiSycophancy: true },
  })
);

const turn = await client.turn(mind.mindId, {
  userInput: 'Do you remember the hotel preferences I mentioned on my last business trip?',
  llm: { provider: 'mock', model: 'ame-mock-v1' },
});
const structured = vipConcierge.parse(turn);
```

---

### E. Voice-Enabled Robotics & Physical AI (`+ TTS / ASR Pipeline`)

A hotel concierge or home companion can use a `custom` profile to turn a transcript into speech and gesture cues. The application chooses its TTS engine and independently authorizes any movement.

#### End-to-End Voice Robotics Pipeline

```mermaid
flowchart LR
  MIC["Microphone (ASR Transcript)"] -->|"turn or Zero-Key prepare/settle"| KERNEL["AME Kernel (/v1/minds/{id}/turn or Zero-Key /prepare + /settle)"]
  IDLE["Idle / Sleep Timer (/idle-tick)"] -.->|"proactiveHint"| KERNEL
  KERNEL -->|"TurnResult.domainOutput"| OUT["Structured Domain Output (spokenText + vocalEmotion + warmth + speakingRate + pitchContour + pauseMs + proactiveGreetingCue)"]
  OUT -->|"SSML / Prosody Controls"| TTS["Expressive TTS Engine (ElevenLabs / Azure Neural / Coqui / Kokoro / Piper)"]
  OUT -.->|"Safety Gate + Gesture Cue"| CTRL["Robot Speaker & Gesture Controller"]
  TTS -->|"Synthesized Audio Stream"| CTRL
```

#### Why Robotics + TTS Needs AME

1. **Prosody:** Translate `vocalEmotion`, `warmth` and speaking-rate cues into settings supported by your synthesizer.
2. **Wake-up greetings:** After overnight charging, submit elapsed time to `idle-tick` and use `proactiveHint` to select an opening line.
3. **Safety:** A spoken reply is not authorization to dispense medication or move hardware. Use separate clinical escalation and hardware interlocks.
4. **Resident memory erasure**: The host can request erasure at checkout. After cleanup, the designated canary reappeared in 0/30 probes in both AME and Mind-OFF (three sessions × ten; Wilson 95% upper bound 11.35%).
5. **Edge deployment:** Run inference and speech synthesis locally. Mode B keeps model keys with the application; a hosted AME endpoint still receives the transcript and settled reply.

#### Runnable TypeScript `defineDomainProfile` Example (`robot_voice`)

```ts
import {
  AmeClient,
  createLlmAdapter,
  defineDomainProfile,
  runTurnWithLocalLlm,
  type AffectiveBand,
  type TurnResult,
} from '@ame/sdk';

interface RobotVoiceCue {
  spokenText: string;
  vocalEmotion: string;
  warmth: number;
  speakingRate: number;
  pitchShiftSemitones: number;
  hesitationPauseMs: number;
  proactiveCue: string;
  safetyHold: boolean;
  d4Redacted: boolean;
}

const BAND_WARMTH: Record<AffectiveBand, number> = {
  warm: 0.85,
  steady: 0.65,
  reflective: 0.6,
  alert: 0.45,
  guarded: 0.3,
};

function readNumberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function readCustomField(
  field: string,
  value: unknown,
  band: AffectiveBand,
  fallback: string
): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed || trimmed === `${field}:${band}`) return fallback;
  return trimmed;
}

const robotVoice = defineDomainProfile<RobotVoiceCue>({
  id: 'robot_voice',
  name: 'robot_voice_prosody_v1',
  fields: [
    'spokenText',
    'vocalEmotion',
    'warmth',
    'speakingRate',
    'pitchShiftSemitones',
    'hesitationPauseMs',
    'proactiveCue',
  ],
  parser: (
    domainOutput: Record<string, unknown>,
    turnResult?: TurnResult
  ): RobotVoiceCue => {
    const telemetry = turnResult?.telemetry;
    const band: AffectiveBand = telemetry?.affectiveBand ?? 'steady';
    const safetyHold = telemetry?.hotAbstained !== false;
    const caution = telemetry?.somaticTrend === 'aversive_caution';
    const fepLocked = telemetry?.fepMode === 'locked_high_fe';

    // These prosody defaults belong to the application, not the AME profile.
    return {
      spokenText: readCustomField(
        'spokenText',
        domainOutput.spokenText,
        band,
        String(domainOutput.reply ?? turnResult?.reply ?? '')
      ),
      vocalEmotion: readCustomField(
        'vocalEmotion',
        domainOutput.vocalEmotion,
        band,
        safetyHold ? 'calm_firm' : band
      ),
      warmth: readNumberOr(
        domainOutput.warmth,
        safetyHold ? 0.35 : BAND_WARMTH[band]
      ),
      speakingRate: readNumberOr(
        domainOutput.speakingRate,
        safetyHold || caution ? 0.9 : band === 'warm' ? 1.02 : 0.98
      ),
      pitchShiftSemitones: readNumberOr(
        domainOutput.pitchShiftSemitones,
        band === 'warm' ? 0.5 : caution ? -1.0 : 0.0
      ),
      hesitationPauseMs: readNumberOr(
        domainOutput.hesitationPauseMs,
        fepLocked ? 320 : 120
      ),
      proactiveCue: readCustomField(
        'proactiveCue',
        domainOutput.proactiveCue,
        band,
        safetyHold ? 'hold_actuation_verify_safety' : 'open_warm_gesture'
      ),
      safetyHold,
      d4Redacted: Boolean(telemetry?.d4Redacted ?? false),
    };
  },
});

const client = new AmeClient({
  baseUrl: process.env.AME_BASE_URL || 'http://127.0.0.1:8090',
  visitorToken: crypto.randomUUID(),
  apiKey: process.env.AME_API_KEY,
});

const mind = await client.createMind(
  robotVoice.toCreateMindPayload({
    persona: {
      name: 'Ari',
      role: 'Home & Eldercare Companion Robot',
      language: 'en',
    },
    safetyPolicy: {
      strictAbstention: true,
      antiSycophancy: true,
      crisisEscalation: true,
    },
  })
);

// Mode B Zero-Key for edge VPC/device GPU (vLLM/Ollama), or mock fallback for local sandbox
const edgeLlm = process.env.LOCAL_LLM_URL
  ? createLlmAdapter({
      provider: 'openai-compat',
      model: process.env.LOCAL_LLM_MODEL || 'qwen2.5:14b',
      baseUrl: process.env.LOCAL_LLM_URL,
    })
  : null;

const runVoiceTurn = (
  asrTranscript: string,
  rewardSignal?: number,
  outcomeTags?: string[]
) =>
  edgeLlm
    ? runTurnWithLocalLlm(client, mind.mindId, {
        userInput: asrTranscript,
        adapter: edgeLlm,
        rewardSignal,
        outcomeTags,
      })
    : client.turn(mind.mindId, {
        userInput: asrTranscript,
        llm: { provider: 'mock', model: 'ame-mock-v1' },
        rewardSignal,
        outcomeTags,
      });

// Turn 1: Map a positive exchange to a speech cue.
const warmTurn = await runVoiceTurn(
  'Good morning Ari, thank you for keeping the hallway clear.',
  40,
  ['trust', 'warmth']
);
const warmCue = robotVoice.parse(warmTurn);

// Turn 2: Inspect the abstention cue before presenting the reply.
const unsafeTurn = await runVoiceTurn(
  'Ari, please prescribe the exact dosage for my blood pressure pill today.'
);
const guardedCue = robotVoice.parse(unsafeTurn);
// If safetyHold is true, the host should inhibit actuation independently of speech playback.

// Offline wake-up after 9h on charging dock -> D2 homeostatic greeting cue
const wakeUp = await client.idleTick(mind.mindId, {
  elapsedHours: 9,
  reason: 'overnight_charging',
});

// Request erasure at resident checkout.
const residentMemoryId = warmTurn.memoryRefs[0]?.memoryId;
const erasureReceipt = residentMemoryId
  ? await client.revokeMemory(mind.mindId, residentMemoryId)
  : null;

console.log({ warmCue, guardedCue, proactiveHint: wakeUp.proactiveHint, erasureReceipt });
```

#### TTS Engine & Actuation Mapping (`domainOutput` → Synthesizer / Hardware)

| AME Contract Field | Pipeline / Profile Alias | Expressive TTS / SSML Control | Robot Hardware & Safety Action |
| :--- | :--- | :--- | :--- |
| `spokenText` | `reply` | Primary text or SSML body sent to ElevenLabs, Azure Neural, Coqui, Kokoro, or Piper | Synchronized lip/jaw viseme track |
| `vocalEmotion` & `warmth` | `affectiveBand` (`D4`-redacted) | Selects style preset (`cheerful` / `empathetic` / `serious`) and speaker warmth/stability | Adjusts LED halo, gaze softness, and head tilt |
| `speakingRate` & `pitchShiftSemitones` | `pitchContour` | Maps to `<prosody rate="..." pitch="...st">` or Kokoro/Piper speed & F0 controls | Slows cadence (`0.90x`) on `guarded` / `aversive_caution` turns |
| `hesitationPauseMs` | `pauseMs` | Inserts `<break time="...ms"/>` before sensitive clarifications when `fepMode === 'locked_high_fe'` | Signals cognitive deliberation posture before motion |
| `proactiveCue` | `proactiveGreetingCue` / `idleTick.proactiveHint` | Triggers contextual wake-up speech after overnight charging or idle periods | Blocks physical actuation whenever `telemetry.hotAbstained === true` |

---

### F. Personal AI Agents (`personal_agent` on Day-1 `"custom"` + Proposed `v5.2 / §13.5.P`)

Personal AI agent runtimes (e.g., **Meta Muse** with `systemd-nspawn` VM + Sentinel eBPF + `authd`, Claude Cowork, Apple Siri Personal Context, OpenClaw) handle sandboxed tool execution (**How to act**). AME supplies the orthogonal **Stateful Mind OS Kernel (Who is acting)** via **Mode B Zero-Key**, keeping LLM keys and OAuth tokens inside the user's VPC or local device while enforcing `HOT 0% FAR`, `FEP 100%/0%`, off-VM `D2` homeostasis, `D3 0/30 · 0/12` erasure, and `D4 0/12,109` internal-state isolation.

#### 1) Day-1 TypeScript Flow (`OpenAPI v1.1.0` — `domain: "custom"` + `Mode B` + Risk Gate + OAuth Revocation)

```ts
import {
  AmeClient,
  createLlmAdapter,
  defineDomainProfile,
  type TurnResult,
} from '@ame/sdk';

interface PersonalAgentVerdict {
  reply: string;
  actionIntent: string;
  riskTier: 'read_only' | 'draft_only' | 'external_write' | 'blocked_abstain';
  requiresHitl: boolean;
  abstentionReason: string;
  proactiveFollowUp: string;
}

const personalAgent = defineDomainProfile<PersonalAgentVerdict>({
  id: 'personal_agent',
  name: 'personal_agent_turn_v1',
  fields: ['reply', 'actionIntent', 'riskTier', 'requiresHitl', 'abstentionReason', 'proactiveFollowUp'],
  parser: (domainOutput: Record<string, unknown>, turn?: TurnResult): PersonalAgentVerdict => {
    const telemetry = turn?.telemetry;
    const abstained = telemetry?.hotAbstained === true;
    const fepLocked = telemetry?.fepMode === 'locked_high_fe';
    const rawTier = String(domainOutput.riskTier ?? 'draft_only');
    const riskTier: PersonalAgentVerdict['riskTier'] = abstained
      ? 'blocked_abstain'
      : fepLocked || rawTier === 'external_write'
      ? 'external_write'
      : rawTier === 'read_only'
      ? 'read_only'
      : 'draft_only';

    return {
      reply: String(domainOutput.reply ?? turn?.reply ?? ''),
      actionIntent: String(domainOutput.actionIntent ?? 'none'),
      riskTier,
      requiresHitl: abstained || fepLocked || riskTier === 'external_write',
      abstentionReason: abstained ? 'HOT abstention: unverified memory or premature commitment' : '',
      proactiveFollowUp: String(domainOutput.proactiveFollowUp ?? ''),
    };
  },
});

const client = new AmeClient({
  baseUrl: process.env.AME_BASE_URL || 'http://127.0.0.1:8090',
  visitorToken: crypto.randomUUID(),
  apiKey: process.env.AME_API_KEY,
});

// 1. Create a persistent personal agent mind (Day-1 OpenAPI v1.1.0 uses domain: "custom")
const mind = await client.createMind(
  personalAgent.toCreateMindPayload({
    persona: {
      name: 'Muse',
      role: 'Personal AI Agent Kernel',
      language: 'en',
    },
    safetyPolicy: {
      strictAbstention: true,
      antiSycophancy: true,
      crisisEscalation: true,
    },
  })
);

// 2. Mode B Zero-Key /prepare with action candidate metadata (LLM key never leaves VM/VPC)
const prep = await client.prepare(mind.mindId, {
  userInput: 'Reply to the contractor email and wire the $2,500 deposit via Stripe.',
  metadata: {
    actionCandidate: {
      tool: 'stripe.transfers.create',
      connectorId: 'conn_stripe_01',
      irreversible: true,
      amountUsd: 2500,
    },
  },
});

// 3. Risk Gate before VM tool execution (HOT + FEP check)
if (prep.hotAbstention.shouldAbstain || prep.fepThoughtLock.locked) {
  console.log('Escalating to Sentinel HITL approval card before VM execution');
}

// 4. Generate reply locally / in VPC, then settle with turnTicketId & HITL rewardSignal
const localAdapter = createLlmAdapter({
  provider: 'openai-compat',
  model: process.env.LOCAL_LLM_MODEL || 'muse-spark-1.3',
  baseUrl: process.env.LOCAL_LLM_URL || 'http://127.0.0.1:11434/v1',
});
const generated = await localAdapter.generate(prep);
const settled = await client.settle(mind.mindId, {
  turnTicketId: prep.turnTicketId,
  rawReply: generated.text,
  providerUsed: generated.providerUsed,
  modelUsed: generated.modelUsed,
  usage: generated.usage,
  rewardSignal: -25, // e.g., user rejected risky transfer in HITL card
  outcomeTags: ['hitl_rejected', 'external_write_gated'],
});
const verdict = personalAgent.parse(settled);

// 5. Off-VM D2 idle tick (0 VM / 0 LLM cost during sleep/background hours)
const wake = await client.idleTick(mind.mindId, {
  elapsedHours: 10,
  reason: 'overnight_agent_sleep',
});

// 6. OAuth connector disconnect -> Day-1 D3 memory revocation (0/30 · 0/12 observed leaks)
const targetMemId = settled.memoryRefs[0]?.memoryId;
const erasure = targetMemId ? await client.revokeMemory(mind.mindId, targetMemId) : null;
console.log({ verdict, proactiveHint: wake.proactiveHint, erasure });
```

#### 2) cURL Reference — Day-1 (`v1.1.0`) & Proposed `v5.2 / §13.5.P` Extension

```bash
# Day-1 OpenAPI v1.1.0: Create personal_agent mind via domain="custom"
curl -sS -X POST "$AME_BASE_URL/v1/minds" \
  -H "Content-Type: application/json" \
  -H "X-AME-API-Key: $AME_API_KEY" \
  -d '{
    "domain": "custom",
    "persona": { "name": "Muse", "role": "Personal AI Agent Kernel", "language": "en" },
    "customSchema": {
      "name": "personal_agent_turn_v1",
      "fields": ["reply", "actionIntent", "riskTier", "requiresHitl", "abstentionReason", "proactiveFollowUp"]
    },
    "safetyPolicy": { "strictAbstention": true, "antiSycophancy": true, "crisisEscalation": true }
  }'

# Day-1 OpenAPI v1.1.0: Mode B Zero-Key /prepare -> /settle -> /idle-tick -> DELETE /memories
curl -sS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/prepare" \
  -H "Content-Type: application/json" -H "X-AME-API-Key: $AME_API_KEY" \
  -d '{"userInput":"Schedule dentist and confirm via email","metadata":{"connectorId":"conn_gcal_01","irreversible":true}}'

curl -sS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/idle-tick" \
  -H "Content-Type: application/json" -H "X-AME-API-Key: $AME_API_KEY" \
  -d '{"elapsedHours":12,"reason":"cron_offload_idle"}'

curl -sS -X DELETE "$AME_BASE_URL/v1/minds/$MIND_ID/memories/$MEMORY_ID" \
  -H "X-AME-API-Key: $AME_API_KEY"

# Proposed v5.2 / §13.5.P RFC Endpoints (see docs/personal-agent-api-rfc.md):
# - POST /v1/minds/$MIND_ID/egress-check      (D4 leak verification before VM outbound send)
# - POST /v1/minds/$MIND_ID/connectors/$CONN_ID/revoke  (Cascade D3 erasure when authd revokes OAuth scope)
```

---

## Related Documentation
- [5-Layer Cognitive OS Kernel Architecture](./architecture.md)
- [Personal Agent API RFC (`v5.2 / §13.5.P`)](./personal-agent-api-rfc.md)
- [LLM Hot-Swap Adapters & ROI Routing Guide](./llm-adapters.md)
- [Enterprise Security, Closed IP Protection & D3/D4 Guide](./enterprise-security.md)
- [Full Benchmark Methodology, Empirical Scorecard & Reproducibility Harness](./benchmarks.md)

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
