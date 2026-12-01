# Artificial Mind Engine (AME) B2B API 연동 매뉴얼 (KO)

> **버전:** `v4.5.1` (`OpenAPI 3.1`) · **운영 게이트웨이:** `https://thesoulthread.com/ame-api` · **무키 샌드박스:** `https://thesoulthread.com/ame-demo` · **인터랙티브 웹 매뉴얼:** [`docs/api-manual.html`](./api-manual.html) · **영문 매뉴얼:** [`API_MANUAL_EN.md`](./API_MANUAL_EN.md)

AME는 **무상태 LLM(Stateless CPU)** 위에서 장기 기억·인과적 감정(D1)·오프라인 항상성(D2)·원자적 망각(D3)·무의식 방화벽(D4)·KV Prefix 캐시 정렬을 OS 불변량으로 강제하는 **Stateful Cognitive OS Kernel**입니다.

B2B 고객사를 위한 **Mode B (Zero-Key `Prepare → Direct Stream → Async Settle`)** 아키텍처는 **고객사의 LLM API 키를 AME 서버로 단 한 번도 전송하지 않고**, LLM 응답 스트리밍 경로에서도 **AME 추가 지연 0ms**를 보장합니다.

---

## 1. Mode B (Zero-Key) 아키텍처 흐름도

![AME B2B Mode B (Zero-Key) 아키텍처 흐름도 (Light Editorial)](./charts/ame_mode_b_api_flow_ko.svg)

<details>
<summary>다크 테마 원본 흐름도 보기 (Dark Reference Diagram)</summary>

![AME B2B Mode B (Zero-Key) 아키텍처 흐름도 (Dark)](./charts/ame_mode_b_api_flow_dark_ko.png)

</details>

### 3단계 실행 루프

1. **Step 1 — `POST /v1/minds/{mindId}/prepare` (동기 ~20–80ms, LLM 키 미전송)**
   - 고객사 서버가 `userInput`, `rewardSignal`, `outcomeTags`만 전송합니다.
   - AME 커널은 기억 인출(4-Path Hybrid RAG), FEP 갈등 잠금(`fepThoughtLock`), HOT 기권(`hotAbstention`), 신체 표지(`somaticHint`), 바이트 고정 **`Static Prefix(systemPrompt)` + `Volatile Tail(<system-reminder>)` + `promptCacheKey` + `providerCacheHints`** 패키지를 반환합니다.
2. **Step 2 — 고객 선택 LLM 직접 SSE 스트리밍 호출 (AME 추가 지연 0ms)**
   - 고객사 서버가 자체 보관 중인 LLM API 키(OpenAI, Anthropic Claude, Gemini, DeepSeek, 사내 vLLM/Ollama)로 직접 SSE 스트리밍을 호출하여 유저에게 즉시 토큰을 전달합니다.
3. **Step 3 — `POST /v1/minds/{mindId}/settle` (응답 완료 후 비동기)**
   - 스트림이 끝난 뒤 백그라운드에서 `turnTicketId`, `rawReply`, `usage`(`promptTokens`, `completionTokens`, `cachedTokens`)를 전송해 장기 기억·감정·D3/KV 에포크·사용량을 갱신합니다.

---

## 2. 서버 환경 · 인증 · 멱등성 · 레이트 리밋

| 환경 | Base URL | 용도 | 인증 |
| :--- | :--- | :--- | :--- |
| **Production B2B SaaS** | `https://thesoulthread.com/ame-api` | 실서비스 Mode B / Sealed Kernel (`v4.5.1`) | `X-AME-API-Key` 또는 `Authorization: Bearer` |
| **Hosted Keyless Sandbox** | `https://thesoulthread.com/ame-demo` | OpenAPI 3.1 계약 검증 · 라이브 데모 | 무인증(또는 테스트 키) |
| **Local Contract Sandbox** | `http://127.0.0.1:8090` | `npm run sandbox` 로컬 통합 테스트 | 선택(`AME_API_KEY`) |

- **인증 헤더:** `X-AME-API-Key: <YOUR_AME_API_KEY>` 또는 `Authorization: Bearer <YOUR_AME_API_KEY>`를 동일하게 지원합니다.
- **멱등성 (`Idempotency-Key`):** `POST` 요청 시 `Idempotency-Key: <uuid>`를 전달하면 재시도 시 중복 실행을 방지합니다.
- **레이트 리밋 헤더:** 응답의 `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `429` 시 `Retry-After`를 확인합니다(`@ame/sdk`, `ame_sdk` 자동 재시도 내장).

---

## 3. 전체 API 엔드포인트 명세 (`spec/openapi.yaml` 기준 15개 오퍼레이션)

| 메서드 & 경로 | 인증 | 설명 |
| :--- | :---: | :--- |
| `GET /v1/health` | 공개 | 게이트웨이 상태, 엔진 모드(`sealed-kernel` / `sandbox-contract`), 버전(`4.5.1`) 조회 |
| `GET /v1/livez` | 공개 | 경량 Liveness 프로브 (`{ ok: true, status: "alive" }`) |
| `GET /v1/readyz` | 공개 | 스토리지·커널 Readiness 프로브 (`{ ok: true, status: "ready" }`) |
| `GET /v1/usage` | 필수 | 테넌트 누적 턴, `promptTokens`/`completionTokens`/`cachedTokens` 및 캐시 절감률 조회 |
| `GET /v1/minds` | 필수 | Mind 목록 페이지네이션 조회 (`?limit=50&offset=0`) |
| `POST /v1/minds` | 필수 | 도메인(`game_npc`, `companion_chat`, `counseling_coach`, `custom`)별 Mind 인스턴스 생성 |
| `GET /v1/minds/{mindId}` | 필수 | 단일 Mind 메타데이터 및 `SafeTelemetry` 조회 |
| `DELETE /v1/minds/{mindId}` | 필수 | Mind 인스턴스 및 연관 상태 영구 삭제 |
| `POST /v1/minds/{mindId}/prepare` | 필수 | **Mode B 1단계**: 프롬프트 패키지 + `providerCacheHints` + `turnTicketId` 발급 |
| `POST /v1/minds/{mindId}/settle` | 필수 | **Mode B 2단계**: LLM 원문 응답 및 `usage` 정산 → 기억·감정·도메인 JSON 반영 |
| `POST /v1/minds/{mindId}/turn` | 필수 | **Mode A (Proxy)**: 1회 요청으로 prepare → 일시적 LLM 호출(키 미저장) → settle 수행 |
| `POST /v1/minds/{mindId}/idle-tick` | 필수 | **D2**: 오프라인 공백 시간(`0..720h`) 동안의 일주기/항상성 전이 및 `proactiveHint` 생성 |
| `DELETE /v1/minds/{mindId}/memories/{memoryId}` | 필수 | **D3**: Postgres + Redis 에포크 + 파생 기억 3중 원자적 소거 및 `0.00%` 누출 검증 영수증 발급 |
| `GET /v1/minds/{mindId}/telemetry` | 필수 | **D4**: 무의식 내부 벡터가 엄격히 차단(`d4Redacted: true`)된 안전 텔레메트리 스냅샷 |
| `POST /v1/minds/{mindId}/simulate-batch` | 필수 | LLM 호출 0회로 100K–1M 턴 결정론적 수렴 벤치마크 실행 |

---

## 4. 실전 SDK & cURL 연동 예제 (`@ame/sdk`, `ame_sdk`, `applyCacheHints`)

### 4.1 TypeScript (`@ame/sdk`) Mode B SSE 스트리밍

```ts
import { AmeClient, applyCacheHints } from '@ame/sdk';

const ame = new AmeClient({
  baseUrl: 'https://thesoulthread.com/ame-api',
  apiKey: process.env.AME_API_KEY, // <YOUR_AME_API_KEY>
  authMode: 'bearer',
});

export async function runModeBTurnSSE(mindId: string, userInput: string, onToken: (t: string) => void) {
  const prep = await ame.prepare(mindId, { userInput }, { idempotencyKey: `prep-${Date.now()}` });
  const cacheHints = applyCacheHints(prep, 'openai');

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, // <YOUR_LLM_API_KEY>
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      stream: true,
      stream_options: { include_usage: true },
      temperature: prep.samplingHints.temperature ?? 0.7,
      max_tokens: prep.samplingHints.maxTokens ?? 512,
      messages: [{ role: 'system', content: prep.systemPrompt }, ...prep.messages],
      ...cacheHints.bodyPatch,
    }),
  });

  let fullReply = '';
  let sseBuffer = '';
  let usage;
  const decoder = new TextDecoder();
  const processLine = (rawLine: string) => {
    const line = rawLine.trim();
    if (!line.startsWith('data: ') || line === 'data: [DONE]') return;
    const evt = JSON.parse(line.slice(6));
    const delta = evt.choices?.[0]?.delta?.content;
    if (delta) {
      fullReply += delta;
      onToken(delta);
    }
    if (evt.usage) {
      usage = {
        promptTokens: evt.usage.prompt_tokens,
        completionTokens: evt.usage.completion_tokens,
        cachedTokens: evt.usage.prompt_tokens_details?.cached_tokens ?? 0,
      };
    }
  };
  for await (const chunk of res.body as AsyncIterable<Uint8Array>) {
    sseBuffer += decoder.decode(chunk, { stream: true });
    const lines = sseBuffer.split('\n');
    sseBuffer = lines.pop() ?? '';
    for (const line of lines) processLine(line);
  }
  sseBuffer += decoder.decode();
  if (sseBuffer.trim()) processLine(sseBuffer);

  void ame.settle(mindId, {
    turnTicketId: prep.turnTicketId,
    rawReply: fullReply,
    providerUsed: 'openai',
    modelUsed: 'gpt-4o-mini',
    usage,
  });
}
```

### 4.2 Python (`ame_sdk`) Mode B

```python
import os
from ame_sdk import AmeClient, create_llm_adapter, run_turn_with_local_llm

client = AmeClient(
    base_url=os.environ.get("AME_BASE_URL", "https://thesoulthread.com/ame-api"),
    api_key=os.environ["AME_API_KEY"],  # <YOUR_AME_API_KEY>
    auth_mode="bearer",
)
mind = client.create_mind(
    domain="companion_chat",
    persona={"name": "서연", "role": "AI 동반자", "language": "ko"},
)
adapter = create_llm_adapter(
    provider="openai",
    model="gpt-4o-mini",
    api_key=os.environ["OPENAI_API_KEY"],  # <YOUR_LLM_API_KEY>
)
result = run_turn_with_local_llm(client, mind["mindId"], "안녕 서연아!", adapter)
```

---

## 5. 프로바이더별 KV Prefix Cache & GDPR D3/D4 가이드

| 프로바이더 | 적용 필드 / 헤더 | 효과 |
| :--- | :--- | :--- |
| **OpenAI** | `body.prompt_cache_key = prep.providerCacheHints.openai.prompt_cache_key` | 동일 Mind·에포크 샤드 고정으로 Prefix 캐시 적중률 극대화 |
| **Anthropic Claude** | `system = [{ type: "text", text: prep.systemPrompt, cache_control: { type: "ephemeral" } }]` | 정적 시스템 프리픽스 입력 비용 최대 90% 절감 |
| **DeepSeek / OpenRouter / vLLM** | `body.prompt_cache_key = prep.promptCacheKey` | 자동 프리픽스 캐싱(`56%–85.98%`) |
| **Google Gemini** | `providerCacheHints.gemini.systemInstructionHash` / `cachedContent` | 불변 `systemInstruction` 컨텍스트 캐싱 |

- **OpenAPI 전체 스펙:** [`spec/openapi.yaml`](../spec/openapi.yaml)
- **엔터프라이즈 보안 & D3/D4:** [`docs/enterprise-security.md`](./enterprise-security.md)
- **문의:** [help@artificialmind.me](mailto:help@artificialmind.me)
