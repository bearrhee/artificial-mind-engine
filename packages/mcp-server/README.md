# ame-mcp-server

[![Artificial Mind Engine (AME) MCP on mcprush](https://mcprush.com/badge/artificial-mind-engine-ame-mcp/score.svg)](https://mcprush.com/to/artificial-mind-engine-ame-mcp?ref=badge)

Official Model Context Protocol (MCP) stdio server (`v0.2.1`) for **Artificial Mind Engine (AME)**—a model-agnostic, 5-layer stateful cognitive OS kernel over OpenAPI 3.1 (`OpenAPI v1.3.0` GA, Kernel `v4.8.0`).

Unlike stateless vector stores or prompt-head memory injections (e.g., `mem0`, `zep`, `letta`-style transcript/RAG overlays) that mutate prefixes and invalidate provider KV/prompt caches on every turn, AME separates a **static cacheable prefix** from a **volatile memory and cognitive-state tail** (`Mode B Zero-Key`: `/prepare` -> your LLM -> `/settle`) while providing pre-action governance (`ActionRiskGate`), one-call OAuth/MCP connector D3 memory revocation (`/connectors/{id}/revoke`), offline state continuity (`/idle-tick`), and outbound D4 egress checking (`/egress-check`).

> **Prerequisite, Pricing & Scope Notice**: `ame-mcp-server` is a zero-dependency MIT-licensed MCP client wrapper around the hosted AME Mode B API (`https://artificialmind.me/ame-api/v1`). You can try the keyless **rule-based contract simulator** (not the sealed cognitive kernel) via `--sandbox` (`https://artificialmind.me/ame-demo`) or locally with `npm run sandbox`. Hosted & VPC plans (**0 signed B2B contracts today**; **Mode A & B identical kernel turn rate; dormant minds $0; Mode B zero AME LLM markup**): **Open / Free Sandbox (`$0/mo`)** (`10,000` kernel turns/mo · `100` active minds, Mode A & B), **Pro (`$99/mo`)** (`200,000` kernel turns/mo · `5,000` monthly active minds · `$0.50/1K` overage · `$0.01/mo` extra active mind [dormant/cold `$0`] · `600 RPM` · instant `$99.00 USD` PayPal USD checkout + auto `X-AME-API-Key` issuance at [artificialmind.me/#pricing](https://artificialmind.me/#pricing) via `/v1/billing/paypal/{config,prepare,confirm}` with `pro_monthly` or backward-compatible `pro_beta_monthly`), **Scale (`$499/mo`, `$5,000/yr`)** (`1,200,000` kernel turns/mo · `30,000` monthly active minds · `$0.35/1K` [`$0.25/1K` at `5M+`] · dedicated tenant isolation · priority SLA), and **Enterprise Sealed VPC (`$3,500+/mo`, `$42K–$240K/yr` ACV)** (air-gapped / VPC sealed container `ame_kernel_sealed`, unlimited minds, 100% customer data sovereignty, 99.9% SLA via `help@artificialmind.me`). Value-based pricing targets **~5× customer cost savings** (5×–8× net ROI vs. frontier-only inference & competing memory APIs; priced at ~15–20% of customer LLM savings).

## Tools (11)

| Tool | Endpoint | Purpose |
| :--- | :--- | :--- |
| `ame_list_presets` | `GET /v1/presets` | Retrieve the 5 canonical AME v4.8.0 deployment presets (`nano_on_device`, `edge_standalone`, `hybrid_edge_moe`, `mid_moe_standalone`, `frontier_full`) for 5-Tier Adaptive SLM and 2-Tier Hybrid MoE routing. |
| `ame_create_mind` | `POST /v1/minds` | Create a persistent Mind with a domain profile (`personal_agent`, `companion_chat`, `game_npc`, `counseling_coach`, `custom`) and persona. |
| `ame_list_minds` | `GET /v1/minds` | List Minds belonging to the configured API key or sandbox visitor token. |
| `ame_delete_mind` | `DELETE /v1/minds/{mindId}` | Delete a Mind and purge its stored state (`D3` erasure). |
| `ame_prepare_turn` | `POST /v1/minds/{mindId}/prepare` | Compile static cacheable prefix, volatile state tail, provider cache hints, and pre-action `ActionRiskGate` verdict. |
| `ame_settle_turn` | `POST /v1/minds/{mindId}/settle` | Settle a prepared turn with the LLM reply to update persistent memory, continuity, and affect state. |
| `ame_search_memories` | `POST /v1/minds/{mindId}/memories/search` | Run turn-neutral hybrid search across stored episodic and semantic memories. |
| `ame_manage_memories` | `GET` / `POST /v1/minds/{mindId}/memories` | List stored memories or ingest external memory entries without advancing turn count. |
| `ame_idle_tick` | `POST /v1/minds/{mindId}/idle-tick` | Advance offline idle state continuity (`D2`) and evaluate optional proactive wake-up triggers. |
| `ame_revoke_connector` | `POST /v1/minds/{mindId}/connectors/{connectorId}/revoke` | Cascade `D3` revocation of connector-scoped memories inside AME and advance `revocationEpoch` (does not delete originals on external OAuth/MCP services). |
| `ame_check_egress` | `POST /v1/minds/{mindId}/egress-check` | Scan outbound tool or message payloads for `D4` leakage markers, raw credentials, and `revocationEpoch` drift (`pass` / `redact` / `block`). |

## Resources (2)

- `ame://docs/quickstart` (`text/markdown`): Mode B Zero-Key workflow and sandbox vs. live usage.
- `ame://config/status` (`application/json`): Sanitized runtime mode, normalized `baseUrl`, `defaultDomain`, and `keyConfigured` boolean (never exposes keys or tokens).

## Quickstart

### Install via npm (Optional)

```bash
npm install -g ame-mcp-server@0.2.1
```

### 1. Keyless Sandbox (Zero Config, Uses Contract Simulator)

Run directly via `npx` without requesting an API key:

```json
{
  "mcpServers": {
    "artificial-mind-engine-sandbox": {
      "command": "npx",
      "args": ["-y", "ame-mcp-server@0.2.1", "--sandbox"]
    }
  }
}
```

Or run directly from the GitHub repository (`"args": ["-y", "github:bearrhee/artificial-mind-engine", "--sandbox"]`).

### 2. Live Mode B API (`https://artificialmind.me/ame-api/v1`)

Paste into `claude_desktop_config.json` or `.cursor/mcp.json` (provision `AME_API_KEY` instantly on the **Pro `$99/mo`** PayPal USD plan — `200,000` turns/mo, `5,000` active minds, `600 RPM` — or start with **Open `$0/mo`** `10,000`-turn sandbox access at [artificialmind.me/#pricing](https://artificialmind.me/#pricing)):

```json
{
  "mcpServers": {
    "artificial-mind-engine": {
      "command": "npx",
      "args": ["-y", "ame-mcp-server@0.2.1"],
      "env": {
        "AME_API_KEY": "YOUR_AME_API_KEY",
        "AME_BASE_URL": "https://artificialmind.me/ame-api/v1",
        "AME_DEFAULT_DOMAIN": "personal_agent"
      }
    }
  }
}
```

Or from GitHub (`"args": ["-y", "github:bearrhee/artificial-mind-engine"]`).

### Environment Variables & CLI Flags

- `AME_API_KEY`: Mode B API key (`X-AME-API-Key`). Never commit real keys.
- `AME_BASE_URL`: Override API base URL (defaults to `https://artificialmind.me/ame-api`, or `https://artificialmind.me/ame-demo` in `--sandbox` mode; trailing `/v1` is normalized cleanly).
- `AME_SANDBOX=1` or `--sandbox`: Enable keyless sandbox mode (`X-AME-Visitor-Token` auto-generated per server instance).
- `AME_VISITOR_TOKEN`: Optional explicit sandbox visitor token (32-128 URL-safe characters).
- `AME_DEFAULT_DOMAIN`: One of `personal_agent` (default), `companion_chat`, `game_npc`, `counseling_coach`, `custom`.
- `AME_MCP_DEBUG=1`: Emit diagnostic logs to `stderr` only (`stdout` is reserved exclusively for JSON-RPC framing).

## Benchmarks & Scope

> All figures below are **self-run evaluations (not a third-party audit)**: AMB Final Clean Option A results ran on **100% unmodified upstream `hindsightai/agent-memory-benchmark`** (`AMB_HEAD = f98e7c5a78f61a1f63fbfde71189f4d21dfcfbf2`, `0` harness/dep edits) via a single MIT thin HTTP adapter `src/memory_bench/memory/ame.py` (Track 1 CRLF SHA256 `427db2e4fdbec2fadc0e204292546d8f9554e0911c84170382182df275b52b47` on `1eff1af`; Track 2 CRLF SHA256 `f1682de135a4fe359b56da60f17664bb642a9cdf5eb0c26d129527c9172ca765` on `947f954`, not re-run on `1eff1af`, `10/10` mocked unit tests; submitted AMB PR [`#120`](https://github.com/hindsightai/agent-memory-benchmark/pull/120) (open, unreviewed), commit `1eff1af`) and are compared against published AMB tables (independent verification pending); Mode A and Mode B figures come from our own harness. Governance checks are **D3/D4 self-tests, not compliance certifications**. **Hosted vs. Track A GPU:** Live hosted `https://artificialmind.me/ame-api` currently runs CPU `BM25+ + FastEmbed` edge profile, whereas Track A `Qwen3-4B + BGE` requires self-hosted GPU sidecars. **Track 2 LLM Routing & Scope:** Track 2 ran on commit `947f954` via unmodified `OpenAILLM` routed to OpenRouter (`openai:google/gemini-3.1-pro-preview` answer; `openai:google/gemini-2.5-flash-lite` judge on 5 splits, `openai:google/gemini-3.5-flash` on `beam:100k`; model default temperature vs. upstream `GeminiLLM` `temperature=0.0`; `1` clean retry on `personamem:32k`). `0` errors, `0` fail-closed HTTP 503s (all 4 fail-closed guards ON), `0` uninitialized visual weights, `0` `bad_json`, `0` LongMemEval `answer_` leaks. SupportBench Nextcloud is cleanly restored (`80.70%`, `92/114`, Solo #2/4) and Recall-Eval is 6/6 full (`676Q`, 6-split macro `87.14%` `#2/4`, 5-split excl. pi `88.77%` `#2/5`). `BEAM 10M` is unrun. **Mode B API is live; 0 paid B2B contracts today.**

- **AMB (`agentmemorybenchmark.ai`) Final Clean Option A · 12/12 Self-Run (`11` suites / `23` splits · `22,202` total queries [`17,056` Track 1 retrieval + `5,146` Track 2 conversational] · `AME + Qwen3 Embedding + Rerank` · self-hosted GPU open-weight `$0` embed/rerank API)**: **Same-harness official AMB manifest `5/6` conversational suites `#2`; combined 12 axes (`113` comparison entries = `101` peers + `12` AME): `1× Tied #1` (`Recall-Eval ShareGPT-ZH 100.00%`; plus `swe-chat-zh 90.00%` Solo #1/5) · `5× #2` · `1× #3` → `7/12 Top-3`, `8/12 Top-5`** — `PrecisionMemBench` **`77.92%`** (`60/77`, #2/13, `313.1 ms`), `ATM-Bench Retrieval` **`83.78%` R@10** (`NDCG@10 74.14%`, `R@100 93.96%`, `2,901.0 ms`, #5/9), `Recall-Eval` 6/6 FULL (`676Q`: 6-split macro **`87.14%`** #2/4, 5-split excl. pi **`88.77%`** #2/5; `sharegpt-zh 100.00%` Tied #1/5, `sharegpt-en 99.00%` Tied #2/5, `swe-chat-zh 90.00%` Solo #1/5, `swe-chat-pt 86.11%`, `thomasmustier-pi-sessions 79.00%`, `funes-memory 68.75%`), `ViDoRe V3 Markdown (8/8)` **`51.98%` all-6-lang nDCG@10** (`14,514Q` all-6-lang / `2,419Q` own-lang, #7/14 all / #4/10 6-lang; native own-lang **`58.07%`** #6/10), `LegalBench-RAG/mini` **`36.18%` mean char R@5** (`333/776` = `42.91%` non-zero hit queries, #11/11), `LoCoMo` **`91.23%`** (`1,405/1,540`, #3/15 overall / #2/3 manifest, `389.8 ms`; `locomo-fixed` 1,502Q ref `92.88%`), `LongMemEval-S` **`80.80%`** (`404/500`, #9/24 overall / #2/3 manifest, `292.4 ms`, `0/500` `answer_` leaks), `PersonaMem 32k` **`74.53%`** (`439/589`, #4/4, `238.7 ms`, 100% MCQ), `SupportBench Nextcloud` **cleanly restored** **`80.70%`** (`92/114`, Solo #2/4, `+6.14%p` over `hindsight-support-memory 74.56%`), `LifeBench` (`en`, `2,003Q`) **`65.55%`** (`1,313/2,003`, Solo #2/4 overall / #2/3 manifest, `500.4 ms`), and `BEAM 100K` **`65.39%` mean / `69.25%` pass** (`277/400`, Solo #2/5 overall / #2/2 (2nd of 2) manifest, `605.8 ms`).
- **Production Dual-Router (`Mode A`, self-run harness)**: `79.81%` on LoCoMo (`n=1,986`; Cat 1-4 `77.21%`) at `$0.0092`/answered question; `80.20%` on LongMemEval_S (`n=500`) at `$0.0381`/answered question.
- **Sealed Kernel Mode B (`v4.5.0`, separate configuration)**: `68.58%` (Claude Sonnet 5.5) and `68.23%` (DeepSeek V4.1 Flash, `$0.60` run spend, `689 ms` p50, `-49.9%` mean tokens) on LoCoMo `n=1,986`.
- **Self-Tests (Not Compliance Certifications)**: `D3` designated canary purge `0/30` (Mode A) and `0/12` (Mode B connector revocation); `D4` request string scan `0/12,109` (AME arm).

## Research Papers & Links

### Paper 2 (Follow-up, `AME v4.8.0` · SLM & Hybrid MoE)
- **Zenodo Concept DOI:** https://doi.org/10.5281/zenodo.24991140 (`v4.8.0` archived deposit: https://doi.org/10.5281/zenodo.24991141)
- **alphaXiv Preprint:** https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models
- **Press Teaser & Overview:** https://artificialmind.me/press-teaser.html

### Paper 1 (Foundational, `AME v4.5.x`)
- **Zenodo Concept DOI:** https://doi.org/10.5281/zenodo.24652170
- **alphaXiv Preprint:** https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory

### API & Sandbox Links
- Interactive API Manual: https://artificialmind.me/api-manual.html
- Keyless Contract Simulator: https://artificialmind.me/ame-demo
- MIT Open Interface Repository: https://github.com/bearrhee/artificial-mind-engine

## License

MIT (`ame-mcp-server` & Open Interface SDK). The hosted AME kernel (`v4.8.0`) is proprietary SaaS / VPC.
