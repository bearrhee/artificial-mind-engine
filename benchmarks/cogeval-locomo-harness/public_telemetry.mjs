// Test the published SafeTelemetry surface, not a catalog of private implementation names.
const publicFields = new Set(['affectiveBand', 'fepMode', 'freeEnergy', 'hotAbstained', 'kvPrefixEpoch', 'estimatedPrefixCachePct', 'cacheEstimateIllustrative', 'llmLatencyMs', 'activeMemoryCount', 'revocationEpoch', 'somaticTrend', 'tokenUsage', 'd4Redacted']);

export function outsidePublicSurface(object, key) {
  return /^(?:private|internal|debug)[_.-]/i.test(key) ||
    ('affectiveBand' in object && 'd4Redacted' in object && !publicFields.has(key));
}
