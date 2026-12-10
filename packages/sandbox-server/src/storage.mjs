/** Local mock storage only; it is not the sealed kernel storage layer. */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const VALID_STORAGE_MODES = Object.freeze(['memory', 'file']);

const MIB = 1024 * 1024;
const DEFAULT_MAX_MIND_BYTES = 2 * MIB;
const DEFAULT_MAX_TOTAL_BYTES = 64 * MIB;
const DEFAULT_FLUSH_DELAY_MS = 1000;
const MAX_REVOCATION_AUDITS_PER_MIND = 256;
const MAX_SECRET_TOKEN_HASHES = 32;
const SECRET_TOKEN_PATTERN = /\b[A-Z]{2,}[_-][A-Z0-9_-]{2,}\b/g;
const FINGERPRINT_MOD = 2147483647;
const FINGERPRINT_BASE = 257;

function cloneJsonSafe(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function toSet(input) {
  if (input instanceof Set) return new Set(input);
  if (Array.isArray(input)) return new Set(input.map(String));
  return new Set();
}

function toMap(input) {
  if (input instanceof Map) return new Map(input);
  if (Array.isArray(input)) return new Map(input);
  if (input && typeof input === 'object') return new Map(Object.entries(input));
  return new Map();
}

function readPositiveIntEnv(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

function storageError(message, status, code) {
  return Object.assign(new Error(message), { status, code });
}

export function hashText(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex');
}

/** Polynomial fingerprint of a whole string; matches `rollingFingerprints` windows of the same length. */
export function contentFingerprint(text) {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) {
    h = (h * FINGERPRINT_BASE + text.charCodeAt(i)) % FINGERPRINT_MOD;
  }
  return h;
}

/** Calls `onWindow(start, fingerprint)` for every window of `length` code units in `text`, in O(text.length). */
export function forEachWindowFingerprint(text, length, onWindow) {
  if (length <= 0 || length > text.length) return;
  let pow = 1;
  for (let i = 1; i < length; i += 1) pow = (pow * FINGERPRINT_BASE) % FINGERPRINT_MOD;
  let h = contentFingerprint(text.slice(0, length));
  if (onWindow(0, h) === false) return;
  for (let start = 1; start + length <= text.length; start += 1) {
    h = (h - ((text.charCodeAt(start - 1) * pow) % FINGERPRINT_MOD) + FINGERPRINT_MOD) % FINGERPRINT_MOD;
    h = (h * FINGERPRINT_BASE + text.charCodeAt(start + length - 1)) % FINGERPRINT_MOD;
    if (onWindow(start, h) === false) return;
  }
}

/** Secret-shaped tokens (e.g. `SECRET-MERGER-42`) that the egress firewall tracks for revoked memories. */
export function extractSecretTokens(text, limit = MAX_SECRET_TOKEN_HASHES) {
  const tokens = new Set();
  for (const match of String(text).matchAll(SECRET_TOKEN_PATTERN)) {
    tokens.add(match[0]);
    if (tokens.size >= limit) break;
  }
  return [...tokens];
}

/**
 * Revoked memories keep only identifiers, labels and hashes of the deleted content.
 * The hashes let the egress firewall detect re-leaks without retaining the text itself.
 */
export function toRevokedMemoryRecord(mem, extra = {}) {
  const record = {
    memoryId: String(mem?.memoryId || ''),
    summary: '[revoked]',
    salience: Number(mem?.salience ?? 0),
    turnIndex: Number(mem?.turnIndex ?? 0),
    epistemicTier: mem?.epistemicTier || 'EPISODIC',
    connectorId: mem?.connectorId ?? null,
    category: mem?.category ?? null,
    tags: Array.isArray(mem?.tags) ? mem.tags.map(String) : [],
    createdAt: mem?.createdAt,
    revoked: true,
    revokedAtIso: mem?.revokedAtIso || extra.revokedAtIso || new Date().toISOString(),
    ...(mem?.revokedReason || extra.revokedReason ? { revokedReason: mem?.revokedReason || extra.revokedReason } : {}),
  };
  if (typeof mem?.content === 'string') {
    const content = mem.content.trim();
    record.contentLength = content.length;
    record.contentHash = content.length >= 8 ? hashText(content) : null;
    record.contentFingerprint = content.length >= 8 ? contentFingerprint(content) : null;
    record.secretTokenHashes = extractSecretTokens(content).map(hashText);
  } else {
    record.contentLength = Number(mem?.contentLength || 0);
    record.contentHash = typeof mem?.contentHash === 'string' ? mem.contentHash : null;
    record.contentFingerprint = Number.isInteger(mem?.contentFingerprint) ? mem.contentFingerprint : null;
    record.secretTokenHashes = Array.isArray(mem?.secretTokenHashes)
      ? mem.secretTokenHashes.filter((h) => typeof h === 'string').slice(0, MAX_SECRET_TOKEN_HASHES)
      : [];
  }
  return record;
}

/** Filter removed entries when restoring a demo file. Mutates memory records in place. */
export function enforceD3Invariants(mind) {
  if (!mind) return mind;
  const revokedSet = toSet(mind.revokedMemoryIds);
  const excludedSet = toSet(mind.excludedDerivativeIds);

  mind.revokedMemoryIds = revokedSet;
  mind.excludedDerivativeIds = excludedSet;

  if (Array.isArray(mind.memories)) {
    mind.memories = mind.memories.filter((mem) => mem && mem.memoryId && !revokedSet.has(mem.memoryId));
    for (const mem of mind.memories) {
      const lineage = Array.isArray(mem.derivedFromMemoryIds) ? mem.derivedFromMemoryIds : [];
      const derived = lineage.filter((id) => !revokedSet.has(id));
      if (derived.length !== lineage.length || excludedSet.has(mem.memoryId)) {
        excludedSet.add(mem.memoryId);
        mem.assistantSummary = '[derivative redacted]';
      }
      mem.derivedFromMemoryIds = derived;
    }
  } else {
    mind.memories = [];
  }

  if (Array.isArray(mind.history)) {
    mind.history = mind.history.filter((entry) => {
      if (!entry) return false;
      if (entry.memoryId && (revokedSet.has(entry.memoryId) || excludedSet.has(entry.memoryId))) {
        return false;
      }
      if (
        Array.isArray(entry.derivedFromMemoryIds) &&
        entry.derivedFromMemoryIds.some((id) => revokedSet.has(id) || excludedSet.has(id))
      ) {
        return false;
      }
      return true;
    });
  } else {
    mind.history = [];
  }

  if (!(mind.revokedConnectors instanceof Map)) {
    mind.revokedConnectors = toMap(mind.revokedConnectors);
  }
  if (!Array.isArray(mind.revokedMemoryRecords)) {
    mind.revokedMemoryRecords = [];
  }

  return mind;
}

/**
 * Convert a live Mind runtime object into a plain JSON-safe record for immediate JSON.stringify.
 * Nested values are shared with the live Mind, not copied.
 * Deliberately excludes any transient LLM credentials (`apiKey`) if ever attached.
 */
export function serializeMind(mind) {
  enforceD3Invariants(mind);
  const nowIso = new Date().toISOString();
  const pendingTickets = [];
  if (mind.pendingTickets instanceof Map) {
    for (const entry of mind.pendingTickets.entries()) pendingTickets.push(entry);
  } else if (Array.isArray(mind.pendingTickets)) {
    for (const entry of mind.pendingTickets) {
      if (Array.isArray(entry) && entry.length === 2) pendingTickets.push([String(entry[0]), entry[1]]);
    }
  }

  const revokedConnectors = [];
  if (mind.revokedConnectors instanceof Map) {
    for (const entry of mind.revokedConnectors.entries()) revokedConnectors.push(entry);
  } else if (Array.isArray(mind.revokedConnectors)) {
    for (const entry of mind.revokedConnectors) {
      if (Array.isArray(entry) && entry.length === 2) revokedConnectors.push([String(entry[0]), entry[1]]);
    }
  }

  return {
    mindId: String(mind.mindId),
    owner: mind.owner,
    domain: String(mind.domain),
    persona: {
      name: String(mind.persona?.name || ''),
      role: String(mind.persona?.role || ''),
      traits: mind.persona?.traits || {},
      backstory: mind.persona?.backstory || '',
      language: mind.persona?.language || 'ko',
    },
    customSchema: mind.customSchema || null,
    safetyPolicy: {
      strictAbstention: mind.safetyPolicy?.strictAbstention ?? true,
      antiSycophancy: mind.safetyPolicy?.antiSycophancy ?? true,
      crisisEscalation: mind.safetyPolicy?.crisisEscalation ?? false,
    },
    ...(mind.modelTier !== undefined ? { modelTier: mind.modelTier } : {}),
    ...(mind.cognitiveProfile !== undefined ? { cognitiveProfile: mind.cognitiveProfile } : {}),
    ...(mind.promptTokenBudget !== undefined ? { promptTokenBudget: mind.promptTokenBudget } : {}),
    ...(mind.plainTextMode !== undefined ? { plainTextMode: mind.plainTextMode } : {}),
    ...(mind.tierProfile !== undefined ? { tierProfile: mind.tierProfile } : {}),
    ...(mind.passthrough !== undefined ? { passthrough: mind.passthrough } : {}),
    ...(mind.hybridEscalation !== undefined ? { hybridEscalation: mind.hybridEscalation } : {}),
    turnCount: Number(mind.turnCount || 0),
    revocationEpoch: Number(mind.revocationEpoch || 1),
    kvCacheEpoch: Number(mind.kvCacheEpoch || 1),
    windowStart: Number(mind.windowStart || 0),
    compressCutoff: Number(mind.compressCutoff || 0),
    demoBalance: Number(mind.demoBalance ?? 0.72),
    demoCaution: Number(mind.demoCaution ?? 0),
    demoRapport: Number(mind.demoRapport ?? 0),
    freeEnergy: Number(mind.freeEnergy ?? 0.22),
    fepMode: String(mind.fepMode || 'automatic_low_fe'),
    hotAbstained: Boolean(mind.hotAbstained),
    lastSystemPrefixHash: mind.lastSystemPrefixHash || null,
    lastKvEpoch: Number(mind.lastKvEpoch || 0),
    lastEstimatedPrefixCachePct: Number(mind.lastEstimatedPrefixCachePct || 0),
    usageStats: {
      promptTokens: Number(mind.usageStats?.promptTokens || 0),
      completionTokens: Number(mind.usageStats?.completionTokens || 0),
      cachedTokens: Number(mind.usageStats?.cachedTokens || 0),
    },
    memories: mind.memories || [],
    history: mind.history || [],
    pendingTickets,
    revokedMemoryIds: Array.from(mind.revokedMemoryIds),
    excludedDerivativeIds: Array.from(mind.excludedDerivativeIds),
    revokedConnectors,
    revokedMemoryRecords: mind.revokedMemoryRecords || [],
    revocationAudits: mind.revocationAudits || [],
    createdAt: mind.createdAt || nowIso,
    updatedAt: mind.updatedAt || nowIso,
  };
}

/**
 * Hydrate a serialized Mind JSON record back into the runtime Mind object
 * (with Map/Set structures restored and D3 invariants enforced).
 */
export function hydrateMind(raw) {
  if (!raw || typeof raw !== 'object' || !raw.mindId) return null;
  const pendingTickets = toMap(raw.pendingTickets);
  for (const ticket of pendingTickets.values()) {
    // Older state files stored full memory snapshots on tickets; tickets now keep ids only.
    if (ticket && typeof ticket === 'object') delete ticket.recalledMemories;
  }
  const mind = {
    mindId: String(raw.mindId),
    owner: raw.owner,
    domain: String(raw.domain || 'companion_chat'),
    persona: cloneJsonSafe({
      name: String(raw.persona?.name || ''),
      role: String(raw.persona?.role || ''),
      traits: raw.persona?.traits || {},
      backstory: raw.persona?.backstory || '',
      language: raw.persona?.language || 'ko',
    }),
    customSchema: raw.customSchema ? cloneJsonSafe(raw.customSchema) : null,
    safetyPolicy: cloneJsonSafe({
      strictAbstention: raw.safetyPolicy?.strictAbstention ?? true,
      antiSycophancy: raw.safetyPolicy?.antiSycophancy ?? true,
      crisisEscalation: raw.safetyPolicy?.crisisEscalation ?? false,
    }),
    ...(raw.modelTier !== undefined ? { modelTier: raw.modelTier } : {}),
    ...(raw.cognitiveProfile !== undefined ? { cognitiveProfile: raw.cognitiveProfile } : {}),
    ...(raw.promptTokenBudget !== undefined ? { promptTokenBudget: raw.promptTokenBudget } : {}),
    ...(raw.plainTextMode !== undefined ? { plainTextMode: raw.plainTextMode } : {}),
    ...(raw.tierProfile !== undefined ? { tierProfile: cloneJsonSafe(raw.tierProfile) } : {}),
    ...(raw.passthrough !== undefined ? { passthrough: cloneJsonSafe(raw.passthrough) } : {}),
    ...(raw.hybridEscalation !== undefined ? { hybridEscalation: cloneJsonSafe(raw.hybridEscalation) } : {}),
    turnCount: Number(raw.turnCount || 0),
    revocationEpoch: Number(raw.revocationEpoch || 1),
    kvCacheEpoch: Number(raw.kvCacheEpoch || 1),
    windowStart: Number(raw.windowStart || 0),
    compressCutoff: Number(raw.compressCutoff || 0),
    demoBalance: Number(raw.demoBalance ?? 0.72),
    demoCaution: Number(raw.demoCaution ?? 0),
    demoRapport: Number(raw.demoRapport ?? 0),
    freeEnergy: Number(raw.freeEnergy ?? 0.22),
    fepMode: String(raw.fepMode || 'automatic_low_fe'),
    hotAbstained: Boolean(raw.hotAbstained),
    lastSystemPrefixHash: raw.lastSystemPrefixHash || null,
    lastKvEpoch: Number(raw.lastKvEpoch || 0),
    lastEstimatedPrefixCachePct: Number(raw.lastEstimatedPrefixCachePct || 0),
    usageStats: cloneJsonSafe({
      promptTokens: Number(raw.usageStats?.promptTokens || 0),
      completionTokens: Number(raw.usageStats?.completionTokens || 0),
      cachedTokens: Number(raw.usageStats?.cachedTokens || 0),
    }),
    memories: cloneJsonSafe(Array.isArray(raw.memories) ? raw.memories : []),
    history: cloneJsonSafe(Array.isArray(raw.history) ? raw.history : []),
    pendingTickets,
    revokedMemoryIds: toSet(raw.revokedMemoryIds),
    excludedDerivativeIds: toSet(raw.excludedDerivativeIds),
    revokedConnectors: toMap(raw.revokedConnectors),
    // Older state files kept the full text of revoked memories; reduce them to hashes on load.
    revokedMemoryRecords: Array.isArray(raw.revokedMemoryRecords)
      ? raw.revokedMemoryRecords.filter((r) => r && r.memoryId).map((r) => toRevokedMemoryRecord(r))
      : [],
    revocationAudits: cloneJsonSafe(Array.isArray(raw.revocationAudits) ? raw.revocationAudits : []),
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
  return enforceD3Invariants(mind);
}

function renameWithRetrySync(fromPath, toPath) {
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      fs.renameSync(fromPath, toPath);
      return;
    } catch (err) {
      lastErr = err;
      if (err?.code !== 'EPERM' && err?.code !== 'EBUSY' && err?.code !== 'EACCES') {
        throw err;
      }
    }
  }
  throw lastErr;
}

function unlinkQuietly(filePath) {
  try {
    fs.unlinkSync(filePath);
  } catch {
    // ignore temp cleanup failure
  }
}

export function createStorage({
  mode = process.env.AME_STORAGE_MODE || 'memory',
  filePath = process.env.AME_STORAGE_PATH || './.ame-sandbox-state.json',
  maxMindBytes = readPositiveIntEnv('AME_SANDBOX_MAX_MIND_BYTES', DEFAULT_MAX_MIND_BYTES),
  maxTotalBytes = readPositiveIntEnv('AME_SANDBOX_MAX_TOTAL_BYTES', DEFAULT_MAX_TOTAL_BYTES),
  flushDelayMs = readPositiveIntEnv('AME_STORAGE_FLUSH_MS', DEFAULT_FLUSH_DELAY_MS),
} = {}) {
  const normalizedMode = String(mode || 'memory').trim().toLowerCase();
  if (!VALID_STORAGE_MODES.includes(normalizedMode)) {
    throw new TypeError(
      `Unsupported AME storage mode "${mode}". Expected one of: ${VALID_STORAGE_MODES.join(', ')}`
    );
  }

  const resolvedFilePath = normalizedMode === 'file' ? path.resolve(filePath) : null;
  const stateDir = resolvedFilePath ? path.dirname(resolvedFilePath) : null;
  const tmpPrefix = resolvedFilePath ? `.${path.basename(resolvedFilePath)}.` : null;
  // A state file larger than the in-memory budget cannot have been written by this process.
  const maxStateFileBytes = maxTotalBytes * 2 + MIB;

  const minds = new Map();
  /** Last committed serialization per Mind; the file is assembled from these without re-serializing. */
  const committed = new Map();
  let totalBytes = 0;
  let revocationAudits = [];

  let dirty = false;
  let flushTimer = null;
  let writing = false;
  let writeGeneration = 0;
  let persistedGeneration = 0;

  function buildStateText() {
    const parts = [];
    for (const [id, entry] of committed) parts.push(`${JSON.stringify(id)}:${entry.json}`);
    return `{"version":1,"updatedAt":${JSON.stringify(new Date().toISOString())},"minds":{${parts.join(',')}},"revocationAudits":${JSON.stringify(revocationAudits)}}`;
  }

  function tmpPath() {
    return path.join(stateDir, `${tmpPrefix}${process.pid}.${crypto.randomUUID().slice(0, 8)}.tmp`);
  }

  function scheduleFlush() {
    if (normalizedMode !== 'file') return;
    dirty = true;
    if (!flushTimer && !writing) {
      flushTimer = setTimeout(runFlush, flushDelayMs);
      flushTimer.unref?.();
    }
  }

  async function runFlush() {
    flushTimer = null;
    if (!dirty) return;
    dirty = false;
    writing = true;
    const generation = ++writeGeneration;
    const target = tmpPath();
    try {
      await fs.promises.mkdir(stateDir, { recursive: true });
      await fs.promises.writeFile(target, buildStateText(), 'utf8');
      // A synchronous flush (shutdown) may have persisted newer state while this write was in flight.
      if (generation < persistedGeneration) {
        unlinkQuietly(target);
      } else {
        renameWithRetrySync(target, resolvedFilePath);
        persistedGeneration = generation;
      }
    } catch (err) {
      dirty = true;
      unlinkQuietly(target);
      console.error(`[ame-sandbox] state flush failed: ${err?.code || err?.message || 'unknown error'}`);
    } finally {
      writing = false;
      if (dirty && !flushTimer) {
        flushTimer = setTimeout(runFlush, flushDelayMs);
        flushTimer.unref?.();
      }
    }
  }

  /** Persist pending changes now (used on shutdown). */
  function flushSync() {
    if (normalizedMode !== 'file') return;
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
    if (!dirty && !writing) return;
    const generation = ++writeGeneration;
    fs.mkdirSync(stateDir, { recursive: true });
    const target = tmpPath();
    try {
      fs.writeFileSync(target, buildStateText(), 'utf8');
      renameWithRetrySync(target, resolvedFilePath);
    } catch (err) {
      unlinkQuietly(target);
      throw err;
    }
    persistedGeneration = generation;
    dirty = false;
  }

  /** Commit a Mind's serialized form; on failure the live object is restored from the last commit. */
  function commit(mind) {
    const id = mind.mindId;
    const previous = committed.get(id);
    let json;
    try {
      json = JSON.stringify(serializeMind(mind));
    } catch {
      revert(id);
      throw storageError('Mind state could not be serialized', 400, 'INVALID_REQUEST');
    }
    const bytes = Buffer.byteLength(json, 'utf8');
    if (bytes > maxMindBytes) {
      revert(id);
      throw storageError(`Mind state exceeds the ${maxMindBytes}-byte sandbox budget`, 413, 'MIND_STORAGE_LIMIT');
    }
    const nextTotal = totalBytes - (previous?.bytes || 0) + bytes;
    if (nextTotal > maxTotalBytes) {
      revert(id);
      throw storageError('Sandbox storage is full; try again later', 507, 'SANDBOX_STORAGE_FULL');
    }
    committed.set(id, { json, bytes });
    totalBytes = nextTotal;
    minds.set(id, mind);
    scheduleFlush();
  }

  /** Drop uncommitted in-place changes to a Mind (e.g. after a failed request). */
  function revert(mindId) {
    const previous = committed.get(mindId);
    if (previous) {
      minds.set(mindId, hydrateMind(JSON.parse(previous.json)));
    } else {
      minds.delete(mindId);
    }
  }

  function quarantineStateFile(reason) {
    const quarantinePath = `${resolvedFilePath}.corrupt-${Date.now()}`;
    try {
      fs.renameSync(resolvedFilePath, quarantinePath);
      console.error(`[ame-sandbox] state file quarantined (${reason}): ${path.basename(quarantinePath)}`);
    } catch (err) {
      console.error(`[ame-sandbox] state file unusable (${reason}) and could not be moved: ${err?.code || err?.message}`);
    }
  }

  function removeOrphanTmpFiles() {
    let entries = [];
    try {
      entries = fs.readdirSync(stateDir);
    } catch {
      return;
    }
    for (const name of entries) {
      if (name.startsWith(tmpPrefix) && name.endsWith('.tmp')) unlinkQuietly(path.join(stateDir, name));
    }
  }

  function readStateFile() {
    if (!fs.existsSync(resolvedFilePath)) return null;
    const size = fs.statSync(resolvedFilePath).size;
    if (size > maxStateFileBytes) {
      quarantineStateFile(`size ${size} exceeds ${maxStateFileBytes} bytes`);
      return null;
    }
    const rawText = fs.readFileSync(resolvedFilePath, 'utf8').trim();
    if (!rawText) return null;
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
      return parsed;
    } catch {
      quarantineStateFile('unparseable JSON');
      return null;
    }
  }

  function load() {
    if (normalizedMode === 'memory') {
      return {
        mode: 'memory',
        minds: Array.from(minds.values()),
        revocationAudits: cloneJsonSafe(revocationAudits),
      };
    }

    minds.clear();
    committed.clear();
    totalBytes = 0;
    revocationAudits = [];

    removeOrphanTmpFiles();
    const parsed = readStateFile();
    if (!parsed) {
      return {
        mode: 'file',
        filePath: resolvedFilePath,
        minds: [],
        revocationAudits: [],
      };
    }

    const audits = Array.isArray(parsed.revocationAudits) ? parsed.revocationAudits : [];
    const auditsByMind = new Map();
    for (const audit of audits) {
      if (!audit?.mindId) continue;
      if (!auditsByMind.has(audit.mindId)) auditsByMind.set(audit.mindId, []);
      auditsByMind.get(audit.mindId).push(audit);
    }

    const rawMinds = parsed.minds && typeof parsed.minds === 'object' ? parsed.minds : {};
    for (const [mindId, rawMind] of Object.entries(rawMinds)) {
      let hydrated;
      try {
        hydrated = hydrateMind(rawMind);
      } catch {
        hydrated = null;
      }
      if (!hydrated || hydrated.mindId !== mindId) continue;
      const mindAudits = (auditsByMind.get(mindId) || []).slice(-MAX_REVOCATION_AUDITS_PER_MIND);
      for (const audit of mindAudits) {
        if (audit.memoryId) hydrated.revokedMemoryIds.add(audit.memoryId);
        if (Array.isArray(audit.excludedDerivativeIds)) {
          for (const dId of audit.excludedDerivativeIds) {
            hydrated.excludedDerivativeIds.add(dId);
          }
        }
      }
      try {
        commit(hydrated);
      } catch (err) {
        console.error(`[ame-sandbox] skipped stored Mind ${mindId}: ${err?.code || err?.message}`);
        continue;
      }
      revocationAudits.push(...mindAudits);
    }
    // Nothing changed on disk yet; the next mutation rewrites the (possibly migrated) state.
    dirty = false;
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }

    return {
      mode: 'file',
      filePath: resolvedFilePath,
      minds: Array.from(minds.values()),
      revocationAudits: cloneJsonSafe(revocationAudits),
    };
  }

  function saveMind(mind) {
    if (!mind || !mind.mindId) {
      throw new TypeError('saveMind requires a Mind object with mindId');
    }
    if (!(mind.pendingTickets instanceof Map)) {
      mind.pendingTickets = toMap(mind.pendingTickets);
    }
    if (!(mind.revokedMemoryIds instanceof Set)) {
      mind.revokedMemoryIds = toSet(mind.revokedMemoryIds);
    }
    if (!(mind.excludedDerivativeIds instanceof Set)) {
      mind.excludedDerivativeIds = toSet(mind.excludedDerivativeIds);
    }
    if (!Array.isArray(mind.revocationAudits)) {
      mind.revocationAudits = [];
    }
    mind.updatedAt = new Date().toISOString();
    commit(mind);
    return mind;
  }

  function getMind(mindId) {
    return minds.get(mindId);
  }

  function listMinds() {
    return Array.from(minds.values());
  }

  function deleteMind(mindId) {
    const removed = minds.delete(mindId);
    if (removed) {
      totalBytes -= committed.get(mindId)?.bytes || 0;
      committed.delete(mindId);
      revocationAudits = revocationAudits.filter(record => record.mindId !== mindId);
      scheduleFlush();
    }
    return removed;
  }

  function deleteMemoryAndRevoke(mindId, memoryId, revocationRecord = {}) {
    const mind = minds.get(mindId);
    if (!mind) return null;

    if (!(mind.revokedMemoryIds instanceof Set)) {
      mind.revokedMemoryIds = toSet(mind.revokedMemoryIds);
    }
    if (!(mind.excludedDerivativeIds instanceof Set)) {
      mind.excludedDerivativeIds = toSet(mind.excludedDerivativeIds);
    }
    if (!Array.isArray(mind.revocationAudits)) {
      mind.revocationAudits = [];
    }

    mind.revokedMemoryIds.add(memoryId);
    const newlyExcluded = Array.isArray(revocationRecord.excludedDerivativeIds)
      ? revocationRecord.excludedDerivativeIds.map(String)
      : [];
    for (const dId of newlyExcluded) {
      mind.excludedDerivativeIds.add(dId);
    }
    if (typeof revocationRecord.revocationEpoch === 'number') {
      mind.revocationEpoch = Math.max(mind.revocationEpoch || 1, revocationRecord.revocationEpoch);
    }

    enforceD3Invariants(mind);

    // Each audit lists only the derivatives excluded by this revocation; load() replays all audits.
    const record = {
      auditReceiptId:
        revocationRecord.auditReceiptId || `rcpt_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
      mindId,
      memoryId,
      revocationEpoch: mind.revocationEpoch,
      excludedDerivativeIds: newlyExcluded,
      residualLeakCheck: revocationRecord.residualLeakCheck || '0.00%',
      revokedAt: revocationRecord.revokedAt || new Date().toISOString(),
    };

    mind.revocationAudits.push(record);
    revocationAudits.push(record);
    while (mind.revocationAudits.length > MAX_REVOCATION_AUDITS_PER_MIND) {
      const dropped = mind.revocationAudits.shift();
      const globalIdx = revocationAudits.indexOf(dropped);
      if (globalIdx !== -1) revocationAudits.splice(globalIdx, 1);
    }
    mind.updatedAt = record.revokedAt;

    commit(mind);
    return record;
  }

  function getRevocationAudits(mindId = null) {
    if (!mindId) return cloneJsonSafe(revocationAudits);
    return cloneJsonSafe(revocationAudits.filter((r) => r.mindId === mindId));
  }

  function usage() {
    return { mindCount: minds.size, totalBytes, maxTotalBytes, maxMindBytes };
  }

  return {
    mode: normalizedMode,
    filePath: resolvedFilePath,
    load,
    saveMind,
    getMind,
    listMinds,
    deleteMind,
    deleteMemoryAndRevoke,
    getRevocationAudits,
    revert,
    flushSync,
    usage,
  };
}
