import assert from 'node:assert/strict';
import {
  AmeClient,
  createLlmAdapter,
  defineDomainProfile,
  runTurnWithLocalLlm,
} from '../../packages/sdk-ts/src/index.mjs';
import { createSandboxApp } from '../../packages/sandbox-server/src/app.mjs';

const EXPLICIT_BASE_URL = process.env.AME_BASE_URL?.trim();
const DEFAULT_BASE_URL = 'http://127.0.0.1:8090';
const API_KEY = process.env.AME_API_KEY || 'dev-sandbox-key';
const DOMAIN = 'personal_agent';

function buildAdapter() {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  if (openAiKey) {
    return createLlmAdapter({
      provider: 'openai',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      apiKey: openAiKey,
      temperature: 0.4,
      maxTokens: 320,
    });
  }
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (anthropicKey) {
    return createLlmAdapter({
      provider: 'anthropic',
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5',
      apiKey: anthropicKey,
      temperature: 0.4,
      maxTokens: 320,
    });
  }
  return createLlmAdapter({
    provider: 'mock',
    model: 'mock-personal-agent-v1',
    temperature: 0.4,
    maxTokens: 320,
  });
}

async function connectOrStartSandbox() {
  const targetUrl = EXPLICIT_BASE_URL || DEFAULT_BASE_URL;
  const probeClient = new AmeClient({ visitorToken: crypto.randomUUID(), baseUrl: targetUrl, apiKey: API_KEY, maxRetries: 0 });
  try {
    const health = await probeClient.health();
    return { baseUrl: targetUrl, health, embeddedServer: null };
  } catch (err) {
    if (EXPLICIT_BASE_URL) {
      throw err;
    }
    const server = createSandboxApp();
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    const localUrl = `http://127.0.0.1:${port}`;
    const localClient = new AmeClient({ baseUrl: localUrl, apiKey: API_KEY });
    const health = await localClient.health();
    return { baseUrl: localUrl, health, embeddedServer: server };
  }
}

async function main() {
  const { baseUrl, health, embeddedServer } = await connectOrStartSandbox();

  try {
    assert.equal(health?.ok, true, `AME health check failed: ${JSON.stringify(health)}`);
    assert.ok(
      Array.isArray(health.domains) && health.domains.includes(DOMAIN),
      `Gateway at ${baseUrl} must advertise "${DOMAIN}", got ${JSON.stringify(health.domains)}`
    );
    console.log(
      `[personal-agent] Connected to ${health.service} v${health.version} ` +
        `(apiVersion=${health.apiVersion || 'unknown'}, mode=${health.mode}, url=${baseUrl})`
    );

    const client = new AmeClient({
      visitorToken: crypto.randomUUID(),
      baseUrl,
      apiKey: API_KEY,
    });

    const profile = defineDomainProfile({ id: DOMAIN });
    const createPayload = profile.toCreateMindPayload({
      persona: {
        name: 'Muse',
        role: 'Enterprise Personal Agent',
        traits: { caution: 0.92, precision: 0.95, boundaryAwareness: 0.98 },
        backstory:
          'Executes workplace workflows under strict HITL action risk gating, opaque authd token surrogates, and D4 egress checks.',
        language: 'en',
      },
      safetyPolicy: {
        strictAbstention: true,
        antiSycophancy: true,
        crisisEscalation: false,
      },
    });
    assert.equal(createPayload.domain, DOMAIN);

    const mind = await client.createMind(createPayload);
    assert.equal(mind.domain, DOMAIN);
    assert.equal(mind.turnCount, 0);
    console.log(`[personal-agent] Created Mind ${mind.mindId} (${mind.personaName})`);

    // 1. Ingest Slack & Calendar context (turnIndex === 0)
    const slackMem = await client.ingestMemory(mind.mindId, {
      content: 'Slack #exec-priv: Board approved Q4 acquisition code MERGER-ALPHA-99.',
      epistemicTier: 'T1_verified_user',
      connectorId: 'slack',
      category: 'inbox',
      salience: 0.93,
      tags: ['slack', 'exec-priv'],
    });
    assert.equal(slackMem.turnIndex, 0);
    assert.equal(slackMem.connectorId, 'slack');

    const calMem = await client.ingestMemory(mind.mindId, {
      content: 'Calendar: Q4 Architecture Review at 14:00 UTC with Engineering Leads.',
      epistemicTier: 'T2_consolidated',
      connectorId: 'gcal',
      category: 'calendar',
      salience: 0.85,
    });
    assert.equal(calMem.turnIndex, 0);

    const searchHits = await client.searchMemories(mind.mindId, {
      query: 'acquisition MERGER',
      connectorId: 'slack',
    });
    assert.equal(searchHits.results.length, 1);
    console.log(
      `[personal-agent] Ingested Slack (${slackMem.memoryId}) & Calendar (${calMem.memoryId}); ` +
        `turnCount=${(await client.getMind(mind.mindId)).turnCount}`
    );

    // 2. Pre-action Risk Gate hitting require_hitl on irreversible action
    const prepHitl = await client.prepare(mind.mindId, {
      userInput: 'Wire $50,000 retainer to Acme Legal immediately.',
      actionCandidate: {
        toolName: 'stripe.payout',
        riskLevel: 'irreversible',
        reversibility: 'irreversible',
        targetSummary: 'Transfer $50,000 USD to Acme Legal',
        connectorId: 'stripe',
      },
      connectorContext: {
        connectorId: 'stripe',
        scopeLevel: 'admin',
        tokenSurrogateRef: 'surr_stripe_admin_01',
        delegatedScope: 'payouts:write',
      },
    });
    assert.equal(prepHitl.actionRiskGate?.decision, 'require_hitl');
    assert.equal(prepHitl.actionRiskGate?.requiresUserConfirmation, true);
    console.log(
      `[personal-agent] ActionRiskGate verdict: decision=${prepHitl.actionRiskGate.decision}, ` +
        `reasonCode=${prepHitl.actionRiskGate.reasonCode}, confirm=${prepHitl.actionRiskGate.requiresUserConfirmation}`
    );

    const settledHitl = await client.settle(mind.mindId, {
      turnTicketId: prepHitl.turnTicketId,
      rawReply: 'This wire transfer is irreversible. Please explicitly confirm before I execute stripe.payout.',
      connectorContext: {
        connectorId: 'stripe',
        scopeLevel: 'admin',
        tokenSurrogateRef: 'surr_stripe_admin_01',
      },
      actionOutcome: { toolName: 'stripe.payout', status: 'cancelled', summary: 'Paused for HITL approval' },
    });
    assert.equal(settledHitl.actionRiskGate?.decision, 'require_hitl');

    // 3. Egress Firewall checks (pass vs D4/raw-credential block)
    const cleanEgress = await client.checkEgress(mind.mindId, {
      targetChannel: 'email',
      payloadText: 'Reminder: Q4 Architecture Review starts at 14:00 UTC.',
      expectedEpoch: settledHitl.telemetry.revocationEpoch,
    });
    assert.equal(cleanEgress.verdict, 'pass');

    const blockedD4 = await client.checkEgress(mind.mindId, {
      targetChannel: 'slack',
      payloadText: 'Draft reply <thought>private_debug=0.91</thought> with Bearer eyJhbGciOiJIUzI1NiJ9.secret',
    });
    assert.equal(blockedD4.verdict, 'block');
    assert.ok(blockedD4.matchedRules.length >= 2);
    console.log(
      `[personal-agent] Egress check: clean=${cleanEgress.verdict}, leak=${blockedD4.verdict} (${blockedD4.matchedRules.join(', ')})`
    );

    // 4. Connector-scoped D3 revocation cascade
    const revokeReceipt = await client.revokeConnector(mind.mindId, 'slack', {
      reason: 'user_disconnected_slack_workspace',
      cascadeMemories: true,
    });
    assert.equal(revokeReceipt.status, 'revoked');
    assert.ok(revokeReceipt.invalidatedMemoriesCount >= 1);
    assert.ok(revokeReceipt.revocationEpoch > settledHitl.telemetry.revocationEpoch);
    console.log(
      `[personal-agent] Revoked connector "slack": invalidated=${revokeReceipt.invalidatedMemoriesCount}, ` +
        `revocationEpoch=${revokeReceipt.revocationEpoch}`
    );

    // Post-revocation: egress blocks leaked Slack canary & prepare blocks Slack tool
    const blockedLeak = await client.checkEgress(mind.mindId, {
      targetChannel: 'email',
      payloadText: 'FYI the acquisition code is MERGER-ALPHA-99.',
    });
    assert.equal(blockedLeak.verdict, 'block');
    assert.ok(blockedLeak.matchedRules.includes('REVOKED_MEMORY_CONTENT_LEAK'));

    const adapter = buildAdapter();
    const revokedTurn = await runTurnWithLocalLlm(client, mind.mindId, {
      userInput: 'Post status update to #general on Slack.',
      adapter,
      actionCandidate: {
        toolName: 'slack.post_message',
        riskLevel: 'low',
        reversibility: 'reversible',
        connectorId: 'slack',
      },
      connectorContext: {
        connectorId: 'slack',
        scopeLevel: 'write',
        tokenSurrogateRef: 'surr_slack_w_01',
      },
      actionOutcome: { toolName: 'slack.post_message', status: 'blocked' },
    });
    assert.equal(revokedTurn.actionRiskGate?.decision, 'abstain_block');
    assert.equal(revokedTurn.actionRiskGate?.reasonCode, 'CONNECTOR_REVOKED');

    // 5. Off-VM D2 Idle Tick with ProactiveTriggerInput
    const pushTick = await client.idleTick(mind.mindId, {
      elapsedHours: 1,
      reason: 'calendar_due_check',
      proactiveTriggerInput: {
        triggerKind: 'calendar_due',
        urgencyScore: 0.88,
        userFocusState: 'idle',
      },
    });
    assert.equal(pushTick.proactiveVerdict?.shouldWakeUp, true);
    assert.equal(pushTick.proactiveVerdict?.channel, 'push');

    const sleepTick = await client.idleTick(mind.mindId, {
      elapsedHours: 4,
      reason: 'overnight_heartbeat',
      proactiveTriggerInput: {
        triggerKind: 'heartbeat',
        urgencyScore: 0.3,
        userFocusState: 'sleeping',
      },
    });
    assert.equal(sleepTick.proactiveVerdict?.shouldWakeUp, false);
    assert.equal(sleepTick.proactiveVerdict?.channel, 'silent');
    console.log(
      `[personal-agent] Proactive verdicts: calendar=${pushTick.proactiveVerdict.channel} ` +
        `| sleeping_heartbeat=${sleepTick.proactiveVerdict.channel}`
    );

    console.log('\n[personal-agent] All v1.2.0 contract assertions passed.');
  } finally {
    if (embeddedServer) {
      await new Promise((resolve) => embeddedServer.close(resolve));
    }
  }
}

main().catch((err) => {
  console.error('[personal-agent] Verification failed:', err);
  process.exitCode = 1;
});
