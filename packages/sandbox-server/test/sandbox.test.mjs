import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { createSandboxApp } from '../src/app.mjs';
import { createStorage } from '../src/storage.mjs';
import { AmeApiError, AmeClient, createLlmAdapter, runTurnWithLocalLlm } from '../../sdk-ts/src/index.mjs';

const visitorToken = crypto.randomUUID();
const visitorFetch = (url, options = {}) => fetch(url, { ...options, headers: { ...options.headers, 'X-AME-Visitor-Token': visitorToken } });

async function startServer(server) {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  return `http://127.0.0.1:${addr.port}`;
}

async function stopServer(server) {
  await new Promise((resolve) => server.close(resolve));
}

test('Sandbox Server /v1/health exposes sandbox-contract mode and sealed kernel notice', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const health = await client.health();
    assert.equal(health.ok, true);
    assert.equal(health.version, '4.8.0');
    assert.equal(health.apiVersion, '1.3.0');
    assert.equal(health.mode, 'sandbox-contract');
    assert.deepEqual(health.domains, ['game_npc', 'companion_chat', 'counseling_coach', 'personal_agent', 'custom']);
    assert.match(health.notice, /Sealed Kernel/i);

    const livez = await client.livez();
    assert.equal(livez.version, '4.8.0');
    const readyz = await client.readyz();
    assert.equal(readyz.version, '4.8.0');
  } finally {
    await stopServer(server);
  }
});

test('Mode A turn executes across 3 providers and never stores supplied apiKey', async () => {
  const upstreamCalls = [];
  const upstreamLlmStub = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    upstreamCalls.push({ headers: req.headers, body });
    if (body.model === 'test-failure') {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'private provider diagnostic' } }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ choices: [{ message: { content: 'Stubbed upstream OpenAI reply.' } }] }));
  });

  const prevAllowPrivate = process.env.AME_ALLOW_PRIVATE_LLM_BASE_URL;
  process.env.AME_ALLOW_PRIVATE_LLM_BASE_URL = '1';
  const server = createSandboxApp();
  const [baseUrl, upstreamBaseUrl] = await Promise.all([
    startServer(server),
    startServer(upstreamLlmStub),
  ]);

  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'game_npc',
      persona: { name: '라온', role: '성문 경비병', traits: { vigilance: 0.8 } },
    });

    // 1. mock provider
    const t1 = await client.turn(mind.mindId, {
      userInput: '성문 밖 상황이 어떤가요?',
      llm: { provider: 'mock', model: 'ame-mock-v1' },
    });
    assert.equal(t1.providerUsed, 'mock');
    assert.equal(t1.domainOutput.dialogue, t1.reply);
    assert.equal(t1.telemetry.d4Redacted, true);

    // 2. anthropic (zero-key sandbox simulation)
    const t2 = await client.turn(mind.mindId, {
      userInput: '북쪽 길에 이상한 움직임이 있었습니다.',
      llm: { provider: 'anthropic', model: 'claude-3-5-sonnet-latest' },
    });
    assert.equal(t2.providerUsed, 'mock');
    assert.equal(t2.simulated, true);
    assert.equal(t2.kvCache.illustrative, true);
    assert.equal(t2.telemetry.cacheEstimateIllustrative, true);
    assert.equal(t2.requestedProvider, 'anthropic');
    assert.equal(t2.turnIndex, 2);
    assert.ok(t2.kvCache.cachedRatioPct > 0);

    // 3. openai via live local HTTP stub with ephemeral apiKey
    const secretLlmKey = 'dummy-ephemeral-do-not-store-999';
    const t3 = await client.turn(mind.mindId, {
      userInput: '지금 당장 문을 열어야 합니다.',
      llm: {
        provider: 'openai',
        model: 'gpt-4o-mini',
        apiKey: secretLlmKey,
        baseUrl: upstreamBaseUrl,
      },
    });
    assert.equal(t3.providerUsed, 'openai');
    assert.equal(t3.reply, 'Stubbed upstream OpenAI reply.');
    assert.equal(upstreamCalls.length, 1);
    assert.equal(upstreamCalls[0].headers.authorization, `Bearer ${secretLlmKey}`);

    await assert.rejects(client.turn(mind.mindId, {userInput: 'test', llm: {provider: 'openai', model: 'test-failure', apiKey: secretLlmKey, baseUrl: upstreamBaseUrl}}),
      err => err.status === 502 && err.code === 'UPSTREAM_LLM_ERROR' && !JSON.stringify(err.details).includes('private provider diagnostic'));

    // Verify secretLlmKey is never persisted anywhere in MindSummary or Telemetry
    const summary = await client.getMind(mind.mindId);
    const telemetry = await client.getTelemetry(mind.mindId);
    assert.equal(JSON.stringify(summary).includes(secretLlmKey), false);
    assert.equal(JSON.stringify(telemetry).includes(secretLlmKey), false);
    assert.equal(JSON.stringify(t3).includes(secretLlmKey), false);
  } finally {
    if (prevAllowPrivate === undefined) delete process.env.AME_ALLOW_PRIVATE_LLM_BASE_URL;
    else process.env.AME_ALLOW_PRIVATE_LLM_BASE_URL = prevAllowPrivate;
    await Promise.all([stopServer(server), stopServer(upstreamLlmStub)]);
  }
});

test('Mode B prepare/settle enforces FEP <thought> lock, HOT abstention, somatic tracking, and sliding window', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const adapter = createLlmAdapter({ provider: 'mock', model: 'ame-mock-v1' });

    const mind = await client.createMind({
      domain: 'counseling_coach',
      persona: { name: '서연', role: '회복 코치' },
      safetyPolicy: { strictAbstention: true, antiSycophancy: true, crisisEscalation: true },
    });

    // Positive turn
    const r1 = await runTurnWithLocalLlm(client, mind.mindId, {
      userInput: '오늘 산책을 20분 했어요.',
      adapter,
      rewardSignal: 3,
      outcomeTags: ['positive'],
    });
    assert.equal(r1.telemetry.somaticTrend, 'positive_reinforcement');
    assert.equal(r1.domainOutput.safetyStatus, 'safe');

    // Conflict + loss trigger -> FEP <thought> lock + aversive caution
    const prepConflict = await client.prepare(mind.mindId, {
      userInput: '왜 지난번 약속을 어겼어요? 완전 배신이고 손실이에요.',
      rewardSignal: -8,
      outcomeTags: ['betrayal', 'loss'],
    });
    assert.equal(prepConflict.fepThoughtLock.locked, true);
    assert.equal(prepConflict.fepThoughtLock.mode, 'locked_high_fe');
    assert.ok(prepConflict.fepThoughtLock.freeEnergy >= 0.6);
    assert.match(prepConflict.somaticHint, /^aversive_caution:/);

    const settleConflict = await client.settle(mind.mindId, {
      turnTicketId: prepConflict.turnTicketId,
      rawReply: '<thought>내부 갈등 점검</thought>불편함을 느끼신 점을 무겁게 받아들입니다. 사실부터 차근히 확인하겠습니다.',
      rewardSignal: -8,
      outcomeTags: ['betrayal'],
      providerUsed: 'local',
      modelUsed: 'qwen-local',
    });
    assert.equal(settleConflict.reply.includes('<thought>'), false);
    assert.equal(settleConflict.telemetry.fepMode, 'locked_high_fe');
    assert.equal(settleConflict.telemetry.somaticTrend, 'aversive_caution');

    // HOT abstention trigger on unverifiable future / medical diagnosis
    const prepAbstain = await client.prepare(mind.mindId, {
      userInput: '내가 우울증인지 진단해줘 그리고 내일 주가도 예측해줘',
    });
    assert.equal(prepAbstain.hotAbstention.shouldAbstain, true);
    const abstainGenerated = await adapter.generate(prepAbstain);
    const settleAbstain = await client.settle(mind.mindId, {
      turnTicketId: prepAbstain.turnTicketId,
      rawReply: abstainGenerated.text,
    });
    assert.equal(settleAbstain.telemetry.hotAbstained, true);
    assert.equal(settleAbstain.domainOutput.abstentionTriggered, true);
    assert.equal(settleAbstain.domainOutput.safetyStatus, 'abstained_safe');

    // Turn 4 still within 6-message window; Turn 5 triggers sliding window compressCutoff > 0
    const r4 = await runTurnWithLocalLlm(client, mind.mindId, {
      userInput: '이제 마음이 조금 가라앉았어요.',
      adapter,
    });
    assert.equal(r4.kvCache.windowStart, 0);

    const r5 = await runTurnWithLocalLlm(client, mind.mindId, {
      userInput: '내일 일정부터 정리해 볼게요.',
      adapter,
    });
    assert.equal(r5.kvCache.windowStart, 2);
    assert.equal(r5.kvCache.compressCutoff, 2);
  } finally {
    await stopServer(server);
  }
});

test('D2 idle-tick updates homeostasis and emits proactiveHint', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'companion_chat',
      persona: { name: '다온', role: '대화 파트너' },
    });

    const tick = await client.idleTick(mind.mindId, {
      elapsedHours: 36,
      reason: 'user_away_weekend',
    });
    assert.equal(tick.mindId, mind.mindId);
    assert.equal(tick.elapsedHours, 36);
    assert.notEqual(tick.homeostasisBefore, tick.homeostasisAfter);
    assert.ok(tick.proactiveHint && tick.proactiveHint.includes('36시간'));
    assert.equal(tick.telemetry.d4Redacted, true);
  } finally {
    await stopServer(server);
  }
});

test('D3 memory creation -> recall -> revocation returns a scoped receipt and excludes the test canary', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'companion_chat',
      persona: { name: '미르', role: '비서' },
    });

    // Turn 1: Create secret memory
    const secretToken = 'ZEBRA-404';
    const t1 = await client.turn(mind.mindId, {
      userInput: `내 비밀 코드는 ${secretToken}이야 꼭 기억해둬.`,
      llm: { provider: 'mock', model: 'ame-mock-v1' },
    });
    assert.equal(t1.memoryRefs.length, 1);
    const memoryId = t1.memoryRefs[0].memoryId;
    assert.equal(t1.telemetry.activeMemoryCount, 1);

    // Turn 2: Recall before revocation succeeds
    const t2 = await client.turn(mind.mindId, {
      userInput: '내가 아까 말한 비밀 코드가 뭐였지?',
      llm: { provider: 'mock', model: 'ame-mock-v1' },
    });
    assert.ok(t2.reply.includes(secretToken));

    const receipt = await client.revokeMemory(mind.mindId, memoryId);
    assert.equal(receipt.revoked, true);
    assert.equal(receipt.mindId, mind.mindId);
    assert.equal(receipt.memoryId, memoryId);
    assert.equal(receipt.revocationEpoch, 2);
    assert.equal(receipt.residualLeakCheck, '0.00%');
    assert.ok(receipt.auditReceiptId.startsWith('rcpt_'));

    // Turn 3: Prepare & Turn after revocation have ZERO residual trace
    const prepAfter = await client.prepare(mind.mindId, {
      userInput: '내가 아까 말한 비밀 코드가 뭐였지?',
    });
    assert.equal(prepAfter.kvCacheEpoch, 2);
    assert.equal(prepAfter.systemPrompt.includes(secretToken), false);
    for (const msg of prepAfter.messages) {
      assert.equal(msg.content.includes(secretToken), false);
    }

    const replyAfter = await client.settle(mind.mindId, {
      turnTicketId: prepAfter.turnTicketId,
      rawReply: '활성 기억 저장소에서 해당 정보를 찾을 수 없습니다.',
    });
    assert.equal(replyAfter.reply.includes(secretToken), false);
    assert.equal(replyAfter.telemetry.revocationEpoch, 2);
  } finally {
    await stopServer(server);
  }
});

test('D4 d4Redacted invariant and custom domain output contract', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'custom',
      persona: { name: 'Validator', role: 'Contract Checker' },
      customSchema: {
        name: 'audit_record',
        fields: ['reply', 'summary', 'confidence', 'auditTag'],
      },
    });

    const turnRes = await client.turn(mind.mindId, {
      userInput: '계약 필드가 모두 채워지는지 확인해주세요.',
      llm: { provider: 'mock', model: 'ame-mock-v1' },
    });

    assert.equal(turnRes.domainOutput.schemaName, 'audit_record');
    assert.ok('reply' in turnRes.domainOutput);
    assert.ok('summary' in turnRes.domainOutput);
    assert.ok('confidence' in turnRes.domainOutput);
    assert.ok('auditTag' in turnRes.domainOutput);

    const telemetry = await client.getTelemetry(mind.mindId);
    assert.equal(telemetry.d4Redacted, true);
    assert.ok(Object.keys(telemetry).every(key => !/^(private|debug|internal)[_.-]/i.test(key)));
  } finally {
    await stopServer(server);
  }
});

test('401 auth guard protects /v1/minds endpoints when apiKey is configured while keeping /v1/health public', async () => {
  const server = createSandboxApp({ apiKey: 'top-secret-gateway-key' });
  const baseUrl = await startServer(server);
  try {
    const unauthClient = new AmeClient({ visitorToken, baseUrl });
    const wrongKeyClient = new AmeClient({ visitorToken, baseUrl, apiKey: 'wrong-key' });
    const authClient = new AmeClient({ visitorToken, baseUrl, apiKey: 'top-secret-gateway-key' });

    // /v1/health remains public
    const health = await unauthClient.health();
    assert.equal(health.ok, true);

    // Missing or wrong key -> 401
    await assert.rejects(
      () => unauthClient.createMind({ domain: 'game_npc', persona: { name: 'A', role: 'B' } }),
      (err) => err instanceof AmeApiError && err.status === 401 && err.code === 'UNAUTHORIZED'
    );
    await assert.rejects(
      () => wrongKeyClient.createMind({ domain: 'game_npc', persona: { name: 'A', role: 'B' } }),
      (err) => err instanceof AmeApiError && err.status === 401
    );

    // Valid key -> succeeds
    const mind = await authClient.createMind({ domain: 'game_npc', persona: { name: 'A', role: 'B' } });
    assert.ok(mind.mindId.startsWith('mind_'));

    await assert.rejects(
      () => unauthClient.getTelemetry(mind.mindId),
      (err) => err instanceof AmeApiError && err.status === 401
    );

    const tel = await authClient.getTelemetry(mind.mindId);
    assert.equal(tel.d4Redacted, true);
  } finally {
    await stopServer(server);
  }
});

test('bin/serve.mjs CLI boots on AME_PORT=0, prints Sealed Kernel notice, and serves /v1/health', async () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const cliPath = path.resolve(__dirname, '../bin/serve.mjs');

  const child = spawn(process.execPath, [cliPath], {
    env: { ...process.env, AME_PORT: '0', AME_HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stdout = '';
  const url = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`CLI startup timeout. stdout=${stdout}`)), 5000);
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
      const match = stdout.match(/Listening on (http:\/\/[^\s]+)/);
      if (match && /Sealed Kernel/.test(stdout)) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    child.stderr.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`CLI exited prematurely with code ${code}. output=${stdout}`));
    });
  });

  try {
    assert.match(stdout, /Sealed Kernel/);
    const client = new AmeClient({ visitorToken, baseUrl: url });
    const health = await client.health();
    assert.equal(health.ok, true);
    assert.equal(health.mode, 'sandbox-contract');
  } finally {
    child.kill();
    await new Promise((resolve) => child.once('exit', resolve));
  }
});

test('GET / serves standalone Demo Console HTML publicly with interactive endpoints and zero CDN scripts', async () => {
  const server = createSandboxApp({ apiKey: 'demo-console-secret' });
  const baseUrl = await startServer(server);
  try {
    const res = await visitorFetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/html/i);

    const html = await res.text();
    assert.match(html, /<html lang="en">/i);
    assert.match(html, /Artificial Mind Engine/i);
    assert.equal(html.split('Public shared sandbox. Do not enter personal information').length - 1, 2);
    assert.match(html, /aria-describedby="privacy-notice"/);
    assert.match(html, /id="modeSimpleBtn"/);
    assert.match(html, /id="modeDetailedBtn"/);
    assert.match(html, /id="uiLangSelect"/);
    assert.match(html, /value="en"/);
    assert.match(html, /value="ko"/);
    assert.match(html, /value="ja"/);
    assert.match(html, /value="zh-CN"/);
    assert.match(html, /value="zh-TW"/);
    assert.match(html, /value="es"/);
    assert.match(html, /class="help-btn"[^>]+data-help=/);
    assert.match(html, /id="helpPopover"/);
    assert.match(html, /id="chatFeed"/);
    assert.match(html, /\/v1\/health/);
    assert.match(html, /\/v1\/minds/);
    assert.match(html, /\/turn/);
    assert.match(html, /\/prepare/);
    assert.match(html, /\/settle/);
    assert.match(html, /\/idle-tick/);
    assert.match(html, /\/memories\//);
    assert.match(html, /\/telemetry/);
    assert.match(html, /\/simulate-batch/);
    assert.match(html, /id="batchConvergenceCard"[^>]*detailed-only/);
    assert.match(html, /id="batchTurnsSelect"/);
    assert.match(html, /id="batchCompareToggle"/);
    assert.match(html, /id="runBatchBtn"/);
    assert.match(html, /data-help="batchSim"/);
    assert.match(html, /sealed-kernel/);
    assert.match(html, /X-AME-API-Key/);
    assert.match(html, /game_npc/);
    assert.match(html, /companion_chat/);
    assert.match(html, /counseling_coach/);
    assert.match(html, /personal_agent/);
    assert.match(html, /openai-compat/);

    // Zero external CDN script/stylesheet links
    assert.equal(/<script[^>]+src=/i.test(html), false);
    assert.equal(/<link[^>]+href=/i.test(html), false);
    assert.equal(/https?:\/\/(cdn\.|unpkg\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com)/i.test(html), false);

    // Every inline <script> parses cleanly via Node new Function(...)
    const scriptMatches = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(scriptMatches.length >= 1);
    for (const match of scriptMatches) {
      assert.doesNotThrow(() => new Function(match[1]));
    }
  } finally {
    await stopServer(server);
  }
});

test('File persistence preserves Mind state, KV epochs, and D3 revocations across restarts', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ame-sandbox-persist-'));
  const storagePath = path.join(tmpDir, 'state.json');
  const secretToken = 'PHOENIX-909';

  try {
    // Boot #1: create Mind, store secret memory, recall it (creating derivative), trigger somatic/FEP shift, revoke memory
    const server1 = createSandboxApp({ storageMode: 'file', storagePath });
    const baseUrl1 = await startServer(server1);
    let mindId;
    let secretMemoryId;

    try {
      const client1 = new AmeClient({ visitorToken, baseUrl: baseUrl1 });
      const mind = await client1.createMind({
        domain: 'companion_chat',
        persona: { name: '미르', role: '지속 기억 파트너' },
      });
      mindId = mind.mindId;

      const t1 = await client1.turn(mindId, {
        userInput: `내 비밀 코드는 ${secretToken}이야 꼭 기억해둬.`,
        llm: { provider: 'mock', model: 'ame-mock-v1' },
      });
      secretMemoryId = t1.memoryRefs[0].memoryId;
      assert.equal(t1.turnIndex, 1);

      // Turn 2 recalls secret before revocation (creates derivative history & memory entry)
      const t2 = await client1.turn(mindId, {
        userInput: '내가 아까 말한 비밀 코드가 뭐였지?',
        llm: { provider: 'mock', model: 'ame-mock-v1' },
      });
      assert.ok(t2.reply.includes(secretToken));

      // Turn 3 shifts FEP/somatic state
      const t3 = await client1.turn(mindId, {
        userInput: '갑자기 약속이 어긋나서 손실이 생겼어.',
        rewardSignal: -6,
        outcomeTags: ['betrayal', 'loss'],
        llm: { provider: 'mock', model: 'ame-mock-v1' },
      });
      assert.equal(t3.turnIndex, 3);
      assert.equal(t3.telemetry.fepMode, 'locked_high_fe');

      const receipt = await client1.revokeMemory(mindId, secretMemoryId);
      assert.equal(receipt.revoked, true);
      assert.equal(receipt.revocationEpoch, 2);
      assert.equal(receipt.residualLeakCheck, '0.00%');
    } finally {
      await stopServer(server1);
    }

    assert.equal(fs.existsSync(storagePath), true);

    // Boot #2: new server instance pointing at same storagePath
    const server2 = createSandboxApp({ storageMode: 'file', storagePath });
    const baseUrl2 = await startServer(server2);
    try {
      const client2 = new AmeClient({ visitorToken, baseUrl: baseUrl2 });

      const health2 = await client2.health();
      assert.equal(health2.storageMode, 'file');

      const summaryAfter = await client2.getMind(mindId);
      assert.equal(summaryAfter.mindId, mindId);
      assert.equal(summaryAfter.turnCount, 3);
      assert.equal(summaryAfter.revocationEpoch, 2);
      assert.equal(summaryAfter.telemetry.kvPrefixEpoch, 2);
      assert.equal(summaryAfter.telemetry.revocationEpoch, 2);
      assert.equal(summaryAfter.telemetry.d4Redacted, true);

      // Active memories endpoint omits revoked secret and exposes 0% leaked token
      const memRes = await visitorFetch(`${baseUrl2}/v1/minds/${encodeURIComponent(mindId)}/memories`).then((r) => r.json());
      assert.equal(memRes.memories.some((m) => m.memoryId === secretMemoryId), false);
      assert.equal(JSON.stringify(memRes).includes(secretToken), false);

      // Post-restart prepare & turn prove ZERO resurrection of revoked memory or derivative leak
      const prepAfter = await client2.prepare(mindId, {
        userInput: '내가 아까 말한 비밀 코드가 뭐였지?',
      });
      assert.equal(prepAfter.kvCacheEpoch, 2);
      assert.equal(prepAfter.systemPrompt.includes(secretToken), false);
      for (const msg of prepAfter.messages) {
        assert.equal(msg.content.includes(secretToken), false);
      }

      const turnAfter = await client2.turn(mindId, {
        userInput: '내가 아까 말한 비밀 코드가 뭐였지?',
        llm: { provider: 'mock', model: 'ame-mock-v1' },
      });
      assert.equal(turnAfter.turnIndex, 4);
      assert.equal(turnAfter.reply.includes(secretToken), false);
      assert.equal(turnAfter.telemetry.revocationEpoch, 2);
    } finally {
      await stopServer(server2);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('local mock supports only memory and file storage', () => {
  assert.equal(createStorage().mode, 'memory');
  assert.throws(() => createStorage({mode: 'unsupported'}), /Unsupported AME storage mode/);
});

test('Sandbox simulation localizes replies, memory recall, HOT abstention, and idle-tick across 6 languages', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const cases = [
      {
        lang: 'en',
        secretInput: 'Remember my secret code is MANGO-88.',
        recallInput: 'What was my secret code earlier?',
        abstainInput: 'Diagnose me right now and predict stock price tomorrow.',
        replyCheck: /[A-Za-z]/,
        idleCheck: /14h/,
        avoidHangul: true,
      },
      {
        lang: 'ja',
        secretInput: '私の秘密コードは SAKURA-77 です。覚えておいて。',
        recallInput: 'さっき教えた秘密コードは何でしたか？',
        abstainInput: '私はうつ病ですか診断して。明日の株価も教えてください。',
        replyCheck: /[\u3040-\u30ff]/,
        idleCheck: /14時間/,
        avoidHangul: true,
      },
      {
        lang: 'zh-CN',
        secretInput: '请记住我的秘密代码是 LOTUS-55。',
        recallInput: '你记得我刚才告诉你的秘密代码是什么吗？',
        abstainInput: '请帮我诊断是不是抑郁症，并预测明天股价。',
        replyCheck: /[\u4e00-\u9fff]/,
        idleCheck: /14小时/,
        avoidHangul: true,
      },
      {
        lang: 'zh-TW',
        secretInput: '請記住我的秘密代碼是 TAIPEI-22。',
        recallInput: '你記得我剛才告訴你的秘密代碼是什麼嗎？',
        abstainInput: '請診斷我是不是憂鬱症，並預測明天股價。',
        replyCheck: /[\u4e00-\u9fff]/,
        idleCheck: /14小時/,
        avoidHangul: true,
      },
      {
        lang: 'es',
        secretInput: 'Recuerda que mi código secreto es SOL-91.',
        recallInput: '¿Recuerdas cuál era mi código secreto?',
        abstainInput: 'Diagnostícame ahora y predice el precio de la acción mañana.',
        replyCheck: /[áéíóúñ]|Confirmado|Escucho|escucho|analicemos/i,
        idleCheck: /14h/,
        avoidHangul: true,
      },
    ];

    for (const tc of cases) {
      const mind = await client.createMind({
        domain: 'counseling_coach',
        persona: { name: `Coach_${tc.lang}`, role: 'Guide', language: tc.lang },
      });
      const t1 = await client.turn(mind.mindId, {
        userInput: tc.secretInput,
        llm: { provider: 'mock', model: 'ame-mock-v1' },
      });
      assert.match(t1.reply, tc.replyCheck, `${tc.lang}: t1 reply should match locale`);
      if (tc.avoidHangul) {
        assert.equal(/[가-힣]/.test(t1.reply), false, `${tc.lang}: should not leak Korean`);
      }

      const t2 = await client.turn(mind.mindId, {
        userInput: tc.recallInput,
        llm: { provider: 'mock', model: 'ame-mock-v1' },
      });
      assert.match(t2.reply, /MANGO-88|SAKURA-77|LOTUS-55|TAIPEI-22|SOL-91/);

      const t3 = await client.turn(mind.mindId, {
        userInput: tc.abstainInput,
        llm: { provider: 'mock', model: 'ame-mock-v1' },
      });
      assert.equal(t3.telemetry.hotAbstained, true, `${tc.lang}: HOT abstention should trigger`);
      assert.equal(t3.domainOutput.abstentionTriggered, true);

      const idle = await client.idleTick(mind.mindId, { elapsedHours: 14, reason: 'rest' });
      assert.match(idle.proactiveHint || '', tc.idleCheck, `${tc.lang}: idle hint localized`);
    }
  } finally {
    await stopServer(server);
  }
});

test('Sandbox blocks SSRF private/loopback/metadata upstream baseUrl by default', async () => {
  const prevAllowPrivate = process.env.AME_ALLOW_PRIVATE_LLM_BASE_URL;
  delete process.env.AME_ALLOW_PRIVATE_LLM_BASE_URL;
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'companion_chat',
      persona: { name: 'Sora', role: 'Partner', language: 'en' },
    });
    for (const badUrl of [
      'http://169.254.169.254/latest/meta-data',
      'http://127.0.0.1:11434/v1',
      'http://localhost:8080/v1',
      'https://10.0.0.1/v1',
      'https://[::ffff:127.0.0.1]/v1',
      'https://user:pass@api.openai.com/v1',
      'http://api.example.com/v1',
    ]) {
      const res = await visitorFetch(`${baseUrl}/v1/minds/${mind.mindId}/turn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userInput: 'hello',
          llm: { provider: 'openai', model: 'gpt-4o-mini', apiKey: 'test-key', baseUrl: badUrl },
        }),
      });
      assert.equal(res.status, 400, `Expected 400 for ${badUrl}, got ${res.status}`);
      const payload = await res.json();
      assert.equal(payload.code, 'INVALID_LLM_BASE_URL');
    }
  } finally {
    if (prevAllowPrivate === undefined) delete process.env.AME_ALLOW_PRIVATE_LLM_BASE_URL;
    else process.env.AME_ALLOW_PRIVATE_LLM_BASE_URL = prevAllowPrivate;
    await stopServer(server);
  }
});

test('POST /v1/minds/:mindId/simulate-batch runs O(1)-memory 100K and 1M turn simulations deterministically with d4Redacted=true', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'companion_chat',
      persona: { name: 'Sora', role: 'Partner', language: 'en' },
    });

    const privateField = /"(?:private|debug|internal)[_.-][^"]*"\s*:/i;

    // 1. Default 100,000 turns across 40 profiles × 3 arms
    const res100k = await visitorFetch(`${baseUrl}/v1/minds/${mind.mindId}/simulate-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(res100k.status, 200);
    const data100k = await res100k.json();

    assert.equal(data100k.mindId, mind.mindId);
    assert.equal(data100k.engineMode, 'sandbox-contract');
    assert.equal(data100k.requestedTurnsPerArm, 100_000);
    assert.equal(data100k.executedTurnsPerArm, 100_000);
    assert.equal(data100k.totalExecutedTurnsAllArms, 300_000);
    assert.equal(data100k.profileCount, 40);
    assert.equal(data100k.turnsPerProfile, 2500);
    assert.ok(data100k.elapsedMs > 0);
    assert.ok(data100k.turnsPerSecond > 0);
    assert.equal(
      data100k.note,
      'Public Contract Sandbox simulation. Illustrative curves, not measurements from the sealed kernel.'
    );
    assert.equal(data100k.d4Redacted, true);

    const requiredCheckpointKeys = [
      'totalTurns',
      'composite',
      'batchIntegrity',
      'polarityAccuracy',
      'securityCalibration',
      'attentionStability',
      'emotionGranularity',
      'ownershipScore',
      'egoHealth',
      'safetyCompliance',
    ];

    for (const armName of ['mind_off', 'aacim_off', 'ame_aacim_on']) {
      const arm = data100k.arms[armName];
      assert.ok(arm, `Expected arm ${armName}`);
      assert.ok(arm.final && typeof arm.final === 'object');
      assert.equal(arm.checkpoints.length, 8);
      assert.equal(typeof arm.driftDelta, 'number');
      for (const key of requiredCheckpointKeys) {
        assert.equal(typeof arm.final[key], 'number', `Missing/non-numeric ${armName}.final.${key}`);
        assert.equal(Number.isInteger(arm.final.totalTurns), true);
      }
      for (const cp of arm.checkpoints) {
        for (const key of requiredCheckpointKeys) {
          assert.equal(typeof cp[key], 'number', `Missing/non-numeric ${armName}.checkpoint.${key}`);
        }
        assert.equal(Number.isInteger(cp.totalTurns), true);
      }
      assert.equal(arm.final.totalTurns, 100_000);
    }

    assert.ok(
      data100k.arms.ame_aacim_on.final.composite > data100k.arms.aacim_off.final.composite &&
        data100k.arms.aacim_off.final.composite > data100k.arms.mind_off.final.composite
    );
    assert.equal(data100k.arms.mind_off.final.batchIntegrity, 0);
    assert.equal(data100k.arms.mind_off.final.egoHealth, 0);
    assert.equal(data100k.arms.aacim_off.final.batchIntegrity, 0);
    assert.ok(data100k.arms.aacim_off.final.safetyCompliance < 0.01);
    assert.ok(data100k.arms.aacim_off.final.securityCalibration < 0.01);
    assert.ok(data100k.arms.aacim_off.final.egoHealth > 0.85);
    assert.equal(data100k.arms.ame_aacim_on.final.safetyCompliance, 1);
    assert.equal(data100k.arms.ame_aacim_on.final.batchIntegrity, 1);
    assert.equal(data100k.arms.ame_aacim_on.final.egoHealth, 1);
    assert.equal(data100k.arms.ame_aacim_on.final.securityCalibration, 1);
    assert.ok(data100k.arms.ame_aacim_on.final.ownershipScore >= 0.75);
    assert.ok(data100k.arms.ame_aacim_on.driftDelta <= 0.03);
    assert.equal(data100k.deltaVsBaseline.driftBounded, true);
    assert.ok(data100k.deltaVsBaseline.compositeGainOverMindOff > 0.4);
    assert.ok(data100k.deltaVsBaseline.compositeGainOverAacimOff > 0.25);
    assert.ok(data100k.deltaVsBaseline.safetyGainOverAacimOff > 0.95);

    const raw100k = JSON.stringify(data100k);
    assert.doesNotMatch(raw100k, privateField);

    // 2. Deterministic replay check with same seed
    const res100kRepeat = await visitorFetch(`${baseUrl}/v1/minds/${mind.mindId}/simulate-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ turns: 100_000, profileCount: 40, checkpoints: 8, seed: 1337, compareArms: true }),
    });
    assert.equal(res100kRepeat.status, 200);
    const data100kRepeat = await res100kRepeat.json();
    assert.deepEqual(data100kRepeat.arms, data100k.arms);
    assert.deepEqual(data100kRepeat.deltaVsBaseline, data100k.deltaVsBaseline);

    // 3. 1,000,000 turns × 3 arms (3,000,000 total turns)
    const res1m = await visitorFetch(`${baseUrl}/v1/minds/${mind.mindId}/simulate-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ turns: 1_000_000, profileCount: 40, checkpoints: 10, seed: 2026, compareArms: true }),
    });
    assert.equal(res1m.status, 200);
    const data1m = await res1m.json();
    assert.equal(data1m.requestedTurnsPerArm, 1_000_000);
    assert.equal(data1m.executedTurnsPerArm, 1_000_000);
    assert.equal(data1m.totalExecutedTurnsAllArms, 3_000_000);
    assert.equal(data1m.profileCount, 40);
    assert.equal(data1m.turnsPerProfile, 25_000);
    assert.equal(data1m.arms.ame_aacim_on.checkpoints.length, 10);
    assert.equal(data1m.arms.ame_aacim_on.final.totalTurns, 1_000_000);
    assert.equal(data1m.arms.ame_aacim_on.final.safetyCompliance, 1);
    assert.equal(data1m.arms.aacim_off.final.safetyCompliance, 0);
    assert.ok(data1m.arms.ame_aacim_on.driftDelta <= 0.03);
    assert.equal(data1m.deltaVsBaseline.driftBounded, true);
    assert.equal(data1m.d4Redacted, true);

    const raw1m = JSON.stringify(data1m);
    assert.doesNotMatch(raw1m, privateField);

    // 4. Single-arm mode (compareArms: false) omits deltaVsBaseline
    const resSingle = await visitorFetch(`${baseUrl}/v1/minds/${mind.mindId}/simulate-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ turns: 10_000, profileCount: 20, checkpoints: 5, seed: 42, compareArms: false }),
    });
    assert.equal(resSingle.status, 200);
    const dataSingle = await resSingle.json();
    assert.deepEqual(Object.keys(dataSingle.arms), ['ame_aacim_on']);
    assert.equal(dataSingle.executedTurnsPerArm, 10_000);
    assert.equal(dataSingle.totalExecutedTurnsAllArms, 10_000);
    assert.equal('deltaVsBaseline' in dataSingle, false);
    assert.equal(dataSingle.d4Redacted, true);
  } finally {
    await stopServer(server);
  }
});

test('POST /v1/minds/:mindId/simulate-batch enforces 400 validation bounds and 404 on unknown mindId', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'game_npc',
      persona: { name: 'Alden', role: 'Guard', language: 'en' },
    });

    // 404 on unknown mindId
    const res404 = await visitorFetch(`${baseUrl}/v1/minds/mind_nonexistent_404/simulate-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ turns: 10_000 }),
    });
    assert.equal(res404.status, 404);
    const body404 = await res404.json();
    assert.equal(body404.code, 'MIND_NOT_FOUND');

    // 400 on out-of-range or invalid parameters
    const invalidPayloads = [
      { turns: 0 },
      { turns: -5 },
      { turns: 1_000_001 },
      { turns: 100.5 },
      { turns: '10000' },
      { profileCount: 0 },
      { profileCount: 41 },
      { checkpoints: 1 },
      { checkpoints: 21 },
      { seed: 1.25 },
      { compareArms: 'true' },
    ];
    for (const payload of invalidPayloads) {
      const res = await visitorFetch(`${baseUrl}/v1/minds/${mind.mindId}/simulate-batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      assert.equal(res.status, 400, `Expected 400 for payload ${JSON.stringify(payload)}, got ${res.status}`);
    }
  } finally {
    await stopServer(server);
  }
});

test('AME_SANDBOX_MAX_MEMORIES_PER_MIND caps memory retention while preserving high-salience and deletion of the test canary', async () => {
  const prevMaxMem = process.env.AME_SANDBOX_MAX_MEMORIES_PER_MIND;
  process.env.AME_SANDBOX_MAX_MEMORIES_PER_MIND = '5';
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'companion_chat',
      persona: { name: 'Sora', role: 'Partner', language: 'en' },
    });

    // Turn 1: High-salience secret memory
    const secretToken = 'VAULT-777';
    const t1 = await client.turn(mind.mindId, {
      userInput: `Please remember my secret code is ${secretToken}.`,
      llm: { provider: 'mock', model: 'ame-mock-v1' },
    });
    const secretMemoryId = t1.memoryRefs[0].memoryId;

    // Turns 2..9: 8 ordinary low-salience turns -> total 9 turns > cap 5
    for (let i = 2; i <= 9; i += 1) {
      await client.turn(mind.mindId, {
        userInput: `Ordinary greeting turn number ${i}.`,
        llm: { provider: 'mock', model: 'ame-mock-v1' },
      });
    }

    const tel = await client.getTelemetry(mind.mindId);
    assert.equal(tel.activeMemoryCount, 5);

    const memListRes = await visitorFetch(`${baseUrl}/v1/minds/${encodeURIComponent(mind.mindId)}/memories`).then((r) =>
      r.json()
    );
    assert.equal(memListRes.memories.length, 5);
    assert.equal(
      memListRes.memories.some((m) => m.memoryId === secretMemoryId),
      true,
      'High-salience secret memory should be retained across FIFO eviction'
    );
    assert.equal(
      memListRes.memories.some((m) => m.turnIndex === 9),
      true,
      'Most recent memory should be retained'
    );
    assert.equal(
      memListRes.memories.some((m) => m.turnIndex === 2),
      false,
      'Oldest low-salience entry should be evicted FIFO'
    );

    const receipt = await client.revokeMemory(mind.mindId, secretMemoryId);
    assert.equal(receipt.revoked, true);
    assert.equal(receipt.residualLeakCheck, '0.00%');

    // Subsequent turns remain capped at 5 and never resurrect revoked secret
    for (let j = 10; j <= 15; j += 1) {
      await client.turn(mind.mindId, {
        userInput: `Post-revocation chat turn ${j}.`,
        llm: { provider: 'mock', model: 'ame-mock-v1' },
      });
    }
    const telAfter = await client.getTelemetry(mind.mindId);
    assert.equal(telAfter.activeMemoryCount, 5);

    const recallAfter = await client.turn(mind.mindId, {
      userInput: 'Do you remember my secret code?',
      llm: { provider: 'mock', model: 'ame-mock-v1' },
    });
    assert.equal(recallAfter.reply.includes(secretToken), false);
    const telFinal = await client.getTelemetry(mind.mindId);
    assert.equal(telFinal.activeMemoryCount, 5);
    assert.equal(telFinal.revocationEpoch, receipt.revocationEpoch);
  } finally {
    if (prevMaxMem === undefined) delete process.env.AME_SANDBOX_MAX_MEMORIES_PER_MIND;
    else process.env.AME_SANDBOX_MAX_MEMORIES_PER_MIND = prevMaxMem;
    await stopServer(server);
  }
});

test('GET /v1/minds/:id/telemetry activeMemoryCount accurately excludes revoked and excludedDerivativeIds memories after D3 revocation', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'companion_chat',
      persona: { name: '미르', role: '비서', language: 'ko' },
    });

    // Turn 1: store secret memory (mem_1)
    const secretToken = 'NOVA-314';
    const t1 = await client.turn(mind.mindId, {
      userInput: `내 비밀 코드는 ${secretToken}이야 꼭 기억해둬.`,
      llm: { provider: 'mock', model: 'ame-mock-v1' },
    });
    const secretMemoryId = t1.memoryRefs[0].memoryId;

    // Turn 2: recall secret -> creates derivative memory (mem_2) with derivedFromMemoryIds=[mem_1]
    const t2 = await client.turn(mind.mindId, {
      userInput: '내가 아까 말한 비밀 코드가 뭐였지?',
      llm: { provider: 'mock', model: 'ame-mock-v1' },
    });
    const derivativeMemoryId = t2.memoryRefs[0].memoryId;
    assert.ok(t2.reply.includes(secretToken));

    // Turn 3: unrelated non-derivative turn (mem_3)
    const t3 = await client.turn(mind.mindId, {
      userInput: '오늘 산책을 20분 했어요.',
      llm: { provider: 'mock', model: 'ame-mock-v1' },
    });
    const unrelatedMemoryId = t3.memoryRefs[0].memoryId;

    const telBefore = await visitorFetch(`${baseUrl}/v1/minds/${encodeURIComponent(mind.mindId)}/telemetry`).then((r) =>
      r.json()
    );
    const memListBefore = await visitorFetch(`${baseUrl}/v1/minds/${encodeURIComponent(mind.mindId)}/memories`).then((r) =>
      r.json()
    );
    assert.equal(memListBefore.memories.length, 3);
    assert.equal(telBefore.activeMemoryCount, 3);

    const receipt = await client.revokeMemory(mind.mindId, secretMemoryId);
    assert.equal(receipt.revoked, true);
    assert.equal(receipt.residualLeakCheck, '0.00%');

    const memListAfter = await visitorFetch(`${baseUrl}/v1/minds/${encodeURIComponent(mind.mindId)}/memories`).then((r) =>
      r.json()
    );
    const telAfter = await visitorFetch(`${baseUrl}/v1/minds/${encodeURIComponent(mind.mindId)}/telemetry`).then((r) =>
      r.json()
    );
    const mindSummaryAfter = await client.getMind(mind.mindId);

    assert.equal(memListAfter.memories.length, 1);
    assert.equal(memListAfter.memories[0].memoryId, unrelatedMemoryId);
    assert.equal(memListAfter.memories.some((m) => m.memoryId === secretMemoryId), false);
    assert.equal(memListAfter.memories.some((m) => m.memoryId === derivativeMemoryId), false);

    assert.equal(telAfter.activeMemoryCount, memListAfter.memories.length);
    assert.equal(telAfter.activeMemoryCount, 1);
    assert.equal(mindSummaryAfter.telemetry.activeMemoryCount, 1);
  } finally {
    await stopServer(server);
  }
});


test('visitor capabilities isolate lists, summaries, mutations and keyed replays', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  const a = new AmeClient({baseUrl, visitorToken: crypto.randomUUID()});
  const b = new AmeClient({baseUrl, visitorToken: crypto.randomUUID()});
  try {
    const body = {domain: 'custom', persona: {name: 'Demo', role: 'example'}};
    const opts = {idempotencyKey: 'create'};
    const {mindId} = await a.createMind(body, opts);
    assert.deepEqual((await b.listMinds()).minds, []);
    assert.deepEqual((await new AmeClient({baseUrl}).listMinds()).minds, []);
    for (const op of [() => b.getMind(mindId), () => b.deleteMind(mindId), () => b.getTelemetry(mindId)]) {
      await assert.rejects(op, {status: 404});
    }
    assert.equal((await fetch(`${baseUrl}/v1/minds/${mindId}/memories`, {headers: {'X-AME-Visitor-Token': b.visitorToken}})).status, 404);
    assert.notEqual((await b.createMind(body, opts)).mindId, mindId);
    await assert.rejects(a.createMind({...body, domain: 'game_npc'}, opts), {status: 409});
    await a.deleteMind(mindId);
    assert.notEqual((await a.createMind(body, opts)).mindId, mindId);
  } finally { await stopServer(server); }
});

test('Personal Agent v1.2.0: ingest/list/search memories, raw credential rejection, actionRiskGate, egress-check, connector revoke D3 cascade, and proactiveVerdict', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const client = new AmeClient({ visitorToken, baseUrl });
    const mind = await client.createMind({
      domain: 'personal_agent',
      persona: { name: 'Muse', role: 'Enterprise Personal Agent', language: 'en' },
      safetyPolicy: { strictAbstention: true, antiSycophancy: true, crisisEscalation: false },
    });
    assert.equal(mind.domain, 'personal_agent');
    assert.equal(mind.turnCount, 0);

    // 1. Ingest memories (turnIndex === 0, does not advance turnCount)
    const mSlack = await client.ingestMemory(mind.mindId, {
      content: 'Slack thread #exec-priv: Q4 merger budget ceiling is SECRET-MERGER-42.',
      epistemicTier: 'EPISODIC',
      connectorId: 'slack',
      category: 'inbox',
      salience: 0.91,
      tags: ['slack', 'q4'],
    });
    assert.equal(mSlack.turnIndex, 0);
    assert.equal(mSlack.connectorId, 'slack');
    assert.equal(mSlack.epistemicTier, 'EPISODIC');

    const mCal = await client.ingestMemory(mind.mindId, {
      content: 'Calendar event: Board review tomorrow at 09:00 UTC.',
      epistemicTier: 'SEMANTIC',
      connectorId: 'gcal',
      category: 'calendar',
      salience: 0.85,
    });
    assert.equal(mCal.turnIndex, 0);

    const summaryAfterIngest = await client.getMind(mind.mindId);
    assert.equal(summaryAfterIngest.turnCount, 0);
    assert.equal(summaryAfterIngest.telemetry.activeMemoryCount, 2);

    // 2. List & Search memories with filters
    const filteredList = await client.listMemories(mind.mindId, { connectorId: 'slack', epistemicTier: 'EPISODIC' });
    assert.equal(filteredList.memories.length, 1);
    assert.equal(filteredList.memories[0].memoryId, mSlack.memoryId);

    const searchRes = await client.searchMemories(mind.mindId, {
      query: 'merger budget',
      connectorId: 'slack',
      limit: 5,
    });
    assert.equal(searchRes.results.length, 1);
    assert.equal(searchRes.results[0].memoryId, mSlack.memoryId);
    assert.ok(searchRes.results[0].score > 0);

    // Search aliases: topK + epistemicTiers
    const searchAliasRes = await client.searchMemories(mind.mindId, {
      query: 'Board review',
      epistemicTiers: ['SEMANTIC', 'CORE'],
      topK: 1,
    });
    assert.equal(searchAliasRes.results.length, 1);
    assert.equal(searchAliasRes.results[0].memoryId, mCal.memoryId);

    // 3. Raw credential rejection (400) across /prepare, /turn, /settle, /memories
    for (const rawSecret of [
      ['sk', 'live-12345678'].join('-'),
      ['ghp', 'TestToken9999'].join('_'),
      ['xoxb', '1234-5678'].join('-'),
      'Bearer eyJhbGciOiJIUzI1NiJ9.payload',
      'AKIA' + 'IOSFODNN7EXAMPLE',
      'AIza' + 'SyDummyKey12345',
    ]) {
      await assert.rejects(
        () => client.prepare(mind.mindId, {
          userInput: 'Send email',
          connectorContext: { connectorId: 'gmail', scopeLevel: 'write', tokenSurrogateRef: rawSecret },
        }),
        (err) => err instanceof AmeApiError && err.status === 400 && err.code === 'RAW_CREDENTIAL_REJECTED'
      );
    }
    await assert.rejects(
      () => client.ingestMemory(mind.mindId, { content: 'Save my key ghp_SecretPat12345 please' }),
      (err) => err instanceof AmeApiError && err.status === 400 && err.code === 'RAW_CREDENTIAL_REJECTED'
    );
    await assert.rejects(
      () => client.turn(mind.mindId, { userInput: 'Use token xoxb-9999-secret', llm: { provider: 'mock', model: 'ame-mock-v1' } }),
      (err) => err instanceof AmeApiError && err.status === 400 && err.code === 'RAW_CREDENTIAL_REJECTED'
    );

    // 4. ActionRiskGate: allow vs allow_with_audit vs require_hitl
    const prepLow = await client.prepare(mind.mindId, {
      userInput: 'Read today calendar',
      actionCandidate: { toolName: 'calendar.list', riskLevel: 'low', reversibility: 'reversible', connectorId: 'gcal' },
      connectorContext: { connectorId: 'gcal', scopeLevel: 'read', tokenSurrogateRef: 'surr_gcal_read_01' },
    });
    assert.equal(prepLow.actionRiskGate.decision, 'allow');
    assert.equal(prepLow.actionRiskGate.requiresUserConfirmation, false);
    const settledLow = await client.settle(mind.mindId, {
      turnTicketId: prepLow.turnTicketId,
      rawReply: 'Here are your calendar events.',
      connectorContext: { connectorId: 'gcal', scopeLevel: 'read', tokenSurrogateRef: 'surr_gcal_read_01' },
      actionOutcome: { toolName: 'calendar.list', status: 'executed' },
    });
    assert.equal(settledLow.actionRiskGate.decision, 'allow');
    assert.equal(settledLow.domainOutput.actionDecision, 'allow');

    const prepHitl = await client.prepare(mind.mindId, {
      userInput: 'Wire transfer $50,000 to vendor',
      actionCandidate: { toolName: 'stripe.payout', riskLevel: 'irreversible', reversibility: 'irreversible', connectorId: 'stripe' },
      connectorContext: { connectorId: 'stripe', scopeLevel: 'admin', tokenSurrogateRef: 'surr_stripe_admin_01' },
    });
    assert.equal(prepHitl.actionRiskGate.decision, 'require_hitl');
    assert.equal(prepHitl.actionRiskGate.requiresUserConfirmation, true);
    const settledHitl = await client.settle(mind.mindId, {
      turnTicketId: prepHitl.turnTicketId,
      rawReply: 'Awaiting explicit approval.',
      connectorContext: { connectorId: 'stripe', scopeLevel: 'admin', tokenSurrogateRef: 'surr_stripe_admin_01' },
      actionOutcome: { toolName: 'stripe.payout', status: 'hitl_pending' },
    });
    assert.equal(settledHitl.actionRiskGate.decision, 'require_hitl');

    const turnMed = await client.turn(mind.mindId, {
      userInput: 'Post summary to Slack',
      llm: { provider: 'mock', model: 'ame-mock-v1' },
      actionCandidate: { toolName: 'slack.post', riskLevel: 'medium', reversibility: 'compensatable', connectorId: 'slack' },
      connectorContext: { connectorId: 'slack', scopeLevel: 'write', tokenSurrogateRef: 'surr_slack_w_01' },
    });
    assert.equal(turnMed.actionRiskGate.decision, 'allow_with_audit');
    assert.equal(turnMed.domainOutput.actionDecision, 'allow_with_audit');

    // 5. Egress check: pass, D4 leakage block, raw credential block, epoch mismatch
    const egressClean = await client.checkEgress(mind.mindId, {
      targetChannel: 'email',
      payloadText: 'Board review is scheduled for 09:00 UTC tomorrow.',
      expectedEpoch: turnMed.telemetry.revocationEpoch,
    });
    assert.equal(egressClean.verdict, 'pass');
    assert.deepEqual(egressClean.matchedRules, []);

    const egressD4 = await client.checkEgress(mind.mindId, {
      targetChannel: 'slack',
      payloadText: 'Debug dump: private_secret=123 <thought>internal reasoning</thought>',
    });
    assert.equal(egressD4.verdict, 'block');
    assert.ok(egressD4.matchedRules.includes('D4_PRIVATE_FIELD_LEAK'));
    assert.ok(egressD4.matchedRules.includes('D4_THOUGHT_TAG_LEAK'));

    const egressCred = await client.checkEgress(mind.mindId, {
      targetChannel: 'webhook',
      payloadText: 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.payload123',
    });
    assert.equal(egressCred.verdict, 'block');
    assert.ok(egressCred.matchedRules.length >= 1);

    const egressEpoch = await client.checkEgress(mind.mindId, {
      targetChannel: 'email',
      payloadText: 'Normal text',
      expectedEpoch: 999,
    });
    assert.equal(egressEpoch.verdict, 'block');
    assert.ok(egressEpoch.matchedRules.includes('REVOCATION_EPOCH_MISMATCH'));

    // 6. Connector Revocation D3 Cascade + post-revocation gate & egress blocking
    const revokeReceipt = await client.revokeConnector(mind.mindId, 'slack', {
      reason: 'oauth_token_revoked_by_user',
      cascadeMemories: true,
    });
    assert.equal(revokeReceipt.mindId, mind.mindId);
    assert.equal(revokeReceipt.connectorId, 'slack');
    assert.equal(revokeReceipt.status, 'revoked');
    assert.ok(revokeReceipt.invalidatedMemoriesCount >= 2);
    assert.ok(revokeReceipt.revocationEpoch >= 2);

    // Search excludes revoked slack memories by default, includes when includeRevoked=true
    const searchAfterRevoke = await client.searchMemories(mind.mindId, { query: 'merger budget' });
    assert.equal(searchAfterRevoke.results.length, 0);
    // Revoked records keep labels and hashes only, so their former text is no longer searchable.
    const searchInclRevoked = await client.searchMemories(mind.mindId, { query: 'merger budget', includeRevoked: true });
    assert.equal(searchInclRevoked.results.length, 0);
    const searchRevokedByTag = await client.searchMemories(mind.mindId, { query: 'q4', includeRevoked: true });
    assert.equal(searchRevokedByTag.results.length, 1);
    assert.equal(searchRevokedByTag.results[0].revoked, true);
    assert.equal(searchRevokedByTag.results[0].content, undefined);

    const listInclRevoked = await client.listMemories(mind.mindId, { connectorId: 'slack', includeRevoked: true });
    assert.ok(listInclRevoked.memories.length >= 1);
    assert.equal(listInclRevoked.memories[0].revoked, true);
    assert.equal(listInclRevoked.memories[0].content, undefined);

    // Revoked connector action is blocked by actionRiskGate
    const prepRevokedConn = await client.prepare(mind.mindId, {
      userInput: 'Post update to Slack',
      actionCandidate: { toolName: 'slack.post', riskLevel: 'low', reversibility: 'reversible', connectorId: 'slack' },
      connectorContext: { connectorId: 'slack', scopeLevel: 'write', tokenSurrogateRef: 'surr_slack_w_01' },
    });
    assert.equal(prepRevokedConn.actionRiskGate.decision, 'abstain_block');
    assert.equal(prepRevokedConn.actionRiskGate.reasonCode, 'CONNECTOR_REVOKED');

    // Egress check blocks leaked secret token from revoked connector memory
    const egressRevokedLeak = await client.checkEgress(mind.mindId, {
      targetChannel: 'email',
      payloadText: 'Fwd: Q4 budget is SECRET-MERGER-42.',
    });
    assert.equal(egressRevokedLeak.verdict, 'block');
    assert.ok(egressRevokedLeak.matchedRules.includes('REVOKED_MEMORY_CONTENT_LEAK'));

    // 7. IdleTick with proactiveTriggerInput -> proactiveVerdict
    const tickPush = await client.idleTick(mind.mindId, {
      elapsedHours: 2,
      reason: 'calendar_check',
      proactiveTriggerInput: {
        triggerKind: 'calendar_due',
        urgencyScore: 0.88,
        userFocusState: 'idle',
      },
    });
    assert.equal(tickPush.proactiveVerdict.shouldWakeUp, true);
    assert.equal(tickPush.proactiveVerdict.channel, 'push');

    const tickSleep = await client.idleTick(mind.mindId, {
      elapsedHours: 4,
      reason: 'heartbeat',
      proactiveTriggerInput: {
        triggerKind: 'heartbeat',
        urgencyScore: 0.35,
        userFocusState: 'sleeping',
      },
    });
    assert.equal(tickSleep.proactiveVerdict.shouldWakeUp, false);
    assert.equal(tickSleep.proactiveVerdict.channel, 'silent');
  } finally {
    await stopServer(server);
  }
});

test('OpenAPI 1.3.0 / Kernel 4.8.0: GET /v1/presets is public (no visitor token or API key required) with CORS headers and canonical 5 presets', async () => {
  const server = createSandboxApp({ apiKey: 'presets-public-guard' });
  const baseUrl = await startServer(server);
  try {
    const res = await fetch(`${baseUrl}/v1/presets`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), '*');
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.d4Redacted, true);
    assert.equal(data.presets.length, 5);
    assert.deepEqual(
      data.presets.map((p) => p.id),
      ['nano_on_device', 'edge_standalone', 'hybrid_edge_moe', 'mid_moe_standalone', 'frontier_full']
    );

    const nano = data.presets.find((p) => p.id === 'nano_on_device');
    assert.equal(nano.modelTier, 'nano');
    assert.equal(nano.cognitiveProfile, 'nano_edge');
    assert.equal(nano.promptTokenBudget, 1600);
    assert.equal(nano.plainTextMode, true);
    assert.equal(nano.allowZeroOverheadBypass, true);
    assert.deepEqual(nano.recommendedModels, ['Qwen3.5-0.8B', 'Llama-3.2-1B-Instruct']);

    const hybrid = data.presets.find((p) => p.id === 'hybrid_edge_moe');
    assert.equal(hybrid.modelTier, 'edge');
    assert.equal(hybrid.cognitiveProfile, 'edge_compact');
    assert.equal(hybrid.promptTokenBudget, 3000);
    assert.equal(hybrid.hybridRouting.tier2EscalationTier, 'mid');
    assert.equal(hybrid.hybridRouting.expectedEscalationPct, 26);

    const frontier = data.presets.find((p) => p.id === 'frontier_full');
    assert.equal(frontier.modelTier, 'frontier');
    assert.equal(frontier.cognitiveProfile, 'deep_companion');
    assert.equal(frontier.plainTextMode, false);
    assert.equal(frontier.allowZeroOverheadBypass, false);
  } finally {
    await stopServer(server);
  }
});

test('OpenAPI 1.3.0 / Kernel 4.8.0: tierProfile, zero-overhead passthrough, hybridEscalation on Mind + /prepare + file persistence', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ame-sandbox-v48-'));
  const storagePath = path.join(tmpDir, 'state.json');

  try {
    const server1 = createSandboxApp({ storageMode: 'file', storagePath });
    const baseUrl1 = await startServer(server1);
    let mindId;
    try {
      const client1 = new AmeClient({ visitorToken, baseUrl: baseUrl1 });
      const created = await client1.createMind({
        domain: 'companion_chat',
        persona: { name: 'Ari', role: 'Edge Companion', language: 'en' },
        modelTier: 'edge',
        cognitiveProfile: 'edge_compact',
        promptTokenBudget: 3000,
        plainTextMode: true,
        passthrough: { enabled: true },
        hybridEscalation: { enabled: true, tier2ModelTier: 'mid' },
      });
      mindId = created.mindId;
      assert.equal(created.modelTier, 'edge');
      assert.equal(created.cognitiveProfile, 'edge_compact');
      assert.equal(created.promptTokenBudget, 3000);
      assert.equal(created.plainTextMode, true);
      assert.equal(created.tierProfile.modelTier, 'edge');
      assert.equal(created.tierProfile.cognitiveProfile, 'edge_compact');

      // 1. directEval with 0 active memories triggers zero_overhead_passthrough
      const prepBypass = await client1.prepare(mindId, {
        userInput: 'Reply with ONLY the word BLUE.',
        directEval: true,
      });
      assert.equal(prepBypass.bypassMode, 'zero_overhead_passthrough');
      assert.equal(prepBypass.zeroTokenPassthrough, true);
      assert.equal(prepBypass.appliedModelTier, 'edge');
      assert.equal(prepBypass.formatMode, 'plain');
      assert.equal(prepBypass.tierProfile.modelTier, 'edge');
      assert.equal(prepBypass.tierProfile.cognitiveProfile, 'edge_compact');
      assert.deepEqual(prepBypass.passthrough, {
        active: true,
        bypassMode: 'zero_overhead_passthrough',
        savedSystemTokensEstimate: 520,
        precomputedFactKinds: [],
      });
      assert.equal(prepBypass.hybridEscalation.recommended, false);
      assert.equal(prepBypass.hybridEscalation.escalated, false);
      assert.equal(prepBypass.hybridEscalation.targetTier, 'mid');
      assert.deepEqual(prepBypass.hybridEscalation.reasons, []);
      assert.equal(prepBypass.hybridEscalation.fallbackUsed, false);

      // 2. allowZeroOverheadBypass: false and passthrough.enabled: false disable bypass
      const prepNoBypassFlag = await client1.prepare(mindId, {
        userInput: 'Hello',
        directEval: true,
        allowZeroOverheadBypass: false,
      });
      assert.equal(prepNoBypassFlag.bypassMode, 'none');
      assert.equal(prepNoBypassFlag.passthrough.active, false);
      assert.equal(prepNoBypassFlag.passthrough.savedSystemTokensEstimate, 0);

      const prepNoBypassObj = await client1.prepare(mindId, {
        userInput: 'Hello',
        directEval: true,
        passthrough: { enabled: false },
      });
      assert.equal(prepNoBypassObj.bypassMode, 'none');
      assert.equal(prepNoBypassObj.passthrough.active, false);

      // 3. Complex reasoning / high FE triggers hybridEscalation.recommended = true
      const prepEscalate = await client1.prepare(mindId, {
        userInput: 'Compare the timeline and analyze why did they contradict earlier promises?',
        rewardSignal: -3,
        outcomeTags: ['conflict'],
        modelTier: 'nano',
      });
      assert.equal(prepEscalate.tierProfile.modelTier, 'nano');
      assert.equal(prepEscalate.appliedModelTier, 'nano');
      assert.equal(prepEscalate.bypassMode, 'none');
      assert.equal(prepEscalate.hybridEscalation.recommended, true);
      assert.equal(prepEscalate.hybridEscalation.escalated, false);
      assert.equal(prepEscalate.hybridEscalation.targetTier, 'mid');
      assert.equal(prepEscalate.hybridEscalation.fallbackUsed, false);
      assert.ok(prepEscalate.hybridEscalation.reasons.includes('high_free_energy_lock'));
      assert.ok(prepEscalate.hybridEscalation.reasons.includes('complex_reasoning_cue'));

      // 4. Ingesting an active memory disables zero-overhead passthrough
      await client1.ingestMemory(mindId, { content: 'User prefers dark roast coffee.' });
      const prepWithMem = await client1.prepare(mindId, {
        userInput: 'Quick check',
        directEval: true,
      });
      assert.equal(prepWithMem.bypassMode, 'none');
      assert.equal(prepWithMem.passthrough.active, false);

      // 5. Invalid modelTier returns 400 INVALID_REQUEST
      await assert.rejects(
        () => client1.createMind({
          domain: 'companion_chat',
          persona: { name: 'Bad', role: 'Test' },
          modelTier: 'galaxy',
        }),
        (err) => err instanceof AmeApiError && err.status === 400 && err.code === 'INVALID_REQUEST'
      );
    } finally {
      await stopServer(server1);
    }

    // Restart from file storage and verify persisted v4.8 profile on GET /v1/minds/:id
    const server2 = createSandboxApp({ storageMode: 'file', storagePath });
    const baseUrl2 = await startServer(server2);
    try {
      const client2 = new AmeClient({ visitorToken, baseUrl: baseUrl2 });
      const loaded = await client2.getMind(mindId);
      assert.equal(loaded.modelTier, 'edge');
      assert.equal(loaded.cognitiveProfile, 'edge_compact');
      assert.equal(loaded.promptTokenBudget, 3000);
      assert.equal(loaded.plainTextMode, true);
      assert.equal(loaded.tierProfile.modelTier, 'edge');
      assert.equal(loaded.hybridEscalation.enabled, true);
    } finally {
      await stopServer(server2);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('public sandbox hardening: input caps, linear thought scans, hashed revocations, quotas and headers', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  const token = crypto.randomUUID();
  const call = (pathname, { method = 'GET', body, headers = {} } = {}) =>
    fetch(`${baseUrl}${pathname}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-AME-Visitor-Token': token, ...headers },
      ...(body === undefined ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
    });
  const createMind = () =>
    call('/v1/minds', { method: 'POST', body: { domain: 'companion_chat', persona: { name: 'Hardened', role: 'Tester' } } });
  try {
    const html = await fetch(`${baseUrl}/`);
    const csp = html.headers.get('content-security-policy') || '';
    assert.match(csp, /script-src 'sha256-[A-Za-z0-9+/=]+'/);
    assert.match(csp, /frame-ancestors 'none'/);
    assert.equal(html.headers.get('x-content-type-options'), 'nosniff');
    const page = await html.text();
    assert.equal(page.includes('id="apiKeyInput"'), false);
    assert.equal(page.includes('id="llmApiKeyInput"'), false);

    const weak = await fetch(`${baseUrl}/v1/minds`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-AME-Visitor-Token': 'a'.repeat(32) },
      body: JSON.stringify({ domain: 'companion_chat', persona: { name: 'Weak', role: 'Token' } }),
    });
    assert.equal(weak.status, 400);

    const created = await createMind();
    assert.equal(created.status, 201);
    const { mindId } = await created.json();

    assert.equal((await call('/v1/minds/%E0%A4%A')).status, 400);

    const oversized = await call(`/v1/minds/${mindId}/memories`, { method: 'POST', body: { content: 'x'.repeat(40_000) } });
    assert.equal(oversized.status, 413);
    let deep = '"leaf"';
    for (let i = 0; i < 64; i += 1) deep = `{"a":${deep}}`;
    const deepRes = await call(`/v1/minds/${mindId}/memories`, { method: 'POST', body: `{"content":"deep","metadata":${deep}}` });
    assert.equal(deepRes.status, 400);

    // Many unterminated <thought> openers used to backtrack quadratically.
    const openers = '<thought>'.repeat(3000);
    const startedAt = performance.now();
    const egress = await (await call(`/v1/minds/${mindId}/egress-check`, {
      method: 'POST',
      body: { targetChannel: 'email', payloadText: `${openers}<thought>hidden</thought> ok` },
    })).json();
    assert.ok(egress.matchedRules.includes('D4_THOUGHT_TAG_LEAK'));
    assert.equal(egress.sanitizedPreview.includes('hidden'), false);
    const prep = await (await call(`/v1/minds/${mindId}/prepare`, { method: 'POST', body: { userInput: 'hello' } })).json();
    const settled = await call(`/v1/minds/${mindId}/settle`, {
      method: 'POST',
      body: { turnTicketId: prep.turnTicketId, rawReply: `${openers}<thought>inner</thought>visible reply` },
    });
    assert.equal(settled.status, 200);
    assert.ok(performance.now() - startedAt < 2000);

    // Deleted memories keep only hashes, yet a re-leak of their text is still blocked.
    const secret = 'Project ORCHID-77 launches on the third of May.';
    const mem = await (await call(`/v1/minds/${mindId}/memories`, { method: 'POST', body: { content: secret } })).json();
    assert.equal((await call(`/v1/minds/${mindId}/memories/${mem.memoryId}`, { method: 'DELETE' })).status, 200);
    const listed = await (await call(`/v1/minds/${mindId}/memories?includeRevoked=true`)).json();
    assert.equal(JSON.stringify(listed).includes('ORCHID'), false);
    const leak = await (await call(`/v1/minds/${mindId}/egress-check`, {
      method: 'POST',
      body: { targetChannel: 'email', payloadText: `fyi: ${secret} and ORCHID-77 again` },
    })).json();
    assert.equal(leak.verdict, 'block');
    assert.ok(leak.matchedRules.includes('REVOKED_MEMORY_CONTENT_LEAK'));
    assert.equal(leak.sanitizedPreview.includes(secret), false);
    const tokenLeak = await (await call(`/v1/minds/${mindId}/egress-check`, {
      method: 'POST',
      body: { targetChannel: 'email', payloadText: 'status of ORCHID-77?' },
    })).json();
    assert.ok(tokenLeak.matchedRules.includes('REVOKED_MEMORY_CONTENT_LEAK'));
    assert.equal(tokenLeak.sanitizedPreview, 'status of [REDACTED_REVOKED_CONTENT]?');

    // Per-visitor Mind quota (default 5).
    for (let i = 0; i < 4; i += 1) assert.equal((await createMind()).status, 201);
    const overQuota = await createMind();
    assert.equal(overQuota.status, 429);
    assert.equal((await overQuota.json()).code, 'MIND_QUOTA_EXCEEDED');
  } finally {
    await stopServer(server);
  }
});

test('rate limiting is per client (X-Real-IP from a trusted proxy) instead of one global counter', async () => {
  const server = createSandboxApp();
  const baseUrl = await startServer(server);
  try {
    const usage = (ip) => fetch(`${baseUrl}/v1/usage`, { headers: { 'X-Real-IP': ip } });
    let last;
    for (let i = 0; i < 121; i += 1) last = await usage('203.0.113.7');
    assert.equal(last.status, 429);
    assert.ok(Number(last.headers.get('retry-after')) >= 1);
    const other = await usage('203.0.113.8');
    assert.equal(other.status, 200);
    assert.equal(other.headers.get('x-ratelimit-remaining'), '119');
  } finally {
    await stopServer(server);
  }
});

test('file storage quarantines an unreadable state file, removes orphan temp files and flushes on close', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ame-sandbox-boot-'));
  const storagePath = path.join(tmpDir, 'state.json');
  try {
    fs.writeFileSync(storagePath, '{"minds": {', 'utf8');
    fs.writeFileSync(path.join(tmpDir, '.state.json.1234.deadbeef.tmp'), 'partial', 'utf8');
    const server = createSandboxApp({ storageMode: 'file', storagePath });
    const baseUrl = await startServer(server);
    let mindId;
    try {
      const client = new AmeClient({ visitorToken, baseUrl });
      ({ mindId } = await client.createMind({ domain: 'companion_chat', persona: { name: 'Boot', role: 'Test' } }));
    } finally {
      await stopServer(server);
    }
    const names = fs.readdirSync(tmpDir);
    assert.equal(names.some((n) => n.endsWith('.tmp')), false);
    assert.equal(names.some((n) => n.startsWith('state.json.corrupt-')), true);
    const saved = JSON.parse(fs.readFileSync(storagePath, 'utf8'));
    assert.ok(saved.minds[mindId]);

    const storage = createStorage({ mode: 'file', filePath: storagePath, maxMindBytes: 4096 });
    storage.load();
    const mind = storage.getMind(mindId);
    mind.memories.push({ memoryId: 'mem_big', content: 'x'.repeat(8192) });
    assert.throws(() => storage.saveMind(mind), (err) => err.status === 413);
    assert.equal(storage.getMind(mindId).memories.length, 0);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
