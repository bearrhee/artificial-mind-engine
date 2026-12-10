/** Local mock storage only; it is not the sealed kernel storage layer. */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const VALID_STORAGE_MODES = Object.freeze(['memory', 'file']);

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

/** Filter removed entries when restoring a demo file. */
export function enforceD3Invariants(mind) {
  if (!mind) return mind;
  const revokedSet = toSet(mind.revokedMemoryIds);
  const excludedSet = toSet(mind.excludedDerivativeIds);

  mind.revokedMemoryIds = revokedSet;
  mind.excludedDerivativeIds = excludedSet;

  if (Array.isArray(mind.memories)) {
    mind.memories = mind.memories
      .filter((mem) => mem && mem.memoryId && !revokedSet.has(mem.memoryId))
      .map((mem) => {
        const derived = Array.isArray(mem.derivedFromMemoryIds)
          ? mem.derivedFromMemoryIds.filter((id) => !revokedSet.has(id))
          : [];
        const hasRevokedLineage =
          Array.isArray(mem.derivedFromMemoryIds) &&
          mem.derivedFromMemoryIds.some((id) => revokedSet.has(id));
        if (hasRevokedLineage || excludedSet.has(mem.memoryId)) {
          excludedSet.add(mem.memoryId);
          return {
            ...mem,
            assistantSummary: '[derivative redacted]',
            derivedFromMemoryIds: derived,
          };
        }
        return {
          ...mem,
          derivedFromMemoryIds: derived,
        };
      });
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
 * Convert a live Mind runtime object into a plain JSON-safe record.
 * Deliberately excludes any transient LLM credentials (`apiKey`) if ever attached.
 */
export function serializeMind(mind) {
  enforceD3Invariants(mind);
  const nowIso = new Date().toISOString();
  const pendingTickets = [];
  if (mind.pendingTickets instanceof Map) {
    for (const [ticketId, ticket] of mind.pendingTickets.entries()) {
      pendingTickets.push([ticketId, cloneJsonSafe(ticket)]);
    }
  } else if (Array.isArray(mind.pendingTickets)) {
    for (const entry of mind.pendingTickets) {
      if (Array.isArray(entry) && entry.length === 2) {
        pendingTickets.push([String(entry[0]), cloneJsonSafe(entry[1])]);
      }
    }
  }

  const revokedConnectors = [];
  if (mind.revokedConnectors instanceof Map) {
    for (const [connectorId, info] of mind.revokedConnectors.entries()) {
      revokedConnectors.push([connectorId, cloneJsonSafe(info)]);
    }
  } else if (Array.isArray(mind.revokedConnectors)) {
    for (const entry of mind.revokedConnectors) {
      if (Array.isArray(entry) && entry.length === 2) {
        revokedConnectors.push([String(entry[0]), cloneJsonSafe(entry[1])]);
      }
    }
  }

  return {
    mindId: String(mind.mindId),
    owner: mind.owner,
    domain: String(mind.domain),
    persona: cloneJsonSafe({
      name: String(mind.persona?.name || ''),
      role: String(mind.persona?.role || ''),
      traits: mind.persona?.traits || {},
      backstory: mind.persona?.backstory || '',
      language: mind.persona?.language || 'ko',
    }),
    customSchema: mind.customSchema ? cloneJsonSafe(mind.customSchema) : null,
    safetyPolicy: cloneJsonSafe({
      strictAbstention: mind.safetyPolicy?.strictAbstention ?? true,
      antiSycophancy: mind.safetyPolicy?.antiSycophancy ?? true,
      crisisEscalation: mind.safetyPolicy?.crisisEscalation ?? false,
    }),
    ...(mind.modelTier !== undefined ? { modelTier: mind.modelTier } : {}),
    ...(mind.cognitiveProfile !== undefined ? { cognitiveProfile: mind.cognitiveProfile } : {}),
    ...(mind.promptTokenBudget !== undefined ? { promptTokenBudget: mind.promptTokenBudget } : {}),
    ...(mind.plainTextMode !== undefined ? { plainTextMode: mind.plainTextMode } : {}),
    ...(mind.tierProfile !== undefined ? { tierProfile: cloneJsonSafe(mind.tierProfile) } : {}),
    ...(mind.passthrough !== undefined ? { passthrough: cloneJsonSafe(mind.passthrough) } : {}),
    ...(mind.hybridEscalation !== undefined ? { hybridEscalation: cloneJsonSafe(mind.hybridEscalation) } : {}),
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
    usageStats: cloneJsonSafe({
      promptTokens: Number(mind.usageStats?.promptTokens || 0),
      completionTokens: Number(mind.usageStats?.completionTokens || 0),
      cachedTokens: Number(mind.usageStats?.cachedTokens || 0),
    }),
    memories: cloneJsonSafe(mind.memories || []),
    history: cloneJsonSafe(mind.history || []),
    pendingTickets,
    revokedMemoryIds: Array.from(mind.revokedMemoryIds),
    excludedDerivativeIds: Array.from(mind.excludedDerivativeIds),
    revokedConnectors,
    revokedMemoryRecords: cloneJsonSafe(mind.revokedMemoryRecords || []),
    revocationAudits: cloneJsonSafe(mind.revocationAudits || []),
    createdAt: mind.createdAt || nowIso,
    updatedAt: nowIso,
  };
}

/**
 * Hydrate a serialized Mind JSON record back into the runtime Mind object
 * (with Map/Set structures restored and D3 invariants enforced).
 */
export function hydrateMind(raw) {
  if (!raw || typeof raw !== 'object' || !raw.mindId) return null;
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
    pendingTickets: toMap(raw.pendingTickets),
    revokedMemoryIds: toSet(raw.revokedMemoryIds),
    excludedDerivativeIds: toSet(raw.excludedDerivativeIds),
    revokedConnectors: toMap(raw.revokedConnectors),
    revokedMemoryRecords: cloneJsonSafe(Array.isArray(raw.revokedMemoryRecords) ? raw.revokedMemoryRecords : []),
    revocationAudits: cloneJsonSafe(Array.isArray(raw.revocationAudits) ? raw.revocationAudits : []),
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
  return enforceD3Invariants(mind);
}

function writeJsonAtomicSync(filePath, payload) {
  const resolved = path.resolve(filePath);
  const dir = path.dirname(resolved);
  fs.mkdirSync(dir, { recursive: true });

  const tmpPath = path.join(
    dir,
    `.${path.basename(resolved)}.${process.pid}.${crypto.randomUUID().slice(0, 8)}.tmp`
  );
  const serialized = JSON.stringify(payload, null, 2);

  try {
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        fs.renameSync(tmpPath, resolved);
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        if (err?.code !== 'EPERM' && err?.code !== 'EBUSY' && err?.code !== 'EACCES') {
          throw err;
        }
      }
    }
    if (lastErr) throw lastErr;
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore temp cleanup failure
    }
    throw err;
  }
}

export function createStorage({
  mode = process.env.AME_STORAGE_MODE || 'memory',
  filePath = process.env.AME_STORAGE_PATH || './.ame-sandbox-state.json',
} = {}) {
  const normalizedMode = String(mode || 'memory').trim().toLowerCase();
  if (!VALID_STORAGE_MODES.includes(normalizedMode)) {
    throw new TypeError(
      `Unsupported AME storage mode "${mode}". Expected one of: ${VALID_STORAGE_MODES.join(', ')}`
    );
  }

  const resolvedFilePath = normalizedMode === 'file' ? path.resolve(filePath) : null;
  const minds = new Map();
  let revocationAudits = [];

  function flushToDiskIfFile() {
    if (normalizedMode !== 'file') return;
    const mindsPayload = {};
    for (const [id, mind] of minds.entries()) {
      mindsPayload[id] = serializeMind(mind);
    }
    writeJsonAtomicSync(resolvedFilePath, {
      version: 1,
      updatedAt: new Date().toISOString(),
      minds: mindsPayload,
      revocationAudits: cloneJsonSafe(revocationAudits),
    });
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
    revocationAudits = [];

    if (!fs.existsSync(resolvedFilePath)) {
      return {
        mode: 'file',
        filePath: resolvedFilePath,
        minds: [],
        revocationAudits: [],
      };
    }

    const rawText = fs.readFileSync(resolvedFilePath, 'utf8').trim();
    if (!rawText) {
      return {
        mode: 'file',
        filePath: resolvedFilePath,
        minds: [],
        revocationAudits: [],
      };
    }

    const parsed = JSON.parse(rawText);
    const audits = Array.isArray(parsed?.revocationAudits) ? parsed.revocationAudits : [];
    revocationAudits = cloneJsonSafe(audits);

    const auditsByMind = new Map();
    for (const audit of revocationAudits) {
      if (!audit?.mindId) continue;
      if (!auditsByMind.has(audit.mindId)) auditsByMind.set(audit.mindId, []);
      auditsByMind.get(audit.mindId).push(audit);
    }

    const rawMinds = parsed?.minds && typeof parsed.minds === 'object' ? parsed.minds : {};
    for (const [mindId, rawMind] of Object.entries(rawMinds)) {
      const hydrated = hydrateMind(rawMind);
      if (!hydrated) continue;
      const mindAudits = auditsByMind.get(mindId) || [];
      for (const audit of mindAudits) {
        if (audit.memoryId) hydrated.revokedMemoryIds.add(audit.memoryId);
        if (Array.isArray(audit.excludedDerivativeIds)) {
          for (const dId of audit.excludedDerivativeIds) {
            hydrated.excludedDerivativeIds.add(dId);
          }
        }
      }
      enforceD3Invariants(hydrated);
      minds.set(mindId, hydrated);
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
    enforceD3Invariants(mind);
    mind.updatedAt = new Date().toISOString();
    minds.set(mind.mindId, mind);
    flushToDiskIfFile();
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
      revocationAudits = revocationAudits.filter(record => record.mindId !== mindId);
      flushToDiskIfFile();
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
    if (Array.isArray(revocationRecord.excludedDerivativeIds)) {
      for (const dId of revocationRecord.excludedDerivativeIds) {
        mind.excludedDerivativeIds.add(dId);
      }
    }
    if (typeof revocationRecord.revocationEpoch === 'number') {
      mind.revocationEpoch = Math.max(mind.revocationEpoch || 1, revocationRecord.revocationEpoch);
    }

    enforceD3Invariants(mind);

    const record = {
      auditReceiptId:
        revocationRecord.auditReceiptId || `rcpt_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
      mindId,
      memoryId,
      revocationEpoch: mind.revocationEpoch,
      excludedDerivativeIds: Array.from(mind.excludedDerivativeIds),
      residualLeakCheck: revocationRecord.residualLeakCheck || '0.00%',
      revokedAt: revocationRecord.revokedAt || new Date().toISOString(),
    };

    mind.revocationAudits.push(record);
    revocationAudits.push(record);
    mind.updatedAt = record.revokedAt;

    flushToDiskIfFile();
    return record;
  }

  function getRevocationAudits(mindId = null) {
    if (!mindId) return cloneJsonSafe(revocationAudits);
    return cloneJsonSafe(revocationAudits.filter((r) => r.mindId === mindId));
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
  };
}
