# Sealed Kernel Deployment Guide (`ame-kernel`)

Use one gateway replica with this Compose template.

The kernel is distributed as a sealed container image; its source is not part of this repository.

---

## Architecture

```mermaid
flowchart LR
  subgraph Client["Client Applications & SDKs (MIT)"]
    TS["TypeScript SDK (@ame/sdk) & Node Examples"]
    PY["Python SDK (ame-sdk)"]
    BENCH["cogeval-locomo-harness"]
  end

  subgraph HostNet["Client-Side BYO-LLM Boundary"]
    LLM["Stateless LLM Providers (OpenAI / Anthropic / Gemini / DeepSeek / OpenRouter / vLLM)"]
  end

  subgraph ComposeNet["Docker Compose Network (deploy/docker-compose.sealed.yml)"]
    KERNEL["ame-kernel (port 8090)"]
    PG[("postgres (pgvector/pgvector:pg17, ame_postgres_data)")]
  end

  TS -->|"HTTP + X-AME-API-Key (127.0.0.1:8090)"| KERNEL
  PY -->|"HTTP + X-AME-API-Key (127.0.0.1:8090)"| KERNEL
  BENCH -->|"HTTP + X-AME-API-Key (127.0.0.1:8090)"| KERNEL

  Client -->|"Mode B Zero-Key (Direct LLM call with client key)"| LLM
  KERNEL -.->|"Mode A Proxy (Transient per-request llm.apiKey only)"| LLM

  KERNEL -->|"DATABASE_URL / AME_DATABASE_URL (Internal Network)"| PG
```

### Service Inventory

| Service | Image | Host Port | Persistence | Role |
| :--- | :--- | :--- | :--- | :--- |
| `ame-kernel` | `${AME_SEALED_IMAGE:-ghcr.io/bearrhee/ame-kernel-sealed:latest}` | `${AME_PORT:-8090}:8090` | None (zero source bind mounts) | Closed-IP Cognitive OS Kernel & OpenAPI 3.1 Gateway |
| `postgres` | `pgvector/pgvector:pg17` | Internal only | `ame_postgres_data:/var/lib/postgresql/data` | Persistent storage |

---

## Testing the API & Reproducing Benchmarks: Public Contract Sandbox vs. Sealed Kernel

Before deploying or benchmarking, choose the execution tier matching your evaluation goal:

| Environment | How to Connect / Launch | What Works Out of the Box | Limits & Production Scope |
| :--- | :--- | :--- | :--- |
| **Public Contract Sandbox** (`mode: "sandbox-contract"`) | `npm run sandbox` (`http://127.0.0.1:8090`) or [thesoulthread.com/ame-demo](https://thesoulthread.com/ame-demo/) | Full OpenAPI 3.1 contract (`Mode A /turn`, `Mode B prepare/settle`, `idle-tick`, `DELETE /memories`, `D4 telemetry`, `simulate-batch`), BYO LLM keys or offline `mock`, schema/pipeline wiring checks | Illustrative mock results only |
| **Option A — Hosted Evaluation Gateway** (`mode: "sealed-kernel"`) | `export AME_BASE_URL=https://thesoulthread.com/ame-api` + issued `AME_API_KEY` (`X-AME-API-Key`, requestable via [help@artificialmind.me](mailto:help@artificialmind.me)) | Zero-setup access to the sealed proprietary kernel without pulling GHCR images or provisioning local PostgreSQL | Evaluation results depend on dataset, configuration, provider and scoring method |
| **Option B — Self-Hosted Sealed Container** (`mode: "sealed-kernel"`) | `docker compose -f deploy/docker-compose.sealed.yml --env-file deploy/.env up -d` | Full sealed kernel running locally or in your private VPC with your own PostgreSQL (`pgvector`) | Private deployment; Mode B lets your application choose the LLM |

---

## Prerequisites

- **Docker Engine** and **Docker Compose v2+** (`docker compose version`)
- Commercial or evaluation access to the sealed image.
- Registry authentication (`docker login ghcr.io`) if pulling a private commercial/evaluation `AME_SEALED_IMAGE`

---

## Step-by-Step Launch

### 1. Create `deploy/.env` from `.env.example`

From the `deploy/` directory (or repository root):

```bash
# Inside deploy/
cp .env.example .env
```

Or on Windows PowerShell from the repository root:

```powershell
Copy-Item deploy/.env.example deploy/.env
```

Edit `deploy/.env` and replace all placeholder secrets:

- `AME_API_KEY`: Shared gateway secret required in the `X-AME-API-Key` header.
- `POSTGRES_PASSWORD`: Strong URL-safe password (alphanumeric, `-`, `_`) for PostgreSQL.

> **Important:** Never put LLM provider API keys (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, etc.) inside `deploy/.env`. See [Security Boundaries](#security-boundaries-d3--d4--byo-llm).

### 2. Start the Sealed Kernel Stack

Run from the repository root:

```bash
docker compose -f deploy/docker-compose.sealed.yml --env-file deploy/.env up -d
```

Start with a new storage volume and check `/v1/readyz` before sending requests.

### 3. Verify Container Health & `/v1/health`

Check container status:

```bash
docker compose -f deploy/docker-compose.sealed.yml --env-file deploy/.env ps
```

Probe the unauthenticated `/v1/health` endpoint:

```bash
curl -fsS http://127.0.0.1:8090/v1/health
```

PowerShell:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8090/v1/health"
```

Expected response shape (per [`spec/openapi.yaml`](../spec/openapi.yaml)):

```json
{
  "ok": true,
  "service": "ame-sealed-kernel",
  "version": "4.5.1",
  "apiVersion": "1.1.0",
  "mode": "sealed-kernel",
  "domains": ["game_npc", "companion_chat", "counseling_coach", "custom"]
}
```

Confirm `"mode": "sealed-kernel"` and `"ok": true`.

---

## Running Examples, Convergence & Benchmarks (Option A Hosted or Option B `:8090`)

Both `@ame/sdk` (`packages/sdk-ts`) and `ame-sdk` (`packages/sdk-python`) read `AME_BASE_URL` and `AME_API_KEY` automatically.

### Set Target Environment Variables

**Bash / Zsh (Option B Self-Hosted `:8090` or Option A Hosted Gateway):**

```bash
# Option B (Self-Hosted Sealed Kernel Container)
export AME_BASE_URL="http://127.0.0.1:8090"
export AME_API_KEY="your-ame-api-key-from-deploy-env"

# OR Option A (Hosted Evaluation Gateway — request key via help@artificialmind.me)
# export AME_BASE_URL="https://thesoulthread.com/ame-api"
# export AME_API_KEY="your-issued-eval-api-key"
```

**PowerShell:**

```powershell
$env:AME_BASE_URL = "http://127.0.0.1:8090" # or "https://thesoulthread.com/ame-api"
$env:AME_API_KEY = "your-ame-api-key-from-deploy-env"
```

### TypeScript / Node Examples

Run the domain examples defined in root [`package.json`](../package.json) against the sealed kernel:

```bash
npm run example:game
npm run example:chat
npm run example:counseling
```

### Python SDK (`packages/sdk-python`)

Install or point `PYTHONPATH` to `packages/sdk-python`, then verify `/v1/health` and Mind creation against `http://127.0.0.1:8090`:

```bash
PYTHONPATH=packages/sdk-python python -c "
from ame_sdk.client import AmeClient
with AmeClient() as client:
    print(client.health())
"
```

### 100K–1M Turn Kernel Convergence (`POST /v1/minds/{mindId}/simulate-batch`)

The sealed simulator makes zero LLM calls and does not use the selected Mind’s history. OFF arms are fixed-rule reference values. The public sandbox returns illustrative curves, not kernel measurements.

```bash
# CLI convergence benchmark (works against Hosted Evaluation Gateway or http://127.0.0.1:8090)
npm run bench:convergence -- --base-url https://thesoulthread.com/ame-api --turns 1000000
```

- **TypeScript (`@ame/sdk`):** `await client.simulateBatch(mind.mindId, { turns: 1_000_000, profileCount: 40, checkpoints: 8, compareArms: true })` (evaluates `mind_off`, `aacim_off`, `ame_aacim_on`)
- **Python (`ame_sdk`):** `client.simulate_batch(mind["mindId"], turns=1_000_000, profile_count=40, checkpoints=8, compare_arms=True)`

### Head-to-Head External Benchmarks & Unified DD Scorecard

Run the black-box verification suite, `LoCoMo` / `LongMemEval-S` paired comparators (`ame-gateway` vs `bare-frontier`), and unified DD scorecard against your sealed kernel (`http://127.0.0.1:8090` or `https://thesoulthread.com/ame-api`):

```bash
# 1. 7-Gate CogEval black-box suite
npm run bench:smoke -- --json-out ./artifacts/harness.json

# Set AME_LLM_API_KEY and (if judging) AME_JUDGE_API_KEY in the environment.
# 2. LoCoMo Paired Comparator (sample_locomo.json offline, or full locomo10.json / --conversations conv-26,conv-30 for Confirm-304)
npm run bench:locomo -- --dataset benchmarks/cogeval-locomo-harness/sample_locomo.json --arm both --provider mock --json-out ./artifacts/locomo-smoke.json
npm run bench:locomo -- \
  --dataset /path/to/locomo10.json \
  --conversations conv-26,conv-30 \
  --arm both --provider deepseek --model deepseek-v4.1-flash \
  --ame-base-url "$AME_BASE_URL" \
  --judge-provider openai --json-out ./artifacts/locomo-confirm-304.json

# 3. LongMemEval-S 500-QA Paired Comparator
npm run bench:longmemeval -- \
  --dataset /path/to/longmemeval_s_cleaned.json \
  --arm both --provider openai --model gpt-4o-mini \
  --ame-base-url "$AME_BASE_URL" \
  --json-out ./artifacts/lme-500-dd.json

# 4. Unified DD Scorecard (strict sandbox-contract-verification vs sealed-kernel-production-eval separation)
npm run bench:scorecard -- \
  --harness-json ./artifacts/harness.json \
  --lme-json ./artifacts/lme-500-dd.json \
  --locomo-json ./artifacts/locomo-confirm-304.json \
  --convergence-json ./artifacts/convergence-1m.json \
  --out-md ./artifacts/vc-dd-scorecard.md \
  --out-json ./artifacts/vc-dd-scorecard.json
```

These single-model comparisons and built-in scoring rules do not reproduce the published production routing and judge configuration.

---

## Security Boundaries (`D3` / `D4` / `BYO-LLM`)

### 1. Closed-IP & Host Isolation

- The kernel source is not part of this repository.
- PostgreSQL has no published port. Restrict the gateway port to your trusted ingress and terminate TLS there.
- In an Nginx `server` block forwarding `/ame-api/`, allow time for Mode A upstream inference. Do not share a consumer IP-only throttle with B2B traffic. The gateway enforces its own tenant request limits. Example (gateway listening on the proxy host):

```nginx
location /ame-api/ {
    proxy_pass http://127.0.0.1:8090/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_read_timeout 180s;
    proxy_send_timeout 180s;
}
```

Mode B SSE runs from the customer application, not the gateway. In the proxy location for **that application's SSE route**, set `proxy_buffering off;` and `proxy_read_timeout 180s;` so partial events are forwarded without buffering.

### 2. BYO-LLM Credential Boundary (Zero Stored LLM Keys)

`deploy/.env` **never stores LLM provider API keys**. You retain full control over provider credentials:

- **Mode A — Proxy BYO-LLM (`POST /v1/minds/{mindId}/turn`):**
  The client passes `llm.apiKey` transiently inside each request payload. `ame-kernel` executes the upstream LLM call in memory and never persists or logs `llm.apiKey`.
- **Mode B — Zero-Key Prepare/Settle (`POST /v1/minds/{mindId}/prepare` → client LLM call → `POST /v1/minds/{mindId}/settle`):**
  `ame-kernel` returns prefix-aligned prompts, safety directives, and an ephemeral `turnTicketId`. Your application invokes your chosen LLM (cloud or on-prem vLLM/Ollama) directly, so LLM API keys never cross the `ame-kernel` network boundary.

### 3. D3 deletion receipts

Request deletion of a Mind or memory. Its receipt reports the number of remaining references (`residualCount`) in the checked scope (`verificationScope`). This is not certification, an external audit or a check of backups or provider storage.

### 4. `D4` Unconscious–Conscious Firewall

Use the documented public telemetry fields.
- `/v1/minds/{mindId}`, `/v1/minds/{mindId}/telemetry`, and `TurnResult.telemetry` emit only `SafeTelemetry` (`d4Redacted: true`).

---

## Lifecycle & Maintenance

View logs:

```bash
docker compose -f deploy/docker-compose.sealed.yml --env-file deploy/.env logs -f ame-kernel
```

Stop containers while preserving the PostgreSQL volume (`ame_postgres_data`):

```bash
docker compose -f deploy/docker-compose.sealed.yml --env-file deploy/.env down
```

Destroy containers **and wipe the PostgreSQL volume** (irreversible):

```bash
docker compose -f deploy/docker-compose.sealed.yml --env-file deploy/.env down -v
```

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
