# `ame-sdk` — Artificial Mind Engine Python SDK

Zero-dependency Python 3.10+ SDK (standard library only) implementing the full Artificial Mind Engine (AME) Gateway `v1.3.0` (`Kernel v4.8.0`) contract ([`openapi.yaml`](../../spec/openapi.yaml), 100% backward-compatible with `v1.1.0` and `v1.2.0`).

## Installation

The SDK is not published on PyPI. From a reviewed clone of this repository:

```bash
pip install -e packages/sdk-python
```

No third-party `pip` dependencies are required (`dependencies = []`).

## Quickstart

### Domain Profiles (`DOMAIN_PROFILES` & `define_domain_profile`)

Create Minds from the 5 built-in domain presets (`game_npc`, `companion_chat`, `counseling_coach`, `personal_agent`, `custom`) or define a custom structured output schema:

```python
from ame_sdk import (
    AmeClient,
    DOMAIN_PROFILES,
    build_game_npc_profile,
    define_domain_profile,
)

from uuid import uuid4

# Reuse this visitor token to access the same Minds on the local contract sandbox.
client = AmeClient(base_url="http://127.0.0.1:8090", visitor_token=str(uuid4()))

# Built-in preset or builder (5 domains incl. personal_agent)
npc_profile = build_game_npc_profile(name="Kaelen", role="Guild Quartermaster")
mind = client.create_mind(npc_profile)

pa_mind = client.create_mind(
    domain="personal_agent",
    persona={"name": "Muse", "role": "Personal AI Agent", "language": "en"},
)
# Or inspect DOMAIN_PROFILES["personal_agent"] directly.

# Custom domain with customSchema fields
custom_profile = define_domain_profile(
    name="TriageBot",
    role="Workflow Advisor",
    domain="custom",
    traits={"precision": 0.9},
    output_fields=["summary", "confidence", "nextAction"],
)
custom_mind = client.create_mind(custom_profile)
```

### Mode A — Proxy BYO-LLM (`client.turn`)

AME prepares cognitive state, invokes the chosen provider per request (without storing your LLM key), and settles the turn:

```python
result = client.turn(
    mind["mindId"],
    user_input="Do you remember the obsidian blade I brought yesterday?",
    llm={
        "provider": "openai",
        "model": "gpt-4o-mini",
        "api_key": "sk-...",
        "temperature": 0.6,
        "max_tokens": 512,
    },
    reward_signal=0.8,
    outcome_tags=["trust_gain"],
)
print(result["reply"], result["domainOutput"])
```

### Mode B — Zero-Key Local Execution (`run_turn_with_local_llm`)

Keep your LLM keys strictly inside your own application runtime (`prepare` -> local adapter -> `settle`):

```python
from ame_sdk import create_llm_adapter, run_turn_with_local_llm

adapter = create_llm_adapter("anthropic", model="claude-3-5-sonnet-latest")
result = run_turn_with_local_llm(
    client,
    mind["mindId"],
    user_input="What is my current guild standing?",
    adapter=adapter,
)
```

## Supported LLM Providers (6 + Mock)

| Provider | Aliases | Default Endpoint | Env Key |
| --- | --- | --- | --- |
| `openai` | `openai` | `https://api.openai.com/v1/chat/completions` | `OPENAI_API_KEY` |
| `anthropic` | `anthropic` | `https://api.anthropic.com/v1/messages` | `ANTHROPIC_API_KEY` |
| `gemini` | `gemini` | `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` | `GEMINI_API_KEY` |
| `deepseek` | `deepseek` | `https://api.deepseek.com/v1/chat/completions` | `DEEPSEEK_API_KEY` |
| `openrouter` | `openrouter` | `https://openrouter.ai/api/v1/chat/completions` | `OPENROUTER_API_KEY` |
| `openai-compat` | `openai_compat`, `openai-compat` | `http://127.0.0.1:11434/v1/chat/completions` | Optional (`api_key`) |
| `mock` | `mock` | Zero-network deterministic local adapter | None |

## Core Guarantees (D2, D3, D4), 5-Tier Presets & Personal Agent API (`v1.3.0`)

- **5-Tier SLM & Hybrid MoE Deployment Presets (`list_presets`, `get_presets`)**: Retrieve the 5 canonical `Kernel v4.8.0` presets (`nano_on_device`, `edge_standalone`, `hybrid_edge_moe`, `mid_moe_standalone`, `frontier_full`) via `GET /v1/presets`:
  ```python
  presets = client.list_presets()
  assert presets["ok"] is True and presets["d4Redacted"] is True
  print([p["id"] for p in presets["presets"]])
  ```

- **D2 Offline Homeostasis & Proactive Wakeup (`idle_tick`)**: Advance circadian/homeostasis state across absence gaps (`elapsed_hours` in `0..720`) and optionally evaluate `proactive_trigger_input` → `proactiveVerdict`:
  ```python
  tick = client.idle_tick(
      mind["mindId"],
      elapsed_hours=12.5,
      reason="overnight_rest",
      proactive_trigger_input={"triggerKind": "calendar_due", "urgencyScore": 0.85},
  )
  print(tick.get("proactiveVerdict"))
  ```
- **Scoped Memory & Connector Cascade Revocation (`revoke_memory`, `revoke_connector`)**: Delete a single memory or cascade-revoke an OAuth/MCP connector (`POST /connectors/{connectorId}/revoke`):
  ```python
  receipt = client.revoke_memory(mind["mindId"], memory_id)
  assert receipt["revoked"] is True and receipt["residualCount"] == 0

  conn_receipt = client.revoke_connector(mind["mindId"], "conn_gmail_01", reason="user_disconnected", cascade_memories=True)
  assert conn_receipt["status"] == "revoked"
  ```
- **D4 Telemetry Isolation & Outbound Egress Firewall (`get_telemetry`, `check_egress`)**: Inspect `d4Redacted == True` telemetry and scan outbound payloads before transmission (`POST /egress-check`):
  ```python
  telemetry = client.get_telemetry(mind["mindId"])
  assert telemetry["d4Redacted"] is True

  egress = client.check_egress(mind["mindId"], target_channel="email", payload_text="Meeting confirmed at 3 PM.")
  assert egress["verdict"] in ("pass", "redact", "block")
  ```
- **Explicit Memory Management (`list_memories`, `ingest_memory`, `search_memories`)**: Manage external memories without advancing `turnIndex`:
  ```python
  ingested = client.ingest_memory(mind["mindId"], content="Prefers morning syncs.", connector_id="conn_gcal_01", category="preference", tags=["calendar"])
  # flat IngestMemoryResponse: { memoryId, turnIndex: 0, ..., mindId, revocationEpoch }
  listed = client.list_memories(mind["mindId"], connector_id="conn_gcal_01", limit=20)
  # MemoryListResponse: { mindId, revocationEpoch, memories, total, limit, offset }
  hits = client.search_memories(mind["mindId"], query="morning sync", limit=5)
  # MemorySearchResponse: { mindId, query, revocationEpoch, totalMatches, results }
  ```

## Running Tests

From the repository root (`D:\_Code\artificial-mind-engine`):

```bash
python -m unittest discover -s packages/sdk-python/tests -v
```

## Research Papers & Links

- **Paper 2 (Follow-up, `AME v4.8.0` · SLM & Hybrid MoE)**:
  - Zenodo Concept DOI: https://doi.org/10.5281/zenodo.24991140 (`v4.8.0` deposit: https://doi.org/10.5281/zenodo.24991141)
  - alphaXiv Preprint: https://www.alphaxiv.org/abs/2612.ame-persistent-cognitive-agents-edge-models
  - Press Teaser & Overview: https://artificialmind.me/press-teaser.html
- **Paper 1 (Foundational, `AME v4.5.x`)**:
  - Zenodo Concept DOI: https://doi.org/10.5281/zenodo.24652170
  - alphaXiv Preprint: https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory
