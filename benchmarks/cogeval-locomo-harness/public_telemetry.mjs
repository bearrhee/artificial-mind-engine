// Test the published SafeTelemetry surface, not a catalog of private implementation names.
const publicFields = new Set([
  'affectiveBand',
  'fepMode',
  'freeEnergy',
  'freeEnergyBand',
  'hotAbstained',
  'kvPrefixEpoch',
  'estimatedPrefixCachePct',
  'cacheEstimateIllustrative',
  'llmLatencyMs',
  'activeMemoryCount',
  'revocationEpoch',
  'somaticTrend',
  'relationshipStage',
  'socialStrategy',
  'activeGoalCount',
  'openThreadCount',
  'lengthBand',
  'establishedNarrativeCount',
  'tokenUsage',
  'escalatedToTier2',
  'escalationReasons',
  'effectiveProvider',
  'effectiveModel',
  'd4Redacted',
]);

export function outsidePublicSurface(object, key) {
  return /^(?:private|internal|debug)[_.-]/i.test(key) ||
    ('affectiveBand' in object && 'd4Redacted' in object && !publicFields.has(key));
}
