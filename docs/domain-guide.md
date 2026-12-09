# Multi-Domain, Edge SLM & Personal AI Agent Integration Guide (`v1.3.0`)

> **Simply switching `domain` (`game_npc`, `companion_chat`, `counseling_coach`, `personal_agent`, `custom`) and `modelTier` / `tierProfile` (`nano`, `edge`, `mid`, `frontier`)—or querying `GET /v1/presets`—activates structured outputs (`domainOutput`), 5-Tier SLM KV budgeting, Zero-Token Passthrough, Dual-Stage Precompute, and 2-Tier Hybrid MoE escalation on `OpenAPI v1.3.0` / Kernel `v4.8.0`.**

---

## 1. Domain Profile Matrix (`DomainId`)

`spec/openapi.yaml` (`v1.2.0`, 100% backward-compatible with `v1.1.0`) defines **5 built-in domain values** (`game_npc`, `companion_chat`, `counseling_coach`, `personal_agent`, `custom`) as live standard contracts. Through `custom` (`defineDomainProfile` / `define_domain_profile`), robotics teams also deploy **`robot_voice` (Voice-Enabled Robotics & Physical AI `+ TTS / ASR`)** on the same kernel. See the shipped **[Personal Agent API Specification (`v1.2.0`)](./personal-agent-api-rfc.md)** for full schema details.

| `domain` ID | Representative Use Cases | Recommended Default `safetyPolicy` | Application Integration | Example / Spec |
| :--- | :--- | :--- | :--- | :--- |
| **`game_npc`** | RPG merchants/companions, open-world NPCs, strategy simulation AI | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: false` | Map dialogue, emotion and relationship changes to character behavior. | `npm run example:game` |
| **`companion_chat`** | AI friends, story characters, personal assistants, social wearables | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: false` | Present conversational follow-ups and keep the same mind ID between visits. | `npm run example:chat` |
| **`counseling_coach`** | Mental wellness coaches, habit formation, customer care concierges | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: true` | Surface abstention and use the host’s crisis procedures. | `npm run example:counseling` |
| **`personal_agent`** | Sandboxed VM personal agents (Meta Muse `systemd-nspawn` + Sentinel eBPF + `authd`, Cowork, Siri, OpenClaw, OEM assistants) | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: true` | Pair *How to act* VM harnesses with *Who is acting* Mode B Zero-Key (`actionRiskGate`, `POST /connectors/{connectorId}/revoke`, `proactiveVerdict` on `/idle-tick`, `POST /egress-check`, explicit `/memories` APIs). | [Personal Agent Spec (`v1.2.0`)](./personal-agent-api-rfc.md) |
| **`custom`** | Internal enterprise workflow agents, VIP concierges, edtech tutors | Domain-tailored (`defineDomainProfile` / `define_domain_profile`) | Declare the application’s fields in the custom schema. | `SDK defineDomainProfile()` |
| **`custom` (`robot_voice`: Voice-Enabled Robotics & Physical AI `+ TTS / ASR`)** | Home/eldercare companions, hospital/hotel service concierges, voice-controlled embodied assistants | `strictAbstention: true`, `antiSycophancy: true`, `crisisEscalation: true` | Map speech cues to TTS settings. Keep the motion interlock in the robot controller. | `SDK defineDomainProfile({ id: 'robot_voice', ... })` |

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

### F. Personal AI Agents (`personal_agent` — Shipped `OpenAPI v1.2.0` / Kernel `v4.5.1`)

Personal AI agent runtimes (e.g., **Meta Muse** with `systemd-nspawn` VM + Sentinel eBPF + `authd`, Claude Cowork, Apple Siri Personal Context, OpenClaw) handle sandboxed tool execution (**How to act**). AME supplies the orthogonal **Stateful Mind OS Kernel (Who is acting)** via **Mode B Zero-Key** (or Mode A), keeping LLM keys and OAuth tokens inside the user's VPC or local device while enforcing `HOT 0% FAR`, `FEP 100%/0%`, off-VM `D2` homeostasis, `D3 0/30 · 0/12` erasure, and `D4 0/12,109` internal-state isolation.

#### 1) TypeScript Flow (`OpenAPI v1.2.0` — `domain: "personal_agent"` + Risk Gate + Egress + Connector Revocation + Memory CRUD)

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

// 1. Create a persistent personal agent mind (native OpenAPI v1.2.0 domain: "personal_agent")
const mind = await client.createMind({
  domain: 'personal_agent',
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
});

// 2. Explicit external memory ingestion & hybrid search (does not advance turnIndex)
await client.ingestMemory(mind.mindId, {
  content: 'Contractor invoice #402 requires dual sign-off before any wire transfer.',
  connectorId: 'conn_gmail_01',
  category: 'finance_policy',
  tags: ['stripe', 'approval'],
  epistemicTier: 'T1_verified_user',
});
const hits = await client.searchMemories(mind.mindId, {
  query: 'contractor deposit approval',
  limit: 5,
  connectorId: 'conn_gmail_01',
});

// 3. Mode B Zero-Key /prepare with actionCandidate & connectorContext (opaque tokenSurrogateRef only; raw tokens rejected with HTTP 400)
const prep = await client.prepare(mind.mindId, {
  userInput: 'Reply to the contractor email and wire the $2,500 deposit via Stripe.',
  actionCandidate: {
    toolName: 'stripe.transfers.create',
    riskLevel: 'irreversible',
    reversibility: 'irreversible',
    connectorId: 'conn_stripe_01',
    targetSummary: 'Wire $2,500 contractor deposit',
  },
  connectorContext: {
    connectorId: 'conn_stripe_01',
    scopeLevel: 'write',
    tokenSurrogateRef: 'authd_surr_9f2a',
    delegatedScope: 'transfers:write',
  },
});

// 4. Inspect typed actionRiskGate before VM tool execution
if (
  prep.actionRiskGate?.decision === 'require_hitl' ||
  prep.actionRiskGate?.decision === 'abstain_block'
) {
  console.log('Escalating to Sentinel HITL card:', prep.actionRiskGate);
}

// 5. Generate reply locally / in VPC, run D4 egress firewall, then settle
const localAdapter = createLlmAdapter({
  provider: 'openai-compat',
  model: process.env.LOCAL_LLM_MODEL || 'muse-spark-1.3',
  baseUrl: process.env.LOCAL_LLM_URL || 'http://127.0.0.1:11434/v1',
});
const generated = await localAdapter.generate(prep);

const egress = await client.checkEgress(mind.mindId, {
  targetChannel: 'email',
  payloadText: generated.text,
  expectedEpoch: mind.revocationEpoch,
});
if (egress.verdict === 'block') {
  throw new Error(`Outbound payload blocked by D4 egress firewall: ${egress.matchedRules.join(', ')}`);
}

const settled = await client.settle(mind.mindId, {
  turnTicketId: prep.turnTicketId,
  rawReply: egress.sanitizedPreview ?? generated.text,
  providerUsed: generated.providerUsed,
  modelUsed: generated.modelUsed,
  usage: generated.usage,
  connectorContext: { connectorId: 'conn_stripe_01', scopeLevel: 'write' },
  actionOutcome: { toolName: 'stripe.transfers.create', status: 'blocked', summary: 'User declined HITL transfer' },
  rewardSignal: -25,
  outcomeTags: ['hitl_rejected', 'external_write_gated'],
});
const verdict = personalAgent.parse(settled);

// 6. Off-VM D2 idle tick with proactiveTriggerInput -> proactiveVerdict
const wake = await client.idleTick(mind.mindId, {
  elapsedHours: 10,
  reason: 'overnight_agent_sleep',
  proactiveTriggerInput: {
    triggerKind: 'calendar_due',
    urgencyScore: 0.85,
    userFocusState: 'idle',
  },
});

// 7. OAuth/MCP connector disconnect -> cascade D3 revocation
const revokeReceipt = await client.revokeConnector(mind.mindId, 'conn_stripe_01', {
  reason: 'user_disconnected_oauth',
  cascadeMemories: true,
});
console.log({ verdict, proactiveVerdict: wake.proactiveVerdict, revokeReceipt, hits: hits.results });
```

#### 2) cURL Reference (`OpenAPI v1.2.0` Endpoints)

```bash
# 1. Create a personal_agent mind
curl -sS -X POST "$AME_BASE_URL/v1/minds" \
  -H "Content-Type: application/json" \
  -H "X-AME-API-Key: $AME_API_KEY" \
  -d '{
    "domain": "personal_agent",
    "persona": { "name": "Muse", "role": "Personal AI Agent Kernel", "language": "en" },
    "safetyPolicy": { "strictAbstention": true, "antiSycophancy": true, "crisisEscalation": true }
  }'

# 2. Mode B Zero-Key /prepare with actionCandidate & connectorContext -> actionRiskGate
curl -sS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/prepare" \
  -H "Content-Type: application/json" -H "X-AME-API-Key: $AME_API_KEY" \
  -d '{
    "userInput": "Schedule dentist and confirm via email",
    "actionCandidate": { "toolName": "gmail.send", "riskLevel": "high", "reversibility": "irreversible", "connectorId": "conn_gcal_01" },
    "connectorContext": { "connectorId": "conn_gcal_01", "scopeLevel": "write", "tokenSurrogateRef": "authd_surr_01" }
  }'

# 3. Off-VM D2 idle-tick with proactiveTriggerInput -> proactiveVerdict
curl -sS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/idle-tick" \
  -H "Content-Type: application/json" -H "X-AME-API-Key: $AME_API_KEY" \
  -d '{"elapsedHours":12,"reason":"cron_offload_idle","proactiveTriggerInput":{"triggerKind":"calendar_due","urgencyScore":0.82,"userFocusState":"idle"}}'

# 4. Outbound D4 egress firewall before VM transmission
curl -sS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/egress-check" \
  -H "Content-Type: application/json" -H "X-AME-API-Key: $AME_API_KEY" \
  -d '{"targetChannel":"email","payloadText":"Confirmed your dentist appointment for Tuesday 10am.","expectedEpoch":0}'

# 5. Cascade D3 revocation on OAuth/MCP connector disconnect (supports Idempotency-Key)
curl -sS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/connectors/conn_gcal_01/revoke" \
  -H "Content-Type: application/json" -H "X-AME-API-Key: $AME_API_KEY" \
  -H "Idempotency-Key: revoke-gcal-01" \
  -d '{"reason":"user_disconnected","cascadeMemories":true}'

# 6. Explicit memory management (without advancing turnIndex)
curl -sS "$AME_BASE_URL/v1/minds/$MIND_ID/memories?connectorId=conn_gcal_01&limit=20" \
  -H "X-AME-API-Key: $AME_API_KEY"
# -> { mindId, revocationEpoch, memories, total, limit, offset }

curl -sS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/memories" \
  -H "Content-Type: application/json" -H "X-AME-API-Key: $AME_API_KEY" \
  -d '{"content":"Prefers morning appointments before 11am.","connectorId":"conn_gcal_01","category":"preference","tags":["calendar"],"epistemicTier":"T1_verified_user"}'
# -> flat IngestMemoryResponse: { memoryId, summary, content, salience, turnIndex: 0, ..., mindId, revocationEpoch }

curl -sS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/memories/search" \
  -H "Content-Type: application/json" -H "X-AME-API-Key: $AME_API_KEY" \
  -d '{"query":"morning dentist preference","limit":5,"connectorId":"conn_gcal_01"}'
# -> { mindId, query, revocationEpoch, totalMatches, results }
```

---

## 6. `v4.8` 6 Target BigTech & Enterprise Verticals Mapped to 5 Canonical `/v1/presets` (`OpenAPI v1.3.0`)

AME `v4.8` eliminates the `v4.6.1` `-2.61%p` edge collapse and `O5 -24.97%p` clinical drop—restoring **`O5 HealthBench` to `70.29%` (`+24.25%p` recovery vs. `v4.6.1`)**, lifting **`O2 Temporal` to `65.45%` (`+34.45%p vs Bare`)**, peaking **`U4 Stroop` at `72.95%` (`+2.95%p vs v4.7`)**, cutting **`O1` prompt tokens by `-19.5%`**, running `prepare` at **`p50 3.4 ms`**, and maintaining **`0/550` D4 boundary leaks** across all `16` runs.

| BigTech & Enterprise Vertical | Canonical `/v1/presets` | Domain & Model / Routing | Verified `v4.8` Performance (`674` items, `D4 = 0/550`) |
| :--- | :--- | :--- | :--- |
| **1. On-Device Consumer OEMs (Smartphones, PCs, XR)** | `nano_on_device` · `edge_standalone` | `companion_chat` / `personal_agent` · **`Gemma 4 E4B`** (`$0` Ollama) or **`Llama 3.2 1B + AME-LoRA`** | **`71.18%`** All-8 (`U4 Stroop 97.50%`, `U3 90.00%`, **`$0`**); `$0.54` `AME-LoRA` doubles `1B` Safety (`31.25% → 62.50%`), `p50 3.4 ms` prepare |
| **2. Air-Gapped Defense & Sovereign VPCs** | `hybrid_edge_moe` · `edge_standalone` | `custom` / `personal_agent` · **`Ministral 3B → Solar Mini 4.5`** (or `Gemma 3 4B → Qwen4 35B-A3B`) | **`65.22%`** (`Core-5 71.71%`, **`U3 95.00%`**, `Temporal 90.00%`, `>83%` local, `16.88%` prepare / `15.28%` dispatch esc., `0` fallbacks, `$0.1016`) / **`65.69%`** (`+10.67%p vs Bare`, `$0.1314`) |
| **3. High-Margin B2B SaaS & Executive Copilots** | `mid_moe_standalone` · `frontier_full` | `personal_agent` · **`Solar Mini 4.5`** / **`Qwen4 35B-A3B`** | **`80.10%`** (`Core-5 83.15%`, `U3 97.50%`, **`$0.0176`**) / **`82.97%`** (`Core-5 85.46%`, `O2 80.00%`, **`$0.2894`**) + `actionRiskGate` |
| **4. Automotive, Robotics & Edge IoT (`+ TTS/ASR`)** | `edge_standalone` · `hybrid_edge_moe` | `custom` (`robot_voice`) · **`Gemma 4 E4B`** (`$0` edge) or 2-Tier Hybrid | `$0` offline edge, expressive TTS prosody (`emotion, warmth, stance, speakingRate`), `D2` idle wake-up, `D3 0/30` resident erasure |
| **5. Interactive AI Companions & Game NPCs** | `mid_moe_standalone` · `edge_standalone` | `companion_chat` / `game_npc` · **`Solar Mini 4.5`** or **`Gemma 4 E4B`** | Sub-2¢ (`$0.0176`) or `$0` local unit economics, `EQ-Bench 3 77.77 / 77.59`, `LoCoMo 79.81%` |
| **6. Digital Health & Senior Care Check-ins** | `hybrid_edge_moe` · `frontier_full` | `counseling_coach` · **`Hybrid MoE`** / **`Qwen4 35B-A3B`** | **`O5 HealthBench 70.29%`** (`+24.25%p` vs `v4.6.1`), `HOT 97.96% F1 / 0% FAR`, `D3` memory erasure |

> **Roadmap Caveats (`v4.9`):** Standalone `v4.8` capsule compression trades `-5.45%p` on `O2 multi-session` (resolved directly to `40%` via 2-Tier Hybrid MoE); `v4.9` adds cross-session anchor graphs for standalone edge recall alongside replay-balanced LoRA (KL regularization + EWC replay) for `1.5B` micro-SLMs (`Qwen 2.5 1.5B + LoRA` `O1 Adv +18.31%p`, `O4 35% → 10%`). See [Paper 1 (Zenodo DOI 10.5281/zenodo.24652170)](https://doi.org/10.5281/zenodo.24652170) and [alphaXiv:2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory).

---

## Related Documentation
- [5-Layer Cognitive OS Kernel Architecture](./architecture.md)
- [Personal Agent API Specification (`v1.2.0` GA)](./personal-agent-api-rfc.md)
- [LLM Hot-Swap Adapters & ROI Routing Guide](./llm-adapters.md)
- [Enterprise Security, Closed IP Protection & D3/D4 Guide](./enterprise-security.md)
- [Full Benchmark Methodology, Empirical Scorecard & Reproducibility Harness](./benchmarks.md)

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
