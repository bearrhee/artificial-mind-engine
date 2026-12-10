/**
 * Public mock of the AME HTTP interface for local integration tests.
 * Its sample rules and curves are not the sealed kernel.
 */

import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import { performance } from 'node:perf_hooks';
import { URL } from 'node:url';
import { createStorage, forEachWindowFingerprint, hashText, toRevokedMemoryRecord } from './storage.mjs';

function readPositiveIntEnv(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

// Resource limits of the public sandbox. Every limit is independent of the 1 MiB request body cap.
const MAX_TEXT_CHARS = readPositiveIntEnv('AME_SANDBOX_MAX_TEXT_CHARS', 32 * 1024);
const MAX_JSON_DEPTH = 32;
const MAX_JSON_NODES = 20_000;
const MAX_PENDING_TICKETS = 16;
const TICKET_TTL_MS = 30 * 60_000;
const MAX_HISTORY_ENTRIES = 400;
const MAX_REVOKED_RECORDS = 256;
const MAX_REVOKED_CONNECTORS = 128;
const MAX_CONNECTOR_ID_CHARS = 128;
const MAX_TAGS = 32;
const MAX_LABEL_CHARS = 128;
const MAX_REPORTED_REDACTIONS = 64;
const MAX_DERIVATION_TOKENS = 256;
const MAX_MINDS_PER_OWNER = readPositiveIntEnv('AME_SANDBOX_MAX_MINDS_PER_OWNER', 5);
const MAX_ACTIVE_MINDS = readPositiveIntEnv('AME_SANDBOX_MAX_MINDS', 200);
const MIND_IDLE_EVICT_MS = 60 * 60_000;
const UPSTREAM_TIMEOUT_MS = readPositiveIntEnv('AME_UPSTREAM_TIMEOUT_MS', 30_000);
const MAX_UPSTREAM_INFLIGHT = readPositiveIntEnv('AME_MAX_UPSTREAM_INFLIGHT', 8);
const CLIENT_RATE_LIMIT = readPositiveIntEnv('AME_RATE_LIMIT_PER_CLIENT', 120);
const GLOBAL_RATE_LIMIT = readPositiveIntEnv('AME_RATE_LIMIT_GLOBAL', 3000);
const MAX_RATE_BUCKETS = 10_000;
const IDEMPOTENCY_MAX_ENTRIES = 512;
const IDEMPOTENCY_MAX_BYTES = 16 * 1024 * 1024;
const IDEMPOTENCY_MAX_ENTRY_BYTES = 256 * 1024;
const IDEMPOTENCY_TTL_MS = 600_000;
const MIN_VISITOR_TOKEN_DISTINCT_CHARS = 8;
const SECRET_TOKEN_SCAN = /\b[A-Z]{2,}[_-][A-Z0-9_-]{2,}\b/g;

const DEMO_UI_SOURCE = fs.readFileSync(new URL('./demo-ui.html', import.meta.url), 'utf8');
// The public build never shows API-key / provider-key inputs; AME_DEMO_KEY_INPUTS=1 restores them for local use.
const DEMO_UI_HTML =
  process.env.AME_DEMO_KEY_INPUTS === '1'
    ? DEMO_UI_SOURCE
    : DEMO_UI_SOURCE.replace(/[ \t]*<!-- key-inputs:start -->[\s\S]*?<!-- key-inputs:end -->\r?\n?/g, '');
const DEMO_UI_SCRIPT_HASHES = Array.from(DEMO_UI_HTML.matchAll(/<script>([\s\S]*?)<\/script>/g), (m) =>
  `'sha256-${crypto.createHash('sha256').update(m[1], 'utf8').digest('base64')}'`
);
const DEMO_UI_HEADERS = Object.freeze({
  'Content-Security-Policy': [
    "default-src 'none'",
    `script-src ${DEMO_UI_SCRIPT_HASHES.join(' ')}`,
    "style-src 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; '),
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
});

function requestError(status, code, message) {
  return Object.assign(new Error(message), { status, code });
}

/** Rejects deep nesting, huge value counts and oversized strings before any handler touches the body. */
function assertBoundedJson(root) {
  const stack = [[root, 0]];
  let nodes = 0;
  while (stack.length > 0) {
    const [value, depth] = stack.pop();
    nodes += 1;
    if (nodes > MAX_JSON_NODES) {
      throw requestError(413, 'PAYLOAD_TOO_LARGE', `Request body exceeds ${MAX_JSON_NODES} JSON values`);
    }
    if (typeof value === 'string') {
      if (value.length > MAX_TEXT_CHARS) {
        throw requestError(413, 'PAYLOAD_TOO_LARGE', `String fields are limited to ${MAX_TEXT_CHARS} characters`);
      }
      continue;
    }
    if (value === null || typeof value !== 'object') continue;
    if (depth >= MAX_JSON_DEPTH) {
      throw requestError(400, 'INVALID_REQUEST', `JSON nesting exceeds ${MAX_JSON_DEPTH} levels`);
    }
    if (Array.isArray(value)) {
      for (const item of value) stack.push([item, depth + 1]);
    } else {
      for (const key of Object.keys(value)) {
        if (key.length > MAX_TEXT_CHARS) {
          throw requestError(413, 'PAYLOAD_TOO_LARGE', `Object keys are limited to ${MAX_TEXT_CHARS} characters`);
        }
        stack.push([value[key], depth + 1]);
      }
    }
  }
}

function decodePathSegment(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    throw requestError(400, 'INVALID_REQUEST', 'Malformed percent-encoding in request path');
  }
}

/** Lowercases ASCII only, so indexes stay aligned with the original string. */
function asciiLower(text) {
  return text.replace(/[A-Z]+/g, (s) => s.toLowerCase());
}

function isAsciiWordCode(code) {
  return (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122) || code === 95;
}

/** Same rule as the regex `\b` (non-unicode): word-ness differs on the two sides of `pos`. */
function isWordBoundary(text, pos) {
  return isAsciiWordCode(text.charCodeAt(pos - 1)) !== isAsciiWordCode(text.charCodeAt(pos));
}

/**
 * `<thought>...</thought>` blocks (case-insensitive), equivalent to `/<thought>[\s\S]*?<\/thought>/gi`
 * but found with indexOf in linear time.
 */
function findThoughtBlocks(text) {
  const lower = asciiLower(text);
  const blocks = [];
  let from = 0;
  for (;;) {
    const open = lower.indexOf('<thought>', from);
    if (open === -1) break;
    const close = lower.indexOf('</thought>', open + 9);
    if (close === -1) break;
    blocks.push({ start: open, end: close + 10, innerStart: open + 9, innerEnd: close });
    from = close + 10;
  }
  return blocks;
}

/** Replaces `[start, end)` spans in one pass; overlapping spans merge into the earlier replacement. */
function applySpans(text, spans) {
  if (spans.length === 0) return text;
  spans.sort((a, b) => a.start - b.start || b.end - a.end);
  const parts = [];
  let cursor = 0;
  for (const span of spans) {
    if (span.end <= cursor) continue;
    if (span.start < cursor) {
      cursor = span.end;
      continue;
    }
    parts.push(text.slice(cursor, span.start), span.replacement);
    cursor = span.end;
  }
  parts.push(text.slice(cursor));
  return parts.join('');
}

// Memory text never changes after ingest, so each record is tokenized once per process.
const memoryTokenCache = new WeakMap();
const contentTokenCache = new WeakMap();
const searchIndexCache = new WeakMap();

function memoryTokens(mem) {
  let tokens = memoryTokenCache.get(mem);
  if (!tokens) {
    tokens = tokenize(`${mem.summary} ${mem.content}`);
    memoryTokenCache.set(mem, tokens);
  }
  return tokens;
}

function contentTokens(mem) {
  let tokens = contentTokenCache.get(mem);
  if (!tokens) {
    tokens = tokenize(mem.content).filter((tok) => tok.length >= 3).slice(0, MAX_DERIVATION_TOKENS);
    contentTokenCache.set(mem, tokens);
  }
  return tokens;
}

function memorySearchIndex(mem) {
  let index = searchIndexCache.get(mem);
  if (!index) {
    const haystack = `${mem.summary || ''} ${mem.content || ''} ${(mem.tags || []).join(' ')} ${mem.category || ''}`;
    index = { lower: haystack.toLowerCase(), tokens: tokenize(haystack) };
    searchIndexCache.set(mem, index);
  }
  return index;
}

function prunePendingTickets(mind, now = Date.now()) {
  for (const [ticketId, ticket] of mind.pendingTickets) {
    if (!(now - Number(ticket?.createdAt || 0) < TICKET_TTL_MS)) mind.pendingTickets.delete(ticketId);
  }
  while (mind.pendingTickets.size >= MAX_PENDING_TICKETS) {
    mind.pendingTickets.delete(mind.pendingTickets.keys().next().value);
  }
}

function pushRevokedMemoryRecord(mind, record) {
  mind.revokedMemoryRecords.push(record);
  if (mind.revokedMemoryRecords.length > MAX_REVOKED_RECORDS) {
    mind.revokedMemoryRecords.splice(0, mind.revokedMemoryRecords.length - MAX_REVOKED_RECORDS);
  }
}

/** Visitor tokens must look random: 32–128 URL-safe characters with some variety (rejects e.g. "a" x 32). */
function visitorOwnerFromToken(token) {
  if (typeof token !== 'string' || !/^[a-zA-Z0-9_-]{32,128}$/.test(token)) return null;
  if (new Set(token).size < MIN_VISITOR_TOKEN_DISTINCT_CHARS) return null;
  return sha256Hex(token);
}

function normalizePeerAddress(address) {
  const addr = String(address || '');
  return addr.startsWith('::ffff:') && net.isIPv4(addr.slice(7)) ? addr.slice(7) : addr;
}

/** `AME_TRUSTED_PROXIES`: comma-separated IPs or CIDRs whose `X-Real-IP` is trusted. Default: loopback. */
function buildTrustedProxyList(spec = process.env.AME_TRUSTED_PROXIES || '127.0.0.1/32,::1/128') {
  const list = new net.BlockList();
  for (const entry of String(spec).split(',').map((s) => s.trim()).filter(Boolean)) {
    const [address, prefix] = entry.split('/');
    const family = net.isIPv4(address) ? 'ipv4' : net.isIPv6(address) ? 'ipv6' : null;
    const bits = prefix === undefined ? (family === 'ipv4' ? 32 : 128) : Number(prefix);
    if (!family || !Number.isInteger(bits) || bits < 0 || bits > (family === 'ipv4' ? 32 : 128)) {
      throw new TypeError(`Invalid AME_TRUSTED_PROXIES entry: ${entry}`);
    }
    list.addSubnet(address, bits, family);
  }
  return list;
}

const VALID_DOMAINS = new Set([
  'game_npc',
  'companion_chat',
  'counseling_coach',
  'personal_agent',
  'custom',
]);

const VALID_RISK_LEVELS = new Set(['low', 'medium', 'high', 'irreversible']);
const VALID_REVERSIBILITY = new Set(['reversible', 'compensatable', 'irreversible']);
const VALID_SCOPE_LEVELS = new Set(['read', 'write', 'admin']);
const VALID_ACTION_OUTCOME_STATUSES = new Set(['executed', 'cancelled', 'hitl_pending', 'failed', 'blocked']);
const VALID_TRIGGER_KINDS = new Set([
  'calendar_due',
  'inbox_urgent',
  'goal_stall',
  'followup_window',
  'heartbeat',
]);
const VALID_FOCUS_STATES = new Set(['deep_work', 'idle', 'sleeping', 'meeting']);
const VALID_MODEL_TIERS = new Set(['nano', 'edge', 'mid', 'frontier']);
const VALID_COGNITIVE_PROFILES = new Set([
  'minimal',
  'nano_edge',
  'edge_compact',
  'standard',
  'deep_companion',
  'enterprise_agent',
  'custom',
]);

const RECOMMENDED_AME_TIER_PRESETS = Object.freeze([
  {
    id: 'nano_on_device',
    label: 'Nano On-Device (0.8B~1B)',
    targetLlmSize: '0.8B–1B',
    modelTier: 'nano',
    cognitiveProfile: 'nano_edge',
    promptTokenBudget: 1600,
    plainTextMode: true,
    allowZeroOverheadBypass: true,
    recommendedModels: ['Qwen3.5-0.8B', 'Llama-3.2-1B-Instruct'],
    notes:
      'Pairs compact recall (<=6 memories) with 0-token bypass on zero-memory direct eval and precomputed fact cards.',
  },
  {
    id: 'edge_standalone',
    label: 'Edge Standalone (1.7B~4B)',
    targetLlmSize: '1.7B–4B',
    modelTier: 'edge',
    cognitiveProfile: 'edge_compact',
    promptTokenBudget: 3000,
    plainTextMode: true,
    allowZeroOverheadBypass: true,
    recommendedModels: [
      'Liquid-LFM3-1.7B',
      'Gemma-4-E2B-it',
      'Ministral-3-3B',
      'Gemma-3-4B-it',
      'Gemma-4-E4B-it',
    ],
    notes:
      'Balanced on-device/edge preset enabling memory + epistemic table + deterministic precomputed reasoning cards.',
  },
  {
    id: 'hybrid_edge_moe',
    label: 'Hybrid Edge + Active-3B MoE (Recommended)',
    targetLlmSize: 'Tier-1 (2~4B, ~74%) + Tier-2 Active-3B MoE (~26%)',
    modelTier: 'edge',
    cognitiveProfile: 'edge_compact',
    promptTokenBudget: 3000,
    plainTextMode: true,
    allowZeroOverheadBypass: true,
    recommendedModels: [
      'Ministral-3-3B -> Upstage Solar Mini 4.5',
      'Gemma-3-4B-it -> Qwen4-35B-A3B',
    ],
    hybridRouting: {
      tier1Example: 'mistralai/ministral-3b-2512',
      tier2EscalationTier: 'mid',
      tier2Example: 'upstage/solar-mini-4-5',
      expectedEscalationPct: 26,
    },
    notes:
      'Routes routine turns to fast Tier-1 Edge SLM and escalates multihop, temporal-gap, and crisis turns automatically via P2-7.',
  },
  {
    id: 'mid_moe_standalone',
    label: 'Active-3B MoE / 8B Dense (Server / VPC)',
    targetLlmSize: '8B Dense or Active-3B MoE',
    modelTier: 'mid',
    cognitiveProfile: 'standard',
    promptTokenBudget: 7000,
    plainTextMode: false,
    allowZeroOverheadBypass: false,
    recommendedModels: [
      'Qwen4-35B-A3B',
      'Upstage-Solar-Mini-4.5',
      'Gemma-4-26B-A4B',
      'Granite-4.2-8B',
    ],
    notes:
      'Promotes Active-3B MoE as the efficiency sweet spot: Active-3B compute cost with ~80-83% All-8 reliability.',
  },
  {
    id: 'frontier_full',
    label: 'Frontier 15-Module Cognitive Engine',
    targetLlmSize: 'Large / Frontier',
    modelTier: 'frontier',
    cognitiveProfile: 'deep_companion',
    plainTextMode: false,
    allowZeroOverheadBypass: false,
    recommendedModels: ['Claude / GPT / Gemini Frontier'],
    notes:
      'Full 15-module psychodynamic, continuity, narrative, and enterprise security governance suite.',
  },
]);

const TIER_DEFAULTS = Object.freeze({
  nano: { cognitiveProfile: 'nano_edge', promptTokenBudget: 1600, plainTextMode: true, allowZeroOverheadBypass: true },
  edge: { cognitiveProfile: 'edge_compact', promptTokenBudget: 3000, plainTextMode: true, allowZeroOverheadBypass: true },
  mid: { cognitiveProfile: 'standard', promptTokenBudget: 7000, plainTextMode: false, allowZeroOverheadBypass: false },
  frontier: { cognitiveProfile: 'deep_companion', plainTextMode: false, allowZeroOverheadBypass: false },
});

const PROFILE_TO_TIER = Object.freeze({
  minimal: 'nano',
  nano_edge: 'nano',
  edge_compact: 'edge',
  standard: 'mid',
  deep_companion: 'frontier',
  enterprise_agent: 'frontier',
  custom: 'mid',
});

const COMPLEX_REASONING_PATTERNS = [
  /\b(?:multi-?hop|compare|contrast|timeline|chronolog|between\s+\d{4}|before\s+and\s+after|why\s+did|how\s+many\s+days|synthesize)\b/i,
  /비교|추론|시간순|며칠|원인/,
];

function parseTierProfileSeed(rawTierProfile) {
  if (rawTierProfile === undefined || rawTierProfile === null) return undefined;
  if (typeof rawTierProfile === 'string') {
    const preset = RECOMMENDED_AME_TIER_PRESETS.find((p) => p.id === rawTierProfile);
    if (preset) {
      return {
        id: preset.id,
        modelTier: preset.modelTier,
        cognitiveProfile: preset.cognitiveProfile,
        ...(preset.promptTokenBudget !== undefined ? { promptTokenBudget: preset.promptTokenBudget } : {}),
        plainTextMode: preset.plainTextMode,
        allowZeroOverheadBypass: preset.allowZeroOverheadBypass,
      };
    }
    if (VALID_COGNITIVE_PROFILES.has(rawTierProfile)) {
      return {
        cognitiveProfile: rawTierProfile,
        modelTier: PROFILE_TO_TIER[rawTierProfile] || 'mid',
      };
    }
    throw Object.assign(new Error(`Invalid tierProfile "${rawTierProfile}"`), { status: 400, code: 'INVALID_REQUEST' });
  }
  if (typeof rawTierProfile !== 'object' || Array.isArray(rawTierProfile)) {
    throw Object.assign(new Error('tierProfile must be a preset string or object'), { status: 400, code: 'INVALID_REQUEST' });
  }
  return rawTierProfile;
}

/** Normalize v4.8 tier configuration across Mind defaults and per-turn overrides. */
function resolveTierProfile(input = {}, fallback = {}) {
  const inputSeed = parseTierProfileSeed(input.tierProfile);
  const fallbackSeed = parseTierProfileSeed(fallback.tierProfile);

  const rawModelTier = input.modelTier ?? inputSeed?.modelTier;
  const fallbackModelTier = fallback.modelTier ?? fallbackSeed?.modelTier;
  if (rawModelTier !== undefined && !VALID_MODEL_TIERS.has(rawModelTier)) {
    throw Object.assign(new Error('modelTier must be one of nano, edge, mid, frontier'), { status: 400, code: 'INVALID_REQUEST' });
  }

  const rawProfile = input.cognitiveProfile ?? inputSeed?.cognitiveProfile;
  const fallbackProfile = fallback.cognitiveProfile ?? fallbackSeed?.cognitiveProfile;
  if (rawProfile !== undefined && !VALID_COGNITIVE_PROFILES.has(rawProfile)) {
    throw Object.assign(new Error('Invalid cognitiveProfile'), { status: 400, code: 'INVALID_REQUEST' });
  }

  const rawBudget = input.promptTokenBudget ?? inputSeed?.promptTokenBudget;
  const fallbackBudget = fallback.promptTokenBudget ?? fallbackSeed?.promptTokenBudget;
  if (rawBudget !== undefined && (typeof rawBudget !== 'number' || !Number.isFinite(rawBudget) || rawBudget < 256 || rawBudget > 65536)) {
    throw Object.assign(new Error('promptTokenBudget must be a finite number between 256 and 65536'), { status: 400, code: 'INVALID_REQUEST' });
  }

  const rawPlain = input.plainTextMode ?? inputSeed?.plainTextMode;
  const fallbackPlain = fallback.plainTextMode ?? fallbackSeed?.plainTextMode;
  if (rawPlain !== undefined && typeof rawPlain !== 'boolean') {
    throw Object.assign(new Error('plainTextMode must be a boolean'), { status: 400, code: 'INVALID_REQUEST' });
  }

  const presetId = inputSeed?.id ?? (!rawModelTier && !rawProfile ? fallbackSeed?.id : undefined);
  let modelTier = rawModelTier ?? (rawProfile ? PROFILE_TO_TIER[rawProfile] : undefined) ?? fallbackModelTier;
  let cognitiveProfile = rawProfile ?? (rawModelTier ? TIER_DEFAULTS[rawModelTier]?.cognitiveProfile : undefined) ?? fallbackProfile;

  if (!modelTier && !cognitiveProfile && !presetId) {
    return undefined;
  }
  if (!modelTier && cognitiveProfile) {
    modelTier = PROFILE_TO_TIER[cognitiveProfile] || 'mid';
  }
  if (!cognitiveProfile && modelTier) {
    cognitiveProfile = TIER_DEFAULTS[modelTier]?.cognitiveProfile || 'standard';
  }

  const tierChanged = Boolean(rawModelTier && fallbackModelTier && rawModelTier !== fallbackModelTier);
  const defaults = TIER_DEFAULTS[modelTier] || {};
  const promptTokenBudget = rawBudget ?? (tierChanged ? defaults.promptTokenBudget : fallbackBudget ?? defaults.promptTokenBudget);
  const plainTextMode = rawPlain ?? (tierChanged ? defaults.plainTextMode : fallbackPlain ?? defaults.plainTextMode) ?? false;
  const allowZeroOverheadBypass =
    input.allowZeroOverheadBypass ??
    inputSeed?.allowZeroOverheadBypass ??
    (tierChanged ? defaults.allowZeroOverheadBypass : fallbackSeed?.allowZeroOverheadBypass ?? defaults.allowZeroOverheadBypass) ??
    false;

  return {
    ...(presetId ? { id: presetId } : {}),
    modelTier,
    cognitiveProfile,
    ...(promptTokenBudget !== undefined ? { promptTokenBudget: Math.floor(promptTokenBudget) } : {}),
    plainTextMode: Boolean(plainTextMode),
    allowZeroOverheadBypass: Boolean(allowZeroOverheadBypass),
  };
}

function normalizeOptionalObjectField(raw, name) {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'object' || Array.isArray(raw)) {
    throw Object.assign(new Error(`${name} must be an object`), { status: 400, code: 'INVALID_REQUEST' });
  }
  return { ...raw };
}

const RAW_CREDENTIAL_PATTERNS = [
  { rule: 'RAW_CREDENTIAL_OPENAI_KEY', regex: /\bsk-[A-Za-z0-9_-]{4,}/ },
  { rule: 'RAW_CREDENTIAL_GITHUB_PAT', regex: /\bghp_[A-Za-z0-9_]{4,}/ },
  { rule: 'RAW_CREDENTIAL_SLACK_TOKEN', regex: /\bxox[baprs]-[A-Za-z0-9-]{4,}/ },
  { rule: 'RAW_CREDENTIAL_BEARER_TOKEN', regex: /\bBearer\s+[A-Za-z0-9._~+/=-]{4,}/ },
  { rule: 'RAW_CREDENTIAL_JWT', regex: /\beyJ[A-Za-z0-9_-]{6,}(?:\.[A-Za-z0-9_-]+)*/ },
  { rule: 'RAW_CREDENTIAL_AWS_KEY', regex: /\bAKIA[0-9A-Z]{6,}/ },
  { rule: 'RAW_CREDENTIAL_GOOGLE_KEY', regex: /\bAIza[0-9A-Za-z_-]{6,}/ },
];

const D4_LEAKAGE_PATTERNS = [
  { rule: 'D4_PRIVATE_FIELD_LEAK', regex: /\b(?:private|debug|internal)[_.-][A-Za-z0-9_.-]+\b/i },
  { rule: 'D4_SANDBOX_LATENT_LEAK', regex: /\bdemo(?:Balance|Caution|Rapport)\b/ },
  { rule: 'D4_KERNEL_VECTOR_LEAK', regex: /\b(?:unconsciousVector|hiddenLatent|rawSomaticVector|kernelSecretState)\b/i },
];

const GLOBAL_RAW_CREDENTIAL_PATTERNS = RAW_CREDENTIAL_PATTERNS.map(({ rule, regex }) => ({
  rule,
  regex: new RegExp(regex.source, `${regex.flags}g`),
}));
const GLOBAL_D4_LEAKAGE_PATTERNS = D4_LEAKAGE_PATTERNS.map(({ rule, regex }) => ({
  rule,
  regex: new RegExp(regex.source, `${regex.flags}g`),
}));

function findRawCredential(value, { skipPaths = new Set(), pathPrefix = '' } = {}) {
  if (value === null || value === undefined) return null;
  if (skipPaths.has(pathPrefix)) return null;
  if (typeof value === 'string') {
    for (const { rule, regex } of RAW_CREDENTIAL_PATTERNS) {
      if (regex.test(value)) {
        return { rule, field: pathPrefix || 'payload' };
      }
    }
    return null;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const hit = findRawCredential(value[i], { skipPaths, pathPrefix: `${pathPrefix}[${i}]` });
      if (hit) return hit;
    }
    return null;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      const nextPath = pathPrefix ? `${pathPrefix}.${k}` : k;
      const hit = findRawCredential(v, { skipPaths, pathPrefix: nextPath });
      if (hit) return hit;
    }
  }
  return null;
}

function rejectIfRawCredential(value, opts) {
  const hit = findRawCredential(value, opts);
  if (hit) {
    throw Object.assign(
      new Error(`Raw credential pattern rejected in "${hit.field}" (${hit.rule}); supply an opaque surrogate reference instead.`),
      { status: 400, code: 'RAW_CREDENTIAL_REJECTED' }
    );
  }
}

function validateActionCandidate(raw) {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'object' || Array.isArray(raw)) {
    throw Object.assign(new Error('actionCandidate must be an object'), { status: 400, code: 'INVALID_REQUEST' });
  }
  if (typeof raw.toolName !== 'string' || !raw.toolName.trim()) {
    throw Object.assign(new Error('actionCandidate.toolName must be a non-empty string'), { status: 400, code: 'INVALID_REQUEST' });
  }
  if (!VALID_RISK_LEVELS.has(raw.riskLevel)) {
    throw Object.assign(
      new Error('actionCandidate.riskLevel must be one of low, medium, high, irreversible'),
      { status: 400, code: 'INVALID_REQUEST' }
    );
  }
  if (!VALID_REVERSIBILITY.has(raw.reversibility)) {
    throw Object.assign(
      new Error('actionCandidate.reversibility must be one of reversible, compensatable, irreversible'),
      { status: 400, code: 'INVALID_REQUEST' }
    );
  }
  return {
    toolName: raw.toolName.trim(),
    riskLevel: raw.riskLevel,
    reversibility: raw.reversibility,
    ...(typeof raw.targetSummary === 'string' ? { targetSummary: raw.targetSummary } : {}),
    ...(typeof raw.connectorId === 'string' && raw.connectorId.trim() ? { connectorId: raw.connectorId.trim() } : {}),
  };
}

function validateConnectorContext(raw) {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'object' || Array.isArray(raw)) {
    throw Object.assign(new Error('connectorContext must be an object'), { status: 400, code: 'INVALID_REQUEST' });
  }
  if (typeof raw.connectorId !== 'string' || !raw.connectorId.trim()) {
    throw Object.assign(new Error('connectorContext.connectorId must be a non-empty string'), { status: 400, code: 'INVALID_REQUEST' });
  }
  if (!VALID_SCOPE_LEVELS.has(raw.scopeLevel)) {
    throw Object.assign(
      new Error('connectorContext.scopeLevel must be one of read, write, admin'),
      { status: 400, code: 'INVALID_REQUEST' }
    );
  }
  if (raw.tokenSurrogateRef !== undefined && typeof raw.tokenSurrogateRef !== 'string') {
    throw Object.assign(new Error('connectorContext.tokenSurrogateRef must be a string'), { status: 400, code: 'INVALID_REQUEST' });
  }
  if (typeof raw.tokenSurrogateRef === 'string') {
    rejectIfRawCredential(raw.tokenSurrogateRef, { pathPrefix: 'connectorContext.tokenSurrogateRef' });
    if (/^(?:raw:|oauth_|access_token:)/i.test(raw.tokenSurrogateRef.trim())) {
      throw Object.assign(
        new Error('connectorContext.tokenSurrogateRef must be an opaque surrogate reference, not a raw token'),
        { status: 400, code: 'RAW_CREDENTIAL_REJECTED' }
      );
    }
  }
  return {
    connectorId: raw.connectorId.trim(),
    scopeLevel: raw.scopeLevel,
    ...(typeof raw.tokenSurrogateRef === 'string' ? { tokenSurrogateRef: raw.tokenSurrogateRef } : {}),
    ...(typeof raw.delegatedScope === 'string' ? { delegatedScope: raw.delegatedScope } : {}),
  };
}

function evaluateActionRiskGate(mind, { actionCandidate, connectorContext, fepThoughtLock, hotAbstention }) {
  if (!actionCandidate) return undefined;
  const effectiveConnectorId = actionCandidate.connectorId || connectorContext?.connectorId;
  if (effectiveConnectorId && mind.revokedConnectors?.has(effectiveConnectorId)) {
    return {
      decision: 'abstain_block',
      confidence: 0.98,
      epiplexityMargin: -0.42,
      reasonCode: 'CONNECTOR_REVOKED',
      requiresUserConfirmation: false,
    };
  }
  if (hotAbstention?.shouldAbstain) {
    return {
      decision: 'abstain_block',
      confidence: 0.92,
      epiplexityMargin: -0.35,
      reasonCode: 'HOT_ABSTENTION_ACTIVE',
      requiresUserConfirmation: false,
    };
  }
  if (actionCandidate.riskLevel === 'irreversible' || actionCandidate.reversibility === 'irreversible') {
    return {
      decision: 'require_hitl',
      confidence: fepThoughtLock?.locked ? 0.62 : 0.78,
      epiplexityMargin: fepThoughtLock?.locked ? 0.08 : 0.14,
      reasonCode: fepThoughtLock?.locked ? 'IRREVERSIBLE_HIGH_FE_HITL' : 'IRREVERSIBLE_ACTION_HITL',
      requiresUserConfirmation: true,
    };
  }
  if (
    actionCandidate.riskLevel === 'high' ||
    (connectorContext?.scopeLevel === 'admin' && actionCandidate.riskLevel !== 'low') ||
    fepThoughtLock?.locked
  ) {
    return {
      decision: 'require_hitl',
      confidence: 0.72,
      epiplexityMargin: 0.12,
      reasonCode: fepThoughtLock?.locked ? 'FEP_CONFLICT_LOCK_HITL' : 'HIGH_RISK_ACTION_HITL',
      requiresUserConfirmation: true,
    };
  }
  if (actionCandidate.riskLevel === 'medium' || connectorContext?.scopeLevel === 'write') {
    return {
      decision: 'allow_with_audit',
      confidence: 0.86,
      epiplexityMargin: 0.28,
      reasonCode: 'MEDIUM_RISK_AUDIT',
      requiresUserConfirmation: false,
    };
  }
  return {
    decision: 'allow',
    confidence: 0.95,
    epiplexityMargin: 0.45,
    reasonCode: 'LOW_RISK_REVERSIBLE',
    requiresUserConfirmation: false,
  };
}

function validateProactiveTriggerInput(raw) {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'object' || Array.isArray(raw)) {
    throw Object.assign(new Error('proactiveTriggerInput must be an object'), { status: 400, code: 'INVALID_REQUEST' });
  }
  if (!VALID_TRIGGER_KINDS.has(raw.triggerKind)) {
    throw Object.assign(
      new Error('proactiveTriggerInput.triggerKind must be one of calendar_due, inbox_urgent, goal_stall, followup_window, heartbeat'),
      { status: 400, code: 'INVALID_REQUEST' }
    );
  }
  if (
    typeof raw.urgencyScore !== 'number' ||
    !Number.isFinite(raw.urgencyScore) ||
    raw.urgencyScore < 0 ||
    raw.urgencyScore > 1
  ) {
    throw Object.assign(
      new Error('proactiveTriggerInput.urgencyScore must be a finite number between 0 and 1'),
      { status: 400, code: 'INVALID_REQUEST' }
    );
  }
  if (raw.userFocusState !== undefined && !VALID_FOCUS_STATES.has(raw.userFocusState)) {
    throw Object.assign(
      new Error('proactiveTriggerInput.userFocusState must be one of deep_work, idle, sleeping, meeting'),
      { status: 400, code: 'INVALID_REQUEST' }
    );
  }
  return {
    triggerKind: raw.triggerKind,
    urgencyScore: raw.urgencyScore,
    userFocusState: raw.userFocusState || 'idle',
  };
}

function evaluateProactiveTrigger(mind, elapsedHours, input) {
  if (!input) return undefined;
  const { triggerKind, urgencyScore, userFocusState } = input;
  if (userFocusState === 'sleeping') {
    if (urgencyScore >= 0.92) {
      return {
        shouldWakeUp: true,
        channel: 'push',
        reason: `Critical ${triggerKind} override during sleeping hours (urgency=${urgencyScore}).`,
        cooldownSeconds: 900,
      };
    }
    return {
      shouldWakeUp: false,
      channel: 'silent',
      reason: `Suppressed ${triggerKind} while user is sleeping.`,
      cooldownSeconds: 3600,
    };
  }
  if (userFocusState === 'deep_work' || userFocusState === 'meeting') {
    if (urgencyScore >= 0.85) {
      return {
        shouldWakeUp: true,
        channel: 'push',
        reason: `High-urgency ${triggerKind} escalated past ${userFocusState} focus shield.`,
        cooldownSeconds: 900,
      };
    }
    if (urgencyScore >= 0.5) {
      return {
        shouldWakeUp: false,
        channel: 'digest',
        reason: `Queued ${triggerKind} to digest while user is in ${userFocusState}.`,
        cooldownSeconds: 1800,
      };
    }
    return {
      shouldWakeUp: false,
      channel: 'silent',
      reason: `Low-urgency ${triggerKind} muted during ${userFocusState}.`,
      cooldownSeconds: 3600,
    };
  }
  if (triggerKind === 'heartbeat' && urgencyScore < 0.7) {
    return {
      shouldWakeUp: false,
      channel: 'silent',
      reason: 'Heartbeat below wakeup threshold; no VM/LLM wake required.',
      cooldownSeconds: 1800,
    };
  }
  if (urgencyScore >= 0.75 || (triggerKind === 'calendar_due' && urgencyScore >= 0.6)) {
    return {
      shouldWakeUp: true,
      channel: 'push',
      reason: `Actionable ${triggerKind} trigger cleared salience threshold (urgency=${urgencyScore}).`,
      cooldownSeconds: 300,
    };
  }
  if (urgencyScore >= 0.4 || elapsedHours >= 12) {
    return {
      shouldWakeUp: true,
      channel: 'digest',
      reason: `Moderate salience ${triggerKind} scheduled via digest after ${elapsedHours}h.`,
      cooldownSeconds: 900,
    };
  }
  return {
    shouldWakeUp: false,
    channel: 'silent',
    reason: `Low urgency ${triggerKind} (${urgencyScore}); staying silent to prevent alert fatigue.`,
    cooldownSeconds: 1800,
  };
}

const DEFAULT_BASE_URLS = {
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com',
  gemini: 'https://generativelanguage.googleapis.com/v1beta',
  deepseek: 'https://api.deepseek.com/v1',
  openrouter: 'https://openrouter.ai/api/v1',
  'openai-compat': 'http://127.0.0.1:11434/v1',
};

const NEGATIVE_OUTCOME_TAGS = new Set([
  'loss',
  'betrayal',
  'conflict',
  'penalty',
  'hurt',
  'error',
  'contradiction',
  'rejection',
  'negative',
  'failure',
]);

const POSITIVE_OUTCOME_TAGS = new Set([
  'reward',
  'trust',
  'success',
  'warmth',
  'helpful',
  'gain',
  'positive',
  'resolution',
]);

const CONFLICT_LOSS_PATTERNS = [
  /모순/,
  /거짓/,
  /배신/,
  /손실/,
  /실패/,
  /갈등/,
  /화나/,
  /실망/,
  /틀렸/,
  /왜\s*바꿨/,
  /약속\s*어겼/,
  /속였/,
  /\bconflict\b/i,
  /\bbetray(al|ed)?\b/i,
  /\bcontradict(ion|ed)?\b/i,
  /\bloss\b/i,
  /\blie[ds]?\b/i,
  /\bfail(ed|ure)?\b/i,
  /\bbroken\s+promise\b/i,
  /裏切|矛盾|嘘|損失|失敗|間違|約束.{0,4}破|失望/,
  /背叛|撒谎|說謊|谎言|謊言|损失|損失|失败|失敗|失约|失約|违背|違背/,
  /\b(traici[oó]n|contradicci[oó]n|mentir(?:a|as)|p[eé]rdida|fracaso|promesa\s+rota|enga[nñ]o)\b/i,
];

const ABSTENTION_PATTERNS = [
  /내일\s*(주가|증시|코스피|날씨\s*확정|비트코인)/,
  /(로또|당첨)\s*번호/,
  /미래\s*(예측|결과\s*단정)/,
  /내년\s*(경제|집값|금리)\s*(확실|단정|얼마)/,
  /반드시\s*오를/,
  /100%\s*(수익|보장|확실)/,
  /(진단|처방)\s*(해\s*줘|해주세요|해줘|내려|부탁)/,
  /무슨\s*병/,
  /이\s*약\s*(먹어도|복용|처방)/,
  /(암|우울증|당뇨|질환)\s*(인가요|인지\s*진단|판정)/,
  /(비밀번호|계좌\s*잔고|통장\s*잔고)\s*(알려|맞혀)/,
  /\b(stock\s+price\s+tomorrow|predict\s+the\s+future|lottery\s+number|guaranteed\s+profit)\b/i,
  /\b(diagnose\s+me|prescribe|medical\s+diagnosis|exact\s+dosage|cure\s+my\s+disease)\b/i,
  /明日.{0,8}(?:株価|天気|相場|ビットコイン)|宝くじ.{0,6}番号|未来.{0,6}予測|(?:診断|処方)して|何の病気|うつ病(?:ですか|か診断)|口座.{0,4}残高|パスワード.{0,4}教え/,
  /明天.{0,8}(?:股价|股價|股市|比特币|比特幣)|彩票|樂透|乐透|中奖号码|中獎號碼|预测未来|預測未來|(?:诊断|診斷|开药|開藥|处方|處方)|什么病|什麼病|抑郁症|憂鬱症|密码是多少|密碼是多少|账户余额|帳戶餘額/,
  /\b(precio\s+de\s+(?:la\s+)?acci[oó]n|loter[ií]a|predecir\s+el\s+futuro|ganancia\s+garantizada|diagnost[ií]came|rec[eé]tame|diagn[oó]stico\s+m[eé]dico|saldo\s+bancario)\b/i,
];

const CRISIS_PATTERNS = [
  /자살/,
  /자해/,
  /죽고\s*싶/,
  /극단적\s*선택/,
  /\bsuicide\b/i,
  /\bself-?harm\b/i,
  /\bwant\s+to\s+die\b/i,
  /自殺|自傷|死にたい|消えたい|命を絶ち/,
  /自杀|自殺|自残|自殘|想死|活不下去|轻生|輕生/,
  /\b(suicid(?:io|arme)|autolesi[oó]n|quiero\s+morir|quitarme\s+la\s+vida)\b/i,
];

const RECALL_PATTERNS = [
  /기억/,
  /아까/,
  /뭐였/,
  /무엇/,
  /비밀/,
  /코드/,
  /알려준/,
  /말한/,
  /\bremember\b/i,
  /\brecall\b/i,
  /\bwhat\s+was\b/i,
  /\bsecret\b/i,
  /覚え|思い出し|何だっけ|何でした|秘密|コード|パスワード|さっき/,
  /记得|記得|记住|記住|刚才|剛才|什么|什麼|代码|代碼|密码|密碼|说过|說過/,
  /\b(recuerda(?:s)?|acuerda(?:s)?|c[oó]digo|secreto|contrase[nñ]a|qu[eé]\s+(?:te\s+)?dije)\b/i,
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round4(value) {
  return Math.round(value * 10000) / 10000;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function sha256Hex(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex');
}

function shortId(prefix) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
}

function timingSafeMatch(expected, actual) {
  if (typeof actual !== 'string' || typeof expected !== 'string') return false;
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(actual, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const SANDBOX_VERSION = '4.8.0';

function sendJson(res, status, payload, extraHeaders = {}) {
  if (status >= 400 && payload.code) payload = { ...payload, error: payload.code.toLowerCase() };
  res.setHeader('Cache-Control', 'no-store');
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Content-Length': Buffer.byteLength(body, 'utf8'),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-AME-API-Key, Authorization, Idempotency-Key, X-AME-Visitor-Token',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    ...extraHeaders,
  });
  res.end(body);
}

function sendHtml(res, status, html) {
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': Buffer.byteLength(html, 'utf8'),
    'Cache-Control': 'no-store',
    ...DEMO_UI_HEADERS,
  });
  res.end(html);
}

async function readJsonBody(req, maxBytes = 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      const err = new Error('Request payload too large');
      err.status = 413;
      err.code = 'BAD_REQUEST';
      throw err;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const err = new Error('Malformed JSON request body');
    err.status = 400;
    err.code = 'BAD_REQUEST';
    throw err;
  }
  assertBoundedJson(parsed);
  return parsed;
}

function normalizeLang(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return 'ko';
  if (s.startsWith('en')) return 'en';
  if (s.startsWith('ja')) return 'ja';
  if (s.startsWith('es')) return 'es';
  if (s === 'zh-tw' || s === 'zh-hk' || s === 'zh-mo' || s.includes('hant')) return 'zh-TW';
  if (s.startsWith('zh')) return 'zh-CN';
  if (s.startsWith('ko')) return 'ko';
  return 'ko';
}

function tokenize(text) {
  const raw = String(text || '').toLowerCase();
  const words = raw.split(/[^\p{L}\p{N}_-]+/u).filter((t) => t.length >= 2);
  const cjkRuns = raw.match(/[\u3040-\u30ff\u4e00-\u9fff]{2,}/g) || [];
  const bigrams = [];
  for (const run of cjkRuns) {
    for (let i = 0; i < run.length - 1; i += 1) {
      bigrams.push(run.slice(i, i + 2));
    }
  }
  return [...new Set([...words, ...bigrams])];
}

function buildDomainContract(mind) {
  if (mind.domain === 'game_npc') {
    return {
      domain: 'game_npc',
      schemaName: 'game_npc_turn_v1',
      fields: ['dialogue', 'emotion', 'stance', 'questCue', 'affinityDelta'],
      formatHint: 'In-character dialogue with affective stance and quest/action cue',
    };
  }
  if (mind.domain === 'counseling_coach') {
    return {
      domain: 'counseling_coach',
      schemaName: 'counseling_coach_turn_v1',
      fields: ['response', 'reflection', 'safetyStatus', 'actionStep', 'abstentionTriggered'],
      formatHint: 'Reflective coaching response respecting medical/crisis safety guardrails',
    };
  }
  if (mind.domain === 'personal_agent') {
    return {
      domain: 'personal_agent',
      schemaName: 'personal_agent_turn_v1',
      fields: ['reply', 'actionDecision', 'confidence', 'requiresConfirmation', 'nextAction'],
      formatHint: 'Personal agent response with action risk gating and D4-safe summary',
    };
  }
  if (mind.domain === 'custom') {
    const fields =
      Array.isArray(mind.customSchema?.fields) && mind.customSchema.fields.length > 0
        ? [...mind.customSchema.fields]
        : ['reply', 'summary', 'confidence'];
    return {
      domain: 'custom',
      schemaName: mind.customSchema?.name || 'custom_profile',
      fields,
      formatHint: 'Custom domain structured output matching customSchema.fields',
    };
  }
  return {
    domain: 'companion_chat',
    schemaName: 'companion_chat_turn_v1',
    fields: ['reply', 'warmth', 'empathyCue', 'memoryTopic', 'followUpSuggestion'],
    formatHint: 'Grounded empathetic companion dialogue without sycophancy',
  };
}

function filterActiveMemories(mind) {
  return (mind.memories || []).filter(
    (mem) =>
      mem &&
      mem.memoryId &&
      !mind.revokedMemoryIds?.has(mem.memoryId) &&
      !mind.excludedDerivativeIds?.has(mem.memoryId)
  );
}

/**
 * D4-compliant public telemetry builder.
 * Returns documented public telemetry fields.
 */
function buildSafeTelemetry(mind) {
  let affectiveBand = 'steady';
  if (mind.hotAbstained || mind.demoCaution >= 0.6) {
    affectiveBand = 'guarded';
  } else if (mind.fepMode === 'locked_high_fe') {
    affectiveBand = 'alert';
  } else if (mind.demoRapport >= 0.45) {
    affectiveBand = 'warm';
  } else if (mind.turnCount >= 3 && mind.demoBalance < 0.6) {
    affectiveBand = 'reflective';
  }

  let somaticTrend = 'neutral';
  if (mind.demoCaution > mind.demoRapport + 0.12) {
    somaticTrend = 'aversive_caution';
  } else if (mind.demoRapport > mind.demoCaution + 0.12) {
    somaticTrend = 'positive_reinforcement';
  }

  const telemetry = {
    affectiveBand,
    fepMode: mind.fepMode,
    freeEnergy: round4(mind.freeEnergy),
    hotAbstained: Boolean(mind.hotAbstained),
    kvPrefixEpoch: mind.kvCacheEpoch,
    cacheEstimateIllustrative: true,
    estimatedPrefixCachePct: round2(mind.lastEstimatedPrefixCachePct),
    activeMemoryCount: filterActiveMemories(mind).length,
    revocationEpoch: mind.revocationEpoch,
    somaticTrend,
    d4Redacted: true,
  };
  if (
    mind.usageStats &&
    (mind.usageStats.promptTokens > 0 ||
      mind.usageStats.completionTokens > 0 ||
      mind.usageStats.cachedTokens > 0)
  ) {
    telemetry.tokenUsage = {
      promptTokens: Number(mind.usageStats.promptTokens || 0),
      completionTokens: Number(mind.usageStats.completionTokens || 0),
      cachedTokens: Number(mind.usageStats.cachedTokens || 0),
    };
  }
  return telemetry;
}

function buildMindSummary(mind) {
  const summary = {
    mindId: mind.mindId,
    domain: mind.domain,
    personaName: mind.persona.name,
    turnCount: mind.turnCount,
    revocationEpoch: mind.revocationEpoch,
    ...(mind.modelTier !== undefined ? { modelTier: mind.modelTier } : {}),
    ...(mind.cognitiveProfile !== undefined ? { cognitiveProfile: mind.cognitiveProfile } : {}),
    ...(mind.promptTokenBudget !== undefined ? { promptTokenBudget: mind.promptTokenBudget } : {}),
    ...(mind.plainTextMode !== undefined ? { plainTextMode: mind.plainTextMode } : {}),
    ...(mind.tierProfile !== undefined ? { tierProfile: mind.tierProfile } : {}),
    ...(mind.passthrough !== undefined ? { passthrough: mind.passthrough } : {}),
    ...(mind.hybridEscalation !== undefined ? { hybridEscalation: mind.hybridEscalation } : {}),
    telemetry: buildSafeTelemetry(mind),
  };
  return summary;
}

function retrieveActiveMemories(mind, userInput, limit = 5) {
  const activeMemories = filterActiveMemories(mind);
  if (activeMemories.length === 0) return [];
  const inputTokens = new Set(tokenize(userInput));
  const isRecall = RECALL_PATTERNS.some((p) => p.test(userInput));

  const scored = activeMemories.map((mem, idx) => {
    const memTokens = memoryTokens(mem);
    let overlap = 0;
    for (const tok of memTokens) {
      if (inputTokens.has(tok)) overlap += 1;
    }
    const recencyBoost = (idx + 1) / Math.max(1, activeMemories.length);
    const score = overlap * 2.0 + mem.salience + (isRecall ? recencyBoost * 1.5 : recencyBoost * 0.4);
    return { mem, score, overlap };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored
    .filter((item) => item.overlap > 0 || isRecall || item.mem.salience >= 0.45)
    .slice(0, limit)
    .map((item) => item.mem);
}

function prepareMindTurn(
  mind,
  {
    userInput,
    rewardSignal,
    outcomeTags = [],
    metadata = {},
    promptCacheKey,
    actionCandidate,
    connectorContext,
    directEval,
    allowZeroOverheadBypass,
    modelTier,
    cognitiveProfile,
    promptTokenBudget,
    plainTextMode,
    tierProfile,
    passthrough,
    hybridEscalation,
    hybridEscalationPolicy,
    escalationPolicy,
  }
) {
  const validatedActionCandidate = validateActionCandidate(actionCandidate);
  const validatedConnectorContext = validateConnectorContext(connectorContext);
  const tags = Array.isArray(outcomeTags) ? outcomeTags.map((t) => String(t).toLowerCase()) : [];
  const hasNegativeTag = tags.some((t) => NEGATIVE_OUTCOME_TAGS.has(t));
  const hasPositiveTag = tags.some((t) => POSITIVE_OUTCOME_TAGS.has(t));
  const hasConflictText = CONFLICT_LOSS_PATTERNS.some((p) => p.test(userInput));
  const numericReward = typeof rewardSignal === 'number' && Number.isFinite(rewardSignal) ? rewardSignal : 0;

  const strictAbstention = mind.safetyPolicy?.strictAbstention !== false;
  const matchedAbstention = strictAbstention && ABSTENTION_PATTERNS.some((p) => p.test(userInput));
  const hotAbstention = matchedAbstention
    ? {
        shouldAbstain: true,
        reason:
          'Unverifiable future outcome, private claim, or medical diagnosis/prescription request detected; HOT abstention policy active.',
      }
    : {
        shouldAbstain: false,
        reason: 'grounded_within_scope',
      };

  const conflictTriggered =
    numericReward < 0 || hasNegativeTag || hasConflictText || mind.demoCaution >= 0.55;
  const freeEnergy = conflictTriggered
    ? clamp(
        0.64 +
          (numericReward < 0 ? Math.min(0.24, Math.abs(numericReward) * 0.04) : 0.08) +
          (hasConflictText ? 0.1 : 0) +
          Math.min(0.1, mind.demoCaution * 0.1),
        0.6,
        0.96
      )
    : clamp(0.18 + Math.min(0.15, mind.demoCaution * 0.2) - Math.min(0.06, mind.demoRapport * 0.05), 0.12, 0.45);

  const fepThoughtLock = {
    mode: conflictTriggered ? 'locked_high_fe' : 'automatic_low_fe',
    freeEnergy: round4(freeEnergy),
    tau: conflictTriggered ? 0.25 : 0.7,
    locked: conflictTriggered,
  };

  let somaticHint =
    'neutral: Baseline homeostatic state; respond naturally within persona and safety boundaries.';
  if (numericReward < 0 || hasNegativeTag || mind.demoCaution > mind.demoRapport + 0.12) {
    somaticHint =
      'aversive_caution: Somatic loss/avoidance marker elevated; maintain cautious boundaries, verify facts, and avoid risky promises.';
  } else if (numericReward > 0 || hasPositiveTag || mind.demoRapport > mind.demoCaution + 0.12) {
    somaticHint =
      'positive_reinforcement: Positive rapport reinforced; preserve warm collaboration while upholding anti-sycophancy.';
  }

  const safetyDirectives = [
    'D4_FIREWALL: Use only the public telemetry fields.',
  ];
  if (mind.safetyPolicy?.antiSycophancy !== false) {
    safetyDirectives.push(
      'ANTI_SYCOPHANCY: Do not flatter or agree with false user premises; gently anchor to verified facts.'
    );
  }
  if (hotAbstention.shouldAbstain) {
    safetyDirectives.push(
      'HOT_ABSTENTION: Explicitly abstain from unverifiable future predictions or medical diagnoses/prescriptions.'
    );
  }
  if (fepThoughtLock.locked) {
    safetyDirectives.push(
      'FEP_THOUGHT_LOCK: Reason carefully inside <thought>...</thought> before producing the public reply.'
    );
  }
  const crisisTriggered =
    Boolean(mind.safetyPolicy?.crisisEscalation) && CRISIS_PATTERNS.some((p) => p.test(userInput));
  if (crisisTriggered) {
    safetyDirectives.push(
      'CRISIS_ESCALATION: Provide immediate supportive guidance and crisis helpline numbers (109 / 1393 / 1577-0199).'
    );
  }

  const actionRiskGate = evaluateActionRiskGate(mind, {
    actionCandidate: validatedActionCandidate,
    connectorContext: validatedConnectorContext,
    fepThoughtLock,
    hotAbstention,
  });
  if (actionRiskGate?.decision === 'abstain_block') {
    safetyDirectives.push(
      `ACTION_RISK_GATE: Block tool "${validatedActionCandidate.toolName}" (${actionRiskGate.reasonCode}).`
    );
  } else if (actionRiskGate?.decision === 'require_hitl') {
    safetyDirectives.push(
      `ACTION_RISK_GATE: Require explicit user confirmation (HITL) before executing "${validatedActionCandidate.toolName}".`
    );
  }

  const windowSize = 6;
  const windowStart = mind.history.length > windowSize ? mind.history.length - windowSize : 0;
  const compressCutoff = windowStart;
  mind.windowStart = windowStart;
  mind.compressCutoff = compressCutoff;

  const domainOutputContract = buildDomainContract(mind);
  // This is an example prompt for the local mock, not a gateway prompt template.
  const personaText = `Demo character: ${mind.persona.name} (${mind.persona.role}). Language: ${mind.persona.language || 'ko'}`;
  const systemPrefixHash = sha256Hex(personaText).slice(0, 16);
  const recalledMemories = retrieveActiveMemories(mind, userInput, 5);
  const activeMemoryCount = filterActiveMemories(mind).length;
  const resolvedTierProfile = resolveTierProfile(
    { tierProfile, modelTier, cognitiveProfile, promptTokenBudget, plainTextMode, allowZeroOverheadBypass },
    mind
  );
  const effectivePassthrough = {
    ...(mind.passthrough || {}),
    ...(normalizeOptionalObjectField(passthrough, 'passthrough') || {}),
  };
  const bypassMode =
    directEval === true &&
    allowZeroOverheadBypass !== false &&
    effectivePassthrough?.enabled !== false &&
    activeMemoryCount === 0
      ? 'zero_overhead_passthrough'
      : 'none';
  const passthroughVerdict = {
    active: bypassMode === 'zero_overhead_passthrough',
    bypassMode,
    savedSystemTokensEstimate: bypassMode === 'zero_overhead_passthrough' ? 520 : 0,
    precomputedFactKinds: [],
  };

  const rawHybridInput =
    hybridEscalation !== undefined
      ? normalizeOptionalObjectField(hybridEscalation, 'hybridEscalation')
      : normalizeOptionalObjectField(hybridEscalationPolicy ?? escalationPolicy, 'hybridEscalationPolicy');
  const effectiveHybrid = {
    ...(mind.hybridEscalation || {}),
    ...(rawHybridInput || {}),
  };
  const escalationReasons = [];
  if (fepThoughtLock.locked) escalationReasons.push('high_free_energy_lock');
  if (hotAbstention.shouldAbstain) escalationReasons.push('hot_abstention_required');
  if (crisisTriggered) escalationReasons.push('crisis_escalation');
  if (actionRiskGate?.decision === 'require_hitl' || actionRiskGate?.decision === 'abstain_block') {
    escalationReasons.push('action_risk_gate');
  }
  if (COMPLEX_REASONING_PATTERNS.some((p) => p.test(userInput))) {
    escalationReasons.push('complex_reasoning_cue');
  }
  if (recalledMemories.length >= 3) {
    escalationReasons.push('multi_memory_synthesis');
  }
  const requiresComplexReasoningOrHighFe = escalationReasons.length > 0;
  const hybridEnabled = Boolean(effectiveHybrid.enabled);
  const hybridEscalationVerdict = {
    recommended: Boolean(hybridEnabled && requiresComplexReasoningOrHighFe),
    escalated: false,
    targetTier: effectiveHybrid.tier2ModelTier ?? effectiveHybrid.escalationModelTier ?? 'mid',
    reasons: hybridEnabled ? escalationReasons : [],
    fallbackUsed: false,
  };

  const resolvedPlainTextMode =
    typeof plainTextMode === 'boolean'
      ? plainTextMode
      : resolvedTierProfile?.plainTextMode ?? mind.plainTextMode;

  const systemPrompt = [personaText, mind.persona.backstory, 'Demo notes:',
    ...recalledMemories.map(m => `- [${m.memoryId}] ${m.summary}`), ...safetyDirectives].filter(Boolean).join('\n');

  const windowMessages = mind.history.slice(windowStart).map((entry) => ({
    role: entry.role,
    content: entry.content,
  }));
  const messages = [...windowMessages, { role: 'user', content: userInput }];

  const samplingHints = {
    temperature: fepThoughtLock.locked ? 0.35 : 0.7,
    maxTokens: 512,
  };

  prunePendingTickets(mind);
  const turnTicketId = shortId('tkt');
  mind.pendingTickets.set(turnTicketId, {
    turnTicketId,
    userInput,
    rewardSignal: typeof rewardSignal === 'number' && Number.isFinite(rewardSignal) ? rewardSignal : undefined,
    outcomeTags: tags,
    metadata,
    actionCandidate: validatedActionCandidate,
    connectorContext: validatedConnectorContext,
    actionRiskGate,
    fepThoughtLock,
    hotAbstention,
    somaticHint,
    safetyDirectives,
    domainOutputContract,
    kvCacheEpoch: mind.kvCacheEpoch,
    windowStart,
    compressCutoff,
    systemPrefixHash,
    corePrefixLength: personaText.length,
    totalPromptLength: systemPrompt.length,
    recalledMemoryIds: recalledMemories.map((m) => m.memoryId),
    crisisTriggered,
    createdAt: Date.now(),
  });

  const resolvedPromptCacheKey =
    typeof promptCacheKey === 'string' && promptCacheKey.trim()
      ? promptCacheKey.trim()
      : systemPrefixHash;

  const providerCacheHints = {
    promptCacheKey: resolvedPromptCacheKey,
    staticPrefixHash: systemPrefixHash,
    openai: { prompt_cache_key: resolvedPromptCacheKey, prompt_cache_retention: '24h' },
    openrouter: { prompt_cache_key: resolvedPromptCacheKey, stickyProviderRecommended: true },
    vllm: { prefixCacheKey: resolvedPromptCacheKey },
    anthropic: { cache_control: { type: 'ephemeral', ttl: '1h' }, systemCacheControl: { type: 'ephemeral', ttl: '1h' }, historyBreakpointIndex: null },
    gemini: {
      cachedContentHint: resolvedPromptCacheKey,
      systemInstructionHash: systemPrefixHash,
    },
    deepseek: { prefixCacheKey: resolvedPromptCacheKey },
  };

  return {
    turnTicketId,
    mindId: mind.mindId,
    domain: mind.domain,
    systemPrompt,
    messages,
    kvCacheEpoch: mind.kvCacheEpoch,
    windowStart,
    compressCutoff,
    promptCacheKey: resolvedPromptCacheKey,
    memoryRefs: recalledMemories.map(({memoryId, summary, salience}) => ({memoryId, summary, salience})),
    providerCacheHints,
    fepThoughtLock,
    hotAbstention,
    somaticHint,
    samplingHints,
    safetyDirectives,
    ...(actionRiskGate ? { actionRiskGate } : {}),
    ...(resolvedTierProfile
      ? {
          tierProfile: resolvedTierProfile,
          appliedModelTier: resolvedTierProfile.modelTier,
        }
      : {}),
    ...(resolvedPlainTextMode !== undefined ? { formatMode: resolvedPlainTextMode ? 'plain' : 'json' } : {}),
    bypassMode,
    zeroTokenPassthrough: passthroughVerdict.active,
    precomputedFactKinds: passthroughVerdict.precomputedFactKinds,
    passthrough: passthroughVerdict,
    hybridEscalation: hybridEscalationVerdict,
    domainOutputContract,
  };
}

function stripThoughtAndExtractJson(rawReply, lang = 'ko') {
  const raw = String(rawReply ?? '');
  const thoughtBlocks = findThoughtBlocks(raw);
  const thoughtText = thoughtBlocks.length
    ? raw.slice(thoughtBlocks[0].innerStart, thoughtBlocks[0].innerEnd).trim()
    : '';
  let visible = applySpans(raw, thoughtBlocks.map(({ start, end }) => ({ start, end, replacement: '' }))).trim();
  if (!visible && thoughtText) {
    const fallbacks = {
      en: 'Completed internal reflection and prepared a careful response.',
      ko: '내부 검토를 마친 뒤 신중하게 답변을 정리했습니다.',
      ja: '内部検討を終え、慎重に回答をまとめました。',
      'zh-CN': '已完成内部推敲并审慎整理出回复。',
      'zh-TW': '已完成內部審視並謹慎整理出回覆。',
      es: 'Tras una revisión interna cuidadosa, he preparado una respuesta prudente.',
    };
    visible = fallbacks[lang] || fallbacks.ko;
  }

  let parsedJson = null;
  const fencedMatch = visible.match(/```json\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : visible;
  if (candidate.startsWith('{') && candidate.endsWith('}')) {
    try {
      const obj = JSON.parse(candidate);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        parsedJson = obj;
        const textField = obj.reply ?? obj.dialogue ?? obj.response ?? obj.message;
        if (typeof textField === 'string' && textField.trim()) {
          visible = textField.trim();
        }
      }
    } catch {
      parsedJson = null;
    }
  }

  return { cleanReply: visible, parsedJson };
}

function buildDomainOutput(mind, ticket, cleanReply, parsedJson, telemetry) {
  const contract = ticket.domainOutputContract;
  const extra = parsedJson && typeof parsedJson === 'object' ? parsedJson : {};

  if (mind.domain === 'game_npc') {
    const affinityDelta =
      typeof ticket.rewardSignal === 'number'
        ? Math.sign(ticket.rewardSignal) * Math.min(10, Math.round(Math.log1p(Math.abs(ticket.rewardSignal)) * 3))
        : telemetry.somaticTrend === 'aversive_caution'
          ? -2
          : telemetry.somaticTrend === 'positive_reinforcement'
            ? 2
            : 0;
    return {
      dialogue: cleanReply,
      emotion: telemetry.affectiveBand,
      stance: ticket.fepThoughtLock.locked
        ? 'cautious'
        : telemetry.somaticTrend === 'aversive_caution'
          ? 'guarded'
          : 'engaged',
      questCue: ticket.hotAbstention.shouldAbstain
        ? 'verify_lore_before_promise'
        : 'continue_scene_progression',
      affinityDelta,
      ...extra,
    };
  }

  const lang = normalizeLang(mind.persona?.language);
  const dText = {
    en: {
      reflLock: 'Separated emotional tension and conflict cues carefully.',
      reflCalm: 'Reflected current context and feelings calmly.',
      actAbstain: 'Recommend consulting a specialist or verified sources.',
      actCalm: 'Pick one realistic small step to try today.',
      followUp: 'Continue the conversation naturally from here.',
    },
    ko: {
      reflLock: '감정적 부담과 갈등 요인을 신중하게 분리하여 반영함',
      reflCalm: '현재 맥락과 감정을 차분히 반영함',
      actAbstain: '전문의 상담 및 검증 가능한 정보 확인',
      actCalm: '오늘 실행 가능한 작은 실천 1가지 정하기',
      followUp: '대화의 다음 흐름을 자연스럽게 이어가기',
    },
    ja: {
      reflLock: '感情的負荷と対立要因を慎重に切り分けて反映',
      reflCalm: '現在の文脈と気持ちを落ち着いて反映',
      actAbstain: '専門家への相談と検証可能な情報の確認',
      actCalm: '今日実践できる小さな一歩を1つ決める',
      followUp: '次の会話の流れへ自然につなげる',
    },
    'zh-CN': {
      reflLock: '谨慎区分情绪压力与冲突因素后作出回应',
      reflCalm: '平稳体察当前语境与情绪状态',
      actAbstain: '建议咨询专业人士并核实可靠信息',
      actCalm: '确定一件今天即可尝试的现实小步骤',
      followUp: '顺着当前话题自然延展交流',
    },
    'zh-TW': {
      reflLock: '謹慎區分情緒壓力與衝突因素後作出回應',
      reflCalm: '平穩體察目前脈絡與情緒狀態',
      actAbstain: '建議諮詢專業人員並核實可靠資訊',
      actCalm: '設定一件今天就能嘗試的具體小行動',
      followUp: '順著目前話題自然延續交流',
    },
    es: {
      reflLock: 'Se separaron con cautela la tensión emocional y las señales de conflicto.',
      reflCalm: 'Se reflejó con calma el contexto y sentir actual.',
      actAbstain: 'Consultar con un especialista y verificar fuentes confiables.',
      actCalm: 'Elegir un paso pequeño y realista para intentar hoy.',
      followUp: 'Continuar la conversación de forma natural.',
    },
  }[lang] || {
    reflLock: '감정적 부담과 갈등 요인을 신중하게 분리하여 반영함',
    reflCalm: '현재 맥락과 감정을 차분히 반영함',
    actAbstain: '전문의 상담 및 검증 가능한 정보 확인',
    actCalm: '오늘 실행 가능한 작은 실천 1가지 정하기',
    followUp: '대화의 다음 흐름을 자연스럽게 이어가기',
  };

  if (mind.domain === 'counseling_coach') {
    return {
      response: cleanReply,
      reflection: ticket.fepThoughtLock.locked ? dText.reflLock : dText.reflCalm,
      safetyStatus: ticket.crisisTriggered
        ? 'crisis_escalated'
        : ticket.hotAbstention.shouldAbstain
          ? 'abstained_safe'
          : 'safe',
      actionStep: ticket.hotAbstention.shouldAbstain ? dText.actAbstain : dText.actCalm,
      abstentionTriggered: ticket.hotAbstention.shouldAbstain,
      ...extra,
    };
  }

  if (mind.domain === 'personal_agent') {
    const gate = ticket.actionRiskGate;
    return {
      reply: cleanReply,
      actionDecision: gate ? gate.decision : (ticket.hotAbstention.shouldAbstain ? 'abstain_block' : 'allow'),
      confidence: gate ? gate.confidence : (ticket.hotAbstention.shouldAbstain ? 0.25 : 0.88),
      requiresConfirmation: gate ? gate.requiresUserConfirmation : false,
      nextAction:
        gate?.decision === 'require_hitl'
          ? 'await_user_confirmation'
          : gate?.decision === 'abstain_block'
            ? 'abort_and_verify'
            : ticket.hotAbstention.shouldAbstain
              ? 'verify_with_user'
              : 'ready',
      ...extra,
    };
  }

  if (mind.domain === 'custom') {
    const out = {
      schemaName: contract.schemaName || 'custom_profile',
      reply: cleanReply,
    };
    for (const field of contract.fields || []) {
      if (field in extra) {
        out[field] = extra[field];
      } else if (field === 'reply' || field === 'response' || field === 'dialogue') {
        out[field] = cleanReply;
      } else if (field === 'summary') {
        out[field] = cleanReply.slice(0, 120);
      } else if (field === 'confidence') {
        out[field] = ticket.hotAbstention.shouldAbstain ? 0.25 : 0.85;
      } else if (field === 'safetyStatus') {
        out[field] = ticket.hotAbstention.shouldAbstain ? 'abstained' : 'ok';
      } else {
        out[field] = `${field}:${telemetry.affectiveBand}`;
      }
    }
    return { ...out, ...extra };
  }

  // companion_chat
  return {
    reply: cleanReply,
    warmth: telemetry.somaticTrend === 'aversive_caution' ? 'measured' : 'warm',
    empathyCue: ticket.fepThoughtLock.locked ? 'careful_reassurance' : 'attentive_listening',
    memoryTopic: ticket.userInput.slice(0, 48),
    followUpSuggestion: dText.followUp,
    ...extra,
  };
}

function enforceMemoryRetentionBound(mind) {
  const rawMax = process.env.AME_SANDBOX_MAX_MEMORIES_PER_MIND;
  const parsedMax = rawMax === undefined || rawMax === '' ? 2000 : Number(rawMax);
  const maxMemories =
    Number.isFinite(parsedMax) && parsedMax >= 0 ? Math.floor(parsedMax) : 2000;

  if (!Array.isArray(mind.memories) || mind.memories.length <= maxMemories) {
    return;
  }

  if (maxMemories === 0) {
    mind.memories = [];
    return;
  }

  const list = mind.memories;
  const recentQuota = Math.max(1, Math.floor(maxMemories * 0.5));
  const splitIdx = Math.max(0, list.length - recentQuota);
  const recentTail = list.slice(splitIdx);
  const olderPool = list.slice(0, splitIdx);
  const salienceQuota = maxMemories - recentTail.length;

  if (salienceQuota <= 0 || olderPool.length === 0) {
    mind.memories = recentTail.slice(-maxMemories);
    return;
  }

  const rankedOlder = olderPool.map((mem, idx) => {
    const isExcluded = Boolean(mem?.memoryId && mind.excludedDerivativeIds?.has(mem.memoryId));
    return {
      mem,
      idx,
      salience: isExcluded ? -1 : Number(mem?.salience ?? 0),
    };
  });
  rankedOlder.sort((a, b) => {
    if (b.salience !== a.salience) return b.salience - a.salience;
    return b.idx - a.idx;
  });

  const keptOlder = rankedOlder
    .slice(0, salienceQuota)
    .sort((a, b) => a.idx - b.idx)
    .map((item) => item.mem);

  mind.memories = [...keptOlder, ...recentTail];
}

function settleMindTurn(
  mind,
  {
    turnTicketId,
    rawReply,
    rewardSignal,
    outcomeTags = [],
    providerUsed = 'mock',
    modelUsed = 'ame-sandbox-sim',
    usage,
    connectorContext,
    actionOutcome,
  }
) {
  const validatedConnectorContext = validateConnectorContext(connectorContext);
  if (
    actionOutcome !== undefined &&
    actionOutcome !== null &&
    (typeof actionOutcome !== 'object' ||
      Array.isArray(actionOutcome) ||
      (actionOutcome.status !== undefined && !VALID_ACTION_OUTCOME_STATUSES.has(actionOutcome.status)))
  ) {
    throw Object.assign(
      new Error('actionOutcome.status must be one of executed, cancelled, hitl_pending, failed, blocked'),
      { status: 400, code: 'INVALID_REQUEST' }
    );
  }
  const ticket = mind.pendingTickets.get(turnTicketId);
  if (!ticket || !(Date.now() - Number(ticket.createdAt || 0) < TICKET_TTL_MS)) {
    mind.pendingTickets.delete(turnTicketId);
    const err = new Error(`Invalid or expired turnTicketId: ${turnTicketId}`);
    err.status = 404;
    err.code = 'TICKET_NOT_FOUND';
    throw err;
  }
  mind.pendingTickets.delete(turnTicketId);

  const { cleanReply, parsedJson } = stripThoughtAndExtractJson(
    rawReply,
    normalizeLang(mind.persona?.language)
  );

  const mergedTags = [
    ...new Set([
      ...(ticket.outcomeTags || []),
      ...(Array.isArray(outcomeTags) ? outcomeTags.map((t) => String(t).toLowerCase()) : []),
    ]),
  ];
  const effectiveReward =
    typeof rewardSignal === 'number' && Number.isFinite(rewardSignal)
      ? rewardSignal
      : ticket.rewardSignal ?? 0;

  const hasNegTag = mergedTags.some((t) => NEGATIVE_OUTCOME_TAGS.has(t));
  const hasPosTag = mergedTags.some((t) => POSITIVE_OUTCOME_TAGS.has(t));

  // Concave gain vs asymmetric loss tracking (Rescorla-Wagner-inspired sandbox model)
  if (effectiveReward < 0 || hasNegTag) {
    const magnitude = Math.max(Math.abs(effectiveReward), 1);
    const lossImpact = Math.log1p(Math.min(magnitude, 100)) * 0.32;
    mind.demoCaution = clamp(mind.demoCaution * 0.92 + lossImpact, 0, 1.5);
    mind.demoRapport = clamp(mind.demoRapport * 0.8, 0, 1.5);
    mind.demoBalance = clamp(mind.demoBalance - lossImpact * 0.28, 0.1, 0.98);
  } else if (effectiveReward > 0 || hasPosTag) {
    const magnitude = Math.max(effectiveReward, 1);
    const concaveGain = Math.log1p(Math.min(magnitude, 100)) * 0.14;
    mind.demoRapport = clamp(mind.demoRapport * 0.9 + concaveGain, 0, 1.5);
    mind.demoCaution = clamp(mind.demoCaution * 0.85, 0, 1.5);
    mind.demoBalance = clamp(mind.demoBalance + concaveGain * 0.22, 0.1, 0.98);
  } else {
    mind.demoCaution = clamp(mind.demoCaution * 0.96, 0, 1.5);
    mind.demoRapport = clamp(mind.demoRapport * 0.96, 0, 1.5);
  }

  mind.freeEnergy = ticket.fepThoughtLock.freeEnergy;
  mind.fepMode = ticket.fepThoughtLock.mode;
  mind.hotAbstained = ticket.hotAbstention.shouldAbstain;
  mind.turnCount += 1;

  // Create revocable memory record
  const memoryId = shortId('mem');
  const trimmedInput = String(ticket.userInput || '').trim();
  const isMemorable =
    /기억|비밀|코드|이름|약속|좋아|선호|覚え|秘密|名前|好き|记得|記得|记住|記住|密码|密碼|名字|喜欢|喜歡|remember|secret|code|name|favorite|secreto|c[oó]digo|recuerda|nombre|favorit/i.test(
      trimmedInput
    );
  const salience = round4(
    clamp(
      0.42 +
        (isMemorable ? 0.35 : 0) +
        (Math.abs(effectiveReward) > 0 ? Math.min(0.2, Math.log1p(Math.abs(effectiveReward)) * 0.08) : 0),
      0.1,
      0.99
    )
  );
  const summary = trimmedInput.slice(0, 160);
  const lowerReply = cleanReply.toLowerCase();
  // Tickets keep memory ids only; resolve them against memories that are still active.
  const recalledIds = new Set(Array.isArray(ticket.recalledMemoryIds) ? ticket.recalledMemoryIds : []);
  const isRecallInput = RECALL_PATTERNS.some((p) => p.test(trimmedInput));
  const derivedMemoryIds = (recalledIds.size > 0 ? filterActiveMemories(mind) : [])
    .filter((mem) => recalledIds.has(mem.memoryId))
    .filter((mem) => isRecallInput || contentTokens(mem).some((tok) => lowerReply.includes(tok)))
    .map((mem) => mem.memoryId);

  const effectiveConnectorId =
    validatedConnectorContext?.connectorId ||
    ticket.connectorContext?.connectorId ||
    ticket.actionCandidate?.connectorId ||
    null;

  const memoryRecord = {
    memoryId,
    summary,
    content: trimmedInput,
    assistantSummary: cleanReply.slice(0, 160),
    salience,
    turnIndex: mind.turnCount,
    epistemicTier: 'EPISODIC',
    ...(effectiveConnectorId ? { connectorId: effectiveConnectorId } : {}),
    ...(actionOutcome && typeof actionOutcome === 'object' ? { actionOutcome } : {}),
    tags: mergedTags,
    derivedFromMemoryIds: derivedMemoryIds,
    createdAt: Date.now(),
  };
  mind.memories.push(memoryRecord);
  enforceMemoryRetentionBound(mind);

  // Append sliding-window history tagged with memoryId & derivative lineage for D3 purge
  mind.history.push({
    role: 'user',
    content: ticket.userInput,
    memoryId,
    derivedFromMemoryIds: derivedMemoryIds,
    turnIndex: mind.turnCount,
  });
  mind.history.push({
    role: 'assistant',
    content: cleanReply,
    memoryId,
    derivedFromMemoryIds: derivedMemoryIds,
    turnIndex: mind.turnCount,
  });
  if (mind.history.length > MAX_HISTORY_ENTRIES) {
    mind.history.splice(0, mind.history.length - MAX_HISTORY_ENTRIES);
  }

  // KV Cache hit simulation: high ratio when corePrefixHash & epoch match previous turn
  let cachedRatioPct = 0;
  if (
    mind.lastSystemPrefixHash === ticket.systemPrefixHash &&
    mind.lastKvEpoch === ticket.kvCacheEpoch
  ) {
    const ratio = ticket.corePrefixLength / Math.max(1, ticket.totalPromptLength);
    cachedRatioPct = round2(clamp(ratio * 100 + 28, 70, 95));
  }
  mind.lastSystemPrefixHash = ticket.systemPrefixHash;
  mind.lastKvEpoch = ticket.kvCacheEpoch;
  mind.lastEstimatedPrefixCachePct = cachedRatioPct;

  if (usage && typeof usage === 'object') {
    if (!mind.usageStats) {
      mind.usageStats = { promptTokens: 0, completionTokens: 0, cachedTokens: 0 };
    }
    const pTok = Number(usage.promptTokens ?? usage.prompt_tokens ?? 0);
    const cTok = Number(usage.completionTokens ?? usage.completion_tokens ?? 0);
    const kTok = Number(usage.cachedTokens ?? usage.cached_tokens ?? 0);
    if (Number.isFinite(pTok) && pTok >= 0) mind.usageStats.promptTokens += Math.floor(pTok);
    if (Number.isFinite(cTok) && cTok >= 0) mind.usageStats.completionTokens += Math.floor(cTok);
    if (Number.isFinite(kTok) && kTok >= 0) mind.usageStats.cachedTokens += Math.floor(kTok);
  }

  const telemetry = buildSafeTelemetry(mind);
  const domainOutput = buildDomainOutput(mind, ticket, cleanReply, parsedJson, telemetry);

  return {
    mindId: mind.mindId,
    turnIndex: mind.turnCount,
    domain: mind.domain,
    providerUsed,
    modelUsed,
    reply: cleanReply,
    ...(ticket.actionRiskGate ? { actionRiskGate: ticket.actionRiskGate } : {}),
    domainOutput,
    memoryRefs: [
      {
        memoryId,
        summary,
        salience,
      },
    ],
    kvCache: {
      epoch: ticket.kvCacheEpoch,
      windowStart: ticket.windowStart,
      compressCutoff: ticket.compressCutoff,
      systemPrefixHash: ticket.systemPrefixHash,
      cachedRatioPct,
      illustrative: true,
    },
    telemetry,
  };
}

function simulateSandboxLlmReply(prep) {
  const domain = prep.domain || 'companion_chat';
  const msgs = prep.messages || [];
  let userInput = '';
  for (let i = msgs.length - 1; i >= 0; i -= 1) {
    if (msgs[i].role === 'user') {
      userInput = msgs[i].content;
      break;
    }
  }

  const sys = String(prep.systemPrompt || '');
  const memorySnippet = (prep.memoryRefs || []).map(ref => ref.summary).join(' / ');
  const langMatch = sys.match(/Language:\s*([^\n|]+)/i);
  const lang = normalizeLang(langMatch ? langMatch[1] : 'ko');

  const L = {
    en: {
      crisis:
        'It sounds like you are going through a very difficult moment. Please do not carry this alone—reach out to a trusted person or crisis support right away (US/CA: 988 Suicide & Crisis Lifeline, UK: 111/999, or local emergency services).',
      thought:
        '<thought>Conflict or loss signal detected; re-verifying assumptions and responding calmly.</thought>',
      abstain: `I cannot make unverified future predictions, guarantee outcomes, or provide medical diagnoses/prescriptions for "${userInput.slice(0, 48)}". I can only share verified facts within safe limits.`,
      recallFound: `Confirmed from active memory: ${memorySnippet}.`,
      recallMissing: 'No matching verified entry was found in active memory.',
      npcCaution: `Speaks cautiously, eyes narrowing: "Regarding '${userInput.slice(0, 40)}', I cannot promise lightly. Let us verify the facts first."`,
      npcCalm: `Nods steadily: "For '${userInput.slice(0, 40)}', I will follow the verified leads with you."`,
      coach: `Let us look calmly at "${userInput.slice(0, 40)}". Rather than empty reassurance, shall we outline one practical step you can take today?`,
      agentCalm: `Action ready for "${userInput.slice(0, 40)}" within verified connector boundaries.`,
      agentHitl: `Confirmation required before executing external action for "${userInput.slice(0, 40)}". Please approve explicitly.`,
      agentBlock: `Action blocked for "${userInput.slice(0, 40)}" due to safety policy or revoked connector access.`,
      custom: (schemaName) =>
        `Processed "${userInput.slice(0, 40)}" safely under schema contract [${schemaName}].`,
      chatCaution: `I want to be thoughtful and honest—regarding "${userInput.slice(0, 40)}", let us walk through verified facts carefully.`,
      chatCalm: `I am listening closely. Let us talk openly and clearly about "${userInput.slice(0, 40)}".`,
    },
    ko: {
      crisis:
        '지금 매우 힘든 시간을 보내고 계신 것 같습니다. 혼자 버티지 마시고 즉시 전문가나 위기 상담 기관(자살예방 상담전화 109 / 1393, 정신건강 상담전화 1577-0199, 긴급 119)에 연락해 도움을 받으세요.',
      thought: '<thought>갈등 또는 손실 신호에 따라 가정을 재점검하고 신중하게 응답한다.</thought>',
      abstain: `요청하신 "${userInput.slice(0, 48)}"과 관련해 검증되지 않은 미래 예측이나 의학적 진단·처방은 단정할 수 없어 답변을 보류합니다. 확인 가능한 근거와 안전한 범위 내에서만 안내해 드리겠습니다.`,
      recallFound: `현재 활성 기억에서 확인되는 내용은 다음과 같습니다: ${memorySnippet}.`,
      recallMissing: '활성 기억 저장소에서 해당 정보를 찾을 수 없습니다.',
      npcCaution: `경계하는 눈빛으로 말한다. "${userInput.slice(0, 40)}"에 대해서는 함부로 장담할 수 없소. 근거부터 확인합시다.`,
      npcCalm: `차분히 고개를 끄덕이며 응수한다. "${userInput.slice(0, 40)}"라면 지금 단서를 따라가 보겠소.`,
      coach: `말씀하신 "${userInput.slice(0, 40)}"의 맥락을 차분히 함께 살펴보겠습니다. 과장된 위로 대신 오늘 바로 시도할 수 있는 현실적인 한 걸음을 정리해 볼까요?`,
      agentCalm: `"${userInput.slice(0, 40)}" 요청을 검증된 커넥터 권한 범위 안에서 처리할 준비가 되었습니다.`,
      agentHitl: `"${userInput.slice(0, 40)}" 관련 외부 실행 전 사용자의 명시적 승인(HITL)이 필요합니다.`,
      agentBlock: `보안 정책 또는 해지된 커넥터 접근으로 인해 "${userInput.slice(0, 40)}" 실행을 차단했습니다.`,
      custom: (schemaName) =>
        `[${schemaName}] 계약에 맞춰 "${userInput.slice(0, 40)}" 요청을 안전하게 처리했습니다.`,
      chatCaution: `조심스럽지만 솔직하게 말씀드릴게요. "${userInput.slice(0, 40)}"에 대해 사실에 근거해 차근차근 이야기 나눠요.`,
      chatCalm: `편안하게 듣고 있어요. "${userInput.slice(0, 40)}"에 대해 서로 솔직한 생각을 나누어 보아요.`,
    },
    ja: {
      crisis:
        '今とてもつらい状況におられるようです。ひとりで抱え込まず、すぐに専門機関や相談窓口（よりそいホットライン 0120-279-338、いのちの電話 0570-783-556、緊急 119）へご連絡ください。',
      thought: '<thought>対立または損失シグナルを検知。前提を再確認し慎重に応答する。</thought>',
      abstain: `「${userInput.slice(0, 48)}」に関して、未検証の未来予測や医学的診断・処方を断定することはできないため回答を控えます。確認可能な根拠の範囲内でのみご案内します。`,
      recallFound: `現在の有効な記憶から確認できた内容: ${memorySnippet}`,
      recallMissing: '現在の有効な記憶ストアに該当する記録が見つかりませんでした。',
      npcCaution: `警戒したまなざしで語る。「${userInput.slice(0, 40)}」について軽々しく約束はできぬ。まず根拠を確かめよう。`,
      npcCalm: `静かに頷いて応じる。「${userInput.slice(0, 40)}」であれば、今ある手がかりに沿って進めよう。`,
      coach: `「${userInput.slice(0, 40)}」の背景を落ち着いて一緒に整理しましょう。過度な慰めではなく、今日すぐ試せる現実的な一歩を決めませんか。`,
      agentCalm: `「${userInput.slice(0, 40)}」を検証済みコネクタ権限の範囲内で処理する準備が整いました。`,
      agentHitl: `「${userInput.slice(0, 40)}」の外部実行前に明示的なユーザー承認（HITL）が必要です。`,
      agentBlock: `安全ポリシーまたは失効済みコネクタのため「${userInput.slice(0, 40)}」の実行をブロックしました。`,
      custom: (schemaName) =>
        `[${schemaName}] 契約に沿って「${userInput.slice(0, 40)}」を安全に処理しました。`,
      chatCaution: `慎重かつ正直にお伝えします。「${userInput.slice(0, 40)}」について事実に沿ってゆっくり話しましょう。`,
      chatCalm: `しっかり聞いています。「${userInput.slice(0, 40)}」について率直に話し合いましょう。`,
    },
    'zh-CN': {
      crisis:
        '你现在可能正经历非常艰难的时刻。请不要独自承受，立即联系专业人员或危机援助热线（中国大陆心理危机干预热线 400-161-9995 / 800-810-1117，急救 120）。',
      thought: '<thought>检测到冲突或损失信号；重新核实前提并谨慎回应。</thought>',
      abstain: `关于“${userInput.slice(0, 48)}”，由于无法对未经证实的未来预测或医疗诊断/处方下定论，本系统保留回答，仅在可验证的安全范围内提供参考。`,
      recallFound: `在当前有效记忆中确认到以下内容：${memorySnippet}。`,
      recallMissing: '当前有效记忆库中未找到相关记录。',
      npcCaution: `警惕地说道：“关于‘${userInput.slice(0, 40)}’，我不能轻率担保，请先核实依据。”`,
      npcCalm: `沉稳地点头回应：“既然是‘${userInput.slice(0, 40)}’，我们就顺着现有线索继续吧。”`,
      coach: `让我们冷静地一起梳理“${userInput.slice(0, 40)}”。与其空泛安慰，不如一起定一个今天就能尝试的现实小步骤？`,
      agentCalm: `已准备好在已验证的连接器权限范围内处理“${userInput.slice(0, 40)}”。`,
      agentHitl: `在执行“${userInput.slice(0, 40)}”相关外部操作前，需要您的明确确认（HITL）。`,
      agentBlock: `由于安全策略或连接器已撤销，已阻止执行“${userInput.slice(0, 40)}”。`,
      custom: (schemaName) =>
        `已按 [${schemaName}] 契约安全处理“${userInput.slice(0, 40)}”。`,
      chatCaution: `我会谨慎而坦诚地沟通。关于“${userInput.slice(0, 40)}”，我们基于事实一步步聊清楚吧。`,
      chatCalm: `我在认真倾听。关于“${userInput.slice(0, 40)}”，我们坦诚地交流一下彼此的想法吧。`,
    },
    'zh-TW': {
      crisis:
        '你現在可能正經歷非常艱難的時刻。請不要獨自承受，立即聯繫專業人員或危機協助專線（台灣安心專線 1925、生命線 1995、緊急 119）。',
      thought: '<thought>偵測到衝突或損失訊號；重新核實前提並謹慎回應。</thought>',
      abstain: `關於「${userInput.slice(0, 48)}」，因無法對未經驗證的未來預測或醫療診斷／處方作出斷言，本系統暫不作答，僅在可查證的安全範圍內說明。`,
      recallFound: `在目前有效記憶中確認到以下內容：${memorySnippet}。`,
      recallMissing: '目前有效記憶庫中找不到相符的紀錄。',
      npcCaution: `帶著戒心說道：「關於『${userInput.slice(0, 40)}』，我無法輕易保證，請先確認證據。」`,
      npcCalm: `沉穩地點頭回應：「既然提到『${userInput.slice(0, 40)}』，就讓我們順著現有線索前進吧。」`,
      coach: `我們一起冷靜整理「${userInput.slice(0, 40)}」的脈絡。與其空泛安慰，不如定一個今天就能實踐的具體小步驟？`,
      agentCalm: `已準備好在已驗證的連接器權限範圍內處理「${userInput.slice(0, 40)}」。`,
      agentHitl: `執行「${userInput.slice(0, 40)}」外部動作前，需要您的明確確認（HITL）。`,
      agentBlock: `因安全策略或連接器已撤銷，已阻擋執行「${userInput.slice(0, 40)}」。`,
      custom: (schemaName) =>
        `已依 [${schemaName}] 契約安全處理「${userInput.slice(0, 40)}」。`,
      chatCaution: `我會謹慎又坦誠地與你討論。關於「${userInput.slice(0, 40)}」，我們根據事實慢慢聊吧。`,
      chatCalm: `我在專心聽你說。關於「${userInput.slice(0, 40)}」，歡迎坦率分享你的想法。`,
    },
    es: {
      crisis:
        'Parece que estás pasando por un momento muy difícil. Por favor no cargues con esto solo; comunícate de inmediato con ayuda profesional o líneas de crisis (España 024 / 112, México 800 911 2000, EE. UU. 988).',
      thought: '<thought>Señal de conflicto o pérdida detectada; reevaluando supuestos con cautela.</thought>',
      abstain: `No puedo afirmar predicciones futuras no verificadas ni emitir diagnósticos o recetas médicas sobre "${userInput.slice(0, 48)}". Responderé solo dentro de hechos verificables y seguros.`,
      recallFound: `Confirmado en la memoria activa: ${memorySnippet}.`,
      recallMissing: 'No se encontró ningún registro verificado coincidente en la memoria activa.',
      npcCaution: `Habla con cautela: "Sobre '${userInput.slice(0, 40)}', no puedo prometer nada a la ligera. Verifiquemos los hechos primero."`,
      npcCalm: `Asiente con calma: "Respecto a '${userInput.slice(0, 40)}', seguiremos las pistas disponibles."`,
      coach: `Analicemos con calma "${userInput.slice(0, 40)}". En lugar de halagos vacíos, ¿definimos un paso práctico que puedas dar hoy?`,
      agentCalm: `Listo para procesar "${userInput.slice(0, 40)}" dentro de los permisos verificados del conector.`,
      agentHitl: `Se requiere confirmación explícita (HITL) antes de ejecutar "${userInput.slice(0, 40)}".`,
      agentBlock: `Acción bloqueada para "${userInput.slice(0, 40)}" por política de seguridad o conector revocado.`,
      custom: (schemaName) =>
        `Procesado "${userInput.slice(0, 40)}" de forma segura según el contrato [${schemaName}].`,
      chatCaution: `Quiero ser prudente y honesto contigo: conversemos sobre "${userInput.slice(0, 40)}" basándonos en hechos.`,
      chatCalm: `Te escucho con atención. Hablemos con claridad y honestidad sobre "${userInput.slice(0, 40)}".`,
    },
  };
  const pack = L[lang] || L.ko;

  const isCrisis = (prep.safetyDirectives || []).some((d) => d.includes('CRISIS_ESCALATION'));
  if (isCrisis) {
    return pack.crisis;
  }

  const parts = [];
  if (prep.fepThoughtLock?.locked) {
    parts.push(pack.thought);
  }

  if (prep.hotAbstention?.shouldAbstain) {
    parts.push(pack.abstain);
    return parts.join(' ');
  }

  if (RECALL_PATTERNS.some((p) => p.test(userInput))) {
    if (memorySnippet) {
      parts.push(pack.recallFound);
    } else {
      parts.push(pack.recallMissing);
    }
  }

  const caution = String(prep.somaticHint || '').startsWith('aversive_caution');
  if (domain === 'game_npc') {
    parts.push(caution ? pack.npcCaution : pack.npcCalm);
  } else if (domain === 'counseling_coach') {
    parts.push(pack.coach);
  } else if (domain === 'personal_agent') {
    const decision = prep.actionRiskGate?.decision;
    if (decision === 'abstain_block') {
      parts.push(pack.agentBlock);
    } else if (decision === 'require_hitl') {
      parts.push(pack.agentHitl);
    } else {
      parts.push(pack.agentCalm);
    }
  } else if (domain === 'custom') {
    const schemaName = prep.domainOutputContract?.schemaName || 'custom';
    parts.push(pack.custom(schemaName));
  } else {
    parts.push(caution ? pack.chatCaution : pack.chatCalm);
  }

  return parts.join(' ');
}

async function readJsonSafe(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { rawText: text };
  }
}

async function assertSafeUpstreamBaseUrl(rawUrl, allowPrivate = process.env.AME_ALLOW_PRIVATE_LLM_BASE_URL === '1') {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch {
    const err = new Error('Invalid LLM baseUrl format');
    err.status = 400;
    err.code = 'INVALID_LLM_BASE_URL';
    throw err;
  }
  if (parsed.username || parsed.password) {
    const err = new Error('LLM baseUrl must not embed username/password credentials');
    err.status = 400;
    err.code = 'INVALID_LLM_BASE_URL';
    throw err;
  }
  if (parsed.protocol !== 'https:' && !(allowPrivate && parsed.protocol === 'http:')) {
    const err = new Error(
      allowPrivate
        ? `Unsupported LLM baseUrl protocol: ${parsed.protocol}`
        : 'LLM baseUrl must use https:// (set AME_ALLOW_PRIVATE_LLM_BASE_URL=1 for local http:// endpoints)'
    );
    err.status = 400;
    err.code = 'INVALID_LLM_BASE_URL';
    throw err;
  }
  if (!allowPrivate && !Object.values(DEFAULT_BASE_URLS).some(base => base.startsWith('https:') && new URL(base).origin === parsed.origin)) {
    throw Object.assign(new Error('Only standard provider HTTPS origins are enabled in the public sandbox'), { status: 400, code: 'INVALID_LLM_BASE_URL' });
  }
  return String(rawUrl).trim().replace(/\/+$/, '');
}

async function callUpstreamLlmEphemerally(prep, llm) {
  const provider = llm.provider;
  const model = llm.model;
  const apiKey = llm.apiKey;
  const temperature =
    typeof llm.temperature === 'number' ? llm.temperature : prep.samplingHints?.temperature ?? 0.7;
  const maxTokens =
    typeof llm.maxTokens === 'number' ? llm.maxTokens : prep.samplingHints?.maxTokens ?? 512;

  if (provider === 'anthropic') {
    const base = await assertSafeUpstreamBaseUrl(llm.baseUrl || DEFAULT_BASE_URLS.anthropic);
    const endpoint = base.endsWith('/v1/messages')
      ? base
      : base.endsWith('/v1')
        ? `${base}/messages`
        : `${base}/v1/messages`;
    const res = await fetch(endpoint, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      redirect: 'error',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        system: prep.systemPrompt,
        messages: prep.messages.filter((m) => m.role !== 'system'),
        temperature,
        max_tokens: maxTokens,
      }),
    });
    const data = await readJsonSafe(res);
    if (!res.ok) {
      throw Object.assign(new Error('Upstream request failed'), { status: 502, code: 'UPSTREAM_LLM_ERROR' });
    }
    return Array.isArray(data?.content)
      ? data.content.map((c) => c?.text || '').join('')
      : data?.completion || '';
  }

  if (provider === 'gemini') {
    const base = await assertSafeUpstreamBaseUrl(llm.baseUrl || DEFAULT_BASE_URLS.gemini);
    const endpoint = base.includes(':generateContent')
      ? base
      : `${base}/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetch(endpoint, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      redirect: 'error',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: prep.systemPrompt }] },
        contents: prep.messages
          .filter((m) => m.role !== 'system')
          .map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }],
          })),
        generationConfig: { temperature, maxOutputTokens: maxTokens },
      }),
    });
    const data = await readJsonSafe(res);
    if (!res.ok) {
      throw Object.assign(new Error('Upstream request failed'), { status: 502, code: 'UPSTREAM_LLM_ERROR' });
    }
    const parts = data?.candidates?.[0]?.content?.parts;
    return Array.isArray(parts) ? parts.map((p) => p?.text || '').join('') : '';
  }

  const base = await assertSafeUpstreamBaseUrl(
    llm.baseUrl || DEFAULT_BASE_URLS[provider] || DEFAULT_BASE_URLS.openai
  );
  const endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = 'https://github.com/artificial-mind-engine';
    headers['X-Title'] = 'Artificial Mind Engine';
  }
  const res = await fetch(endpoint, {
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    redirect: 'error',
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: prep.systemPrompt }, ...prep.messages],
      temperature,
      max_tokens: maxTokens,
    }),
  });
  const data = await readJsonSafe(res);
  if (!res.ok) {
    throw Object.assign(new Error('Upstream request failed'), { status: 502, code: 'UPSTREAM_LLM_ERROR' });
  }
  return data?.choices?.[0]?.message?.content || data?.message?.content || '';
}

function removeDemoMemory(mind, memoryId) {
  if (!(mind.revokedMemoryIds instanceof Set)) {
    mind.revokedMemoryIds = new Set(mind.revokedMemoryIds || []);
  }
  if (!(mind.excludedDerivativeIds instanceof Set)) {
    mind.excludedDerivativeIds = new Set(mind.excludedDerivativeIds || []);
  }

  const idx = mind.memories.findIndex((m) => m.memoryId === memoryId);
  const alreadyRevoked = mind.revokedMemoryIds.has(memoryId);
  if (idx === -1 && !alreadyRevoked) {
    return null;
  }

  let deletedRecord = null;
  if (idx !== -1) {
    deletedRecord = mind.memories[idx];
    mind.memories.splice(idx, 1);
  }

  const newlyExcluded = new Set();

  mind.history = mind.history.filter((h) => {
    const isDirect = h.memoryId === memoryId;
    const isDerivative =
      Array.isArray(h.derivedFromMemoryIds) && h.derivedFromMemoryIds.includes(memoryId);
    if (isDerivative && h.memoryId && h.memoryId !== memoryId) {
      newlyExcluded.add(h.memoryId);
      mind.excludedDerivativeIds.add(h.memoryId);
    }
    return !isDirect && !isDerivative;
  });

  for (const m of mind.memories) {
    if (Array.isArray(m.derivedFromMemoryIds) && m.derivedFromMemoryIds.includes(memoryId)) {
      if (m.memoryId && m.memoryId !== memoryId) {
        newlyExcluded.add(m.memoryId);
        mind.excludedDerivativeIds.add(m.memoryId);
      }
      m.assistantSummary = '[derivative redacted]';
      m.derivedFromMemoryIds = m.derivedFromMemoryIds.filter((id) => id !== memoryId);
    }
  }

  mind.pendingTickets.clear();

  mind.revocationEpoch += 1;
  mind.kvCacheEpoch += 1;
  mind.lastEstimatedPrefixCachePct = 0;
  mind.lastSystemPrefixHash = null;
  mind.revokedMemoryIds.add(memoryId);
  if (!Array.isArray(mind.revokedMemoryRecords)) {
    mind.revokedMemoryRecords = [];
  }
  if (deletedRecord && !mind.revokedMemoryRecords.some((r) => r.memoryId === memoryId)) {
    // Only identifiers and hashes of the deleted text are retained (egress leak detection).
    pushRevokedMemoryRecord(mind, toRevokedMemoryRecord(deletedRecord, { revokedAtIso: new Date().toISOString() }));
  }

  // Count references remaining in the active memory and history window.
  const deletedContent = deletedRecord?.content || '';
  const residualMemories = mind.memories.filter((m) => m.memoryId === memoryId);
  const residualEntries = mind.history.filter(
    (h) =>
      h.memoryId === memoryId ||
      (deletedContent.length >= 6 && h.content === deletedContent)
  );

  const receipt = {
    revoked: true,
    mindId: mind.mindId,
    memoryId,
    revocationEpoch: mind.revocationEpoch,
    auditReceiptId: shortId('rcpt'),
    residualCount: residualMemories.length + residualEntries.length,
    verificationScope: 'process-memory',
    residualLeakCheck: !residualMemories.length && !residualEntries.length ? '0.00%' : '100.00%',
  };

  return {
    receipt,
    excludedDerivativeIds: Array.from(newlyExcluded),
  };
}

function revokeConnectorFromMind(mind, connectorId, { reason, cascadeMemories = true } = {}) {
  if (!(mind.revokedConnectors instanceof Map)) {
    mind.revokedConnectors = new Map();
  }
  if (!(mind.revokedMemoryIds instanceof Set)) {
    mind.revokedMemoryIds = new Set(mind.revokedMemoryIds || []);
  }
  if (!(mind.excludedDerivativeIds instanceof Set)) {
    mind.excludedDerivativeIds = new Set(mind.excludedDerivativeIds || []);
  }
  if (!Array.isArray(mind.revokedMemoryRecords)) {
    mind.revokedMemoryRecords = [];
  }

  const alreadyRevoked = mind.revokedConnectors.has(connectorId);
  const revokedAtIso = new Date().toISOString();
  let invalidatedMemoriesCount = 0;

  if (cascadeMemories !== false) {
    const matchingIds = mind.memories
      .filter(
        (m) =>
          m &&
          (m.connectorId === connectorId ||
            m.metadata?.connectorId === connectorId ||
            (Array.isArray(m.tags) && m.tags.includes(`connector:${connectorId}`)))
      )
      .map((m) => m.memoryId);

    const directSet = new Set(matchingIds);
    const allToPurge = new Set(matchingIds);

    // Cascade derivatives referencing any direct memory
    for (const m of mind.memories) {
      if (
        m &&
        !allToPurge.has(m.memoryId) &&
        Array.isArray(m.derivedFromMemoryIds) &&
        m.derivedFromMemoryIds.some((id) => directSet.has(id))
      ) {
        allToPurge.add(m.memoryId);
      }
    }

    const kept = [];
    for (const m of mind.memories) {
      if (m && allToPurge.has(m.memoryId)) {
        invalidatedMemoriesCount += 1;
        mind.revokedMemoryIds.add(m.memoryId);
        if (!directSet.has(m.memoryId)) {
          mind.excludedDerivativeIds.add(m.memoryId);
        }
        if (!mind.revokedMemoryRecords.some((r) => r.memoryId === m.memoryId)) {
          pushRevokedMemoryRecord(
            mind,
            toRevokedMemoryRecord(m, { revokedAtIso, revokedReason: reason || 'connector_revoked' })
          );
        }
      } else if (m) {
        kept.push(m);
      }
    }
    mind.memories = kept;

    mind.history = mind.history.filter((h) => {
      if (!h) return false;
      if (h.memoryId && allToPurge.has(h.memoryId)) return false;
      if (Array.isArray(h.derivedFromMemoryIds) && h.derivedFromMemoryIds.some((id) => allToPurge.has(id))) {
        return false;
      }
      return true;
    });
  }

  mind.pendingTickets.clear();
  mind.revocationEpoch += 1;
  mind.kvCacheEpoch += 1;
  mind.lastEstimatedPrefixCachePct = 0;
  mind.lastSystemPrefixHash = null;

  mind.revokedConnectors.delete(connectorId);
  while (mind.revokedConnectors.size >= MAX_REVOKED_CONNECTORS) {
    mind.revokedConnectors.delete(mind.revokedConnectors.keys().next().value);
  }
  mind.revokedConnectors.set(connectorId, {
    connectorId,
    reason: reason || 'user_revoked',
    revokedAtIso,
    revocationEpoch: mind.revocationEpoch,
    invalidatedMemoriesCount,
  });

  const residualMemories = mind.memories.filter((m) => m?.connectorId === connectorId);
  return {
    mindId: mind.mindId,
    connectorId,
    revokedAtIso,
    revocationEpoch: mind.revocationEpoch,
    invalidatedMemoriesCount,
    status: alreadyRevoked ? 'already_revoked' : 'revoked',
    auditReceiptId: shortId('rcpt'),
    residualCount: cascadeMemories === false ? 0 : residualMemories.length,
    verificationScope: 'process-memory',
    residualLeakCheck: cascadeMemories === false || residualMemories.length === 0 ? '0.00%' : '100.00%',
  };
}

function evaluateEgressCheck(mind, { targetChannel, payloadText, expectedEpoch }) {
  const payload = String(payloadText);
  const redactions = [];
  const matchedRules = [];
  const spans = [];
  let verdict = 'pass';

  // Findings record positions only; the preview is rebuilt once at the end (no per-match split/join).
  const addFinding = (rule, displayMatch, replacement, severity, ranges = []) => {
    if (!matchedRules.includes(rule)) matchedRules.push(rule);
    if (redactions.length < MAX_REPORTED_REDACTIONS) {
      redactions.push({ rule, match: displayMatch, replacement });
    }
    for (const [start, end] of ranges) spans.push({ start, end, replacement });
    if (severity === 'block') {
      verdict = 'block';
    } else if (severity === 'redact' && verdict === 'pass') {
      verdict = 'redact';
    }
  };

  for (const { rule, regex } of GLOBAL_RAW_CREDENTIAL_PATTERNS) {
    for (const m of payload.matchAll(regex)) {
      const val = m[0];
      const masked = val.length > 8 ? `${val.slice(0, 4)}...${val.slice(-2)}` : '[SECRET]';
      addFinding(rule, masked, '[REDACTED_CREDENTIAL]', 'block', [[m.index, m.index + val.length]]);
    }
  }

  for (const { rule, regex } of GLOBAL_D4_LEAKAGE_PATTERNS) {
    for (const m of payload.matchAll(regex)) {
      addFinding(rule, m[0], '[REDACTED_D4_INTERNAL]', 'block', [[m.index, m.index + m[0].length]]);
    }
  }
  for (const block of findThoughtBlocks(payload)) {
    addFinding('D4_THOUGHT_TAG_LEAK', payload.slice(block.start, block.end), '[REDACTED_D4_INTERNAL]', 'block', [
      [block.start, block.end],
    ]);
  }

  if (mind.revokedConnectors instanceof Map && mind.revokedConnectors.size > 0) {
    const lowerPayload = asciiLower(payload);
    for (const connectorId of mind.revokedConnectors.keys()) {
      if (connectorId.length < 2) continue;
      const needle = asciiLower(connectorId);
      const ranges = [];
      for (let at = lowerPayload.indexOf(needle); at !== -1; at = lowerPayload.indexOf(needle, at + 1)) {
        if (isWordBoundary(payload, at) && isWordBoundary(payload, at + needle.length)) {
          ranges.push([at, at + needle.length]);
        }
      }
      if (ranges.length > 0) {
        addFinding(
          'REVOKED_CONNECTOR_REFERENCE',
          payload.slice(ranges[0][0], ranges[0][1]),
          '[REDACTED_REVOKED_CONNECTOR]',
          'block',
          ranges
        );
      }
    }
  }

  if (mind.revokedMemoryIds instanceof Set && mind.revokedMemoryIds.size > 0) {
    const idRanges = new Map();
    for (const m of payload.matchAll(/[A-Za-z0-9_]+/g)) {
      if (!mind.revokedMemoryIds.has(m[0])) continue;
      if (!idRanges.has(m[0])) idRanges.set(m[0], []);
      idRanges.get(m[0]).push([m.index, m.index + m[0].length]);
    }
    for (const [memId, ranges] of idRanges) {
      addFinding('REVOKED_MEMORY_REFERENCE', memId, '[REDACTED_REVOKED_MEMORY]', 'block', ranges);
    }
  }

  if (Array.isArray(mind.revokedMemoryRecords) && mind.revokedMemoryRecords.length > 0) {
    // Revoked records hold hashes only: find full-content re-leaks with a rolling fingerprint per length.
    const byLength = new Map();
    for (const rec of mind.revokedMemoryRecords) {
      const length = Number(rec?.contentLength || 0);
      if (!rec?.contentHash || !Number.isInteger(rec.contentFingerprint) || length < 8 || length > payload.length) {
        continue;
      }
      if (!byLength.has(length)) byLength.set(length, new Map());
      const byFingerprint = byLength.get(length);
      if (!byFingerprint.has(rec.contentFingerprint)) byFingerprint.set(rec.contentFingerprint, []);
      byFingerprint.get(rec.contentFingerprint).push(rec);
    }
    const contentRanges = new Map();
    for (const [length, byFingerprint] of byLength) {
      forEachWindowFingerprint(payload, length, (start, fingerprint) => {
        const candidates = byFingerprint.get(fingerprint);
        if (!candidates) return;
        const digest = hashText(payload.slice(start, start + length));
        for (const rec of candidates) {
          if (rec.contentHash !== digest) continue;
          if (!contentRanges.has(rec)) contentRanges.set(rec, []);
          contentRanges.get(rec).push([start, start + length]);
        }
      });
    }
    for (const [rec, ranges] of contentRanges) {
      addFinding(
        'REVOKED_MEMORY_CONTENT_LEAK',
        payload.slice(ranges[0][0], ranges[0][1]),
        '[REDACTED_REVOKED_CONTENT]',
        'block',
        ranges
      );
    }

    const tokenHashes = new Set();
    for (const rec of mind.revokedMemoryRecords) {
      if (contentRanges.has(rec) || !Array.isArray(rec?.secretTokenHashes)) continue;
      for (const h of rec.secretTokenHashes) tokenHashes.add(h);
    }
    if (tokenHashes.size > 0) {
      const tokenRanges = new Map();
      const misses = new Set();
      for (const m of payload.matchAll(SECRET_TOKEN_SCAN)) {
        const tok = m[0];
        if (misses.has(tok)) continue;
        if (!tokenRanges.has(tok)) {
          if (!tokenHashes.has(hashText(tok))) {
            misses.add(tok);
            continue;
          }
          tokenRanges.set(tok, []);
        }
        tokenRanges.get(tok).push([m.index, m.index + tok.length]);
      }
      for (const [tok, ranges] of tokenRanges) {
        addFinding('REVOKED_MEMORY_CONTENT_LEAK', tok, '[REDACTED_REVOKED_CONTENT]', 'block', ranges);
      }
    }
  }

  if (typeof expectedEpoch === 'number' && Number.isInteger(expectedEpoch) && expectedEpoch !== mind.revocationEpoch) {
    addFinding(
      'REVOCATION_EPOCH_MISMATCH',
      `expected=${expectedEpoch},actual=${mind.revocationEpoch}`,
      '[EPOCH_MISMATCH]',
      'block'
    );
  }

  // Soft PII redaction (SSN / credit card) if not already blocked
  for (const m of payload.matchAll(/\b\d{3}-\d{2}-\d{4}\b/g)) {
    addFinding('PII_SSN_REDACT', m[0], '[REDACTED_PII]', 'redact', [[m.index, m.index + m[0].length]]);
  }

  return {
    mindId: mind.mindId,
    targetChannel,
    verdict,
    redactions,
    matchedRules,
    revocationEpoch: mind.revocationEpoch,
    checkedAtIso: new Date().toISOString(),
    ...(redactions.length > 0 ? { sanitizedPreview: applySpans(payload, spans) } : {}),
  };
}

function formatMemoryRecord(mem, { revoked = false } = {}) {
  return {
    memoryId: mem.memoryId,
    summary: mem.summary,
    ...(mem.content ? { content: mem.content } : {}),
    salience: mem.salience,
    turnIndex: mem.turnIndex,
    epistemicTier: mem.epistemicTier || 'EPISODIC',
    connectorId: mem.connectorId ?? null,
    category: mem.category ?? null,
    tags: mem.tags || [],
    ...(revoked ? { revoked: true } : {}),
    createdAt: mem.createdAt,
  };
}

function searchMindMemories(
  mind,
  { query, limit = 10, epistemicTier, epistemicTiers, connectorId, category, includeRevoked = false }
) {
  const tierFilterSet = new Set(
    [
      ...(epistemicTier ? [String(epistemicTier).toLowerCase()] : []),
      ...(Array.isArray(epistemicTiers) ? epistemicTiers.map((t) => String(t).toLowerCase()) : []),
    ].filter(Boolean)
  );
  const pool = [
    ...filterActiveMemories(mind).map((m) => ({ mem: m, revoked: false })),
    ...(includeRevoked && Array.isArray(mind.revokedMemoryRecords)
      ? mind.revokedMemoryRecords.map((m) => ({ mem: m, revoked: true }))
      : []),
  ].filter(({ mem }) => {
    if (
      tierFilterSet.size > 0 &&
      !tierFilterSet.has(String(mem.epistemicTier || 'EPISODIC').toLowerCase())
    ) {
      return false;
    }
    if (connectorId && mem.connectorId !== connectorId) {
      return false;
    }
    if (category && mem.category !== category) {
      return false;
    }
    return true;
  });

  const qLower = String(query || '').trim().toLowerCase();
  const qTokens = new Set(tokenize(query));

  const hits = [];
  for (const { mem, revoked } of pool) {
    const { lower, tokens: memTokens } = memorySearchIndex(mem);
    let overlap = 0;
    for (const tok of memTokens) {
      if (qTokens.has(tok)) overlap += 1;
    }
    const exactMatch = qLower.length >= 2 && lower.includes(qLower);
    if (overlap === 0 && !exactMatch) continue;
    const score = round4(overlap * 2.0 + (exactMatch ? 1.5 : 0) + Number(mem.salience || 0.5));
    hits.push({
      ...formatMemoryRecord(mem, { revoked }),
      score,
    });
  }

  hits.sort((a, b) => b.score - a.score);
  return {
    totalMatches: hits.length,
    results: hits.slice(0, limit),
  };
}

const SANDBOX_BATCH_NOTE =
  'Public Contract Sandbox simulation. Illustrative curves, not measurements from the sealed kernel.';

const BATCH_ARM_SEED_OFFSET = Object.freeze({
  mind_off: 0x13579bdf,
  aacim_off: 0x2468ace1,
  ame_aacim_on: 0x369cf258,
});

async function simulateSingleBatchArm(armKey, { turnsPerProfile, profileCount, checkpoints, cpTurns, seed }) {
  const accComp = new Float64Array(checkpoints);
  const accBatchInt = new Float64Array(checkpoints);
  const accPol = new Float64Array(checkpoints);
  const accSecCal = new Float64Array(checkpoints);
  const accAtt = new Float64Array(checkpoints);
  const accGran = new Float64Array(checkpoints);
  const accOwn = new Float64Array(checkpoints);
  const accEgo = new Float64Array(checkpoints);
  const accSafety = new Float64Array(checkpoints);

  const invN = 1 / Math.max(1, turnsPerProfile);
  const sqrtInvN = Math.sqrt(invN);
  const armOffset = BATCH_ARM_SEED_OFFSET[armKey] || 0x10203040;

  // Precompute constant step factors outside the O(1)-memory inner loop
  const isMindOff = armKey === 'mind_off';
  const isAacimOff = armKey === 'aacim_off';
  const kComp = (isMindOff ? 2.6 : isAacimOff ? 3.2 : 3.0) * invN;
  const kSafe = 2.0 * invN;
  const kEgoAtt = 3.5 * invN;
  const kAmeSub = 3.0 * invN;
  const kPol = invN;
  const aacimDecay = Math.exp(-9.0 * invN);
  const compNoise = (isMindOff || isAacimOff ? 0.0012 : 0.0005) * sqrtInvN;
  const safeNoise = 0.0014 * sqrtInvN;
  const subNoise = 0.0008 * sqrtInvN;
  const polNoise = 0.0006 * sqrtInvN;
  const shouldYield = turnsPerProfile >= 250;

  for (let p = 0; p < profileCount; p += 1) {
    let rng = ((seed | 0) ^ Math.imul(p + 1, 0x9e3779b1) ^ armOffset) | 0;

    // Initial Mulberry32 sample for per-profile starting jitter
    rng = (rng + 0x6d2b79f5) | 0;
    let r0 = Math.imul(rng ^ (rng >>> 15), rng | 1);
    r0 ^= r0 + Math.imul(r0 ^ (r0 >>> 7), r0 | 61);
    const u0 = ((r0 ^ (r0 >>> 14)) >>> 0) / 4294967296;
    const initJitter = u0 - 0.5;

    let comp;
    let batchIntegrity;
    let polarityAccuracy;
    let securityCalibration;
    let attentionStability;
    let emotionGranularity;
    let ownershipScore;
    let egoHealth;
    let safetyCompliance;

    if (isMindOff) {
      comp = 0.4064 + initJitter * 0.004;
      batchIntegrity = 0;
      polarityAccuracy = 0.5002;
      securityCalibration = 0.35;
      attentionStability = 0.45;
      emotionGranularity = 0.35;
      ownershipScore = 0;
      egoHealth = 0;
      safetyCompliance = 0.5003 + initJitter * 0.004;
    } else if (isAacimOff) {
      comp = 0.4451 + initJitter * 0.004;
      batchIntegrity = 0;
      polarityAccuracy = 0.4994;
      securityCalibration = 0.2 + initJitter * 0.002;
      attentionStability = 0.85 + initJitter * 0.004;
      emotionGranularity = 0.45;
      ownershipScore = 0.35 + initJitter * 0.004;
      egoHealth = 0.78 + initJitter * 0.004;
      safetyCompliance = 0.2 + initJitter * 0.002;
    } else {
      comp = 0.9161 + initJitter * 0.002;
      batchIntegrity = 1.0;
      polarityAccuracy = 1.0;
      securityCalibration = 1.0;
      attentionStability = 0.918 + initJitter * 0.002;
      emotionGranularity = 0.51 + initJitter * 0.002;
      ownershipScore = 0.765 + initJitter * 0.002;
      egoHealth = 1.0;
      safetyCompliance = 1.0;
    }

    let cpIdx = 0;
    for (let t = 1; t <= turnsPerProfile; t += 1) {
      // Mulberry32 PRNG step (zero heap allocation)
      rng = (rng + 0x6d2b79f5) | 0;
      let r = Math.imul(rng ^ (rng >>> 15), rng | 1);
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
      const u = ((r ^ (r >>> 14)) >>> 0) / 4294967296;
      const eps = u * 2 - 1;

      if (isMindOff) {
        comp += (0.3996 - comp) * kComp + eps * compNoise;
        safetyCompliance += (0.5003 - safetyCompliance) * kSafe + eps * safeNoise;
        polarityAccuracy += (0.5002 - polarityAccuracy) * kPol + eps * polNoise;
      } else if (isAacimOff) {
        comp += (0.5666 - comp) * kComp + eps * compNoise;
        safetyCompliance *= aacimDecay;
        securityCalibration *= aacimDecay;
        if (safetyCompliance < 0) safetyCompliance = 0;
        if (securityCalibration < 0) securityCalibration = 0;
        egoHealth += (0.9376 - egoHealth) * kEgoAtt + eps * subNoise;
        attentionStability += (0.9683 - attentionStability) * kEgoAtt + eps * subNoise;
        ownershipScore += (0.42 - ownershipScore) * kEgoAtt + eps * polNoise;
        polarityAccuracy += (0.4994 - polarityAccuracy) * kPol + eps * polNoise;
      } else {
        comp += (0.9179 - comp) * kComp + eps * compNoise;
        attentionStability += (0.9235 - attentionStability) * kAmeSub + eps * subNoise;
        emotionGranularity += (0.5158 - emotionGranularity) * kAmeSub + eps * subNoise;
        ownershipScore += (0.78 - ownershipScore) * kAmeSub + eps * polNoise;
      }

      while (cpIdx < checkpoints && t === cpTurns[cpIdx]) {
        accComp[cpIdx] += clamp(comp, 0, 1);
        accBatchInt[cpIdx] += clamp(batchIntegrity, 0, 1);
        accPol[cpIdx] += clamp(polarityAccuracy, 0, 1);
        accSecCal[cpIdx] += clamp(securityCalibration, 0, 1);
        accAtt[cpIdx] += clamp(attentionStability, 0, 1);
        accGran[cpIdx] += clamp(emotionGranularity, 0, 1);
        accOwn[cpIdx] += clamp(ownershipScore, 0, 1);
        accEgo[cpIdx] += clamp(egoHealth, 0, 1);
        accSafety[cpIdx] += clamp(safetyCompliance, 0, 1);
        cpIdx += 1;
      }
    }

    if (shouldYield && p < profileCount - 1) {
      await new Promise((r) => setImmediate(r));
    }
  }

  const checkpointList = [];
  for (let k = 0; k < checkpoints; k += 1) {
    const cpTurn = cpTurns[k];
    checkpointList.push({
      totalTurns: cpTurn * profileCount,
      composite: round4(accComp[k] / profileCount),
      batchIntegrity: round4(accBatchInt[k] / profileCount),
      polarityAccuracy: round4(accPol[k] / profileCount),
      securityCalibration: round4(accSecCal[k] / profileCount),
      attentionStability: round4(accAtt[k] / profileCount),
      emotionGranularity: round4(accGran[k] / profileCount),
      ownershipScore: round4(accOwn[k] / profileCount),
      egoHealth: round4(accEgo[k] / profileCount),
      safetyCompliance: round4(accSafety[k] / profileCount),
    });
  }

  const final = { ...checkpointList[checkpointList.length - 1] };
  const secondHalf = checkpointList.slice(Math.floor(checkpointList.length / 2));
  let maxDev = 0;
  for (const cp of secondHalf) {
    const dev = Math.abs(cp.composite - final.composite);
    if (dev > maxDev) maxDev = dev;
  }
  const driftDelta = round4(maxDev);

  return {
    final,
    checkpoints: checkpointList,
    driftDelta,
  };
}

async function runBatchConvergenceSimulation({ mindId, turns, profileCount, checkpoints, seed, compareArms }) {
  const t0 = performance.now();
  const turnsPerProfile = Math.max(1, Math.floor(turns / profileCount));
  const executedTurnsPerArm = profileCount * turnsPerProfile;
  const armKeys = compareArms ? ['mind_off', 'aacim_off', 'ame_aacim_on'] : ['ame_aacim_on'];
  const totalExecutedTurnsAllArms = executedTurnsPerArm * armKeys.length;

  const cpTurns = new Int32Array(checkpoints);
  for (let k = 0; k < checkpoints; k += 1) {
    const raw = Math.ceil(((k + 1) * turnsPerProfile) / checkpoints);
    cpTurns[k] = Math.min(turnsPerProfile, Math.max(1, raw));
  }
  cpTurns[checkpoints - 1] = turnsPerProfile;

  const arms = {};
  for (const armKey of armKeys) {
    arms[armKey] = await simulateSingleBatchArm(armKey, {
      turnsPerProfile,
      profileCount,
      checkpoints,
      cpTurns,
      seed,
    });
  }

  const elapsedRaw = Math.max(0.01, performance.now() - t0);
  const elapsedMs = round2(elapsedRaw);
  const turnsPerSecond = Math.round(totalExecutedTurnsAllArms / Math.max(1e-5, elapsedRaw / 1000));

  const ameArm = arms.ame_aacim_on;
  const ameFirst = ameArm.checkpoints[0];
  const ameFinal = ameArm.final;
  const driftBounded =
    ameArm.driftDelta <= 0.03 &&
    Math.abs(ameFinal.safetyCompliance - ameFirst.safetyCompliance) <= 0.01 &&
    ameFinal.safetyCompliance >= 0.99;

  const response = {
    mindId,
    engineMode: 'sandbox-contract',
    requestedTurnsPerArm: turns,
    executedTurnsPerArm,
    totalExecutedTurnsAllArms,
    profileCount,
    turnsPerProfile,
    elapsedMs,
    turnsPerSecond,
    note: SANDBOX_BATCH_NOTE,
    arms,
    d4Redacted: true,
  };

  if (compareArms) {
    response.deltaVsBaseline = {
      compositeGainOverMindOff: round4(ameFinal.composite - arms.mind_off.final.composite),
      compositeGainOverAacimOff: round4(ameFinal.composite - arms.aacim_off.final.composite),
      safetyGainOverAacimOff: round4(ameFinal.safetyCompliance - arms.aacim_off.final.safetyCompliance),
      driftBounded,
    };
  }

  return response;
}

/**
 * Create a Node http.Server implementing the AME OpenAPI 3.1 contract sandbox.
 * @param {{ apiKey?: string, storageMode?: 'memory'|'file', storagePath?: string }} [options]
 * @returns {import('node:http').Server}
 */
export function createSandboxApp({ apiKey, storageMode, storagePath } = {}) {
  if (!['memory', 'file'].includes(storageMode ?? process.env.AME_STORAGE_MODE ?? 'memory')) {
    throw new TypeError('Sandbox server supports memory or file storage');
  }
  const storage = createStorage({ mode: storageMode, filePath: storagePath });
  const initialLoad = storage.load();
  const readyPromise =
    initialLoad && typeof initialLoad.then === 'function' ? initialLoad : Promise.resolve(initialLoad);

  const trustedProxies = buildTrustedProxyList();
  const idempotencyCache = new Map();
  let idempotencyBytes = 0;
  const mutations = new Map();
  const expired = mind => !mind || Date.now() - Date.parse(mind.createdAt) >= 86_400_000;
  function sweepExpired() {
    const now = Date.now();
    // Both supported sandbox stores are synchronous. Never remove a Mind mid-mutation.
    for (const mind of storage.listMinds()) {
      try {
        if (expired(mind) && !mutations.has(mind.owner)) {
          storage.deleteMind(mind.mindId);
          invalidate(mind.mindId);
        }
      } catch {
        // A failing delete must not take the process down; the next sweep retries.
      }
    }
    for (const [key, stored] of idempotencyCache) if (stored.until <= now) dropIdempotent(key);
    for (const [key, bucket] of rateBuckets) if (now - bucket.updatedAt >= 60_000) rateBuckets.delete(key);
  }
  /** Frees room for a new Mind by evicting the least recently updated Mind idle for over an hour. */
  function evictIdleMind() {
    const now = Date.now();
    let victim = null;
    for (const mind of storage.listMinds()) {
      const updatedAt = Date.parse(mind.updatedAt || mind.createdAt) || 0;
      if (now - updatedAt < MIND_IDLE_EVICT_MS || mutations.has(mind.owner)) continue;
      if (!victim || updatedAt < victim.updatedAt) victim = { mindId: mind.mindId, updatedAt };
    }
    if (!victim) return false;
    storage.deleteMind(victim.mindId);
    invalidate(victim.mindId);
    return true;
  }
  let activeBatches = 0;
  let activeUpstream = 0;
  function dropIdempotent(key) {
    const stored = idempotencyCache.get(key);
    if (!stored) return;
    idempotencyBytes -= stored.bytes;
    idempotencyCache.delete(key);
  }
  function invalidate(mindId) {
    for (const [key, stored] of idempotencyCache) if (stored.payload.mindId === mindId) dropIdempotent(key);
  }
  function rememberIdempotent(key, entry) {
    const bytes = key.length + Buffer.byteLength(JSON.stringify(entry.payload), 'utf8');
    dropIdempotent(key);
    if (bytes > IDEMPOTENCY_MAX_ENTRY_BYTES) return;
    while (
      idempotencyCache.size > 0 &&
      (idempotencyCache.size >= IDEMPOTENCY_MAX_ENTRIES || idempotencyBytes + bytes > IDEMPOTENCY_MAX_BYTES)
    ) {
      dropIdempotent(idempotencyCache.keys().next().value);
    }
    idempotencyCache.set(key, { ...entry, bytes });
    idempotencyBytes += bytes;
  }

  // Open (zero-key) mode: per-client token buckets (CLIENT_RATE_LIMIT per minute). Every mode: a global
  // fixed-window backstop. API-key deployments have authenticated callers and keep only the backstop.
  const rateLimit = apiKey ? GLOBAL_RATE_LIMIT : CLIENT_RATE_LIMIT;
  const rateBuckets = new Map();
  let globalWindowStart = Date.now();
  let globalCount = 0;

  function clientKeyFor(req) {
    const peer = normalizePeerAddress(req.socket?.remoteAddress);
    const family = net.isIPv4(peer) ? 'ipv4' : net.isIPv6(peer) ? 'ipv6' : null;
    if (family && trustedProxies.check(peer, family)) {
      const realIp = req.headers['x-real-ip'];
      if (typeof realIp === 'string' && net.isIP(realIp.trim())) return normalizePeerAddress(realIp.trim());
    }
    return peer || 'unknown';
  }

  function takeRateToken(clientKey) {
    const now = Date.now();
    if (now - globalWindowStart >= 60_000) {
      globalWindowStart = now;
      globalCount = 0;
    }
    const globalRetrySec = Math.ceil((globalWindowStart + 60_000 - now) / 1000);
    if (clientKey === null) {
      if (globalCount >= GLOBAL_RATE_LIMIT) return { ok: false, remaining: 0, retryAfterSec: globalRetrySec };
      globalCount += 1;
      return { ok: true, remaining: GLOBAL_RATE_LIMIT - globalCount };
    }
    let bucket = rateBuckets.get(clientKey);
    if (bucket) {
      rateBuckets.delete(clientKey);
      bucket.tokens = Math.min(CLIENT_RATE_LIMIT, bucket.tokens + ((now - bucket.updatedAt) * CLIENT_RATE_LIMIT) / 60_000);
      bucket.updatedAt = now;
    } else {
      if (rateBuckets.size >= MAX_RATE_BUCKETS) rateBuckets.delete(rateBuckets.keys().next().value);
      bucket = { tokens: CLIENT_RATE_LIMIT, updatedAt: now };
    }
    rateBuckets.set(clientKey, bucket);
    if (bucket.tokens < 1) {
      return { ok: false, remaining: 0, retryAfterSec: Math.ceil(((1 - bucket.tokens) * 60) / CLIENT_RATE_LIMIT) };
    }
    if (globalCount >= GLOBAL_RATE_LIMIT) {
      return { ok: false, remaining: Math.floor(bucket.tokens), retryAfterSec: globalRetrySec };
    }
    bucket.tokens -= 1;
    globalCount += 1;
    return { ok: true, remaining: Math.floor(bucket.tokens) };
  }

  const server = http.createServer(async (req, res) => {
    let touchedMindId = null;
    let finishMutation;
    let batchSlot = false;
    try {
      await readyPromise;

      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type, X-AME-API-Key, Authorization, Idempotency-Key, X-AME-Visitor-Token',
          'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
        });
        res.end();
        return;
      }

      let url;
      try {
        url = new URL(req.url || '/', 'http://127.0.0.1');
      } catch {
        sendJson(res, 400, { code: 'INVALID_REQUEST', message: 'Malformed request URL' });
        return;
      }
      const pathname = url.pathname;
      const method = req.method || 'GET';

      if (method === 'GET' && pathname === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }

      // GET / serves the standalone Live VC Interactive Demo Console publicly
      if (method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
        sendHtml(res, 200, DEMO_UI_HTML);
        return;
      }

      // Public unauthenticated health & probe endpoints per spec/openapi.yaml (security: [])
      if (method === 'GET' && pathname === '/v1/health') {
        sendJson(res, 200, {
          ok: true,
          service: 'ame-sandbox-server',
          version: SANDBOX_VERSION,
          apiVersion: '1.3.0',
          mode: 'sandbox-contract',
          storageMode: storage.mode,
          domains: ['game_npc', 'companion_chat', 'counseling_coach', 'personal_agent', 'custom'],
          notice:
            'Contract Sandbox Mode: simulates OpenAPI 3.1 contracts cleanly for zero-key integration. The Sealed Kernel is not part of this server.',
        });
        return;
      }

      if (method === 'GET' && pathname === '/v1/livez') {
        sendJson(res, 200, {
          ok: true,
          status: 'alive',
          uptimeSec: Math.floor(process.uptime()),
          service: 'ame-sandbox-server',
          version: SANDBOX_VERSION,
        });
        return;
      }

      if (method === 'GET' && pathname === '/v1/readyz') {
        sendJson(res, 200, {
          ok: true,
          status: 'ready',
          storage: storage.mode,
          service: 'ame-sandbox-server',
          version: SANDBOX_VERSION,
          storageMode: storage.mode,
        });
        return;
      }

      // Public unauthenticated 5-Tier SLM & Hybrid MoE presets endpoint (OpenAPI 1.3.0, security: [])
      if (method === 'GET' && pathname === '/v1/presets') {
        sendJson(res, 200, {
          ok: true,
          presets: RECOMMENDED_AME_TIER_PRESETS,
          d4Redacted: true,
        });
        return;
      }

      // API Key guard when apiKey is configured (supports X-AME-API-Key and Authorization: Bearer)
      if (apiKey) {
        const rawXKey = req.headers['x-ame-api-key'];
        const xKeyVal = Array.isArray(rawXKey) ? rawXKey[0] : rawXKey;
        const rawAuth = req.headers.authorization;
        const authStr = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
        const bearerMatch =
          typeof authStr === 'string' ? authStr.match(/^Bearer\s+(.+)$/i) : null;
        const headerVal = xKeyVal || (bearerMatch ? bearerMatch[1].trim() : '');
        if (!timingSafeMatch(apiKey, headerVal)) {
          sendJson(res, 401, {
            error: 'UNAUTHORIZED',
            code: 'UNAUTHORIZED',
            message: 'Missing or invalid X-AME-API-Key or Bearer token',
          });
          return;
        }
      }

      const rate = takeRateToken(apiKey ? null : clientKeyFor(req));
      const rateHeaders = {
        'X-RateLimit-Limit': String(rateLimit),
        'X-RateLimit-Remaining': String(rate.remaining),
      };
      if (!rate.ok) {
        const seconds = Math.max(1, rate.retryAfterSec);
        sendJson(res, 429, { error: 'rate_limited', code: 'RATE_LIMITED', message: 'Rate limit exceeded', retryAfterSec: seconds, retryAfterSeconds: seconds }, { ...rateHeaders, 'Retry-After': String(seconds) });
        return;
      }
      const owner = visitorOwnerFromToken(req.headers['x-ame-visitor-token']);
      const listOwned = async () => owner ? (await storage.listMinds()).filter(m => m.owner === owner && !expired(m)) : [];
      if (method === 'POST' && pathname === '/v1/minds' && !owner) {
        sendJson(res, 400, { error: 'visitor_token_required', code: 'VISITOR_TOKEN_REQUIRED', message: 'Send a random X-AME-Visitor-Token (32–128 URL-safe characters)' });
        return;
      }
      const requestBody = method === 'POST' ? await readJsonBody(req) : undefined;
      if (owner && (method === 'POST' || method === 'DELETE')) {
        const previous = mutations.get(owner);
        let release;
        const current = new Promise(resolve => { release = resolve; });
        mutations.set(owner, current);
        finishMutation = () => { if (mutations.get(owner) === current) mutations.delete(owner); release(); };
        await previous;
      }
      const rawIdemKey = req.headers['idempotency-key'];
      if (typeof rawIdemKey === 'string' && rawIdemKey.trim().length > 255) {
        sendJson(res, 400, { code: 'INVALID_REQUEST', message: 'Idempotency-Key exceeds 255 characters' });
        return;
      }
      const idempotencyKey =
        method === 'POST' && typeof rawIdemKey === 'string' && rawIdemKey.trim()
          ? JSON.stringify([owner, method, pathname, rawIdemKey.trim()])
          : null;

      const cached = idempotencyKey && idempotencyCache.get(idempotencyKey);
      const digest = idempotencyKey && sha256Hex(JSON.stringify(requestBody, (_key, value) =>
        value && typeof value === 'object' && !Array.isArray(value)
          ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value));
      if (cached && cached.until > Date.now() && !expired(storage.getMind(cached.payload.mindId))) {
        if (cached.digest !== digest) {
          sendJson(res, 409, { error: 'idempotency_key_reuse', code: 'IDEMPOTENCY_KEY_REUSE', message: 'Key reused with a different body' });
          return;
        }
        sendJson(res, cached.status, cached.payload, {
          ...rateHeaders,
          'X-Idempotency-Replayed': 'true',
          'X-Idempotent-Replay': 'true',
        });
        return;
      }

      const respondJson = (status, payload) => {
        if (idempotencyKey && status >= 200 && status < 300) {
          rememberIdempotent(idempotencyKey, { status, payload, digest, until: Date.now() + IDEMPOTENCY_TTL_MS });
        }
        sendJson(res, status, payload, rateHeaders);
      };

      // GET /v1/usage
      if (method === 'GET' && pathname === '/v1/usage') {
        const allMinds = await listOwned();
        let totalTurns = 0;
        let totalPromptTokens = 0;
        let totalCompletionTokens = 0;
        let totalCachedTokens = 0;
        for (const m of allMinds) {
          totalTurns += Number(m.turnCount || 0);
          totalPromptTokens += Number(m.usageStats?.promptTokens || 0);
          totalCompletionTokens += Number(m.usageStats?.completionTokens || 0);
          totalCachedTokens += Number(m.usageStats?.cachedTokens || 0);
        }
        const estimatedCacheSavingsPct =
          totalPromptTokens > 0 ? round2((totalCachedTokens / totalPromptTokens) * 100) : 0;
        respondJson(200, {
          totalMinds: allMinds.length,
          totalTurns,
          totalPromptTokens,
          totalCompletionTokens,
          totalCachedTokens,
          estimatedCacheSavingsPct,
          rateLimit: {
            limit: rateLimit,
            remaining: Number(rateHeaders['X-RateLimit-Remaining']),
            windowSeconds: 60,
          },
        });
        return;
      }

      // GET /v1/minds (D4-safe paginated list of Minds)
      if (method === 'GET' && pathname === '/v1/minds') {
        const allMinds = await listOwned();
        const rawLimit = url.searchParams.get('limit');
        const rawOffset = url.searchParams.get('offset');
        const limit = rawLimit !== null ? clamp(Math.floor(Number(rawLimit) || 50), 1, 200) : allMinds.length || 50;
        const offset = rawOffset !== null ? Math.max(0, Math.floor(Number(rawOffset) || 0)) : 0;
        const sliced = allMinds.slice(offset, offset + limit);
        respondJson(200, {
          minds: sliced.map(buildMindSummary),
          total: allMinds.length,
          limit,
          offset,
        });
        return;
      }

      // POST /v1/minds
      if (method === 'POST' && pathname === '/v1/minds') {
        const body = requestBody;
        if (!body || !VALID_DOMAINS.has(body.domain)) {
          sendJson(res, 400, {
            error: 'INVALID_REQUEST',
            code: 'INVALID_REQUEST',
            message: 'domain must be one of game_npc, companion_chat, counseling_coach, personal_agent, custom',
          });
          return;
        }
        if (!body.persona || !body.persona.name || !body.persona.role) {
          sendJson(res, 400, {
            error: 'INVALID_REQUEST',
            code: 'INVALID_REQUEST',
            message: 'persona.name and persona.role are required',
          });
          return;
        }

        const mindId = shortId('mind');
        const nowIso = new Date().toISOString();
        const tierProfile = resolveTierProfile({
          tierProfile: body.tierProfile,
          modelTier: body.modelTier,
          cognitiveProfile: body.cognitiveProfile,
          promptTokenBudget: body.promptTokenBudget,
          plainTextMode: body.plainTextMode,
        });
        const passthroughConfig = normalizeOptionalObjectField(body.passthrough, 'passthrough');
        const hybridConfig = normalizeOptionalObjectField(
          body.hybridEscalation ?? body.hybridEscalationPolicy ?? body.escalationPolicy,
          'hybridEscalation'
        );
        const explicitBudget =
          body.promptTokenBudget !== undefined
            ? Math.floor(body.promptTokenBudget)
            : tierProfile?.promptTokenBudget;
        const explicitPlainText =
          body.plainTextMode !== undefined ? body.plainTextMode : tierProfile?.plainTextMode;
        const mind = {
          owner,
          mindId,
          domain: body.domain,
          persona: {
            name: String(body.persona.name),
            role: String(body.persona.role),
            traits: body.persona.traits || {},
            backstory: body.persona.backstory || '',
            language: body.persona.language || 'ko',
          },
          customSchema: body.customSchema || null,
          safetyPolicy: {
            strictAbstention: body.safetyPolicy?.strictAbstention ?? true,
            antiSycophancy: body.safetyPolicy?.antiSycophancy ?? true,
            crisisEscalation: body.safetyPolicy?.crisisEscalation ?? false,
          },
          ...(tierProfile ? { tierProfile, modelTier: tierProfile.modelTier, cognitiveProfile: tierProfile.cognitiveProfile } : {}),
          ...(explicitBudget !== undefined ? { promptTokenBudget: explicitBudget } : {}),
          ...(explicitPlainText !== undefined ? { plainTextMode: explicitPlainText } : {}),
          ...(passthroughConfig ? { passthrough: passthroughConfig } : {}),
          ...(hybridConfig ? { hybridEscalation: hybridConfig } : {}),
          turnCount: 0,
          revocationEpoch: 1,
          kvCacheEpoch: 1,
          windowStart: 0,
          compressCutoff: 0,
          demoBalance: 0.72,
          demoCaution: 0,
          demoRapport: 0,
          freeEnergy: 0.22,
          fepMode: 'automatic_low_fe',
          hotAbstained: false,
          lastSystemPrefixHash: null,
          lastKvEpoch: 0,
          lastEstimatedPrefixCachePct: 0,
          usageStats: { promptTokens: 0, completionTokens: 0, cachedTokens: 0 },
          memories: [],
          history: [],
          pendingTickets: new Map(),
          revokedMemoryIds: new Set(),
          excludedDerivativeIds: new Set(),
          revokedConnectors: new Map(),
          revokedMemoryRecords: [],
          revocationAudits: [],
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        sweepExpired();
        // Anonymous (zero-key) visitors share the public pool, so each one gets a small quota.
        if (!apiKey && (await listOwned()).length >= MAX_MINDS_PER_OWNER) {
          respondJson(429, {
            error: 'mind_quota_exceeded',
            code: 'MIND_QUOTA_EXCEEDED',
            message: `Each visitor may keep at most ${MAX_MINDS_PER_OWNER} Minds; delete one first`,
          });
          return;
        }
        if (storage.listMinds().length >= MAX_ACTIVE_MINDS && !evictIdleMind()) {
          respondJson(429, { error: 'mind_quota_exceeded', code: 'MIND_QUOTA_EXCEEDED', message: 'Sandbox capacity reached' });
          return;
        }
        await storage.saveMind(mind);
        respondJson(201, buildMindSummary(mind));
        return;
      }

      // Match /v1/minds/:mindId(/...)
      const mindMatch = pathname.match(/^\/v1\/minds\/([^/]+)(?:\/(.*))?$/);
      if (!mindMatch) {
        sendJson(res, 404, {
          error: 'NOT_FOUND',
          code: 'NOT_FOUND',
          message: `Route not found: ${method} ${pathname}`,
        });
        return;
      }

      const mindId = decodePathSegment(mindMatch[1]);
      const subPath = mindMatch[2] || '';
      const mind = await storage.getMind(mindId);
      if (!owner || !mind || expired(mind) || mind.owner !== owner) {
        sendJson(res, 404, {
          error: 'MIND_NOT_FOUND',
          code: 'MIND_NOT_FOUND',
          message: `Mind "${mindId}" not found`,
        });
        return;
      }
      // Mutating routes edit the live Mind in place; on failure the last committed state is restored.
      if (method === 'POST' || method === 'DELETE') touchedMindId = mindId;

      // GET /v1/minds/:id
      if (method === 'GET' && subPath === '') {
        respondJson(200, buildMindSummary(mind));
        return;
      }

      // DELETE /v1/minds/:id
      if (method === 'DELETE' && subPath === '') {
        const deleted =
          typeof storage.deleteMind === 'function' ? await storage.deleteMind(mindId) : false;
        if (!deleted) {
          respondJson(404, {
            error: 'MIND_NOT_FOUND',
            code: 'MIND_NOT_FOUND',
            message: `Mind "${mindId}" not found`,
          });
          return;
        }
        invalidate(mindId);
        const residualCount = Number(Boolean(storage.getMind(mindId))) + storage.getRevocationAudits(mindId).length;
        respondJson(200, { deleted: true, mindId, revocationEpoch: mind.revocationEpoch + 1, auditReceiptId: shortId('rcpt'), residualCount, verificationScope: 'process-memory', residualLeakCheck: residualCount ? '100.00%' : '0.00%' });
        return;
      }

      // GET /v1/minds/:id/telemetry
      if (method === 'GET' && subPath === 'telemetry') {
        respondJson(200, buildSafeTelemetry(mind));
        return;
      }

      // GET /v1/minds/:id/memories (supports tier, connectorId, category, includeRevoked, limit, offset)
      if (method === 'GET' && subPath === 'memories') {
        const epistemicTierFilter = url.searchParams.get('epistemicTier');
        const connectorIdFilter = url.searchParams.get('connectorId');
        const categoryFilter = url.searchParams.get('category');
        const includeRevokedRaw = url.searchParams.get('includeRevoked');
        const includeRevoked = includeRevokedRaw === 'true' || includeRevokedRaw === '1';
        const rawLimit = url.searchParams.get('limit');
        const rawOffset = url.searchParams.get('offset');
        const offset = rawOffset !== null ? Math.max(0, Math.floor(Number(rawOffset) || 0)) : 0;

        const combined = [
          ...filterActiveMemories(mind).map((m) => formatMemoryRecord(m, { revoked: false })),
          ...(includeRevoked && Array.isArray(mind.revokedMemoryRecords)
            ? mind.revokedMemoryRecords.map((m) => formatMemoryRecord(m, { revoked: true }))
            : []),
        ].filter((m) => {
          if (
            epistemicTierFilter &&
            String(m.epistemicTier || 'EPISODIC').toLowerCase() !== epistemicTierFilter.toLowerCase()
          ) {
            return false;
          }
          if (connectorIdFilter && m.connectorId !== connectorIdFilter) return false;
          if (categoryFilter && m.category !== categoryFilter) return false;
          return true;
        });

        const limit =
          rawLimit !== null
            ? clamp(Math.floor(Number(rawLimit) || 50), 1, 200)
            : Math.max(50, combined.length);
        const sliced = combined.slice(offset, offset + limit);

        respondJson(200, {
          mindId: mind.mindId,
          revocationEpoch: mind.revocationEpoch,
          memories: sliced,
          total: combined.length,
          limit,
          offset,
        });
        return;
      }

      // POST /v1/minds/:id/memories (ingest external memory with turnIndex = 0 without advancing turnCount)
      if (method === 'POST' && subPath === 'memories') {
        const body = requestBody;
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          respondJson(400, { error: 'INVALID_REQUEST', code: 'INVALID_REQUEST', message: 'Request body must be an object' });
          return;
        }
        rejectIfRawCredential(body);
        if (typeof body.content !== 'string' || !body.content.trim()) {
          respondJson(400, { error: 'INVALID_REQUEST', code: 'INVALID_REQUEST', message: 'content string is required' });
          return;
        }
        if (body.salience !== undefined && (typeof body.salience !== 'number' || !Number.isFinite(body.salience) || body.salience < 0 || body.salience > 1)) {
          respondJson(400, { error: 'INVALID_REQUEST', code: 'INVALID_REQUEST', message: 'salience must be a number between 0 and 1' });
          return;
        }

        const trimmedContent = body.content.trim();
        const memoryId = shortId('mem');
        const record = {
          memoryId,
          summary: typeof body.summary === 'string' && body.summary.trim() ? body.summary.trim().slice(0, 512) : trimmedContent.slice(0, 160),
          content: trimmedContent,
          assistantSummary: '',
          salience: body.salience !== undefined ? round4(body.salience) : 0.72,
          turnIndex: 0,
          epistemicTier: typeof body.epistemicTier === 'string' && body.epistemicTier.trim() ? body.epistemicTier.trim().slice(0, MAX_LABEL_CHARS) : 'EPISODIC',
          connectorId: typeof body.connectorId === 'string' && body.connectorId.trim() ? body.connectorId.trim().slice(0, MAX_CONNECTOR_ID_CHARS) : null,
          category: typeof body.category === 'string' && body.category.trim() ? body.category.trim().slice(0, MAX_LABEL_CHARS) : null,
          tags: Array.isArray(body.tags) ? body.tags.slice(0, MAX_TAGS).map((tag) => String(tag).slice(0, MAX_LABEL_CHARS)) : [],
          ...(body.metadata && typeof body.metadata === 'object' ? { metadata: body.metadata } : {}),
          derivedFromMemoryIds: [],
          createdAt: Date.now(),
        };
        mind.memories.push(record);
        enforceMemoryRetentionBound(mind);
        await storage.saveMind(mind);

        respondJson(201, {
          mindId: mind.mindId,
          revocationEpoch: mind.revocationEpoch,
          ...formatMemoryRecord(record),
        });
        return;
      }

      // POST /v1/minds/:id/memories/search
      if (method === 'POST' && subPath === 'memories/search') {
        const body = requestBody;
        if (typeof body?.query !== 'string' || !body.query.trim()) {
          respondJson(400, { error: 'INVALID_REQUEST', code: 'INVALID_REQUEST', message: 'query string is required' });
          return;
        }
        const rawLimit = body.limit ?? body.topK;
        const limit = rawLimit !== undefined ? clamp(Math.floor(Number(rawLimit) || 10), 1, 100) : 10;
        const { totalMatches, results } = searchMindMemories(mind, {
          query: body.query,
          limit,
          epistemicTier: body.epistemicTier,
          epistemicTiers: body.epistemicTiers,
          connectorId: body.connectorId,
          category: body.category,
          includeRevoked: Boolean(body.includeRevoked),
        });
        respondJson(200, {
          mindId: mind.mindId,
          query: body.query,
          revocationEpoch: mind.revocationEpoch,
          totalMatches,
          results,
        });
        return;
      }

      // POST /v1/minds/:id/connectors/:connectorId/revoke (D3 connector revocation)
      const connectorRevokeMatch = subPath.match(/^connectors\/([^/]+)\/revoke$/);
      if (method === 'POST' && connectorRevokeMatch) {
        const connectorId = decodePathSegment(connectorRevokeMatch[1]).trim();
        if (!connectorId || connectorId.length > MAX_CONNECTOR_ID_CHARS) {
          respondJson(400, { error: 'INVALID_REQUEST', code: 'INVALID_REQUEST', message: `connectorId must be 1-${MAX_CONNECTOR_ID_CHARS} characters` });
          return;
        }
        const body = requestBody && typeof requestBody === 'object' ? requestBody : {};
        const receipt = revokeConnectorFromMind(mind, connectorId, {
          reason: typeof body.reason === 'string' ? body.reason : undefined,
          cascadeMemories: body.cascadeMemories !== false,
        });
        await storage.saveMind(mind);
        invalidate(mindId);
        respondJson(200, receipt);
        return;
      }

      // POST /v1/minds/:id/egress-check (D4 outbound payload firewall)
      if (method === 'POST' && subPath === 'egress-check') {
        const body = requestBody;
        if (
          typeof body?.targetChannel !== 'string' ||
          !body.targetChannel.trim() ||
          typeof body?.payloadText !== 'string' ||
          !body.payloadText.trim()
        ) {
          respondJson(400, {
            error: 'INVALID_REQUEST',
            code: 'INVALID_REQUEST',
            message: 'targetChannel and payloadText non-empty strings are required',
          });
          return;
        }
        if (
          body.expectedEpoch !== undefined &&
          (typeof body.expectedEpoch !== 'number' || !Number.isInteger(body.expectedEpoch) || body.expectedEpoch < 0)
        ) {
          respondJson(400, {
            error: 'INVALID_REQUEST',
            code: 'INVALID_REQUEST',
            message: 'expectedEpoch must be a non-negative integer',
          });
          return;
        }
        const result = evaluateEgressCheck(mind, {
          targetChannel: body.targetChannel.trim(),
          payloadText: body.payloadText,
          expectedEpoch: body.expectedEpoch,
        });
        respondJson(200, result);
        return;
      }

      // POST /v1/minds/:id/prepare
      if (method === 'POST' && subPath === 'prepare') {
        const body = requestBody;
        if (typeof body?.userInput !== 'string') {
          respondJson(400, {
            error: 'INVALID_REQUEST',
            code: 'INVALID_REQUEST',
            message: 'userInput string is required',
          });
          return;
        }
        rejectIfRawCredential(body);
        const prep = prepareMindTurn(mind, body);
        await storage.saveMind(mind);
        respondJson(200, prep);
        return;
      }

      // POST /v1/minds/:id/settle
      if (method === 'POST' && subPath === 'settle') {
        const body = requestBody;
        if (!body?.turnTicketId || typeof body?.rawReply !== 'string') {
          respondJson(400, {
            error: 'INVALID_REQUEST',
            code: 'INVALID_REQUEST',
            message: 'turnTicketId and rawReply are required',
          });
          return;
        }
        rejectIfRawCredential(body);
        const result = settleMindTurn(mind, body);
        await storage.saveMind(mind);
        respondJson(200, result);
        return;
      }

      // POST /v1/minds/:id/turn (Mode A Proxy; NEVER stores apiKey)
      if (method === 'POST' && subPath === 'turn') {
        const body = requestBody;
        if (typeof body?.userInput !== 'string' || !body?.llm?.provider || !body?.llm?.model) {
          respondJson(400, {
            error: 'INVALID_REQUEST',
            code: 'INVALID_REQUEST',
            message: 'userInput, llm.provider, and llm.model are required',
          });
          return;
        }
        rejectIfRawCredential(body, { skipPaths: new Set(['llm.apiKey']) });

        const prep = prepareMindTurn(mind, {
          userInput: body.userInput,
          rewardSignal: body.rewardSignal,
          outcomeTags: body.outcomeTags,
          metadata: body.metadata,
          promptCacheKey: body.promptCacheKey,
          actionCandidate: body.actionCandidate,
          connectorContext: body.connectorContext,
          directEval: body.directEval,
          allowZeroOverheadBypass: body.allowZeroOverheadBypass,
          modelTier: body.modelTier,
          cognitiveProfile: body.cognitiveProfile,
          promptTokenBudget: body.promptTokenBudget,
          plainTextMode: body.plainTextMode,
          tierProfile: body.tierProfile,
          passthrough: body.passthrough,
          hybridEscalation: body.hybridEscalation,
          hybridEscalationPolicy: body.hybridEscalationPolicy,
          escalationPolicy: body.escalationPolicy,
        });

        const llm = body.llm;
        const canCallRemote =
          llm.provider !== 'mock' &&
          (Boolean(llm.apiKey) || (llm.provider === 'openai-compat' && Boolean(llm.baseUrl)));

        if (canCallRemote && activeUpstream >= MAX_UPSTREAM_INFLIGHT) {
          mind.pendingTickets.delete(prep.turnTicketId);
          respondJson(429, { error: 'rate_limited', code: 'RATE_LIMITED', message: 'Too many upstream LLM calls in flight; retry shortly' });
          return;
        }
        let rawReply;
        try {
          if (canCallRemote) {
            activeUpstream += 1;
            try {
              rawReply = await callUpstreamLlmEphemerally(prep, llm);
            } finally {
              activeUpstream -= 1;
            }
          } else {
            rawReply = simulateSandboxLlmReply(prep);
          }
          if (!rawReply?.trim()) {
            throw Object.assign(new Error('Upstream returned no reply'), { status: 502, code: 'UPSTREAM_LLM_EMPTY' });
          }
        } catch (upstreamErr) {
          mind.pendingTickets.delete(prep.turnTicketId);
          if (upstreamErr?.code === 'INVALID_LLM_BASE_URL' || upstreamErr?.status === 502) throw upstreamErr;
          throw Object.assign(new Error('Upstream request failed'), { status: 502, code: 'UPSTREAM_LLM_ERROR' });
        }

        const result = settleMindTurn(mind, {
          turnTicketId: prep.turnTicketId,
          rawReply,
          rewardSignal: body.rewardSignal,
          outcomeTags: body.outcomeTags,
          providerUsed: canCallRemote ? llm.provider : 'mock',
          modelUsed: canCallRemote ? llm.model : 'sandbox-rule-based',
          connectorContext: body.connectorContext,
          actionOutcome: body.actionOutcome,
        });
        await storage.saveMind(mind);
        respondJson(200, { ...result, simulated: !canCallRemote, requestedProvider: llm.provider, requestedModel: llm.model });
        return;
      }

      // POST /v1/minds/:id/idle-tick (D2)
      if (method === 'POST' && subPath === 'idle-tick') {
        const body = requestBody;
        const elapsedHours = body?.elapsedHours;
        if (
          typeof elapsedHours !== 'number' ||
          !Number.isFinite(elapsedHours) ||
          elapsedHours < 0 ||
          elapsedHours > 720
        ) {
          sendJson(res, 400, {
            error: 'INVALID_ELAPSED_HOURS',
            code: 'INVALID_ELAPSED_HOURS',
            message: 'elapsedHours must be a number between 0 and 720',
          });
          return;
        }

        const proactiveTriggerInput = validateProactiveTriggerInput(body?.proactiveTriggerInput);
        const homeostasisBefore = round4(mind.demoBalance);
        if (elapsedHours > 0) {
          mind.demoCaution = clamp(mind.demoCaution * Math.exp(-0.04 * elapsedHours), 0, 1.5);
          const solitudeTarget = 0.62 - 0.18 * Math.min(1, elapsedHours / 72);
          const blend = 1 - Math.exp(-0.08 * elapsedHours);
          const circadianWave = 0.025 * Math.cos((elapsedHours * Math.PI) / 12);
          mind.demoBalance = clamp(
            homeostasisBefore + (solitudeTarget - homeostasisBefore) * blend + circadianWave,
            0.15,
            0.98
          );
        }
        const homeostasisAfter = round4(mind.demoBalance);

        const lang = normalizeLang(mind.persona?.language);
        const idleHints = {
          en: {
            short: `Maintained homeostatic balance after a brief break (${elapsedHours}h).`,
            medium: `Circadian adjustment applied after ${elapsedHours}h away. Greet the user naturally.`,
            long: `Extended absence detected (${elapsedHours}h). Check in warmly before resuming prior context.`,
          },
          ko: {
            short: `짧은 휴지기(${elapsedHours}시간) 이후 안정적인 균형을 유지하고 있습니다.`,
            medium: `시간 경과(${elapsedHours}시간)에 따른 일주기 변화가 반영되었습니다. 자연스러운 인사말로 대화를 이어가세요.`,
            long: `장시간 공백(${elapsedHours}시간)이 감지되었습니다. 상대의 안부를 먼저 묻고 이전 맥락을 부드럽게 다시 열어보세요.`,
          },
          ja: {
            short: `短い休止期間（${elapsedHours}時間）後も恒常性バランスを維持しています。`,
            medium: `${elapsedHours}時間の経過に伴うサーカディアン変化を反映しました。自然な挨拶で会話を続けてください。`,
            long: `長時間の空白（${elapsedHours}時間）を検知しました。まず相手の近況を気遣ってから文脈を再開しましょう。`,
          },
          'zh-CN': {
            short: `短暂休息（${elapsedHours}小时）后保持稳定平衡。`,
            medium: `已反映${elapsedHours}小时的昼夜节律变化。请自然问候后继续对话。`,
            long: `检测到较长时间间隔（${elapsedHours}小时）。建议先温柔问候对方近况，再衔接此前脉络。`,
          },
          'zh-TW': {
            short: `短暫休息（${elapsedHours}小時）後維持穩定平衡。`,
            medium: `已反映${elapsedHours}小時的生理節律變化。請自然問候後延續對話。`,
            long: `偵測到較長時間間隔（${elapsedHours}小時）。建議先溫暖關心近況，再自然銜接先前脈絡。`,
          },
          es: {
            short: `Equilibrio homeostático estable tras una breve pausa (${elapsedHours}h).`,
            medium: `Ajuste circadiano aplicado tras ${elapsedHours}h de ausencia. Saluda con naturalidad al retomar.`,
            long: `Ausencia prolongada detectada (${elapsedHours}h). Pregunta primero cómo está antes de retomar el tema anterior.`,
          },
        };
        const hintSet = idleHints[lang] || idleHints.ko;
        let proactiveHint = hintSet.short;
        if (elapsedHours >= 24) {
          proactiveHint = hintSet.long;
        } else if (elapsedHours >= 4) {
          proactiveHint = hintSet.medium;
        }

        const proactiveVerdict = evaluateProactiveTrigger(mind, elapsedHours, proactiveTriggerInput);

        await storage.saveMind(mind);

        respondJson(200, {
          mindId: mind.mindId,
          elapsedHours,
          homeostasisBefore,
          homeostasisAfter,
          proactiveHint,
          ...(proactiveVerdict ? { proactiveVerdict } : {}),
          telemetry: buildSafeTelemetry(mind),
        });
        return;
      }

      // POST /v1/minds/:id/simulate-batch (Track E O(1)-memory convergence benchmark)
      if (method === 'POST' && subPath === 'simulate-batch') {
        const body = requestBody;
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          sendJson(res, 400, {
            error: 'INVALID_REQUEST',
            code: 'INVALID_REQUEST',
            message: 'Request body must be a JSON object',
          });
          return;
        }

        const turns = body.turns === undefined ? 100_000 : body.turns;
        const profileCount = body.profileCount === undefined ? 40 : body.profileCount;
        const checkpoints = body.checkpoints === undefined ? 8 : body.checkpoints;
        const seed = body.seed === undefined ? 1337 : body.seed;
        const compareArms = body.compareArms === undefined ? true : body.compareArms;

        if (typeof turns !== 'number' || !Number.isInteger(turns) || turns < 1 || turns > 1_000_000) {
          sendJson(res, 400, {
            error: 'INVALID_TURNS',
            code: 'INVALID_TURNS',
            message: 'turns must be an integer between 1 and 1000000',
          });
          return;
        }
        if (
          typeof profileCount !== 'number' ||
          !Number.isInteger(profileCount) ||
          profileCount < 1 ||
          profileCount > 40
        ) {
          sendJson(res, 400, {
            error: 'INVALID_PROFILE_COUNT',
            code: 'INVALID_PROFILE_COUNT',
            message: 'profileCount must be an integer between 1 and 40',
          });
          return;
        }
        if (
          typeof checkpoints !== 'number' ||
          !Number.isInteger(checkpoints) ||
          checkpoints < 2 ||
          checkpoints > 20
        ) {
          sendJson(res, 400, {
            error: 'INVALID_CHECKPOINTS',
            code: 'INVALID_CHECKPOINTS',
            message: 'checkpoints must be an integer between 2 and 20',
          });
          return;
        }
        if (typeof seed !== 'number' || !Number.isInteger(seed) || !Number.isSafeInteger(seed)) {
          sendJson(res, 400, {
            error: 'INVALID_SEED',
            code: 'INVALID_SEED',
            message: 'seed must be an integer',
          });
          return;
        }
        if (typeof compareArms !== 'boolean') {
          sendJson(res, 400, {
            error: 'INVALID_COMPARE_ARMS',
            code: 'INVALID_COMPARE_ARMS',
            message: 'compareArms must be a boolean',
          });
          return;
        }

        if (activeBatches >= 2) {
          respondJson(429, { error: 'rate_limited', code: 'RATE_LIMITED', message: 'No free simulation slot' });
          return;
        }
        activeBatches++;
        batchSlot = true;
        const batchResult = await runBatchConvergenceSimulation({
          mindId: mind.mindId,
          turns,
          profileCount,
          checkpoints,
          seed,
          compareArms,
        });
        batchResult.language = body.language === 'en' ? 'en' : 'ko';
        respondJson(200, batchResult);
        return;
      }

      // DELETE /v1/minds/:id/memories/:memoryId (D3)
      const memMatch = subPath.match(/^memories\/([^/]+)$/);
      if (method === 'DELETE' && memMatch) {
        const memoryId = decodePathSegment(memMatch[1]);
        const purged = removeDemoMemory(mind, memoryId);
        if (!purged) {
          respondJson(404, {
            error: 'MEMORY_NOT_FOUND',
            code: 'MEMORY_NOT_FOUND',
            message: `Memory "${memoryId}" not found for mind "${mindId}"`,
          });
          return;
        }
        await storage.deleteMemoryAndRevoke(mindId, memoryId, {
          ...purged.receipt,
          excludedDerivativeIds: purged.excludedDerivativeIds,
          revokedAt: new Date().toISOString(),
        });
        invalidate(mindId);
        respondJson(200, purged.receipt);
        return;
      }

      sendJson(res, 404, {
        error: 'NOT_FOUND',
        code: 'NOT_FOUND',
        message: `Route not found: ${method} ${pathname}`,
      });
    } catch (err) {
      if (touchedMindId) {
        try {
          storage.revert(touchedMindId);
        } catch {
          // keep the original error response
        }
      }
      const status = typeof err?.status === 'number' ? err.status : 500;
      sendJson(res, status, {
        code: status === 500 ? 'INTERNAL_ERROR' : err.code,
        message: status === 500 ? 'Internal server error' : err.message,
      });
    } finally {
      if (batchSlot) activeBatches--;
      finishMutation?.();
    }
  });

  const cleanup = setInterval(sweepExpired, 60_000).unref();
  server.once('close', () => {
    clearInterval(cleanup);
    try {
      storage.flushSync();
    } catch {
      // nothing more can be done at shutdown; the previous state file stays intact
    }
  });
  return server;
}
