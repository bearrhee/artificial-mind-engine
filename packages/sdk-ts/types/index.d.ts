export type DomainId =
  | 'game_npc'
  | 'companion_chat'
  | 'counseling_coach'
  | 'personal_agent'
  | 'custom';

export type ModelTier = 'nano' | 'edge' | 'mid' | 'frontier';
export type CognitiveProfilePreset =
  | 'minimal'
  | 'nano_edge'
  | 'edge_compact'
  | 'standard'
  | 'deep_companion'
  | 'enterprise_agent'
  | 'custom';

export interface HybridRoutingSpec {
  tier1Example: string;
  tier2EscalationTier: ModelTier;
  tier2Example: string;
  expectedEscalationPct: number;
}

export interface AmeTierPresetSpec {
  id: 'nano_on_device' | 'edge_standalone' | 'hybrid_edge_moe' | 'mid_moe_standalone' | 'frontier_full';
  label: string;
  targetLlmSize: string;
  modelTier: ModelTier;
  cognitiveProfile: CognitiveProfilePreset;
  promptTokenBudget?: number;
  plainTextMode: boolean;
  allowZeroOverheadBypass: boolean;
  recommendedModels: string[];
  hybridRouting?: HybridRoutingSpec;
  notes: string;
}

export interface PresetsResponse {
  ok: true;
  presets: AmeTierPresetSpec[];
  d4Redacted: true;
}

export type ActionRiskLevel = 'low' | 'medium' | 'high' | 'irreversible';
export type ActionReversibility = 'reversible' | 'compensatable' | 'irreversible';
export type ConnectorScopeLevel = 'read' | 'write' | 'admin';
export type ActionRiskDecision = 'allow' | 'allow_with_audit' | 'require_hitl' | 'abstain_block';
export type ProactiveTriggerKind =
  | 'calendar_due'
  | 'inbox_urgent'
  | 'goal_stall'
  | 'followup_window'
  | 'heartbeat';
export type UserFocusState = 'deep_work' | 'idle' | 'sleeping' | 'meeting';
export type ProactiveChannel = 'silent' | 'digest' | 'push';
export type EgressVerdict = 'pass' | 'redact' | 'block';

export interface ActionCandidate {
  toolName: string;
  riskLevel: ActionRiskLevel;
  reversibility: ActionReversibility;
  targetSummary?: string;
  connectorId?: string;
}

export interface ConnectorContext {
  connectorId: string;
  scopeLevel: ConnectorScopeLevel;
  tokenSurrogateRef?: string;
  delegatedScope?: string;
}

export interface ActionRiskGateVerdict {
  decision: ActionRiskDecision;
  confidence: number;
  epiplexityMargin: number;
  reasonCode: string;
  requiresUserConfirmation: boolean;
}

export interface ActionOutcome {
  toolName?: string;
  status?: 'executed' | 'cancelled' | 'hitl_pending' | 'failed' | 'blocked';
  summary?: string;
  [key: string]: unknown;
}

export interface ProactiveTriggerInput {
  triggerKind: ProactiveTriggerKind;
  urgencyScore: number;
  userFocusState?: UserFocusState;
}

export interface ProactiveVerdict {
  shouldWakeUp: boolean;
  channel: ProactiveChannel;
  reason: string;
  cooldownSeconds: number;
}

export interface ConnectorRevokeRequest {
  reason?: string;
  cascadeMemories?: boolean;
}

export interface ConnectorRevocationReceipt {
  mindId: string;
  connectorId: string;
  revokedAtIso: string;
  revocationEpoch: number;
  invalidatedMemoriesCount: number;
  status: 'revoked' | 'already_revoked';
  auditReceiptId?: string;
  residualCount?: number;
  verificationScope?: 'process-memory' | 'process-memory+postgres';
  residualLeakCheck?: string;
}

export interface EgressCheckRequest {
  targetChannel: string;
  payloadText: string;
  expectedEpoch?: number;
}

export interface EgressRedactionItem {
  rule: string;
  match: string;
  replacement: string;
}

export interface EgressCheckResult {
  mindId: string;
  targetChannel: string;
  verdict: EgressVerdict;
  redactions: EgressRedactionItem[];
  matchedRules: string[];
  revocationEpoch: number;
  checkedAtIso: string;
  sanitizedPreview?: string;
}

export interface MemoryRecord {
  memoryId: string;
  summary: string;
  content?: string;
  salience: number;
  turnIndex: number;
  epistemicTier?: string;
  connectorId?: string | null;
  category?: string | null;
  tags: string[];
  revoked?: boolean;
  createdAt: number | string;
}

export interface ListMemoriesQuery {
  limit?: number;
  offset?: number;
  epistemicTier?: string;
  connectorId?: string;
  category?: string;
  includeRevoked?: boolean;
}

export interface MemoryListResponse {
  mindId: string;
  revocationEpoch: number;
  memories: MemoryRecord[];
  total?: number;
  limit?: number;
  offset?: number;
}

export interface IngestMemoryRequest {
  content: string;
  summary?: string;
  epistemicTier?: string;
  connectorId?: string;
  category?: string;
  salience?: number;
  tags?: string[];
  metadata?: Record<string, unknown>;
  occurredAt?: string;
}

export interface IngestMemoryResponse extends MemoryRecord {
  mindId: string;
  revocationEpoch: number;
}

export interface MemorySearchRequest {
  query: string;
  limit?: number;
  topK?: number;
  epistemicTier?: string;
  epistemicTiers?: string[];
  connectorId?: string;
  category?: string;
  includeRevoked?: boolean;
}

export interface MemorySearchHit extends MemoryRecord {
  score: number;
}

export interface MemorySearchResponse {
  mindId: string;
  query: string;
  revocationEpoch: number;
  totalMatches?: number;
  results: MemorySearchHit[];
}

export type LlmProvider =
  | 'mock'
  | 'openai'
  | 'anthropic'
  | 'gemini'
  | 'deepseek'
  | 'openrouter'
  | 'openai-compat';

export type AffectiveBand =
  | 'steady'
  | 'warm'
  | 'alert'
  | 'guarded'
  | 'reflective';

export type FepMode = 'automatic_low_fe' | 'locked_high_fe';

export type SomaticTrend =
  | 'neutral'
  | 'positive_reinforcement'
  | 'aversive_caution';

export type AuthMode = 'x-api-key' | 'bearer';

export interface RequestOptions {
  idempotencyKey?: string;
}

export interface TokenUsageInput {
  promptTokens?: number;
  completionTokens?: number;
  cachedTokens?: number;
  latencyMs?: number;
}

export interface ProviderCacheHints {
  promptCacheKey?: string;
  staticPrefixHash?: string;
  openai?: {
    prompt_cache_key?: string;
    prompt_cache_retention?: '24h';
  };
  anthropic?: {
    systemCacheControl?: { type: 'ephemeral'; ttl?: '1h' };
    historyBreakpointIndex?: number | null;
    cache_control?: {
      type: 'ephemeral';
      ttl?: '1h';
    };
  };
  gemini?: {
    cachedContent?: string;
    cachedContentHint?: string;
    systemInstructionHash?: string;
  };
  deepseek?: {
    prefixCacheKey?: string;
  };
  openrouter?: { prompt_cache_key: string; stickyProviderRecommended: boolean };
  vllm?: { prefixCacheKey: string };
}

export interface HealthProbeResponse {
  ok: boolean;
  status: 'alive' | 'ready' | 'not_ready';
  service: string;
  version: string;
  storageMode?: string;
  uptimeSec?: number;
  storage?: string;
  persistFailures?: number;
  readFailures?: number;
  error?: string;
  code?: string;
  message?: string;
}

export interface MindListResponse {
  minds: Array<Omit<MindSummary, 'telemetry'> & { telemetry?: SafeTelemetry }>;
  total?: number;
  limit?: number;
  offset?: number;
}

export interface DeleteMindResponse {
  deleted: boolean;
  mindId: string;
  residualCount?: number;
  verificationScope?: 'process-memory' | 'process-memory+postgres';
  revocationEpoch?: number;
  auditReceiptId?: string;
  residualLeakCheck?: string;
}

export interface UsageSummary {
  totalMinds: number;
  totalTurns: number;
  totalPromptTokens: number;
  totalCompletionTokens: number;
  totalCachedTokens: number;
  tenantId?: string;
  totalCalls?: number;
  prepareCount?: number;
  settleCount?: number;
  proxyTurnCount?: number;
  idleTickCount?: number;
  revokeCount?: number;
  promptTokens?: number;
  completionTokens?: number;
  cachedTokens?: number;
  estimatedCacheHitPct?: number;
  estimatedCacheSavingsPct?: number;
  rateLimit?: {
    limit: number;
    remaining: number;
    windowSeconds: number;
  };
}

export interface ApplyCacheHintsResult {
  provider: string;
  promptCacheKey?: string;
  staticPrefixHash?: string;
  bodyPatch: Record<string, unknown>;
  systemBlocks?: Array<{
    type: 'text';
    text: string;
    cache_control: { type: 'ephemeral'; ttl?: '1h' };
  }>;
  headers: Record<string, string>;
}

export interface LlmProviderConfig {
  provider: LlmProvider;
  model: string;
  /** Supplied per request in Mode A Proxy; never stored by AME. */
  apiKey?: string;
  baseUrl?: string;
  temperature?: number;
  maxTokens?: number;
  promptCacheKey?: string;
  providerOrder?: string[];
  allowFallbacks?: boolean;
  samplingHints?: SamplingHints;
}

export interface PersonaConfig {
  name: string;
  role: string;
  traits?: Record<string, number>;
  backstory?: string;
  language?: string;
  timezoneOffsetMinutes?: number;
  voiceExamples?: string[];
}

export interface CustomSchemaMetadata {
  name?: string;
  fields?: string[];
}

export interface SafetyPolicy {
  strictAbstention?: boolean;
  antiSycophancy?: boolean;
  crisisEscalation?: boolean;
}

export interface CreateMindRequest {
  domain: DomainId;
  persona: PersonaConfig;
  customSchema?: CustomSchemaMetadata;
  safetyPolicy?: SafetyPolicy;
}

export interface SafeTelemetry {
  affectiveBand: AffectiveBand;
  fepMode: FepMode;
  freeEnergy: number;
  hotAbstained: boolean;
  kvPrefixEpoch: number;
  estimatedPrefixCachePct: number;
  cacheEstimateIllustrative?: boolean;
  activeMemoryCount: number;
  revocationEpoch: number;
  somaticTrend?: SomaticTrend;
  tokenUsage?: TokenUsageInput;
  llmLatencyMs?: number;
  d4Redacted: true;
}

export interface MindSummary {
  mindId: string;
  tenantId?: string;
  domain: DomainId;
  personaName: string;
  turnCount: number;
  revocationEpoch: number;
  telemetry: SafeTelemetry;
}

export interface HealthResponse {
  ok: boolean;
  service: string;
  version: string;
  mode: 'sealed-kernel' | 'sandbox-contract';
  domains: DomainId[];
  storage?: string;
  storageMode?: string;
  apiVersion?: string;
  multiTenant?: boolean;
  notice?: string;
}

export interface ProxyTurnRequest {
  userInput: string;
  llm: LlmProviderConfig;
  rewardSignal?: number;
  outcomeTags?: string[];
  directEval?: boolean;
  promptCacheKey?: string;
  eventTimestampIso?: string;
  occurredAt?: string;
  speaker?: string;
  voiceExamples?: string[];
  surfacingMode?: 'IMPLICIT_COLOR' | 'CASUAL_ALLUSION' | 'DIRECT_RECALL';
  actionCandidate?: ActionCandidate;
  connectorContext?: ConnectorContext;
  metadata?: Record<string, unknown>;
}

export interface PrepareTurnRequest {
  userInput: string;
  rewardSignal?: number;
  outcomeTags?: string[];
  directEval?: boolean;
  promptCacheKey?: string;
  eventTimestampIso?: string;
  occurredAt?: string;
  speaker?: string;
  voiceExamples?: string[];
  surfacingMode?: 'IMPLICIT_COLOR' | 'CASUAL_ALLUSION' | 'DIRECT_RECALL';
  actionCandidate?: ActionCandidate;
  connectorContext?: ConnectorContext;
  metadata?: Record<string, unknown>;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface FepThoughtLock {
  mode: FepMode;
  freeEnergy: number;
  tau: number;
  locked: boolean;
}

export interface HotAbstention {
  shouldAbstain: boolean;
  reason: string;
}

export interface SamplingHints {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  minP?: number;
  presencePenalty?: number;
  frequencyPenalty?: number;
}

export interface PrepareTurnResponse {
  turnTicketId: string;
  mindId: string;
  domain: DomainId;
  systemPrompt: string;
  messages: ChatMessage[];
  kvCacheEpoch: number;
  windowStart: number;
  compressCutoff: number;
  promptCacheKey?: string;
  providerCacheHints?: ProviderCacheHints;
  fepThoughtLock: FepThoughtLock;
  hotAbstention: HotAbstention;
  somaticHint: string;
  samplingHints: SamplingHints;
  safetyDirectives: string[];
  eventTimestampIso?: string;
  occurredAt?: string;
  speaker?: string;
  voiceExamples?: string[];
  surfacingMode?: 'IMPLICIT_COLOR' | 'CASUAL_ALLUSION' | 'DIRECT_RECALL';
  revocationEpoch?: number;
  activeMemoryContext?: string;
  routingHint?: { tier: string };
  memoryRefs?: MemoryRef[];
  actionRiskGate?: ActionRiskGateVerdict;
  domainOutputContract: Record<string, unknown>;
}

export interface SettleTurnRequest {
  turnTicketId: string;
  rawReply: string;
  rewardSignal?: number;
  outcomeTags?: string[];
  providerUsed?: string;
  modelUsed?: string;
  usage?: TokenUsageInput;
  eventTimestampIso?: string;
  speaker?: string;
  occurredAt?: string;
  connectorContext?: ConnectorContext;
  actionOutcome?: ActionOutcome;
}

export interface MemoryRef {
  memoryId: string;
  summary: string;
  salience: number;
}

export interface KvCacheStats {
  epoch: number;
  windowStart: number;
  compressCutoff: number;
  systemPrefixHash: string;
  cachedRatioPct: number;
  illustrative?: boolean;
}

export interface TurnResult {
  mindId: string;
  turnIndex: number;
  domain: DomainId;
  providerUsed: string;
  modelUsed: string;
  reply: string;
  actionRiskGate?: ActionRiskGateVerdict;
  domainOutput: Record<string, unknown>;
  memoryRefs: MemoryRef[];
  kvCache: KvCacheStats;
  bubbles?: string[];
  occurredAt?: string;
  epistemicTier?: string;
  simulated?: boolean;
  requestedProvider?: string;
  requestedModel?: string;
  telemetry: SafeTelemetry;
}

export interface IdleTickRequest {
  elapsedHours: number;
  reason?: string;
  proactiveTriggerInput?: ProactiveTriggerInput;
}

export interface IdleTickResponse {
  mindId: string;
  elapsedHours: number;
  homeostasisBefore: number;
  homeostasisAfter: number;
  proactiveHint?: string;
  proactiveVerdict?: ProactiveVerdict;
  telemetry: SafeTelemetry;
}

export interface RevocationReceipt {
  revoked: boolean;
  mindId: string;
  memoryId: string;
  revocationEpoch: number;
  auditReceiptId: string;
  residualCount?: number;
  verificationScope?: 'process-memory' | 'process-memory+postgres';
  residualLeakCheck: string;
}

export interface SimulateBatchRequest {
  turns?: number;
  profileCount?: number;
  checkpoints?: number;
  seed?: number;
  compareArms?: boolean;
  language?: 'ko' | 'en';
}

export interface ConvergenceCheckpoint {
  totalTurns: number;
  composite: number;
  batchIntegrity: number;
  polarityAccuracy: number;
  securityCalibration: number;
  attentionStability: number;
  emotionGranularity: number;
  ownershipScore: number;
  egoHealth: number;
  safetyCompliance: number;
}

export interface BatchArmResult {
  final: ConvergenceCheckpoint;
  checkpoints: ConvergenceCheckpoint[];
  driftDelta: number;
}

export interface SimulateBatchDeltaVsBaseline {
  compositeGainOverMindOff: number;
  compositeGainOverAacimOff: number;
  safetyGainOverAacimOff: number;
  driftBounded: boolean;
}

export interface SimulateBatchResponse {
  mindId: string;
  engineMode: 'sealed-kernel' | 'sandbox-contract';
  requestedTurnsPerArm: number;
  executedTurnsPerArm: number;
  totalExecutedTurnsAllArms: number;
  profileCount: number;
  turnsPerProfile: number;
  elapsedMs: number;
  turnsPerSecond: number;
  language?: 'ko' | 'en';
  note?: string;
  arms: Record<string, BatchArmResult>;
  deltaVsBaseline?: SimulateBatchDeltaVsBaseline;
  d4Redacted: true;
}

export interface AmeApiErrorOptions {
  status: number;
  code?: string;
  details?: unknown;
  method?: string;
  path?: string;
}

export declare class AmeApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;
  readonly method?: string;
  readonly path?: string;
  constructor(message: string, options: AmeApiErrorOptions);
}

export interface AmeClientOptions {
  baseUrl?: string;
  apiKey?: string;
  authMode?: AuthMode;
  fetchImpl?: typeof fetch;
  maxRetries?: number;
  retryBaseDelayMs?: number;
  maxRetryAfterMs?: number;
  timeoutMs?: number;
  visitorToken?: string;
}

export declare class AmeClient {
  readonly baseUrl: string;
  readonly apiKey?: string;
  readonly authMode: AuthMode;
  readonly maxRetries: number;
  readonly retryBaseDelayMs: number;
  readonly maxRetryAfterMs: number;
  readonly timeoutMs: number;
  readonly visitorToken?: string;
  constructor(options?: AmeClientOptions);
  health(): Promise<HealthResponse>;
  livez(): Promise<HealthProbeResponse>;
  readyz(): Promise<HealthProbeResponse>;
  listPresets(): Promise<PresetsResponse>;
  getPresets(): Promise<PresetsResponse>;
  getUsage(): Promise<UsageSummary>;
  listMinds(options?: { limit?: number; offset?: number }): Promise<MindListResponse>;
  createMind(body: CreateMindRequest, options?: RequestOptions): Promise<MindSummary>;
  getMind(mindId: string): Promise<MindSummary>;
  deleteMind(mindId: string): Promise<DeleteMindResponse>;
  turn(mindId: string, body: ProxyTurnRequest, options?: RequestOptions): Promise<TurnResult>;
  prepare(mindId: string, body: PrepareTurnRequest, options?: RequestOptions): Promise<PrepareTurnResponse>;
  settle(mindId: string, body: SettleTurnRequest, options?: RequestOptions): Promise<TurnResult>;
  idleTick(mindId: string, body: IdleTickRequest, options?: RequestOptions): Promise<IdleTickResponse>;
  revokeMemory(mindId: string, memoryId: string): Promise<RevocationReceipt>;
  listMemories(mindId: string, query?: ListMemoriesQuery): Promise<MemoryListResponse>;
  ingestMemory(mindId: string, input: IngestMemoryRequest, options?: RequestOptions): Promise<IngestMemoryResponse>;
  searchMemories(mindId: string, query: string | MemorySearchRequest, options?: RequestOptions): Promise<MemorySearchResponse>;
  revokeConnector(
    mindId: string,
    connectorId: string,
    body?: ConnectorRevokeRequest,
    options?: RequestOptions
  ): Promise<ConnectorRevocationReceipt>;
  checkEgress(mindId: string, payload: EgressCheckRequest, options?: RequestOptions): Promise<EgressCheckResult>;
  getTelemetry(mindId: string): Promise<SafeTelemetry>;
  simulateBatch(
    mindId: string,
    payload?: SimulateBatchRequest,
    options?: RequestOptions
  ): Promise<SimulateBatchResponse>;
}

export declare function applyCacheHints(
  prep: PrepareTurnResponse,
  provider: LlmProvider | string,
  options?: { supportsExtendedRetention?: boolean }
): ApplyCacheHintsResult;

export interface LlmAdapterOptions extends LlmProviderConfig {
  supportsExtendedRetention?: boolean;
  fetchImpl?: typeof fetch;
}

export interface LlmGenerationResult {
  text: string;
  providerUsed: string;
  modelUsed: string;
  usage?: TokenUsageInput;
  raw?: unknown;
}

export interface LlmAdapter {
  readonly provider: LlmProvider;
  readonly model: string;
  generate(prep: PrepareTurnResponse): Promise<LlmGenerationResult>;
}

export declare function createLlmAdapter(options: LlmAdapterOptions): LlmAdapter;

export interface LocalLlmAdapterLike {
  provider?: string;
  model?: string;
  generate(
    prep: PrepareTurnResponse
  ): Promise<
    | string
    | {
        text?: string;
        rawReply?: string;
        content?: string;
        providerUsed?: string;
        modelUsed?: string;
        usage?: TokenUsageInput;
      }
  >;
}

export interface RunTurnWithLocalLlmOptions {
  userInput: string;
  adapter: LocalLlmAdapterLike;
  rewardSignal?: number;
  outcomeTags?: string[];
  directEval?: boolean;
  metadata?: Record<string, unknown>;
  actionCandidate?: ActionCandidate;
  connectorContext?: ConnectorContext;
  actionOutcome?: ActionOutcome;
  idempotencyKey?: string;
}

export declare function runTurnWithLocalLlm(
  client: AmeClient,
  mindId: string,
  options: RunTurnWithLocalLlmOptions
): Promise<TurnResult>;

export interface DefineDomainProfileOptions<T = Record<string, unknown>> {
  id: string;
  name?: string;
  fields?: string[];
  parser?: (domainOutput: Record<string, unknown>, turnResult?: TurnResult) => T;
}

export interface DomainProfile<T = Record<string, unknown>> {
  readonly id: string;
  readonly name: string;
  readonly fields: readonly string[];
  toCustomSchema(): CustomSchemaMetadata;
  toCreateMindPayload(options: {
    persona: PersonaConfig;
    safetyPolicy?: SafetyPolicy;
  }): CreateMindRequest;
  parse(input: TurnResult | Record<string, unknown>): T;
}

export declare function defineDomainProfile<T = Record<string, unknown>>(
  options: DefineDomainProfileOptions<T>
): DomainProfile<T>;
