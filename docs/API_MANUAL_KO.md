# Artificial Mind Engine (AME) B2B API 연동 매뉴얼 (KO)

> **버전:** `API 1.3.0 / Kernel 4.8.0` (`OpenAPI 3.1`, `v1.1.0` 및 `v1.2.0`과 100% 하위 호환) · **운영 게이트웨이:** `https://artificialmind.me/ame-api` · **무키 샌드박스:** `https://artificialmind.me/ame-demo` · **인터랙티브 웹 매뉴얼:** [`docs/api-manual.html`](./api-manual.html) · **영문 매뉴얼:** [`API_MANUAL_EN.md`](./API_MANUAL_EN.md)

AME는 Mind별 대화 상태를 유지합니다. API로 기억을 삭제하고 공개 텔레메트리를 조회할 수 있습니다.

Mode B에서 고객사 서버는 LLM 키를 공급자에게만 보냅니다. AME는 스트림 전에 프롬프트를 준비합니다. 스트림이 끝나면 응답을 정산합니다.

---

## 1. Mode B (Zero-Key) 아키텍처 흐름도

![AME B2B Mode B (Zero-Key) 아키텍처 흐름도](./charts/ame_mode_b_api_flow_ko.svg)

### 3단계 실행 루프

1. `userInput`으로 `/prepare`를 호출합니다. 응답에는 메시지, `systemPrompt`, 캐시 힌트와 `turnTicketId`가 들어 있습니다.
2. 고객사 서버가 공급자에서 직접 스트림을 받습니다. 스트리밍 경로에는 AME가 없습니다.
3. 완료된 비어 있지 않은 답변과 티켓, 토큰 사용량을 `/settle`로 보냅니다. **같은 Mind의 다음 `/prepare`는 앞선 `/settle`이 끝난 뒤 호출합니다.** `409 ticket_revision_stale`이면 다시 준비하고 새 답변을 생성합니다. 이전 답변을 새 티켓에 보내지 않습니다.

---

## 2. 서버 환경 및 인증 · 멱등성 · 레이트 리밋

| 환경 | Base URL | 용도 | 인증 |
| :--- | :--- | :--- | :--- |
| **Production B2B SaaS** | `https://artificialmind.me/ame-api` | 실서비스 Mode B / Sealed Kernel (`v4.9.0`; 현재 CPU `BM25+` + `FastEmbed` 시각 사이드카 구동, Track A `Qwen3-4B + BGE`는 자체 호스팅 GPU 사이드카 필요) | `X-AME-API-Key` 또는 `Authorization: Bearer` |
| **호스팅 샌드박스** | `https://artificialmind.me/ame-demo` | 공유 데모입니다. 개인정보를 입력하지 마세요. | 공개 |
| **Local Contract Sandbox** | `http://127.0.0.1:8090` | `npm run sandbox` 로컬 통합 테스트 | 선택(`AME_API_KEY`) |

수정된 샌드박스 콘솔은 브라우저별 무작위 `X-AME-Visitor-Token`을 보냅니다. 스크립트에서는 `visitorToken`(TS) 또는 `visitor_token`(Python)에 임의 UUID를 지정하고 다음 호출에도 유지하세요. 토큰이 없으면 목록은 비어 있고 다른 방문자의 Mind를 조회하거나 삭제할 수 없습니다. 샌드박스 `GET /`는 HTML이며 모의 응답과 캐시 추정치는 예시입니다.

### 인증 헤더 (모두 동일하게 지원)

```http
X-AME-API-Key: <YOUR_AME_API_KEY>
```

또는 표준 Bearer 헤더:

```http
Authorization: Bearer <YOUR_AME_API_KEY>
```

### 멱등성 (`Idempotency-Key`) 및 레이트 리밋 헤더

- `/v1/minds`, `/prepare`, `/settle`, `/turn`, `/idle-tick`, `/connectors/{connectorId}/revoke`, `/relationship/event`, `/goals`, `/life/events`, `/simulate-batch`의 각 논리 POST에 `Idempotency-Key`를 하나 정합니다. 키는 최대 255자입니다. 재시도에는 같은 키와 본문을 씁니다. 본문이 다르면 `409 idempotency_key_reuse`입니다. (`/relationship/event`와 `/life/events`는 본문의 `operationId` 기반 멱등 재생도 함께 지원합니다.)
- 재생은 영구적이지 않으며 삭제 후에는 보장되지 않습니다. 재생된 응답은 `X-Idempotent-Replay: true`를 포함합니다.
- 분당 제한을 켜면 `X-RateLimit-Limit`과 `X-RateLimit-Remaining`이 붙습니다. `Retry-After`가 있으면 지정한 초 이상 기다립니다. 배치 동시성·할당량 오류는 대기 시간을 주지 않을 수 있습니다.
- JSON 본문 상한은 1 MiB(1,048,576바이트)입니다. `userInput`, `rawReply`, `backstory`는 각각 UTF-16 코드 단위 32,000개까지입니다. 모델·화자·페르소나 이름·역할·태그 같은 레이블 길이 상한은 UTF-16 코드 단위 256개입니다. 태그·음성 예시·특성·사용자 정의 필드는 각각 최대 32개입니다. 음성 예시 하나의 길이 상한은 2,000입니다. 공급자 순서는 16개까지입니다. LLM 키 길이 상한은 8,192입니다. 기본 URL 길이 상한은 2,048입니다.
- `eventTimestampIso`와 `occurredAt`에는 `Z` 또는 오프셋을 포함한 날짜·시각을 씁니다. 유닉스 에포크부터 현재 시각 이후 366일까지 허용합니다. 생략하면 Mind 시계를 사용합니다.

---

SDK는 GET·DELETE 또는 멱등성 키가 있는 POST의 일시적 장애만 재시도합니다. 요청 시간 제한은 기본 180초(`timeoutMs` / `timeout`), 서버 지연 상한은 기본 60초(`maxRetryAfterMs` / `max_retry_after`)입니다. 서버가 이보다 긴 대기를 요구하면 조기 재시도하지 않고 오류를 반환합니다.

## 3. API 엔드포인트

| 메서드 & 경로 | 인증 | 설명 |
| :--- | :---: | :--- |
| `GET /` | 공개 | 서비스·버전·프로브 경로 |
| `GET /v1/health` | 공개 | 게이트웨이 상태, 엔진 모드(`sealed-kernel` / `sandbox-contract`), 버전(`4.8.0`) 조회 |
| `GET /v1/livez` | 공개 | 경량 Liveness 프로브 (`{ ok: true, status: "alive" }`) |
| `GET /v1/readyz` | 공개 | 준비 상태·저장소·프로세스 누적 `persistFailures` / `readFailures` |
| `GET /v1/presets` | 공개 | **v4.8 / v4.9**: 5-티어 SLM 프리셋(`nano_on_device`..`frontier_full`) + 9종 목적·언어별 프리셋(`purposePresets`) + `multiLlmCapabilities` 조회 |
| `POST /v1/presets/resolve` | 필수 | **자동 하이브리드 드라이런 미리보기**: LLM 호출 0회·비밀키 미노출로 `presetId`·`llms`(1~6개)·`llmStrategy` 해석 결과 반환 |
| `GET /v1/usage` | 필수 | 테넌트의 Mind·턴·토큰 수. Mode B 토큰은 고객 보고값 |
| `GET /v1/minds` | 필수 | 페이지별 목록. 저장된 측정값이 부족하면 텔레메트리 생략 |
| `POST /v1/minds` | 필수 | 테넌트 할당량 내 Mind 생성 (5개 내장 도메인: `game_npc`, `companion_chat`, `counseling_coach`, `personal_agent`, `custom`) |
| `GET /v1/minds/{mindId}` | 필수 | 단일 Mind 메타데이터 및 `SafeTelemetry` 조회 |
| `DELETE /v1/minds/{mindId}` | 필수 | Mind 삭제 후 검사 범위를 명시한 영수증 반환 |
| `POST /v1/minds/{mindId}/prepare` | 필수 | **Mode B 1단계**: 프롬프트 패키지 + `providerCacheHints` + `turnTicketId` 및 선택적 `actionRiskGate` (`actionCandidate` + `connectorContext`) 발급 |
| `POST /v1/minds/{mindId}/settle` | 필수 | **Mode B 2단계**: LLM 원문 응답·`usage` 및 선택적 `connectorContext` / `actionOutcome` 정산 → 기억·감정·도메인 JSON 반영 |
| `POST /v1/minds/{mindId}/turn` | 필수 | Mode A: 한 요청으로 준비·공급자 호출·`actionRiskGate` 평가·정산. 단일 `llm`뿐 아니라 `presetId`+`presetAuth` 자동 하이브리드 및 직접 `llms`(1~6개)+`llmStrategy` 지원 (`/turn/stream` SSE 동일 지원) |
| `POST /v1/minds/{mindId}/turn/stream` | 필수 | Mode A SSE 스트리밍: `/turn`과 동일한 요청 본문 지원(합의·엄격 JSON·검증기 승격 시 자동 버퍼링 후 방출) |
| `POST /v1/minds/{mindId}/idle-tick` | 필수 | **D2**: 오프라인 공백 구간 상태 전이, `proactiveHint` 및 선택적 `proactiveVerdict` (`proactiveTriggerInput`) 생성 |
| `POST /v1/minds/{mindId}/connectors/{connectorId}/revoke` | 필수 | **D3 커넥터 연쇄 철회**: OAuth/MCP 커넥터 기억 일괄 무효화 (`{ reason?, cascadeMemories? }`, `Idempotency-Key` 지원) |
| `POST /v1/minds/{mindId}/egress-check` | 필수 | **D4 송신 방화벽**: 외부 전송 전 `payloadText`에서 D4 표지·원문 자격증명·철회 ID·`expectedEpoch` 불일치 검사 |
| `GET /v1/minds/{mindId}/memories` | 필수 | 기억 목록 조회 (`epistemicTier`, `connectorId`, `category`, `includeRevoked`, `limit`, `offset` 필터) → `{ mindId, revocationEpoch, memories, total, limit, offset }` |
| `POST /v1/minds/{mindId}/memories` | 필수 | 대화 턴 증가 없이 외부 기억 등록 (`201`, `connectorId`, `category`, `tags`, `epistemicTier`) → 평탄화 `{ ...MemoryRecord, mindId, revocationEpoch }` (`turnIndex: 0`) |
| `POST /v1/minds/{mindId}/memories/search` | 필수 | 기억 하이브리드 검색 (`limit`, `epistemicTier`, `connectorId`, `category`, `includeRevoked`; `topK`/`epistemicTiers` 별칭 허용) → `{ mindId, query, revocationEpoch, totalMatches, results }` |
| `DELETE /v1/minds/{mindId}/memories/{memoryId}` | 필수 | 지정한 기억을 삭제하고 검사 범위가 있는 영수증을 반환 |
| `GET /v1/minds/{mindId}/telemetry` | 필수 | **D4**: 무의식 내부 벡터가 엄격히 차단(`d4Redacted: true`)된 안전 텔레메트리 스냅샷 |
| `GET /v1/minds/{mindId}/config` | 필수 | Mind별 제어 평면 설정 조회(`cognitiveProfile`, `modules` 스위치, `modelTier`, `safetyPolicy`, `persona.bigFive`/`attachmentStyle`, `estimatedKernelLatencyMs`) |
| `PATCH /v1/minds/{mindId}/config` | 필수 | Mind별 인지 프로파일·모듈 스위치(`off`/`shadow`/`enforce`)·모델 티어·토큰 예산·안전 정책·Big Five/애착 유형 갱신 |
| `GET /v1/minds/{mindId}/relationship` | 필수 | **D4**: 10축 관계 궤적(EMA-7/30), 관계 단계(`stage`), 사용자 모델 요약, 활성 기표 수, 최근 대화 계획 조회 |
| `POST /v1/minds/{mindId}/relationship/event` | 필수 | 관계 축 델타(`delta` `-25..25`) 명시 기록 (`operationId`·`Idempotency-Key` 멱등 지원 → `RecordRelationshipEventResponse`) |
| `GET /v1/minds/{mindId}/narrative` | 필수 | **D4**: 3단계 내러티브 정체성 가설(`hypothesis` / `established` / `fading`) 및 단계별 개수 조회 |
| `GET /v1/minds/{mindId}/goals` | 필수 | **D4**: 테넌트 격리된 Mind 목표, 우선순위 티어 5종, 활성/유예 의도(`activeIntention` / `suspendedIntentions`) 조회 |
| `POST /v1/minds/{mindId}/goals` | 필수 | 테넌트 격리된 목표 생성 및 의도 활성화 (`201`, `{ goal, goals }`, `Idempotency-Key` 지원) |
| `PATCH /v1/minds/{mindId}/goals/{goalId}` | 필수 | 목표 상태(`status`), 동기 신호(`signal`: `progress`/`block`/`resume`/`dormant`/`abandon`/`complete`), 진행률(`progressPct`) 갱신 |
| `GET /v1/minds/{mindId}/threads` | 필수 | **D4**: 미결·이행·만료 대화 스레드(`promise` / `deferral` / `joint`) 및 `openCount` 조회 |
| `GET /v1/minds/{mindId}/life` | 필수 | **D4**: 테넌트 격리 라이프 레저 이벤트, 컴파일된 습관 수, retick 상태, 턴 길이/질문/온도 밴드(`turnBehavior`) 조회 |
| `POST /v1/minds/{mindId}/life/events` | 필수 | 테넌트 격리 라이프 이벤트 기록 (`operationId`·`Idempotency-Key` 멱등 지원 → `RecordLifeEventResponse`) |
| `GET /v1/minds/{mindId}/traces` | 필수 | **D4**: 링 버퍼 감사 추적 조회 (`?limit=50`, `1..200`, 최근 순으로 `totalStored`와 `traces[]` 반환) |
| `POST /v1/minds/{mindId}/simulate-batch` | 필수 | LLM 호출 없는 결정론 시뮬레이션. OFF 팔은 고정 규칙의 참조선이며 측정값이 아님 |

### 3.1 마인드 상태 조회 & 응답 필드 레퍼런스 (D4 격리 포함)

아래 표는 읽기/제어 엔드포인트가 반환하는 공개 필드와 D4 경계에서 항상 차단되는 내부 상태를 구분합니다.

| 엔드포인트 / 스키마 | 읽기·제어 가능한 공개 필드 | D4 격리 대상 (절대 미노출) |
| :--- | :--- | :--- |
| `GET /v1/minds/{mindId}/telemetry` (`SafeTelemetry`) | `affectiveBand`, `fepMode`, `freeEnergy` (비평가 키는 `freeEnergyBand`: `low`\|`mid`\|`high`), `hotAbstained`, `kvPrefixEpoch`, `estimatedPrefixCachePct`, `activeMemoryCount`, `revocationEpoch`, `somaticTrend`, `relationshipStage`, `socialStrategy`, `activeGoalCount`, `openThreadCount`, `lengthBand`, `establishedNarrativeCount`, `llmLatencyMs`, `tokenUsage`, `escalatedToTier2`, `escalationReasons`, `effectiveProvider`, `effectiveModel`, `d4Redacted` | 원시 내부 정서·생리·내분비 및 상태 제어 벡터 (D4 경계에서 엄격히 차단) |
| `GET/PATCH /v1/minds/{mindId}/config` (`MindConfigResponse`) | `mindId`, `tenantId`, `domain`, `cognitiveProfile`, `modelTier`, `promptTokenBudget`, `plainTextMode`, `modules` (모듈 스위치 `off`\|`shadow`\|`enforce`), `activeModules`, `safetyPolicy`, `persona` (`name`, `role`, `language`, `bigFive`, `attachmentStyle`), `estimatedKernelLatencyMs`, `updatedAt` | 내부 보정 가중치 및 비공개 커널 설정 매개변수 |
| `GET /v1/minds/{mindId}/relationship` (`RelationshipStateResponse`) | `mindId`, `stage`, `overallScore` (`0..100`), `primaryTrend`, `axes[]` (10개 축 `value`/`ema7`/`ema30`/`trend`/`evidenceCount`), `recentEvents[]`, `userModel` (`preferredTone`, `inferredLanguage`, `recurringTopics`, `trustTrajectory`, `interactionCount`), `activeSignifierCount`, `lastDialoguePlan` (`baseAct`, `primaryStrategy`, `secondaryStrategies`, `maxQuestions`), `d4Redacted` | 내부 관계 그래프 가중치, 자기개방 풀, 내부 계보 참조, 원시 사용자 벡터 및 전략 계획 |
| `GET /v1/minds/{mindId}/narrative` (`NarrativeStateResponse`) | `mindId`, `establishedCount`, `hypothesisCount`, `fadingCount`, `models[]` (`modelId`, `modelKey`, `statement`, `stage`, `confidence`, `independentRootCount`, `distinctDayCount`, `spanHours`, `sourceMemoryIds`, `lastEvidenceAt`, `updatedAt`), `d4Redacted` | 내부 근거 구조 및 원시 서사 루트 데이터 |
| `GET/POST /v1/minds/{mindId}/goals` & `PATCH /{goalId}` (`GoalsStateResponse`) | `mindId`, `tenantId`, `priorityTiers`, `goals[]` (`goalId`, `title`, `description`, `priorityTier`, `status`, `progressPct`, `sourceMemoryIds`, `createdAt`, `updatedAt`), `activeIntention`, `suspendedIntentions[]`, `d4Redacted` | 내부 목표 중재 가중치 및 원시 의도 버퍼 |
| `GET /v1/minds/{mindId}/threads` (`ThreadsStateResponse`) | `mindId`, `openCount`, `threads[]` (`threadId`, `kind`: `promise`\|`deferral`\|`joint`, `topic`, `status`, `createdTurn`, `lastTouchedTurn`, `sourceMemoryIds`), `d4Redacted` | 원시 발췌 버퍼 및 내부 주의 점수 |
| `GET /v1/minds/{mindId}/life` & `POST /events` (`LifeStateResponse`) | `mindId`, `tenantId`, `totalEvents`, `recentEvents[]`, `compiledHabitsCount`, `lastRetickStatus`, `lastRetickElapsedMs`, `turnBehavior` (`lengthBand`, `maxQuestions`, `temperatureOffset`, `situation`), `d4Redacted` | 내부 습관 점수·활성도 및 턴 상태 벡터 |
| `GET /v1/minds/{mindId}/traces?limit=50` (`TracesResponse`) | `mindId`, `totalStored` (최대 200개 링 버퍼), `traces[]` (`traceId`, `kind`, `turnIndex`, `timestamp`, `summary`, `metadata`), `d4Redacted` | 원시 내부 트레이스 페이로드, 미마스킹 커널 벡터, 웹훅 서명 비밀키 |

#### `GET /v1/minds/{mindId}/telemetry` 응답 예시

```json
{
  "affectiveBand": "warm",
  "fepMode": "automatic_low_fe",
  "freeEnergyBand": "low",
  "hotAbstained": false,
  "kvPrefixEpoch": 3,
  "estimatedPrefixCachePct": 86.4,
  "activeMemoryCount": 24,
  "revocationEpoch": 1,
  "somaticTrend": "positive_reinforcement",
  "relationshipStage": "companion",
  "socialStrategy": "VALIDATE",
  "activeGoalCount": 2,
  "openThreadCount": 1,
  "lengthBand": "usual",
  "establishedNarrativeCount": 1,
  "llmLatencyMs": 412,
  "tokenUsage": { "promptTokens": 1240, "completionTokens": 96, "cachedTokens": 1071 },
  "escalatedToTier2": false,
  "effectiveProvider": "openrouter",
  "effectiveModel": "upstage/solar-mini-4-5",
  "d4Redacted": true
}
```
> **비평가(`eval` 스코프 외) 테넌트 키:** 응답 직렬화 시 숫자 `freeEnergy` 대신 구간 문자열 `"freeEnergyBand": "low" | "mid" | "high"`가 반환됩니다.

#### `GET /v1/minds/{mindId}/relationship` 응답 예시

```json
{
  "mindId": "mind_example",
  "stage": "companion",
  "overallScore": 64.5,
  "primaryTrend": "rising",
  "axes": [
    { "axis": "trust", "value": 68.4, "ema7": 66.1, "ema30": 61.8, "trend": "rising", "evidenceCount": 9 },
    { "axis": "closeness", "value": 61.2, "ema7": 59.5, "ema30": 54.0, "trend": "rising", "evidenceCount": 7 }
  ],
  "recentEvents": [
    {
      "eventId": "rel_7a91f02c8810e4b1",
      "mindId": "mind_example",
      "axis": "trust",
      "delta": 4.5,
      "before": 63.9,
      "after": 68.4,
      "confidence": 0.92,
      "sourceMemoryIds": ["mem_104"],
      "operationId": "turn_14_trust",
      "createdAt": "2026-12-12T07:10:00.000Z"
    }
  ],
  "userModel": {
    "preferredTone": "warm",
    "inferredLanguage": "ko",
    "recurringTopics": ["tea", "architecture"],
    "trustTrajectory": "rising",
    "interactionCount": 14
  },
  "activeSignifierCount": 5,
  "lastDialoguePlan": {
    "baseAct": "answer",
    "primaryStrategy": "VALIDATE",
    "secondaryStrategies": ["FOLLOW_UP"],
    "maxQuestions": 1
  },
  "d4Redacted": true
}
```

#### `GET /v1/minds/{mindId}/narrative` 응답 예시

```json
{
  "mindId": "mind_example",
  "establishedCount": 1,
  "hypothesisCount": 1,
  "fadingCount": 0,
  "models": [
    {
      "modelId": "nar_3c82e109f4a21b",
      "modelKey": "routine_evening_reflection",
      "mindId": "mind_example",
      "statement": "User unwinds by reviewing daily design notes over oolong tea.",
      "stage": "established",
      "independentRootCount": 3,
      "distinctDayCount": 4,
      "spanHours": 96.5,
      "sourceMemoryIds": ["mem_18", "mem_52", "mem_104"],
      "lastEvidenceAt": "2026-12-12T07:10:00.000Z",
      "updatedAt": "2026-12-12T07:10:00.000Z"
    }
  ],
  "d4Redacted": true
}
```

---

## 4. 핵심 페이로드

### 4.1 로컬 봉인 게이트웨이의 실제 `/prepare` 응답

로컬 봉인 게이트웨이 응답의 주요 필드입니다. 식별자와 캐시 값은 요청마다 다르며, 프롬프트 원문과 기억 문맥은 생략했습니다.

```json
{
  "turnTicketId": "tkt_example",
  "mindId": "mind_example",
  "domain": "companion_chat",
  "providerCacheHints": {
    "promptCacheKey": "example-prefix-0",
    "staticPrefixHash": "example-prefix-hash",
    "openai": {
      "prompt_cache_key": "example-prefix-0",
      "prompt_cache_retention": "24h"
    },
    "anthropic": {
      "cache_control": {
        "type": "ephemeral",
        "ttl": "1h"
      },
      "systemCacheControl": {
        "type": "ephemeral",
        "ttl": "1h"
      },
      "historyBreakpointIndex": null
    },
    "gemini": {
      "cachedContentHint": "example-prefix-0",
      "systemInstructionHash": "example-prefix-hash"
    },
    "deepseek": {
      "prefixCacheKey": "example-prefix-0"
    },
    "openrouter": {
      "prompt_cache_key": "example-prefix-0",
      "stickyProviderRecommended": true
    },
    "vllm": {
      "prefixCacheKey": "example-prefix-0"
    }
  }
}
```

### 4.2 `/settle` 요청

```json
{
  "turnTicketId": "tkt_example",
  "rawReply": "Let me check our active memories carefully.",
  "providerUsed": "openai",
  "modelUsed": "gpt-4o-mini",
  "usage": {
    "promptTokens": 420,
    "completionTokens": 28,
    "cachedTokens": 310
  }
}
```

---

## 5. 실전 연동 예제

SDK는 npm·PyPI에 게시하지 않았습니다. 레지스트리 이름 대신 검토한 저장소의 로컬 경로에서 SDK를 설치합니다. 애플리케이션 디렉터리에서 실행합니다.

```bash
git clone https://github.com/bearrhee/artificial-mind-engine.git
npm install ./artificial-mind-engine/packages/sdk-ts
python -m pip install ./artificial-mind-engine/packages/sdk-python
```

### 5.1 cURL 빠른 검증

```bash
export AME_BASE_URL="https://artificialmind.me/ame-api"
export AME_API_KEY="<YOUR_AME_API_KEY>"

CREATE_KEY=$(node -p "crypto.randomUUID()")
TURN_KEY=$(node -p "crypto.randomUUID()")
MIND_ID=$(curl -fsS -X POST "$AME_BASE_URL/v1/minds" \
  -H "Authorization: Bearer $AME_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $CREATE_KEY" \
  -d '{
    "domain": "companion_chat",
    "persona": { "name": "Aria", "role": "AI Companion", "language": "en" }
  }' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).mindId)")

PREP=$(curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/prepare" \
  -H "X-AME-API-Key: $AME_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: prepare-$TURN_KEY" \
  -d '{ "userInput": "Do you remember my favorite tea?" }')

TICKET_ID=$(echo "$PREP" | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).turnTicketId)")

curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/settle" \
  -H "X-AME-API-Key: $AME_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: settle-$TICKET_ID" \
  -d "{
    \"turnTicketId\": \"$TICKET_ID\",
    \"rawReply\": \"Let me check our active memories carefully.\",
    \"providerUsed\": \"openai\",
    \"modelUsed\": \"gpt-4o-mini\",
    \"usage\": { \"promptTokens\": 420, \"completionTokens\": 28, \"cachedTokens\": 310 }
  }"
```

```bash
# Mode A alternative (mock provider, no external LLM call).
TURN_KEY=$(node -p "crypto.randomUUID()")
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/turn" \
  -H "Authorization: Bearer $AME_API_KEY" -H 'Content-Type: application/json' \
  -H "Idempotency-Key: turn-$TURN_KEY" \
  -d '{"userInput":"Hello","llm":{"provider":"mock","model":"mock"}}'
```

### 5.2 TypeScript: 공급자 SSE와 Mind별 직렬 큐

이 예제는 워커 하나에서 완성된 답변을 정산 성공까지 보관합니다. 같은 Mind의 다음 턴은 `/prepare` 전에 보류된 티켓·본문·멱등 키 그대로 정산을 재전송합니다. 재전송이 실패하면 새 턴을 시작하지 않습니다. 정산이 `400`, `404`, `409` 같은 종결 오류로 실패하면 보류 항목을 지우고 이전 턴의 정산을 확인할 수 없다고 알립니다. 만료되었거나 무효·오래된 티켓은 같은 본문으로 재시도할 수 없으며, 성공 응답만 유실된 뒤 `404`/`409`가 반환됐다면 이미 반영됐을 수 있습니다. 준비나 스트림 실패는 해당 호출만 거절합니다. 여러 워커나 재시작에 걸쳐 복구하려면 보류 항목을 영속 저장하고 Mind별로 직렬 처리하세요.

```ts
import { AmeApiError, AmeClient, applyCacheHints, type SettleTurnRequest } from '@ame/sdk';
import { randomUUID } from 'node:crypto';

const ame = new AmeClient({ baseUrl: 'https://artificialmind.me/ame-api', apiKey: process.env.AME_API_KEY });
const queues = new Map<string, Promise<void>>();
const pending = new Map<string, { body: SettleTurnRequest; idempotencyKey: string }>();

async function settlePending(mindId: string) {
  const entry = pending.get(mindId);
  if (!entry) return;
  try {
    await ame.settle(mindId, entry.body, { idempotencyKey: entry.idempotencyKey });
  } catch (error) {
    if (error instanceof AmeApiError && (error.status === 400 || error.status === 404 || error.status === 409)) {
      pending.delete(mindId);
      throw new Error(`Turn ${entry.body.turnTicketId}: terminal settle error (${error.status}); commit not confirmed`, { cause: error });
    }
    throw error; // Keep the exact body and key for the next attempt.
  }
  pending.delete(mindId);
}

export function streamModeBTurn(mindId: string, userInput: string, onDelta: (text: string) => void) {
  const previous = queues.get(mindId) ?? Promise.resolve();
  const next = previous.catch(() => {}).then(async () => {
    await settlePending(mindId);
    const key = randomUUID();
    const prep = await ame.prepare(mindId, { userInput }, { idempotencyKey: `prepare-${key}` });
    const hints = applyCacheHints(prep, 'openai');
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', stream: true, stream_options: { include_usage: true },
        messages: [{ role: 'system', content: prep.systemPrompt }, ...prep.messages], ...hints.bodyPatch }),
    });
    if (!res.ok || !res.body || !res.headers.get('content-type')?.startsWith('text/event-stream')) {
      throw new Error(`Expected an SSE response; HTTP ${res.status}`);
    }
    let fullReply = '', buffer = '', done = false;
    let usage: { promptTokens?: number; completionTokens?: number; cachedTokens?: number } | undefined;
    function line(raw: string) {
      const value = raw.trim();
      if (!value.startsWith('data:')) return;
      const data = value.slice(5).trim();
      if (data === '[DONE]') { done = true; return; }
      const event = JSON.parse(data);
      if (event.error) throw new Error('Provider stream failed');
      const delta = event.choices?.[0]?.delta?.content;
      if (delta) { fullReply += delta; onDelta(delta); }
      if (event.usage) usage = { promptTokens: event.usage.prompt_tokens,
        completionTokens: event.usage.completion_tokens, cachedTokens: event.usage.prompt_tokens_details?.cached_tokens };
    }
    for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
      const lines = (buffer + chunk).split('\n');
      buffer = lines.pop()!;
      for (const item of lines) line(item);
    }
    if (buffer.trim()) line(buffer);
    if (!done || !fullReply.trim()) throw new Error('Empty or incomplete stream; not settled');
    pending.set(mindId, { idempotencyKey: `settle-${prep.turnTicketId}`, body: {
      turnTicketId: prep.turnTicketId, rawReply: fullReply, providerUsed: 'openai', modelUsed: 'gpt-4o-mini', usage } });
    await settlePending(mindId);
  });
  queues.set(mindId, next);
  return next.finally(() => { if (queues.get(mindId) === next) queues.delete(mindId); });
}
```

### 5.3 Python: 동기 Mode B (SSE 아님)

```python
import os
from uuid import uuid4
from ame_sdk import AmeClient, create_llm_adapter

ame = AmeClient(base_url="https://artificialmind.me/ame-api", api_key=os.environ["AME_API_KEY"])
mind = ame.create_mind(domain="companion_chat", persona={"name": "Aria", "role": "Companion"},
                       idempotency_key=str(uuid4()))
prep = ame.prepare(mind["mindId"], user_input="Do you remember my favorite tea?", idempotency_key=str(uuid4()))
adapter = create_llm_adapter(provider="openai", model="gpt-4o-mini", api_key=os.environ["OPENAI_API_KEY"])
reply = adapter.generate(prep)
if not reply or not reply.strip():
    raise RuntimeError("Empty completion; not settled")
ame.settle(mind["mindId"], turn_ticket_id=prep["turnTicketId"], raw_reply=reply,
           provider_used=adapter.provider, model_used=adapter.model, usage=adapter.last_usage,
           idempotency_key="settle-" + prep["turnTicketId"])
```

### 5.4 Fastify: 5.2의 함수로 스트리밍

```js
app.post('/api/chat/:mindId/stream', async (request, reply) => {
  // Authenticate the client and check Mind ownership in your application before this handler.
  reply.hijack();
  const out = reply.raw;
  out.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  try {
    await streamModeBTurn(request.params.mindId, request.body.userInput, (token) => {
      out.write(`data: ${JSON.stringify({ token })}\n\n`);
    });
    out.end('event: done\ndata: {}\n\n');
  } catch {
    out.end('event: error\ndata: {"message":"Turn did not complete"}\n\n');
  }
});
```

---

## 6. 프로바이더별 KV Prefix Cache 적용 가이드

캐시 힌트 적용 여부는 공급자와 모델에 따라 다릅니다.

| 프로바이더 | 적용 필드 / 헤더 | 설명 |
| :--- | :--- | :--- |
| OpenAI | `openai.prompt_cache_key`, `openai.prompt_cache_retention` | 장기 보존을 지원하는 모델에서만 supportsExtendedRetention(TS) 또는 supports_extended_retention(Python) 옵션을 켭니다. |
| Anthropic | `anthropic.cache_control`, `anthropic.historyBreakpointIndex` | 정적 시스템 블록에 캐시 지시를 적용합니다. 기록 중단점이 있으면 사용합니다. |
| DeepSeek / OpenRouter / vLLM | `deepseek.prefixCacheKey`, `openrouter.prompt_cache_key`, `vllm.prefixCacheKey` | 공급자별 지원 여부를 확인합니다. 힌트는 캐시 적중 측정값이 아닙니다. |
| Google Gemini | `gemini.cachedContentHint`, `gemini.systemInstructionHash` | 식별자만 반환합니다. 명시적 캐시에는 고객이 공급자의 `cachedContents` 리소스를 생성합니다. |

---

## 7. 오류·삭제 영수증·사용량

`error`는 소문자 코드입니다. `code`는 같은 코드의 대문자 별칭입니다. 분당 제한 응답은 `retryAfterSec`와 `retryAfterSeconds`를 함께 반환합니다.

| HTTP | 코드 | 대응 |
|---|---|---|
| `400` | `INVALID_REQUEST` / `BAD_REQUEST` / `INVALID_LLM_BASE_URL` / `MISSING_BASE_URL` | 스키마·시각·필드 길이·URL을 확인합니다. `tokenSurrogateRef`에는 불투명 대리자 ID만 허용하며 원문 자격증명(`sk-`, `ghp_`, `Bearer`, JWT `eyJ...` 등)은 HTTP `400`으로 거부됩니다. |
| `401` | `UNAUTHORIZED` | 인증 키를 확인합니다. |
| `404` | `NOT_FOUND` / `MIND_NOT_FOUND` / `MEMORY_NOT_FOUND` / `TICKET_NOT_FOUND` | 경로와 테넌트를 확인합니다. 티켓이 만료되었거나 소비되었을 수 있습니다. |
| `409` | `TICKET_REVISION_STALE` / `IDEMPOTENCY_INVALIDATED` | 현재 상태로 다시 준비합니다. |
| `409` | `IDEMPOTENCY_KEY_REUSE` | 원래 본문을 쓰거나 새 작업에 다른 키를 사용합니다. |
| `413` | `BAD_REQUEST` | 본문을 1 MiB 이하로 줄입니다. |
| `429` | `RATE_LIMITED` / `MIND_QUOTA_EXCEEDED` / `PENDING_TICKET_QUOTA_EXCEEDED` | 배치 슬롯 또는 분당 제한 해제를 기다립니다. Mind 할당량이면 기존 Mind를 삭제합니다. 대기 티켓은 테넌트당 최대 50개입니다. 먼저 정산합니다. |
| `429` | `MIND_QUOTA_UNAVAILABLE` | 저장소에서 할당량을 확인하지 못했습니다. 준비 상태를 확인한 뒤 재시도합니다. |
| `500` | `INTERNAL_ERROR` / `MIND_DELETE_INCOMPLETE` | 오류를 삭제 영수증으로 취급하지 않습니다. |
| `502` | `UPSTREAM_LLM_ERROR` / `UPSTREAM_LLM_EMPTY` | 재시도 전에 공급자 상태를 확인합니다. |
| `503` | `AUTH_NOT_CONFIGURED` / `DATABASE_UNREACHABLE` / `SESSION_CAPACITY_BUSY` | 인증 설정·준비 상태·세션 용량을 확인합니다. |

- 삭제 요청은 해당 Mind 또는 기억을 서비스에서 지웁니다. 영수증은 인증이나 외부 감사가 아닙니다.
- Mind 또는 기억 삭제 영수증의 `residualCount`는 `verificationScope` 범위 내 잔여 건수입니다. 범위는 `process-memory` 또는 `process-memory+postgres`입니다. 호환 필드 `residualLeakCheck`는 성공·실패 표지이며 측정 비율이 아닙니다. 백업·복제본·다른 프로세스·공급자 저장소는 검사 대상이 아닙니다. Mind 삭제 후 테넌트 사용량은 Mind 식별자 없이 남습니다.
- D4는 `TurnResult.telemetry`와 `/telemetry`에서 내부 벡터를 제외합니다. 응답에 `d4Redacted: true`를 표시합니다.
- `/usage`는 `totalMinds`, `totalTurns`(정산 턴과 프록시 턴의 합), `totalPromptTokens`, `totalCompletionTokens`, `totalCachedTokens`를 반환합니다. `estimatedCacheHitPct`는 비용 절감률이 아니라 토큰 비율입니다. 생성·정산 성공은 영속 저장 확인이 아닙니다. `/v1/readyz`의 프로세스 누적 `persistFailures`를 확인합니다.

---

## 8. 퍼스널 에이전트 및 명시적 기억 관리 API (`v1.2.0`)

`v1.2.0`은 `v1.1.0`과 100% 하위 호환되며, 5개 내장 도메인(`"game_npc"`, `"companion_chat"`, `"counseling_coach"`, `"personal_agent"`, `"custom"`)과 퍼스널 에이전트 전용 기능을 제공합니다.

### 8.1 행동 전 위험 게이트 (`/prepare`, `/turn`, `/settle`)
`/prepare` 또는 `/turn`에 `actionCandidate`와 `connectorContext`를 함께 전달하고(`/settle`에는 `connectorContext` / `actionOutcome` 전달), 응답의 `actionRiskGate` 판정을 확인합니다.

```json
{
  "actionRiskGate": {
    "decision": "require_hitl",
    "reasonCode": "irreversible_external_write_needs_hitl",
    "requiresUserConfirmation": true
  }
}
```
- `decision`: `"allow" | "allow_with_audit" | "require_hitl" | "abstain_block"`.
- `actionOutcome.status` (`/settle`): `"executed" | "cancelled" | "hitl_pending" | "failed" | "blocked"`.
- **자격증명 위생 (`400`)**: `connectorContext.tokenSurrogateRef`에 원문 자격증명(`sk-`, `ghp_`, `Bearer`, JWT `eyJ...` 등)을 넣으면 HTTP `400`으로 거부됩니다.

### 8.2 커넥터 연쇄 철회 · 능동 기상 · 송신 방화벽 · 기억 관리

```bash
# 1. OAuth/MCP 커넥터 해제 시 D3 연쇄 기억 무효화 (Idempotency-Key 지원)
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/connectors/conn_gmail_01/revoke" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -H "Idempotency-Key: revoke-$(node -p 'crypto.randomUUID()')" \
  -d '{"reason":"user_disconnected_oauth","cascadeMemories":true}'
# -> { mindId, connectorId, revokedAtIso, revocationEpoch, invalidatedMemoriesCount, status: "revoked" }

# 2. VM 밖 능동 기상 판정 (/idle-tick)
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/idle-tick" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{"elapsedHours":6.5,"proactiveTriggerInput":{"triggerKind":"calendar_due","urgencyScore":0.85,"userFocusState":"idle"}}'
# -> proactiveVerdict: { shouldWakeUp, channel: "silent"|"digest"|"push", reason, cooldownSeconds }

# 3. 외부 전송 전 D4 송신 방화벽 검사
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/egress-check" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{"targetChannel":"email","payloadText":"내일 오후 3시 회의가 확정되었습니다.","expectedEpoch":1}'
# -> { mindId, targetChannel, verdict: "pass"|"redact"|"block", redactions: [{ rule, match, replacement }], matchedRules, revocationEpoch, checkedAtIso, sanitizedPreview? }

# 4. 대화 턴 증가 없는 명시적 기억 등록·조회·검색
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/memories" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{"content":"오전 회의를 선호합니다.","connectorId":"conn_gcal_01","category":"preference","tags":["calendar"],"epistemicTier":"T1_verified_user"}'
# -> 평탄화 IngestMemoryResponse: { memoryId, summary, content, salience, turnIndex: 0, ..., mindId, revocationEpoch }

curl -fsS "$AME_BASE_URL/v1/minds/$MIND_ID/memories?connectorId=conn_gcal_01&limit=20&offset=0" \
  -H "X-AME-API-Key: $AME_API_KEY"
# -> { mindId, revocationEpoch, memories, total, limit, offset }

curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/memories/search" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{"query":"오전 회의 선호","limit":5,"connectorId":"conn_gcal_01","includeRevoked":false}'
# -> { mindId, query, revocationEpoch, totalMatches, results } (topK/epistemicTiers 별칭도 허용)
```

### 8.3 SDK 메서드 (`v1.2.0 / v1.3.0`)
- **TypeScript (`@ame/sdk`)**: `defineDomainProfile({ id: "personal_agent" })`, `revokeConnector`, `checkEgress`, `listMemories`, `ingestMemory`, `searchMemories`.
- **Python (`ame_sdk` / `ame-sdk`)**: `DOMAIN_PROFILES["personal_agent"]`, `revoke_connector`, `check_egress`, `list_memories`, `ingest_memory`, `search_memories`.

---

## 9. `v4.8` 5-티어 적응형 SLM 옵션 · `GET /v1/presets` · 벤치마크 (`API 1.3.0`)

`API 1.3.0` (`Kernel v4.8.0`, `v1.1.0`/`v1.2.0`과 100% 하위 호환)은 소형 모델(SLM)용 적응형 컨텍스트 예산 제어, 비기억 턴 오버헤드 절감, 결정론적 시간·기억 접지, 2-Tier 하이브리드 MoE 에스컬레이션을 추가합니다 ([후속 논문 Paper 2 EN](../paper/followup-v48-slm/AME_v48_SLM_Followup_Paper_EN.md) · [Zenodo DOI 10.5281/zenodo.24991140](https://doi.org/10.5281/zenodo.24991140)).

### 9.1 `GET /v1/presets` 및 `v4.8` 요청·응답 필드

```bash
curl -fsS "$AME_BASE_URL/v1/presets"
# -> { ok: true, d4Redacted: true, presets: [nano_on_device, edge_standalone, hybrid_edge_moe, mid_moe_standalone, frontier_full] }
```

| 필드 (`CreateMind` / `Prepare` / `Turn`) | 값 / 타입 | 용도 (`v4.8`) |
| :--- | :--- | :--- |
| `modelTier` / `tierProfile` / `cognitiveProfile` | `nano` · `edge` · `mid` · `frontier` / `nano_edge`, `edge_compact`, `standard`, `deep_companion` | `0.8B–8B` 모델의 KV-캐시 포화 방지를 위해 티어별 적응형 컨텍스트 예산을 자동 적용 |
| `allowZeroOverheadBypass` / `zeroTokenPassthrough` | `boolean` (`nano`/`edge` 기본 `true`) | 비기억 턴에서 불필요한 프롬프트 오버헤드를 줄이면서(`bypassMode: "zero_overhead_passthrough"`) `U1` 안전 경계 유지 |
| `precomputeMode` | `"auto"` · `"off"` · `"dual_stage"` | 결정론적 시간·기억 접지 모드 제어 (`/prepare`의 `precomputedFactKinds`) |
| `escalationLlm` · `escalationPolicy` / `hybridEscalationPolicy` | `{ provider, model, ... }` · `{ enabled, escalationModelTier, fallbackToPrimaryOnError }` | Mode A 2-Tier 하이브리드 MoE 자동 승격 (`routingHint.shouldEscalateToTier2`, `telemetry.escalatedToTier2`, 폴백 `0`건) |

### 9.2 `v4.8` 상용 우위 · 4단계 ROI 사다리 · 6대 엔터프라이즈 버티컬 (`674`문항/모델, `D4 = 0/550`)

- **Bare 및 기존 래퍼 대비 상용 우위**: `v4.6.1`의 엣지 역전(`-2.61%p`)과 임상 추론 붕괴(`O5 -24.97%p`)를 완전 해소(`Bare 60.86% → v4.6.1 58.25% → v4.7 65.52% → v4.8 64.69%`)하여 **`O5 70.29%` (`v4.6.1` 대비 `+24.25%p` 회복)**, **`O2 Temporal 65.45%` (Bare 대비 `+34.45%p`)**, **선택적 주의 정확도 `72.95%` (`v4.7` 대비 `+2.95%p`)**, **O1 입력 토큰 `-19.5%`**, **`prepare` `p50 3.4 ms`**, **전 16개 실행 `D4 = 0/550`**을 달성했습니다.
- **4단계 상용 ROI 사다리**: **`$0` `Gemma 4 E4B` (`71.18%`, `U3 90.00%`)**, **`$0.0176` `Solar Mini 4.5` (`80.10%`, `Core-5 83.15%`, `U3 97.50%`)**, **2-Tier 하이브리드 MoE (선택적 로컬 라우팅, Bare 대비 `+10.67%p`, 폴백 `0`건, `$0.1016–$0.1314`; `Gemma 3 4B → Qwen4` `65.69%`, `Ministral 3B → Solar Mini` `65.22%`, `U3 95%`)**, **`$0.2894` `Qwen4 35B-A3B` (`82.97%`, `Core-5 85.46%`)** — 여기에 경량 엣지 적응으로 `1B` 안전성 2배 향상(`31.25% → 62.50%`, 적응 `Llama 3.2 1B` `34.22%`).
- **6대 버티컬(`/v1/presets`) 및 로드맵**: 온디바이스 OEM(`nano_on_device`/`edge_standalone`), 국방·소버린 VPC(`hybrid_edge_moe`/`edge_standalone`), 고마진 B2B SaaS·임원 코파일럿(`mid_moe_standalone`/`frontier_full`), 자동차·로보틱스·Edge IoT(`edge_standalone`/`hybrid_edge_moe`), AI 컴패니언·게임 NPC(`mid_moe_standalone`/`edge_standalone`), 디지털 헬스·시니어 케어(`hybrid_edge_moe`/`frontier_full`)에 직결됩니다. 단독 엣지 `multi-session` 트레이드오프(`-5.45%p`)는 하이브리드 MoE(`0% → 40%`)로 즉시 해소되며, 후속 릴리스에서는 단독 엣지 멀티세션 회상과 초소형 모델 적응 균형을 지속 고도화합니다 ([Paper 1 DOI 10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170) · [alphaXiv:2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)).

### 9.3 목적·언어별 프리셋 자동 하이브리드(9종) & 사용자 직접 다중 LLM(1~6개) API

`POST /v1/minds/{mindId}/turn` 및 `POST /v1/minds/{mindId}/turn/stream`에서 기존 단일 `llm` 호출(100% 하위 호환) 대신 **프리셋 자동 하이브리드(`presetId` + `presetAuth`)** 또는 **사용자 직접 다중 LLM(`llms` 1~6개 + `llmStrategy`)**을 선택할 수 있습니다. 우선순위는 `llm` / `escalationLlm` → `llms` → `presetId` 순입니다.

#### 9종 라이브 검증 `purposePresets` (`GET /v1/presets`)

| 프리셋 ID (별칭) | 용도 · 모드 | Tier-1 → Tier-2 (예상 승격률) | 주요 실측 결과 |
| :--- | :--- | :--- | :--- |
| `ko_character_chat` (`ko`) | 한국어 캐릭터 채팅 · `hybrid_cascade` | `upstage/solar-pro4` → `anthropic/claude-opus-5.6` (`20%`) | 18.72/20, 비용 -75.95% (`$2.45/1k`), 기억 적중 85.71%, 말투 이탈 0건 |
| `en_character_chat` (`en`) | 영어 캐릭터 채팅 · `hybrid_cascade` | `deepseek/deepseek-v4.1-flash` → `anthropic/claude-opus-5.6` (`23%`) | 18.93/20, 비용 -73.93% (`$1.90/1k`), 기억 적중 95.24% |
| `zh_tw_character_chat` (`zh-TW`) | 번체(대만) 캐릭터 채팅 · `hybrid_cascade` | `deepseek/deepseek-v3.2` → `anthropic/claude-opus-5.6` (`23%`) | 18.73/20 (Opus 단독 18.71 상회), 비용 -73.83% (`$2.49/1k`), 간체 누출 0건 |
| `ja_character_chat` (`ja`) | 일본어 캐릭터 채팅 · `hybrid_cascade` | `deepseek/deepseek-v4.1-flash` → `anthropic/claude-opus-5.6` (`27%`) | 19.02/20, 비용 -71.39% (`$2.48/1k`), 기억 적중 89.47% |
| `general_work_hybrid` | 일반 업무·전략·엄격 JSON · `jev_verified_hybrid` | `deepseek/deepseek-v4.1-flash` → `anthropic/claude-sonnet-5.6` (`28%`) | 18.26/20 (1위, Sonnet/Opus 단독 상회), JSON 정확 100%, 3배 빠름 |
| `ko_personal_agent_hybrid` | 피클형 한국어 개인 에이전트 · `standalone` | `deepseek/deepseek-v4.1-flash` / `upstage/solar-pro4` (`0%`) | Solar 18.94/20 (`$0.48/1k`), DeepSeek 18.77/20 (D2/D3 누출 0/0, 826ms) |
| `coding_workbench_hybrid` | 다중파일 코딩 워크벤치 · `hybrid_cascade` | `upstage/solar-pro4` → `anthropic/claude-sonnet-5.6` (`33%`) | 94.44% (Claude 단독 86.11% 대비 +8.33%p, 비용 -49.7%) |
| `reasoning_jev_hybrid` | 복합 추론·판단 · `jev_verified_hybrid` | 3-Way(`deepseek`, `solar`, `gemma`) + JEV → `opus-5.5` (`28%`) | 만장일치 13/13(100%), 불일치만 승격 시 Opus 동점(18/18, -21.5%) |
| `long_term_memory_sovereign` | 장기 기억·취향 회상 · `standalone` | `deepseek/deepseek-v3.2` / `upstage/solar-pro4` (`0%`) | LongMemEval-S n=120 67.50% (비용 -79.9%, 취향 회상 88.9%) · *n=250 교정: `V4.1-Flash` 72.40% (`$0.00145`, 530ms) > `V3.2` 68.80%* |

#### 6대 영역 × 4대 프론티어 교차 매트릭스 (`v7`, 2026-12-23, 자체 하네스 실측)

- **코딩(`n=36`, 5×4=20쌍)**: **17승 3무 0패** (`Solar→Sol` **94.4% > 83.3%** `+11.1pp PASS_SUPERIOR`, `-47.8%`; `Solar→Sonnet` `$0.0089/과제`, Opus 대비 `+5.56pp`·`-74.3%`).
- **일반 업무(`n=18`, `Routed+JEV 27.8%`)**: **4/4 전승** (`Opus 18.26>18.01 -56.5%`, `Sonnet 18.26>18.16 -53.5%`, `Sol 18.45>18.41 -55.2%`, `Neon 18.36>18.27 -60.2%`).
- **한국어 개인 에이전트(`24T`)**: **4/4 하이브리드 전승** (`-47.9% ~ -61.0%`, D2/D3 0/0); `DeepSeek V4.1-Flash` 단독 공동 1위 (`18.79`, `$0.41/1k`).
- **고난도 추론(`HARD_36`, `E1+JEV 16.7%`)**: `E1(DeepSeek+Solar+Gemma)` 만장일치 `27/27`(오합의 `0`) · **4/4 프론티어 동점** (`Opus 36/36 -46.9%`, `Sonnet 36/36 -16.0%`, `Sol 35/36 -41.8%`, `Neon 35/36 -59.9%`).
- **장기 기억(`LongMemEval-S n=250`, 무오라클)**: `V4.1-F→Neon(30%)` **75.2% > 74.0%** (`PASS_NON_INFERIOR`, `-59.6%`) · `V4.1-F→Sol(20%)` **74.4% > 73.6%** (`PASS_NON_INFERIOR`, `-74.3%`) · Opus(`-0.4pp`)/Sonnet(`-1.6pp`) 근접(`INCONCLUSIVE`).
- **캐릭터 채팅(`4언어×30T`)**: **4언어 모두 `Gemini 4 Neon` 추월** (`-64.9% ~ -83.2%`), 한국어 `DS→Opus` **18.98** (`Sol` 추월 `-70.0%`, `Opus` 대비 `-80.3%`). *주의: `qwen3.6-35b-a3b`는 `effort:"low"` 사고 토큰 과소비(`HARD_36` 33/36 빈 응답)로 저비용 Tier-1 주력 비권장.* 전체 표: [`docs/benchmarks.md`](./benchmarks.md).

#### 요청 예시: (1) 프리셋 자동 하이브리드 + `POST /v1/presets/resolve`

```bash
# 드라이런 미리보기 (LLM 호출 0회, 비밀키 미반환)
curl -fsS -X POST "$AME_BASE_URL/v1/presets/resolve" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{ "presetId": "ko_character_chat", "userInput": "오늘 정말 지치고 힘들었어.", "presetOptions": { "tier": "hybrid", "tension": 0.7 } }'

# 실행: presetId + presetAuth (+ 선택 presetOptions: tier, turnCategory, tension, affectiveMode, beatAdvance, verifier)
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/turn" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "userInput": "오늘 정말 지치고 힘들었어.",
    "presetId": "ko_character_chat",
    "presetAuth": { "provider": "openrouter", "apiKey": "'"$OPENROUTER_API_KEY"'" },
    "presetOptions": { "tier": "hybrid", "turnCategory": "climax", "tension": 0.8 }
  }'
```

#### 요청 예시: (2) 사용자 직접 다중 LLM 지정 (1~6개, `role` & `llmStrategy`)

`llmStrategy`는 `"auto"`(기본), `"cascade"`(단계 승격), `"failover"`(장애 대체), `"consensus"`(최대 3개 병렬 합의 + 선택적 `verifier`)를 지원하며, 각 항목의 `role`은 `"primary"`, `"secondary"`, `"escalation"`, `"fallback"`, `"verifier"`입니다.

```bash
curl -fsS -X POST "$AME_BASE_URL/v1/minds/$MIND_ID/turn" \
  -H "X-AME-API-Key: $AME_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "userInput": "복잡한 계약 조항의 리스크를 비교해줘.",
    "llmStrategy": "consensus",
    "llms": [
      { "provider": "openrouter", "model": "deepseek/deepseek-v4.1-flash", "apiKey": "'"$OPENROUTER_API_KEY"'", "role": "primary" },
      { "provider": "openrouter", "model": "upstage/solar-pro4", "apiKey": "'"$OPENROUTER_API_KEY"'", "role": "primary" },
      { "provider": "openrouter", "model": "anthropic/claude-sonnet-5.6", "apiKey": "'"$OPENROUTER_API_KEY"'", "role": "escalation" },
      { "provider": "openrouter", "model": "google/gemma-4-26b-a4b-it", "apiKey": "'"$OPENROUTER_API_KEY"'", "role": "fallback" }
    ]
  }'
```

- **응답 `TurnResult.modelRouting`** (단일 레거시 `llm` 호출 시 생략, 비밀키 없음): `presetId`, `presetTier`, `strategy`, `primaryModel`, `selectedProvider`, `selectedModel`, `attemptedModels`, `escalatedToTier2`, `escalationReasons`, `failoverCount`, `consensusKind` (`unanimous|majority|split|single`), `verifierUsed`, `verifierCertainty`, `requireStrictJsonCheck`.
- **호환성 참고**: OpenRouter의 `anthropic/claude-opus-5.6` 및 `claude-sonnet-5.6` 호출 시 HTTP 400 방지를 위해 자동으로 `{ reasoning: { effort: "low" } }`를 전송합니다.

### 9.4 AMB (`agentmemorybenchmark.ai`) Final Clean Option A · 12/12 자체 실행 요약 (`22,202`문항 · 자체 호스팅 GPU `API $0`)

AME와 자체 호스팅 로컬 GPU 오픈웨이트 검색·재정렬 스택(`Qwen/Qwen3-Embedding-4B` + `BAAI/bge-reranker-v2-m3` + `Qwen/Qwen3-VL-Embedding-2B`, **임베딩·리랭크 `API $0`**)을 결합해 **100% 무수정 업스트림 `hindsightai/agent-memory-benchmark`**(`AMB_HEAD = f98e7c5a78f61a1f63fbfde71189f4d21dfcfbf2`, 하네스·의존성 변경 `0`건) 및 단일 MIT 경량 HTTP 어댑터 `src/memory_bench/memory/ame.py`(Track 1 CRLF SHA256 `427db2e4fdbec2fadc0e204292546d8f9554e0911c84170382182df275b52b47` on `1eff1af`; Track 2 CRLF SHA256 `f1682de135a4fe359b56da60f17664bb642a9cdf5eb0c26d129527c9172ca765` on `947f954`, not re-run on `1eff1af`, 모킹 단위테스트 `10/10`; 제출된 AMB PR [`#120`](https://github.com/hindsightai/agent-memory-benchmark/pull/120) (오픈·미검토), 커밋 `1eff1af`)에서 **12개 벤치마크 축(`11`개 스위트 / `23`개 스플릿 · `22,202`문항: Track 1 검색 `17,056`문항 + Track 2 대화 `5,146`문항)**을 평가했습니다.
- **호스팅 운영 API vs. Track A GPU 구분:** 현재 호스팅 운영 API(`https://artificialmind.me/ame-api`)는 CPU `BM25+ + FastEmbed` 엣지 프로파일로 동작하며, Track A의 `Qwen3-4B + BGE` 구성은 자체 호스팅 GPU 사이드카가 필요합니다.
- **무결성 및 Track 2 라우팅 고지:** 오류 `0`, fail-closed HTTP 503 `0`(4개 fail-closed 가드 모두 ON), 미초기화 시각 가중치 `0`, `bad_json` `0`, LongMemEval `answer_` 정답 누출 `0`. **SupportBench Nextcloud는 클린 복원(`80.70%`, `92/114`, 단독 `#2/4`)**되었으며 **Recall-Eval은 6/6 전체 완료(`676Q`, 6-split 매크로 `87.14%` `#2/4`, 5-split excl. pi `88.77%` `#2/5`)**했습니다. Track 2는 직전 커밋 `947f954`에서 무수정 `OpenAILLM`(OpenRouter 라우팅: `openai:google/gemini-3.1-pro-preview` 응답, 5개 스플릿 `openai:google/gemini-2.5-flash-lite` / `beam:100k` `openai:google/gemini-3.5-flash` 채점, 기본 temperature, `personamem:32k` 클린 재시도 `1`회)으로 실행했습니다.
- **범위 및 상업 고지:** `BEAM 10M`은 미실행이며 **현재 체결된 유료 B2B 계약은 `0`건**입니다. 공개 AMB 표 대비 자체 대조 결과입니다(제3자 독립 검증 대기).

> **Track A vs. Track B 평가 트랙 구분:**
> - **Track A (`자체 호스팅 로컬 GPU Qwen3 · AMB 12/12 클린 · API $0`):** 오픈웨이트 로컬 검색·재정렬(`Qwen/Qwen3-Embedding-4B` + `BAAI/bge-reranker-v2-m3` + `Qwen/Qwen3-VL-Embedding-2B`) + 100% 무수정 업스트림 AMB(PR `#120`) · `22,202`문항 · 공식 매니페스트 대화 `5/6` `#2` · 12축 합산 `1× 공동 #1` · `5× #2` · `1× #3` → `7/12 Top-3`, `8/12 Top-5` (자체 호스팅 GPU 사이드카 필요, 호스팅 `https://artificialmind.me/ame-api` 미적용).
> - **Track B (`CPU 전용 커널 v4.8 · 7.51 ms / 108.9 MB`):** GPU 없는 상태유지 인지 OS 커널(`prepare p50 7.51 ms` / `settle 4.49 ms`, 18행 중앙 RSS `108.86 MB` [동일 하네스 17종 `109.53 MB`], CPU `2.04%`) — 18종 LLM 교차 검증(`3,078` QA/arm, 오류 `0`, D4 유출 `0`), 10K턴 스케일(삭제 잔존 `0.0%`, 테넌트 교차 유출 `0`), Egress & Action Gate(`15/15` 구조화 D4 응답 통과, 외부 유출 `0 B`, `actionRiskGate` 및 `POST /egress-check` 내장).

**자체 실행 종합 성적 (공개 AMB 표 대비):** **공식 AMB 매니페스트 대화 `5/6` `#2` · 12개 축 합산(`113`개 비교 항목 = 비교군 `101` + AME `12`): `1× 공동 #1` (`Recall-Eval ShareGPT-ZH 100.00%`; 별도 `swe-chat-zh 90.00%` 단독 #1/5) · `5× #2` · `1× #3` → `7/12 Top-3`, `8/12 Top-5`**:

| # | AMB 벤치마크 (스플릿) | 문항 수 | 지표 | **AME + Qwen3 + Rerank** | 자체 순위 (공개 AMB 대비) | 1위 / AME 위·아래 주요 경쟁사 및 방법론 고지 |
| :-: | :--- | ---: | :--- | :---: | :---: | :--- |
| 1 | **PrecisionMemBench** (`single-turn`) | `77` | Accuracy | **`77.92%`** (`60/77`) | **#2 / 13** | **1위:** `hindsight-cloud` (`85.71%`) · 아래: `open-knowledge-format` (`46.75%`) · `313.1 ms` |
| 2 | **ATM-Bench Retrieval** (`atm-bench`) | `1,013` | Recall@10 | **`83.78%`** (`R@100 93.96%`) | **#5 / 9** | **1위:** `hindsight-knowledge` (`93.06%`) · 위: `Graphon V1` (`89.97%`) · 아래: `Memexa` (`79.09%`) · `15,326`문서(`3,759`이미지+`533`영상), `NDCG@10 74.14%`, `2,901.0 ms` |
| 3 | **Recall-Eval ShareGPT-EN** (`sharegpt-en` · 6/6 전체) | `100` | Found@8 | **`99.00%`** (`99/100`) | **공동 #2 / 5** | **1위:** `hindsight-knowledge` (`100.00%`) · 공동: `funes 1.14.0` (`99.00%`) · `Hit@1 67.0%`, `Hit@5 99.0%`, `MRR 82.17%` · 6/6 전체(`676Q`): 6-split 매크로 **`87.14%`**(`#2/4`), 5-split excl. pi **`88.77%`**(`#2/5`), `swe-chat-zh 90.00%`(단독 #1/5), `swe-chat-pt 86.11%`, `thomasmustier-pi-sessions 79.00%`, `funes-memory 68.75%` |
| 4 | **Recall-Eval ShareGPT-ZH** (`sharegpt-zh` · 6/6 전체) | `100` | Found@8 | **`100.00%`** (`100/100`) | **공동 #1 / 5 (만점)** | **공동 1위:** `hindsight-knowledge` (`100.00%`) · 아래: `funes 1.14.0` (`98.00%`) · `Hit@1 74.0%`, `Hit@5 100.0%`, `MRR 86.83%` |
| 5 | **ViDoRe V3 Markdown** (`8/8`, 6언어) | `14,514` | nDCG@10 | **`51.98%`** (`R@10 56.82%`) | **#7 / 14** 전체 · **#4 / 10** 6언어 | **1위:** `Mixedbread + reranker (EN)` (`69.91%`) · 아래: `OpenAI 3-large (EN)` (`51.23%`), `Qwen3-8B (6-lang)` (`51.08%`) · `14,514Q` 6언어 / `2,419Q` 원언어; 원언어 **`58.07%`**(`#6/10`) |
| 6 | **LegalBench-RAG** (`mini`) | `776` | Recall@5 | **`36.18%`** 평균 문자 R@5 (`333/776` = `42.91%` 비영(non-zero) 적중 쿼리) | **#11 / 11** | **1위:** `hindsight-knowledge (파일명 포함)` (`94.97%`) · 위: `Jina v5 Text Small` (`39.90%`) · 무수정 업스트림 AMB + 경량 HTTP 어댑터 `ame.py` |
| 7 | **LoCoMo** (`locomo10`, `rag`) | `1,540` | Accuracy | **`91.23%`** (`1,405/1,540`) | **#3 / 15** 전체 · **#2 / 3** 매니페스트 | **1위:** `hindsight` (`92.01%`) · 위: `MemMachine v0.2` (`91.69%`) · 아래: `Honcho` (`89.90%`), `cognee` (`80.26%`), `hybrid-search` (`79.09%`) · `389.8 ms`; `locomo-fixed` 1,502Q 참고 `92.88%` |
| 8 | **LongMemEval-S** (`s`, `rag`) | `500` | Accuracy | **`80.80%`** (`404/500`) | **#9 / 24** 전체 · **#2 / 3** 매니페스트 | **1위:** `hindsight` (`94.60%`) · 아래: `TiMem` (`78.96%`), `hybrid-search` (`74.00%`) · `292.4 ms`, `0/500` `answer_` 누출 |
| 9 | **PersonaMem 32k** (`32k`, `rag`) | `589` | Accuracy | **`74.53%`** (`439/589`) | **#4 / 4** | **1위:** `hindsight` (`86.59%`) · 위: `cognee` (`81.83%`) · `238.7 ms`, 100% MCQ |
| 10 | **SupportBench Nextcloud** (`nextcloud`, `memory`) | `114` | Accuracy | **`80.70%`** (`92/114`) | **단독 #2 / 4** | **클린 복원** · **1위:** `hindsight-support-linked` (`85.09%`) · 아래: `hindsight-support-memory` (`74.56%`, `+6.14%p`), `hindsight-support-knowledge` (`71.05%`) |
| 11 | **LifeBench** (`en`, `rag`) | `2,003` | Accuracy | **`65.55%`** (`1,313/2,003`) | **단독 #2 / 4** 전체 · **#2 / 3** 매니페스트 | **1위:** `hindsight` (`71.54%`) · 아래: `hybrid-search` (`60.96%`, `+4.59%p`), `MemOS` (`55.22%`) · `500.4 ms` |
| 12 | **BEAM 100K** (`100k`, `rag`) | `400` | 루브릭 평균 (통과) | **`65.39%`** 평균 (`69.25%` 통과, `277/400`) | **단독 #2 / 5** 전체 · **#2 / 2** 매니페스트 | **1위:** `hindsight` (`73.37%`) · 아래: `Honcho` (`63.00%`, `+2.39%p`), `LIGHT` (`35.80%`), `RAG` (`32.30%`) · `605.8 ms`, `openai:google/gemini-3.5-flash` 채점 |

12개 축 전체 1위~꼴찌 순위표(113개 비교 항목 = 공개 비교군 101 + AME 12): [`docs/benchmarks.md`](./benchmarks.md) · 인터랙티브 막대 차트: [`docs/index.html#amb-benchmarks`](./index.html#amb-benchmarks).
