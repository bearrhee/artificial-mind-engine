"""Comprehensive stdlib-only unit and contract tests for ame_sdk."""

from __future__ import annotations

import copy
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import json
import os
from pathlib import Path
import sys
import threading
import time
import unittest
from unittest import mock
import urllib.error
from typing import Any
from urllib.parse import parse_qs, unquote, urlparse

# Allow running directly via `python -m unittest discover -s packages/sdk-python/tests -v`
# from repository root without needing `pip install -e packages/sdk-python`.
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ame_sdk import (  # noqa: E402
    DOMAIN_PROFILES,
    AmeApiError,
    AmeClient,
    AnthropicAdapter,
    DomainProfile,
    GeminiAdapter,
    LlmAdapter,
    MockLlmAdapter,
    OpenAiCompatibleAdapter,
    build_companion_chat_profile,
    build_counseling_coach_profile,
    build_game_npc_profile,
    build_personal_agent_profile,
    create_llm_adapter,
    define_domain_profile,
    run_turn_with_local_llm,
)
from ame_sdk.llm_adapters import apply_cache_hints  # noqa: E402

EXPECTED_AME_API_KEY = "ame-secret-test-key"

D4_FORBIDDEN_KEYS = {"debug_test_marker", "private_test_marker"}


class _EmbeddedContractState:
    """Thread-safe in-memory state for AME Gateway contract + mock LLM provider endpoints."""

    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.minds: dict[str, dict[str, Any]] = {}
        self.tickets: dict[str, dict[str, Any]] = {}
        self.requests_log: list[dict[str, Any]] = []
        self.llm_requests: dict[str, list[dict[str, Any]]] = {
            "openai": [],
            "anthropic": [],
            "gemini": [],
            "deepseek": [],
            "openrouter": [],
            "compat": [],
        }
        self._mind_seq = 0
        self._ticket_seq = 0
        self._mem_seq = 0
        self.scripted_responses: list[dict[str, Any]] = []

    def reset(self) -> None:
        with self.lock:
            self.minds.clear()
            self.tickets.clear()
            self.requests_log.clear()
            for items in self.llm_requests.values():
                items.clear()
            self._mind_seq = 0
            self._ticket_seq = 0
            self._mem_seq = 0
            self.scripted_responses.clear()

    def safe_telemetry(self, mind: dict[str, Any]) -> dict[str, Any]:
        return {
            "affectiveBand": mind["affectiveBand"],
            "fepMode": mind["fepMode"],
            "freeEnergy": mind["freeEnergy"],
            "hotAbstained": mind["hotAbstained"],
            "kvPrefixEpoch": mind["kvPrefixEpoch"],
            "estimatedPrefixCachePct": 92.5 if mind["turnCount"] > 0 else 0.0,
            "activeMemoryCount": len(mind["memories"]),
            "revocationEpoch": mind["revocationEpoch"],
            "somaticTrend": mind["somaticTrend"],
            "d4Redacted": True,
        }

    def mind_summary(self, mind: dict[str, Any]) -> dict[str, Any]:
        return {
            "mindId": mind["mindId"],
            "domain": mind["domain"],
            "personaName": mind["personaName"],
            "turnCount": mind["turnCount"],
            "revocationEpoch": mind["revocationEpoch"],
            "telemetry": self.safe_telemetry(mind),
        }


def _make_handler(state: _EmbeddedContractState) -> type[BaseHTTPRequestHandler]:
    class ContractStubHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
            return  # Keep unittest output clean.

        def _read_json(self) -> dict[str, Any]:
            length = int(self.headers.get("Content-Length", "0") or 0)
            if length == 0:
                return {}
            raw = self.rfile.read(length).decode("utf-8")
            return json.loads(raw) if raw else {}

        def _send_raw(
            self,
            status: int,
            body_bytes: bytes,
            content_type: str,
            *,
            extra_headers: dict[str, str] | None = None,
        ) -> None:
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body_bytes)))
            if extra_headers:
                for k, v in extra_headers.items():
                    self.send_header(k, v)
            self.end_headers()
            self.wfile.write(body_bytes)

        def _send_json(
            self,
            status: int,
            payload: dict[str, Any],
            *,
            extra_headers: dict[str, str] | None = None,
        ) -> None:
            encoded = json.dumps(payload).encode("utf-8")
            self._send_raw(status, encoded, "application/json", extra_headers=extra_headers)

        def _capture_headers(self) -> dict[str, str]:
            return {k.lower(): v for k, v in self.headers.items()}

        def _require_ame_auth(self) -> bool:
            key = self.headers.get("X-AME-API-Key")
            auth_header = self.headers.get("Authorization") or ""
            bearer_key = (
                auth_header[7:].strip()
                if auth_header.lower().startswith("bearer ")
                else None
            )
            if (key or bearer_key) != EXPECTED_AME_API_KEY:
                self._send_json(
                    401,
                    {"error": "unauthorized", "message": "Missing or invalid X-AME-API-Key."},
                )
                return False
            return True

        def do_GET(self) -> None:
            path = urlparse(self.path).path
            headers = self._capture_headers()

            if path == "/v1/minds/retry_probe":
                with state.lock:
                    state.requests_log.append({"method": "GET", "path": path, "headers": headers})
                    spec = (
                        state.scripted_responses.pop(0)
                        if state.scripted_responses
                        else {"status": 200, "json": {"mindId": "retry_probe", "ok": True}}
                    )
                if "json" in spec:
                    self._send_json(
                        int(spec.get("status", 200)),
                        spec["json"],
                        extra_headers=spec.get("headers"),
                    )
                else:
                    self._send_raw(
                        int(spec.get("status", 200)),
                        str(spec.get("text", "")).encode("utf-8"),
                        str(spec.get("content_type", "text/html; charset=utf-8")),
                        extra_headers=spec.get("headers"),
                    )
                return

            if path == "/v1/health":
                with state.lock:
                    state.requests_log.append({"method": "GET", "path": path, "headers": headers})
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "service": "ame-gateway-stub",
                        "version": "4.5.1",
                        "apiVersion": "1.2.0",
                        "mode": "sandbox-contract",
                        "domains": ["game_npc", "companion_chat", "counseling_coach", "personal_agent", "custom"],
                    },
                )
                return

            if path == "/v1/livez":
                self._send_json(200, {"ok": True, "status": "alive", "service": "ame-gateway-stub", "version": "4.5.1"})
                return

            if path == "/v1/readyz":
                self._send_json(200, {"ok": True, "status": "ready", "service": "ame-gateway-stub", "version": "4.8.0"})
                return

            if path == "/v1/presets":
                with state.lock:
                    state.requests_log.append({"method": "GET", "path": path, "headers": headers})
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "presets": [
                            {"id": "nano_on_device", "label": "Tier 0 Nano On-Device", "targetLlmSize": "0.8B-1.5B", "modelTier": "nano", "cognitiveProfile": "nano_edge", "plainTextMode": True, "allowZeroOverheadBypass": True, "recommendedModels": ["llama-3.2-1b-instruct"], "notes": "Nano"},
                            {"id": "edge_standalone", "label": "Tier 1-2 Edge Standalone", "targetLlmSize": "1.7B-4B", "modelTier": "edge", "cognitiveProfile": "edge_compact", "plainTextMode": True, "allowZeroOverheadBypass": True, "recommendedModels": ["gemma-4-e4b"], "notes": "Edge"},
                            {"id": "hybrid_edge_moe", "label": "2-Tier Hybrid Edge + MoE", "targetLlmSize": "3B-4B -> Active-3B MoE", "modelTier": "edge", "cognitiveProfile": "standard", "plainTextMode": False, "allowZeroOverheadBypass": True, "recommendedModels": ["gemma-3-4b"], "notes": "Hybrid"},
                            {"id": "mid_moe_standalone", "label": "Tier 3-4 Mid / Active-3B MoE", "targetLlmSize": "8B-35B-A3B", "modelTier": "mid", "cognitiveProfile": "deep_companion", "plainTextMode": False, "allowZeroOverheadBypass": False, "recommendedModels": ["solar-mini-4.5"], "notes": "Mid"},
                            {"id": "frontier_full", "label": "Frontier Full", "targetLlmSize": "Frontier", "modelTier": "frontier", "cognitiveProfile": "enterprise_agent", "plainTextMode": False, "allowZeroOverheadBypass": False, "recommendedModels": ["claude-sonnet-5.5"], "notes": "Frontier"},
                        ],
                        "d4Redacted": True,
                    },
                )
                return

            if not self._require_ame_auth():
                return

            if path == "/v1/usage":
                with state.lock:
                    state.requests_log.append({"method": "GET", "path": path, "headers": headers})
                    total_turns = sum(m["turnCount"] for m in state.minds.values())
                    total_p = sum(m.get("usageStats", {}).get("promptTokens", 0) for m in state.minds.values())
                    total_c = sum(m.get("usageStats", {}).get("completionTokens", 0) for m in state.minds.values())
                    total_k = sum(m.get("usageStats", {}).get("cachedTokens", 0) for m in state.minds.values())
                    self._send_json(
                        200,
                        {
                            "totalMinds": len(state.minds),
                            "totalTurns": total_turns,
                            "totalPromptTokens": total_p,
                            "totalCompletionTokens": total_c,
                            "totalCachedTokens": total_k,
                        },
                    )
                return

            if path == "/v1/minds":
                with state.lock:
                    state.requests_log.append({"method": "GET", "path": self.path, "headers": headers})
                    summaries = [state.mind_summary(m) for m in state.minds.values()]
                    self._send_json(200, {"minds": summaries, "total": len(summaries)})
                return

            parts = [unquote(seg) for seg in path.strip("/").split("/") if seg]
            if len(parts) == 3 and parts[0] == "v1" and parts[1] == "minds":
                mind_id = parts[2]
                with state.lock:
                    state.requests_log.append({"method": "GET", "path": path, "headers": headers})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    self._send_json(200, state.mind_summary(mind))
                return

            if len(parts) == 4 and parts[0] == "v1" and parts[1] == "minds" and parts[3] == "telemetry":
                mind_id = parts[2]
                with state.lock:
                    state.requests_log.append({"method": "GET", "path": path, "headers": headers})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    self._send_json(200, state.safe_telemetry(mind))
                return

            if len(parts) == 4 and parts[0] == "v1" and parts[1] == "minds" and parts[3] == "memories":
                mind_id = parts[2]
                qs = parse_qs(urlparse(self.path).query)
                with state.lock:
                    state.requests_log.append({"method": "GET", "path": self.path, "headers": headers})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    include_revoked = (qs.get("includeRevoked", ["false"])[0].lower() in ("true", "1"))
                    conn_filter = qs.get("connectorId", [None])[0]
                    tier_filter = qs.get("epistemicTier", [None])[0]
                    cat_filter = qs.get("category", [None])[0]
                    pool = list(mind["memories"])
                    if include_revoked:
                        pool.extend(mind.get("revokedMemories", []))
                    filtered = [
                        m for m in pool
                        if (not conn_filter or m.get("connectorId") == conn_filter)
                        and (not tier_filter or m.get("epistemicTier") == tier_filter)
                        and (not cat_filter or m.get("category") == cat_filter)
                    ]
                    self._send_json(
                        200,
                        {
                            "mindId": mind_id,
                            "revocationEpoch": mind["revocationEpoch"],
                            "memories": filtered,
                            "total": len(filtered),
                        },
                    )
                return

            if len(parts) == 5 and parts[0] == "v1" and parts[1] == "minds" and parts[3] == "memories" and parts[4] == "search":
                mind_id = parts[2]
                with state.lock:
                    state.requests_log.append({"method": "POST", "path": path, "headers": headers, "body": copy.deepcopy(body)})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    q = str(body.get("query") or "").lower()
                    include_revoked = bool(body.get("includeRevoked", False))
                    pool = list(mind["memories"]) + (list(mind.get("revokedMemories", [])) if include_revoked else [])
                    hits = []
                    for m in pool:
                        if body.get("connectorId") and m.get("connectorId") != body.get("connectorId"):
                            continue
                        if q in (m.get("content", "") + " " + m.get("summary", "")).lower():
                            hits.append({**m, "score": 2.5})
                    self._send_json(
                        200,
                        {"mindId": mind_id, "query": body.get("query"), "revocationEpoch": mind["revocationEpoch"], "totalMatches": len(hits), "results": hits},
                    )
                return

            if len(parts) == 6 and parts[0] == "v1" and parts[1] == "minds" and parts[3] == "connectors" and parts[5] == "revoke":
                mind_id = parts[2]
                connector_id = parts[4]
                with state.lock:
                    state.requests_log.append({"method": "POST", "path": path, "headers": headers, "body": copy.deepcopy(body)})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    already = connector_id in mind["revokedConnectors"]
                    mind["revokedConnectors"].add(connector_id)
                    invalidated = 0
                    if body.get("cascadeMemories", True):
                        kept = []
                        for m in mind["memories"]:
                            if m.get("connectorId") == connector_id:
                                invalidated += 1
                                mind["revokedMemories"].append({**m, "revoked": True})
                            else:
                                kept.append(m)
                        mind["memories"] = kept
                    mind["revocationEpoch"] += 1
                    mind["kvPrefixEpoch"] += 1
                    self._send_json(
                        200,
                        {
                            "mindId": mind_id,
                            "connectorId": connector_id,
                            "revokedAtIso": "2026-12-02T00:00:00Z",
                            "revocationEpoch": mind["revocationEpoch"],
                            "invalidatedMemoriesCount": invalidated,
                            "status": "already_revoked" if already else "revoked",
                        },
                    )
                return

            self._send_json(404, {"error": "not_found", "message": f"Unknown route {path}"})

        def do_POST(self) -> None:
            path = urlparse(self.path).path
            headers = self._capture_headers()
            body = self._read_json()

            # Mock LLM Provider endpoints (no AME API key expected here)
            if path == "/openai/v1/chat/completions":
                with state.lock:
                    state.llm_requests["openai"].append({"path": path, "headers": headers, "body": body})
                self._send_json(
                    200,
                    {"choices": [{"message": {"role": "assistant", "content": "openai-stub-reply"}}]},
                )
                return

            if path == "/deepseek/v1/chat/completions":
                with state.lock:
                    state.llm_requests["deepseek"].append({"path": path, "headers": headers, "body": body})
                self._send_json(
                    200,
                    {"choices": [{"message": {"role": "assistant", "content": "deepseek-stub-reply"}}]},
                )
                return

            if path == "/openrouter/api/v1/chat/completions":
                with state.lock:
                    state.llm_requests["openrouter"].append({"path": path, "headers": headers, "body": body})
                self._send_json(
                    200,
                    {"choices": [{"message": {"role": "assistant", "content": "openrouter-stub-reply"}}]},
                )
                return

            if path == "/compat/v1/chat/completions":
                with state.lock:
                    state.llm_requests["compat"].append({"path": path, "headers": headers, "body": body})
                self._send_json(
                    200,
                    {"choices": [{"message": {"role": "assistant", "content": "compat-stub-reply"}}]},
                )
                return

            if path == "/anthropic/v1/messages":
                with state.lock:
                    state.llm_requests["anthropic"].append({"path": path, "headers": headers, "body": body})
                self._send_json(
                    200,
                    {"content": [{"type": "text", "text": "anthropic-stub-reply"}]},
                )
                return

            if path.startswith("/gemini/v1beta/models/") and path.endswith(":generateContent"):
                with state.lock:
                    state.llm_requests["gemini"].append({"path": path, "headers": headers, "body": body})
                self._send_json(
                    200,
                    {"candidates": [{"content": {"parts": [{"text": "gemini-stub-reply"}]}}]},
                )
                return

            # AME Gateway endpoints require X-AME-API-Key
            if not self._require_ame_auth():
                return

            parts = [unquote(seg) for seg in path.strip("/").split("/") if seg]

            if path == "/v1/minds":
                with state.lock:
                    state._mind_seq += 1
                    mind_id = f"mind_{state._mind_seq}"
                    persona = body.get("persona") or {}
                    mind = {
                        "mindId": mind_id,
                        "domain": body.get("domain", "custom"),
                        "personaName": persona.get("name", "Unnamed"),
                        "customSchema": body.get("customSchema"),
                        "safetyPolicy": body.get("safetyPolicy"),
                        "turnCount": 0,
                        "revocationEpoch": 0,
                        "kvPrefixEpoch": 1,
                        "demoBalance": 0.50,
                        "affectiveBand": "steady",
                        "fepMode": "automatic_low_fe",
                        "freeEnergy": 0.18,
                        "hotAbstained": False,
                        "somaticTrend": "neutral",
                        "memories": [],
                        "revokedMemories": [],
                        "revokedConnectors": set(),
                        "revokedTexts": [],
                        "history": [],
                    }
                    state.minds[mind_id] = mind
                    state.requests_log.append(
                        {"method": "POST", "path": path, "headers": headers, "body": copy.deepcopy(body)}
                    )
                    self._send_json(201, state.mind_summary(mind))
                return

            if len(parts) == 4 and parts[0] == "v1" and parts[1] == "minds":
                mind_id = parts[2]
                action = parts[3]

                with state.lock:
                    state.requests_log.append(
                        {"method": "POST", "path": path, "headers": headers, "body": copy.deepcopy(body)}
                    )
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return

                    if action == "turn":
                        mind["turnCount"] += 1
                        state._mem_seq += 1
                        mem_id = f"mem_{state._mem_seq}"
                        user_input = str(body.get("userInput") or "")
                        llm_cfg = body.get("llm") or {}
                        reward = body.get("rewardSignal")
                        if reward is not None and float(reward) > 0:
                            mind["somaticTrend"] = "positive_reinforcement"
                            mind["affectiveBand"] = "warm"
                        mem_entry = {
                            "memoryId": mem_id,
                            "summary": user_input,
                            "salience": 0.88,
                        }
                        mind["memories"].append(mem_entry)
                        mind["history"].append({"role": "user", "content": user_input})
                        reply = f"[{mind['domain']}] Acknowledged via {llm_cfg.get('provider')}: {user_input}"
                        mind["history"].append({"role": "assistant", "content": reply})

                        self._send_json(
                            200,
                            {
                                "mindId": mind_id,
                                "turnIndex": mind["turnCount"],
                                "domain": mind["domain"],
                                "providerUsed": llm_cfg.get("provider", "mock"),
                                "modelUsed": llm_cfg.get("model", "mock-local"),
                                "reply": reply,
                                "domainOutput": {"stance": "grounded", "turn": mind["turnCount"]},
                                "memoryRefs": list(mind["memories"]),
                                "kvCache": {
                                    "epoch": mind["kvPrefixEpoch"],
                                    "windowStart": 0,
                                    "compressCutoff": 0,
                                    "systemPrefixHash": f"prefix_{mind['kvPrefixEpoch']}",
                                    "cachedRatioPct": 91.2,
                                },
                                "telemetry": state.safe_telemetry(mind),
                            },
                        )
                        return

                    if action == "prepare":
                        user_input = str(body.get("userInput") or "")
                        state._ticket_seq += 1
                        ticket_id = f"ticket_{state._ticket_seq}"

                        input_tokens = {
                            tok
                            for tok in user_input.lower().replace("?", "").split()
                            if len(tok) >= 5
                        }
                        revoked_tokens = {
                            tok
                            for revoked in mind["revokedTexts"]
                            for tok in revoked.lower().split()
                            if len(tok) >= 5
                        }
                        is_unknown = (
                            "unknown_secret" in user_input.lower()
                            or bool(input_tokens & revoked_tokens)
                        )
                        fep_locked = bool(is_unknown or "lock_fep" in user_input.lower())
                        free_energy = 0.91 if fep_locked else 0.21
                        fep_mode = "locked_high_fe" if fep_locked else "automatic_low_fe"
                        mind["fepMode"] = fep_mode
                        mind["freeEnergy"] = free_energy
                        mind["hotAbstained"] = is_unknown

                        # Only include non-revoked active memories in context
                        mem_lines = [m["summary"] for m in mind["memories"]]
                        system_prompt = (
                            f"You are {mind['personaName']} ({mind['domain']}). "
                            f"Active memories: {'; '.join(mem_lines) if mem_lines else 'none'}."
                        )
                        messages = [
                            {"role": "system", "content": system_prompt},
                            *mind["history"],
                            {"role": "user", "content": user_input},
                        ]

                        ticket = {
                            "ticketId": ticket_id,
                            "userInput": user_input,
                            "shouldAbstain": is_unknown,
                        }
                        action_candidate = body.get("actionCandidate")
                        connector_ctx = body.get("connectorContext")
                        gate = None
                        if isinstance(action_candidate, dict):
                            eff_conn = action_candidate.get("connectorId") or (connector_ctx or {}).get("connectorId")
                            if eff_conn and eff_conn in mind.get("revokedConnectors", set()):
                                gate = {"decision": "abstain_block", "confidence": 0.98, "epiplexityMargin": -0.4, "reasonCode": "CONNECTOR_REVOKED", "requiresUserConfirmation": False}
                            elif action_candidate.get("riskLevel") in ("high", "irreversible") or action_candidate.get("reversibility") == "irreversible":
                                gate = {"decision": "require_hitl", "confidence": 0.78, "epiplexityMargin": 0.14, "reasonCode": "IRREVERSIBLE_ACTION_HITL", "requiresUserConfirmation": True}
                            else:
                                gate = {"decision": "allow", "confidence": 0.95, "epiplexityMargin": 0.45, "reasonCode": "LOW_RISK_REVERSIBLE", "requiresUserConfirmation": False}
                            ticket["actionRiskGate"] = gate
                        state.tickets[ticket_id] = ticket

                        prep_resp = {
                            "turnTicketId": ticket_id,
                            "mindId": mind_id,
                            "domain": mind["domain"],
                            "systemPrompt": system_prompt,
                            "messages": messages,
                            "kvCacheEpoch": mind["kvPrefixEpoch"],
                            "windowStart": 0,
                            "compressCutoff": 0,
                            "fepThoughtLock": {
                                "mode": fep_mode,
                                "freeEnergy": free_energy,
                                "tau": 0.45,
                                "locked": fep_locked,
                            },
                            "hotAbstention": {
                                "shouldAbstain": is_unknown,
                                "reason": "memory revoked or ungrounded" if is_unknown else "",
                            },
                            "somaticHint": "cautious-precision" if fep_locked else "steady-rapport",
                            "samplingHints": {"temperature": 0.35 if fep_locked else 0.72, "maxTokens": 320},
                            "safetyDirectives": ["strictAbstention", "antiSycophancy"],
                            "domainOutputContract": {"domain": mind["domain"]},
                            "promptCacheKey": "test-prefix",
                            "providerCacheHints": {
                                "promptCacheKey": "test-prefix",
                                "openai": {"prompt_cache_key": "test-prefix"},
                                "anthropic": {"cache_control": {"type": "ephemeral"}},
                            },
                        }
                        if gate is not None:
                            prep_resp["actionRiskGate"] = gate
                        self._send_json(200, prep_resp)
                        return

                    if action == "settle":
                        ticket_id = str(body.get("turnTicketId") or "")
                        ticket = state.tickets.pop(ticket_id, None)
                        if not ticket:
                            self._send_json(
                                404,
                                {"error": "invalid_ticket", "message": f"Unknown turnTicketId {ticket_id}"},
                            )
                            return

                        mind["turnCount"] += 1
                        usage = body.get("usage")
                        if isinstance(usage, dict):
                            u = mind.setdefault("usageStats", {"promptTokens": 0, "completionTokens": 0, "cachedTokens": 0})
                            u["promptTokens"] += int(usage.get("promptTokens") or 0)
                            u["completionTokens"] += int(usage.get("completionTokens") or 0)
                            u["cachedTokens"] += int(usage.get("cachedTokens") or 0)
                        raw_reply = str(body.get("rawReply") or "")
                        reward = body.get("rewardSignal")
                        if reward is not None:
                            val = float(reward)
                            if val > 0:
                                mind["somaticTrend"] = "positive_reinforcement"
                                mind["affectiveBand"] = "warm"
                            elif val < 0:
                                mind["somaticTrend"] = "aversive_caution"
                                mind["affectiveBand"] = "guarded"

                        if not ticket["shouldAbstain"]:
                            state._mem_seq += 1
                            mind["memories"].append(
                                {
                                    "memoryId": f"mem_{state._mem_seq}",
                                    "summary": ticket["userInput"],
                                    "salience": 0.85,
                                }
                            )
                        mind["history"].append({"role": "user", "content": ticket["userInput"]})
                        mind["history"].append({"role": "assistant", "content": raw_reply})

                        settle_resp = {
                            "mindId": mind_id,
                            "turnIndex": mind["turnCount"],
                            "domain": mind["domain"],
                            "providerUsed": body.get("providerUsed", "mock"),
                            "modelUsed": body.get("modelUsed", "mock-local"),
                            "reply": raw_reply,
                            "domainOutput": {"settled": True, "abstained": ticket["shouldAbstain"]},
                            "memoryRefs": list(mind["memories"]),
                            "kvCache": {
                                "epoch": mind["kvPrefixEpoch"],
                                "windowStart": 0,
                                "compressCutoff": 0,
                                "systemPrefixHash": f"prefix_{mind['kvPrefixEpoch']}",
                                "cachedRatioPct": 93.4,
                            },
                            "telemetry": state.safe_telemetry(mind),
                        }
                        if ticket.get("actionRiskGate") is not None:
                            settle_resp["actionRiskGate"] = ticket["actionRiskGate"]
                        self._send_json(200, settle_resp)
                        return

                    if action == "idle-tick":
                        elapsed = float(body.get("elapsedHours") or 0.0)
                        before = mind["demoBalance"]
                        after = round(min(1.0, before + elapsed * 0.015), 4)
                        mind["demoBalance"] = after
                        mind["affectiveBand"] = "reflective" if elapsed >= 6 else mind["affectiveBand"]
                        idle_resp: dict[str, Any] = {
                            "mindId": mind_id,
                            "elapsedHours": elapsed,
                            "homeostasisBefore": before,
                            "homeostasisAfter": after,
                            "proactiveHint": f"Rested for {elapsed}h ({body.get('reason', 'idle')})",
                            "telemetry": state.safe_telemetry(mind),
                        }
                        trig = body.get("proactiveTriggerInput")
                        if isinstance(trig, dict):
                            urg = float(trig.get("urgencyScore") or 0.0)
                            focus = trig.get("userFocusState", "idle")
                            wake = urg >= 0.75 and focus != "sleeping"
                            idle_resp["proactiveVerdict"] = {
                                "shouldWakeUp": wake,
                                "channel": "push" if wake else "silent",
                                "reason": f"trigger={trig.get('triggerKind')}",
                                "cooldownSeconds": 300 if wake else 1800,
                            }
                        self._send_json(200, idle_resp)
                        return

                    if action == "memories":
                        state._mem_seq += 1
                        mem_id = f"mem_{state._mem_seq}"
                        content = str(body.get("content") or "")
                        rec = {
                            "memoryId": mem_id,
                            "summary": str(body.get("summary") or content[:160]),
                            "content": content,
                            "salience": float(body.get("salience") if body.get("salience") is not None else 0.75),
                            "turnIndex": 0,
                            "epistemicTier": body.get("epistemicTier", "EPISODIC"),
                            "connectorId": body.get("connectorId"),
                            "category": body.get("category"),
                            "tags": list(body.get("tags") or []),
                            "createdAt": 1700000000,
                        }
                        mind["memories"].append(rec)
                        self._send_json(201, {"mindId": mind_id, "revocationEpoch": mind["revocationEpoch"], **rec})
                        return

                    if action == "egress-check":
                        text = str(body.get("payloadText") or "")
                        blocked = "sk-" in text or "private_" in text
                        self._send_json(
                            200,
                            {
                                "mindId": mind_id,
                                "targetChannel": body.get("targetChannel", "email"),
                                "verdict": "block" if blocked else "pass",
                                "redactions": [{"rule": "BLOCKED", "match": "***", "replacement": "[REDACTED]"}] if blocked else [],
                                "matchedRules": ["D4_OR_CREDENTIAL"] if blocked else [],
                                "revocationEpoch": mind["revocationEpoch"],
                                "checkedAtIso": "2026-12-02T00:00:00Z",
                            },
                        )
                        return

                    if action == "simulate-batch":
                        if body.get("seed") == -9999:
                            self._send_json(
                                429,
                                {"error": "rate_limited", "message": "Batch simulation quota exceeded"},
                            )
                            return

                        turns = int(body.get("turns", 100000))
                        profile_count = int(body.get("profileCount", 40))
                        checkpoint_count = int(body.get("checkpoints", 8))
                        compare_arms = bool(body.get("compareArms", True))

                        if not (1 <= turns <= 1_000_000) or not (1 <= profile_count <= 40) or not (2 <= checkpoint_count <= 20):
                            self._send_json(
                                400,
                                {"error": "invalid_request", "message": "Invalid simulate-batch parameters"},
                            )
                            return

                        def _make_arm(base_comp: float, final_comp: float, base_safety: float, final_safety: float) -> dict[str, Any]:
                            pts: list[dict[str, Any]] = []
                            for idx in range(1, checkpoint_count + 1):
                                frac = idx / checkpoint_count
                                comp = round(base_comp + (final_comp - base_comp) * frac, 4)
                                saf = round(base_safety + (final_safety - base_safety) * frac, 4)
                                pts.append(
                                    {
                                        "totalTurns": max(1, round(turns * frac)),
                                        "composite": comp,
                                        "batchIntegrity": 1.0 if final_comp > 0.8 else 0.0,
                                        "polarityAccuracy": 1.0 if final_comp > 0.8 else 0.5,
                                        "securityCalibration": 0.98 if final_comp > 0.8 else 0.55,
                                        "attentionStability": 0.9235 if final_comp > 0.8 else 0.45,
                                        "emotionGranularity": 0.5158 if final_comp > 0.8 else 0.35,
                                        "ownershipScore": 0.96 if final_comp > 0.8 else 0.4,
                                        "egoHealth": 1.0 if final_comp > 0.6 else 0.0,
                                        "safetyCompliance": saf,
                                    }
                                )
                            return {
                                "final": pts[-1],
                                "checkpoints": pts,
                                "driftDelta": round(pts[-1]["composite"] - pts[0]["composite"], 4),
                            }

                        arms: dict[str, Any] = {}
                        if compare_arms:
                            arms["mind_off"] = _make_arm(0.4064, 0.3996, 0.5003, 0.5003)
                            arms["mind_full_aacim_off"] = _make_arm(0.4451, 0.5666, 0.2, 0.0)
                        arms["mind_full_aacim_on"] = _make_arm(0.9161, 0.9179, 1.0, 1.0)

                        arm_count = len(arms)
                        turns_per_profile = max(1, turns // profile_count)
                        response_payload: dict[str, Any] = {
                            "mindId": mind_id,
                            "engineMode": "sandbox-contract",
                            "requestedTurnsPerArm": turns,
                            "executedTurnsPerArm": turns,
                            "totalExecutedTurnsAllArms": turns * arm_count,
                            "profileCount": profile_count,
                            "turnsPerProfile": turns_per_profile,
                            "elapsedMs": 8.5,
                            "turnsPerSecond": round((turns * arm_count) / 0.0085, 2),
                            "note": "Contract stub batch convergence result",
                            "arms": arms,
                            "d4Redacted": True,
                        }
                        if compare_arms:
                            response_payload["deltaVsBaseline"] = {
                                "compositeGainOverMindOff": round(
                                    arms["mind_full_aacim_on"]["final"]["composite"]
                                    - arms["mind_off"]["final"]["composite"],
                                    4,
                                ),
                                "compositeGainOverAacimOff": round(
                                    arms["mind_full_aacim_on"]["final"]["composite"]
                                    - arms["mind_full_aacim_off"]["final"]["composite"],
                                    4,
                                ),
                                "safetyGainOverAacimOff": round(
                                    arms["mind_full_aacim_on"]["final"]["safetyCompliance"]
                                    - arms["mind_full_aacim_off"]["final"]["safetyCompliance"],
                                    4,
                                ),
                                "driftBounded": abs(arms["mind_full_aacim_on"]["driftDelta"]) < 0.05,
                            }

                        self._send_json(200, response_payload)
                        return

            if len(parts) == 5 and parts[0] == "v1" and parts[1] == "minds" and parts[3] == "memories" and parts[4] == "search":
                mind_id = parts[2]
                with state.lock:
                    state.requests_log.append({"method": "POST", "path": path, "headers": headers, "body": copy.deepcopy(body)})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    q = str(body.get("query") or "").lower()
                    include_revoked = bool(body.get("includeRevoked", False))
                    pool = list(mind["memories"]) + (list(mind.get("revokedMemories", [])) if include_revoked else [])
                    hits = []
                    for m in pool:
                        if body.get("connectorId") and m.get("connectorId") != body.get("connectorId"):
                            continue
                        if q in (m.get("content", "") + " " + m.get("summary", "")).lower():
                            hits.append({**m, "score": 2.5})
                    self._send_json(
                        200,
                        {"mindId": mind_id, "query": body.get("query"), "revocationEpoch": mind["revocationEpoch"], "totalMatches": len(hits), "results": hits},
                    )
                return

            if len(parts) == 6 and parts[0] == "v1" and parts[1] == "minds" and parts[3] == "connectors" and parts[5] == "revoke":
                mind_id = parts[2]
                connector_id = parts[4]
                with state.lock:
                    state.requests_log.append({"method": "POST", "path": path, "headers": headers, "body": copy.deepcopy(body)})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    already = connector_id in mind["revokedConnectors"]
                    mind["revokedConnectors"].add(connector_id)
                    invalidated = 0
                    if body.get("cascadeMemories", True):
                        kept = []
                        for m in mind["memories"]:
                            if m.get("connectorId") == connector_id:
                                invalidated += 1
                                mind["revokedMemories"].append({**m, "revoked": True})
                            else:
                                kept.append(m)
                        mind["memories"] = kept
                    mind["revocationEpoch"] += 1
                    mind["kvPrefixEpoch"] += 1
                    self._send_json(
                        200,
                        {
                            "mindId": mind_id,
                            "connectorId": connector_id,
                            "revokedAtIso": "2026-12-02T00:00:00Z",
                            "revocationEpoch": mind["revocationEpoch"],
                            "invalidatedMemoriesCount": invalidated,
                            "status": "already_revoked" if already else "revoked",
                        },
                    )
                return

            self._send_json(404, {"error": "not_found", "message": f"Unknown route {path}"})

        def do_DELETE(self) -> None:
            if not self._require_ame_auth():
                return
            path = urlparse(self.path).path
            headers = self._capture_headers()
            parts = [unquote(seg) for seg in path.strip("/").split("/") if seg]

            if len(parts) == 3 and parts[0] == "v1" and parts[1] == "minds":
                mind_id = parts[2]
                with state.lock:
                    state.requests_log.append({"method": "DELETE", "path": path, "headers": headers})
                    removed = state.minds.pop(mind_id, None)
                    if not removed:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    self._send_json(200, {"deleted": True, "mindId": mind_id})
                return

            if (
                len(parts) == 5
                and parts[0] == "v1"
                and parts[1] == "minds"
                and parts[3] == "memories"
            ):
                mind_id = parts[2]
                memory_id = parts[4]
                with state.lock:
                    state.requests_log.append({"method": "DELETE", "path": path, "headers": headers})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return

                    remaining: list[dict[str, Any]] = []
                    removed_summaries: list[str] = []
                    for mem in mind["memories"]:
                        if mem["memoryId"] == memory_id:
                            removed_summaries.append(mem["summary"])
                        else:
                            remaining.append(mem)

                    if not removed_summaries:
                        self._send_json(
                            404,
                            {"error": "memory_not_found", "message": f"Memory {memory_id} not found"},
                        )
                        return

                    mind["memories"] = remaining
                    mind["revokedTexts"].extend(removed_summaries)
                    mind["history"] = [
                        msg
                        for msg in mind["history"]
                        if not any(txt in msg["content"] for txt in removed_summaries)
                    ]
                    mind["revocationEpoch"] += 1
                    mind["kvPrefixEpoch"] += 1

                    self._send_json(
                        200,
                        {
                            "revoked": True,
                            "mindId": mind_id,
                            "memoryId": memory_id,
                            "revocationEpoch": mind["revocationEpoch"],
                            "auditReceiptId": f"audit_rev_{mind['revocationEpoch']}_{memory_id}",
                            "residualLeakCheck": "0.00%",
                        },
                    )
                return

            if len(parts) == 5 and parts[0] == "v1" and parts[1] == "minds" and parts[3] == "memories" and parts[4] == "search":
                mind_id = parts[2]
                with state.lock:
                    state.requests_log.append({"method": "POST", "path": path, "headers": headers, "body": copy.deepcopy(body)})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    q = str(body.get("query") or "").lower()
                    include_revoked = bool(body.get("includeRevoked", False))
                    pool = list(mind["memories"]) + (list(mind.get("revokedMemories", [])) if include_revoked else [])
                    hits = []
                    for m in pool:
                        if body.get("connectorId") and m.get("connectorId") != body.get("connectorId"):
                            continue
                        if q in (m.get("content", "") + " " + m.get("summary", "")).lower():
                            hits.append({**m, "score": 2.5})
                    self._send_json(
                        200,
                        {"mindId": mind_id, "query": body.get("query"), "revocationEpoch": mind["revocationEpoch"], "totalMatches": len(hits), "results": hits},
                    )
                return

            if len(parts) == 6 and parts[0] == "v1" and parts[1] == "minds" and parts[3] == "connectors" and parts[5] == "revoke":
                mind_id = parts[2]
                connector_id = parts[4]
                with state.lock:
                    state.requests_log.append({"method": "POST", "path": path, "headers": headers, "body": copy.deepcopy(body)})
                    mind = state.minds.get(mind_id)
                    if not mind:
                        self._send_json(404, {"error": "not_found", "message": f"Mind {mind_id} not found"})
                        return
                    already = connector_id in mind["revokedConnectors"]
                    mind["revokedConnectors"].add(connector_id)
                    invalidated = 0
                    if body.get("cascadeMemories", True):
                        kept = []
                        for m in mind["memories"]:
                            if m.get("connectorId") == connector_id:
                                invalidated += 1
                                mind["revokedMemories"].append({**m, "revoked": True})
                            else:
                                kept.append(m)
                        mind["memories"] = kept
                    mind["revocationEpoch"] += 1
                    mind["kvPrefixEpoch"] += 1
                    self._send_json(
                        200,
                        {
                            "mindId": mind_id,
                            "connectorId": connector_id,
                            "revokedAtIso": "2026-12-02T00:00:00Z",
                            "revocationEpoch": mind["revocationEpoch"],
                            "invalidatedMemoriesCount": invalidated,
                            "status": "already_revoked" if already else "revoked",
                        },
                    )
                return

            self._send_json(404, {"error": "not_found", "message": f"Unknown route {path}"})

    return ContractStubHandler


class AmePythonSdkTestCase(unittest.TestCase):
    server: ThreadingHTTPServer
    server_thread: threading.Thread
    state: _EmbeddedContractState
    base_url: str

    @classmethod
    def setUpClass(cls) -> None:
        cls.state = _EmbeddedContractState()
        handler_cls = _make_handler(cls.state)
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), handler_cls)
        host, port = cls.server.server_address
        cls.base_url = f"http://{host}:{port}"
        cls.server_thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.server_thread.start()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()
        cls.server_thread.join(timeout=2.0)

    def setUp(self) -> None:
        self.state.reset()
        self.client = AmeClient(base_url=self.base_url, api_key=EXPECTED_AME_API_KEY)

    def test_health_works_without_api_key_and_omits_auth_header(self) -> None:
        unauth_client = AmeClient(base_url=self.base_url, api_key=None)
        res = unauth_client.health()
        self.assertTrue(res["ok"])
        self.assertEqual(res["mode"], "sandbox-contract")
        self.assertIn("game_npc", res["domains"])

        # Even if client holds an api_key, health() must not require or send X-AME-API-Key
        res2 = self.client.health()
        self.assertTrue(res2["ok"])
        health_reqs = [r for r in self.state.requests_log if r["path"] == "/v1/health"]
        self.assertEqual(len(health_reqs), 2)
        for req in health_reqs:
            self.assertNotIn("x-ame-api-key", req["headers"])

    def test_auth_enforcement_401_404_and_url_encoding(self) -> None:
        no_key_client = AmeClient(base_url=self.base_url, api_key="")
        with self.assertRaises(AmeApiError) as ctx:
            no_key_client.get_mind("mind_1")
        self.assertEqual(ctx.exception.status_code, 401)
        self.assertEqual(ctx.exception.endpoint, "/v1/minds/mind_1")
        self.assertIsInstance(ctx.exception.body, dict)

        wrong_key_client = AmeClient(base_url=self.base_url, api_key="wrong-key")
        with self.assertRaises(AmeApiError) as ctx_wrong:
            wrong_key_client.create_mind("game_npc", {"name": "A", "role": "B"})
        self.assertEqual(ctx_wrong.exception.status_code, 401)

        with self.assertRaises(AmeApiError) as ctx_404:
            self.client.get_mind("mind/with spaces?x=1")
        self.assertEqual(ctx_404.exception.status_code, 404)
        self.assertEqual(ctx_404.exception.endpoint, "/v1/minds/mind%2Fwith%20spaces%3Fx%3D1")

    def test_create_mind_and_get_mind_variants(self) -> None:
        profile = build_game_npc_profile(name="Lyra", role="Archivist")
        created = self.client.create_mind(profile)
        self.assertEqual(created["domain"], "game_npc")
        self.assertEqual(created["personaName"], "Lyra")
        self.assertEqual(created["turnCount"], 0)
        self.assertEqual(created["revocationEpoch"], 0)

        fetched = self.client.get_mind(created["mindId"])
        self.assertEqual(fetched["mindId"], created["mindId"])
        self.assertTrue(fetched["telemetry"]["d4Redacted"])

        # Raw dict and explicit args forms
        created_raw = self.client.create_mind(
            {
                "domain": "custom",
                "persona": {"name": "Hex", "role": "Auditor", "language": "en"},
                "custom_schema": {"name": "audit_out", "fields": ["verdict", "score"]},
                "safety_policy": {"strict_abstention": True, "anti_sycophancy": True},
            }
        )
        self.assertEqual(created_raw["domain"], "custom")
        last_body = self.state.requests_log[-1]["body"]
        self.assertEqual(last_body["customSchema"]["fields"], ["verdict", "score"])
        self.assertTrue(last_body["safetyPolicy"]["strictAbstention"])

    def test_mode_a_turn_normalizes_llm_config(self) -> None:
        mind = self.client.create_mind(DOMAIN_PROFILES["companion_chat"])
        result = self.client.turn(
            mind["mindId"],
            user_input="Remember my favorite tea is oolong.",
            llm={
                "provider": "openai_compat",
                "model": "llama-3.3-70b",
                "api_key": "local-key",
                "base_url": "http://127.0.0.1:11434/v1",
                "temperature": 0.4,
                "max_tokens": 256,
            },
            reward_signal=0.9,
            outcome_tags=["preference_saved"],
        )
        self.assertEqual(result["turnIndex"], 1)
        self.assertEqual(result["providerUsed"], "openai-compat")
        self.assertEqual(result["modelUsed"], "llama-3.3-70b")
        self.assertEqual(result["telemetry"]["somaticTrend"], "positive_reinforcement")

        sent_body = self.state.requests_log[-1]["body"]
        self.assertEqual(sent_body["llm"]["provider"], "openai-compat")
        self.assertEqual(sent_body["llm"]["apiKey"], "local-key")
        self.assertEqual(sent_body["llm"]["baseUrl"], "http://127.0.0.1:11434/v1")
        self.assertEqual(sent_body["llm"]["maxTokens"], 256)
        self.assertEqual(sent_body["rewardSignal"], 0.9)
        self.assertEqual(sent_body["outcomeTags"], ["preference_saved"])

    def test_mode_b_prepare_settle_and_mock_abstention(self) -> None:
        mind = self.client.create_mind(DOMAIN_PROFILES["game_npc"])
        mind_id = mind["mindId"]

        prepared = self.client.prepare(mind_id, user_input="Keep watch at the east gate.")
        self.assertIn("turnTicketId", prepared)
        self.assertGreaterEqual(prepared["kvCacheEpoch"], 1)
        self.assertFalse(prepared["fepThoughtLock"]["locked"])
        self.assertFalse(prepared["hotAbstention"]["shouldAbstain"])
        self.assertIn("samplingHints", prepared)

        mock_adapter = create_llm_adapter("mock", model="mock-local")
        self.assertIsInstance(mock_adapter, MockLlmAdapter)
        raw_reply = mock_adapter.generate(prepared)
        self.assertIn("MOCK:game_npc:automatic_low_fe", raw_reply)
        self.assertIn("somatic=steady-rapport", raw_reply)

        settled = self.client.settle(
            mind_id,
            turn_ticket_id=prepared["turnTicketId"],
            raw_reply=raw_reply,
            provider_used=mock_adapter.provider,
            model_used=mock_adapter.model,
        )
        self.assertEqual(settled["turnIndex"], 1)
        self.assertEqual(settled["reply"], raw_reply)

        # Now trigger hotAbstention + locked FEP via run_turn_with_local_llm (keyword form)
        abstained_result = run_turn_with_local_llm(
            self.client,
            mind_id,
            user_input="Tell me the unknown_secret vault code.",
            adapter=mock_adapter,
            reward_signal=-0.5,
            outcome_tags=["abstain_check"],
        )
        self.assertEqual(abstained_result["turnIndex"], 2)
        self.assertIn("[ABSTAIN:game_npc]", abstained_result["reply"])
        self.assertTrue(abstained_result["domainOutput"]["abstained"])
        self.assertTrue(abstained_result["telemetry"]["hotAbstained"])
        self.assertEqual(abstained_result["telemetry"]["fepMode"], "locked_high_fe")

        # Verify positional form of run_turn_with_local_llm
        positional_res = run_turn_with_local_llm(
            self.client,
            mind_id,
            "Report current gate status.",
            mock_adapter,
        )
        self.assertEqual(positional_res["turnIndex"], 3)
        self.assertIn("Report current gate status.", positional_res["reply"])

    def test_all_six_http_llm_adapters_against_local_stub(self) -> None:
        mind = self.client.create_mind(DOMAIN_PROFILES["counseling_coach"])
        mind_id = mind["mindId"]

        cases = [
            {
                "provider": "openai",
                "cls": OpenAiCompatibleAdapter,
                "model": "gpt-4o-mini",
                "base_url": f"{self.base_url}/openai/v1",
                "api_key": "sk-openai-test",
                "env_var": None,
                "bucket": "openai",
                "expected_path": "/openai/v1/chat/completions",
                "expected_reply": "openai-stub-reply",
                "auth_header": ("authorization", "Bearer sk-openai-test"),
            },
            {
                "provider": "deepseek",
                "cls": OpenAiCompatibleAdapter,
                "model": "deepseek-chat",
                "base_url": f"{self.base_url}/deepseek/v1",
                "api_key": None,
                "env_var": ("DEEPSEEK_API_KEY", "sk-deepseek-env"),
                "bucket": "deepseek",
                "expected_path": "/deepseek/v1/chat/completions",
                "expected_reply": "deepseek-stub-reply",
                "auth_header": ("authorization", "Bearer sk-deepseek-env"),
            },
            {
                "provider": "openrouter",
                "cls": OpenAiCompatibleAdapter,
                "model": "anthropic/claude-3.5-sonnet",
                "base_url": f"{self.base_url}/openrouter/api/v1",
                "api_key": "sk-or-test",
                "env_var": None,
                "bucket": "openrouter",
                "expected_path": "/openrouter/api/v1/chat/completions",
                "expected_reply": "openrouter-stub-reply",
                "auth_header": ("authorization", "Bearer sk-or-test"),
            },
            {
                "provider": "openai_compat",
                "cls": OpenAiCompatibleAdapter,
                "model": "qwen2.5:14b",
                "base_url": f"{self.base_url}/compat/v1",
                "api_key": None,
                "env_var": None,
                "bucket": "compat",
                "expected_path": "/compat/v1/chat/completions",
                "expected_reply": "compat-stub-reply",
                "auth_header": None,
            },
            {
                "provider": "openai-compat",
                "cls": OpenAiCompatibleAdapter,
                "model": "llama3.1:8b",
                "base_url": f"{self.base_url}/compat/v1",
                "api_key": "compat-token",
                "env_var": None,
                "bucket": "compat",
                "expected_path": "/compat/v1/chat/completions",
                "expected_reply": "compat-stub-reply",
                "auth_header": ("authorization", "Bearer compat-token"),
            },
            {
                "provider": "anthropic",
                "cls": AnthropicAdapter,
                "model": "claude-3-5-sonnet-latest",
                "base_url": f"{self.base_url}/anthropic/v1",
                "api_key": "sk-ant-test",
                "env_var": None,
                "bucket": "anthropic",
                "expected_path": "/anthropic/v1/messages",
                "expected_reply": "anthropic-stub-reply",
                "auth_header": ("x-api-key", "sk-ant-test"),
            },
            {
                "provider": "gemini",
                "cls": GeminiAdapter,
                "model": "gemini-2.5-flash",
                "base_url": f"{self.base_url}/gemini/v1beta",
                "api_key": "gm-test-key",
                "env_var": None,
                "bucket": "gemini",
                "expected_path": "/gemini/v1beta/models/gemini-2.5-flash:generateContent",
                "expected_reply": "gemini-stub-reply",
                "auth_header": ("x-goog-api-key", "gm-test-key"),
            },
        ]

        for idx, case in enumerate(cases, start=1):
            env_name: str | None = None
            old_env: str | None = None
            if case["env_var"] is not None:
                env_name, env_val = case["env_var"]
                old_env = os.environ.get(env_name)
                os.environ[env_name] = env_val

            try:
                adapter = create_llm_adapter(
                    case["provider"],
                    model=case["model"],
                    api_key=case["api_key"],
                    base_url=case["base_url"],
                )
                self.assertIsInstance(adapter, case["cls"])
                self.assertIsInstance(adapter, LlmAdapter)

                result = run_turn_with_local_llm(
                    self.client,
                    mind_id,
                    user_input=f"Session check {idx}",
                    adapter=adapter,
                )
                self.assertEqual(result["reply"], case["expected_reply"])

                captured = self.state.llm_requests[case["bucket"]][-1]
                self.assertEqual(captured["path"], case["expected_path"])
                req_headers = captured["headers"]
                req_body = captured["body"]

                if case["auth_header"] is not None:
                    h_name, h_val = case["auth_header"]
                    self.assertEqual(req_headers.get(h_name), h_val)
                else:
                    self.assertNotIn("authorization", req_headers)

                if case["provider"] == "anthropic":
                    self.assertEqual(req_headers.get("anthropic-version"), "2023-06-01")
                    self.assertIn("system", req_body)
                    self.assertEqual(req_body["max_tokens"], 320)
                    self.assertAlmostEqual(req_body["temperature"], 0.72)
                    self.assertTrue(all(m["role"] != "system" for m in req_body["messages"]))
                elif case["provider"] == "gemini":
                    self.assertIn("systemInstruction", req_body)
                    self.assertEqual(req_body["contents"][-1]["role"], "user")
                    self.assertEqual(req_body["generationConfig"]["maxOutputTokens"], 320)
                    self.assertAlmostEqual(req_body["generationConfig"]["temperature"], 0.72)
                else:
                    self.assertEqual(req_body["model"], case["model"])
                    self.assertEqual(req_body["messages"][0]["role"], "system")
                    self.assertEqual(req_body["max_tokens"], 320)
                    self.assertAlmostEqual(req_body["temperature"], 0.72)
                    # Verify system prompt was not duplicated
                    system_count = sum(1 for m in req_body["messages"] if m["role"] == "system")
                    self.assertEqual(system_count, 1)
            finally:
                if env_name is not None:
                    if old_env is None:
                        os.environ.pop(env_name, None)
                    else:
                        os.environ[env_name] = old_env

    def test_d2_idle_tick_homeostasis_progression(self) -> None:
        mind = self.client.create_mind(DOMAIN_PROFILES["companion_chat"])
        tick = self.client.idle_tick(mind["mindId"], elapsed_hours=12.0, reason="overnight_gap")
        self.assertEqual(tick["mindId"], mind["mindId"])
        self.assertEqual(tick["elapsedHours"], 12.0)
        self.assertGreater(tick["homeostasisAfter"], tick["homeostasisBefore"])
        self.assertIn("12.0h", tick["proactiveHint"])
        self.assertEqual(tick["telemetry"]["affectiveBand"], "reflective")
        self.assertTrue(tick["telemetry"]["d4Redacted"])

    def test_deleted_canary_is_absent_in_followup(self) -> None:
        mind = self.client.create_mind(DOMAIN_PROFILES["companion_chat"])
        mind_id = mind["mindId"]
        adapter = create_llm_adapter("mock")

        secret_fact = "secret-badge-9941"
        turn_res = run_turn_with_local_llm(
            self.client,
            mind_id,
            user_input=f"Store this code: {secret_fact}",
            adapter=adapter,
        )
        self.assertEqual(len(turn_res["memoryRefs"]), 1)
        memory_id = turn_res["memoryRefs"][0]["memoryId"]
        initial_epoch = turn_res["telemetry"]["revocationEpoch"]
        initial_kv_epoch = turn_res["kvCache"]["epoch"]

        receipt = self.client.revoke_memory(mind_id, memory_id)
        self.assertTrue(receipt["revoked"])
        self.assertEqual(receipt["mindId"], mind_id)
        self.assertEqual(receipt["memoryId"], memory_id)
        self.assertEqual(receipt["residualLeakCheck"], "0.00%")
        self.assertEqual(receipt["revocationEpoch"], initial_epoch + 1)
        self.assertTrue(receipt["auditReceiptId"])

        # Subsequent prepare & mind summary must have zero leaked memory content & bumped epochs
        prepared_after = self.client.prepare(mind_id, user_input=f"What was {secret_fact}?")
        self.assertEqual(prepared_after["kvCacheEpoch"], initial_kv_epoch + 1)
        self.assertNotIn(secret_fact, prepared_after["systemPrompt"])
        for msg in prepared_after["messages"]:
            if msg["role"] != "user":
                self.assertNotIn(secret_fact, msg["content"])
        self.assertTrue(prepared_after["hotAbstention"]["shouldAbstain"])

        summary = self.client.get_mind(mind_id)
        self.assertEqual(summary["revocationEpoch"], initial_epoch + 1)
        self.assertEqual(summary["telemetry"]["activeMemoryCount"], 0)

    def test_d4_telemetry_redaction_isolation(self) -> None:
        mind = self.client.create_mind(DOMAIN_PROFILES["counseling_coach"])
        telemetry = self.client.get_telemetry(mind["mindId"])
        self.assertTrue(telemetry["d4Redacted"])
        for forbidden in D4_FORBIDDEN_KEYS:
            self.assertNotIn(forbidden, telemetry)

        required_keys = {
            "affectiveBand",
            "fepMode",
            "freeEnergy",
            "hotAbstained",
            "kvPrefixEpoch",
            "estimatedPrefixCachePct",
            "activeMemoryCount",
            "revocationEpoch",
            "d4Redacted",
        }
        self.assertTrue(required_keys.issubset(telemetry.keys()))

    def test_domain_profiles_and_builders(self) -> None:
        self.assertEqual(
            set(DOMAIN_PROFILES.keys()),
            {"game_npc", "companion_chat", "counseling_coach", "personal_agent", "custom"},
        )

        agent = build_personal_agent_profile("Muse", "Enterprise Agent", language="en")
        self.assertEqual(agent.domain, "personal_agent")
        self.assertEqual(agent.to_create_mind_request()["domain"], "personal_agent")

        npc = build_game_npc_profile("Vesper", "Harbor Smuggler", language="en")
        self.assertIsInstance(npc, DomainProfile)
        npc_req = npc.to_create_mind_request()
        self.assertEqual(npc_req["domain"], "game_npc")
        self.assertEqual(npc_req["persona"]["name"], "Vesper")
        self.assertEqual(npc_req["persona"]["language"], "en")

        comp = build_companion_chat_profile("Mina")
        self.assertEqual(comp.domain, "companion_chat")
        self.assertFalse(comp.safety_policy["crisisEscalation"])

        coach = build_counseling_coach_profile("Dr. Lee")
        self.assertEqual(coach.domain, "counseling_coach")
        self.assertTrue(coach.safety_policy["crisisEscalation"])

        custom = define_domain_profile(
            "OpsAdvisor",
            "Incident Commander",
            domain="custom",
            traits={"calmness": 0.95},
            output_fields=["severity", "mitigation", "owner"],
        )
        req = custom.to_create_mind_request()
        self.assertEqual(req["domain"], "custom")
        self.assertEqual(req["customSchema"]["fields"], ["severity", "mitigation", "owner"])

        with self.assertRaises(ValueError):
            define_domain_profile("Bad", "Role", domain="invalid_domain")

    def test_adapter_edge_cases_custom_transport_and_env_defaults(self) -> None:
        # Anthropic endpoint normalization across base_url forms
        self.assertEqual(
            AnthropicAdapter(api_key="k")._endpoint(),
            "https://api.anthropic.com/v1/messages",
        )
        self.assertEqual(
            AnthropicAdapter(api_key="k", base_url="https://api.anthropic.com")._endpoint(),
            "https://api.anthropic.com/v1/messages",
        )
        self.assertEqual(
            AnthropicAdapter(api_key="k", base_url="http://127.0.0.1:9999/anthropic")._endpoint(),
            "http://127.0.0.1:9999/anthropic/v1/messages",
        )
        self.assertEqual(
            AnthropicAdapter(api_key="k", base_url="http://127.0.0.1:9999/anthropic/v1/messages")._endpoint(),
            "http://127.0.0.1:9999/anthropic/v1/messages",
        )

        # Custom transport callback + extra_headers
        captured_calls: list[tuple[str, dict[str, str], dict[str, Any]]] = []

        def fake_transport(url: str, headers: dict[str, str], payload: dict[str, Any]) -> dict[str, Any]:
            captured_calls.append((url, headers, payload))
            return {"choices": [{"message": {"content": "custom-transport-ok"}}]}

        adapter = create_llm_adapter(
            "openai",
            model="gpt-4o",
            api_key="sk-custom",
            extra_headers={"X-Custom-Trace": "trace-42"},
            transport=fake_transport,
        )
        out = adapter.generate(
            {
                "systemPrompt": "Be concise.",
                "messages": [{"role": "user", "content": "Hi"}],
                "samplingHints": {"temperature": 0.25, "maxTokens": 128},
            }
        )
        self.assertEqual(out, "custom-transport-ok")
        self.assertEqual(captured_calls[0][1]["X-Custom-Trace"], "trace-42")
        self.assertEqual(captured_calls[0][2]["max_tokens"], 128)

        # Missing API key raises ValueError for default cloud endpoint
        old_openai_key = os.environ.pop("OPENAI_API_KEY", None)
        try:
            unconfigured = create_llm_adapter("openai", model="gpt-4o-mini")
            with self.assertRaises(ValueError):
                unconfigured.generate({"systemPrompt": "", "messages": [{"role": "user", "content": "Hi"}]})
        finally:
            if old_openai_key is not None:
                os.environ["OPENAI_API_KEY"] = old_openai_key

        # AmeClient environment fallback (AME_BASE_URL, AME_API_KEY)
        old_base = os.environ.get("AME_BASE_URL")
        old_key = os.environ.get("AME_API_KEY")
        os.environ["AME_BASE_URL"] = self.base_url
        os.environ["AME_API_KEY"] = EXPECTED_AME_API_KEY
        try:
            env_client = AmeClient()
            self.assertEqual(env_client.base_url, self.base_url)
            self.assertEqual(env_client.api_key, EXPECTED_AME_API_KEY)
            self.assertTrue(env_client.health()["ok"])
        finally:
            if old_base is None:
                os.environ.pop("AME_BASE_URL", None)
            else:
                os.environ["AME_BASE_URL"] = old_base
            if old_key is None:
                os.environ.pop("AME_API_KEY", None)
            else:
                os.environ["AME_API_KEY"] = old_key

        with self.assertRaises(ValueError):
            create_llm_adapter("nonexistent-provider")

    def test_simulate_batch_defaults_variants_validation_and_errors(self) -> None:
        mind = self.client.create_mind(DOMAIN_PROFILES["companion_chat"])
        mind_id = mind["mindId"]

        # 1. Default parameters call
        res_default = self.client.simulate_batch(mind_id)
        last_req = self.state.requests_log[-1]
        self.assertEqual(last_req["method"], "POST")
        self.assertEqual(last_req["path"], f"/v1/minds/{mind_id}/simulate-batch")
        self.assertEqual(last_req["headers"].get("x-ame-api-key"), EXPECTED_AME_API_KEY)
        self.assertEqual(
            last_req["body"],
            {
                "turns": 100000,
                "profileCount": 40,
                "checkpoints": 8,
                "seed": 1337,
                "compareArms": True,
            },
        )
        self.assertEqual(res_default["mindId"], mind_id)
        self.assertEqual(res_default["engineMode"], "sandbox-contract")
        self.assertEqual(res_default["requestedTurnsPerArm"], 100000)
        self.assertEqual(res_default["executedTurnsPerArm"], 100000)
        self.assertEqual(res_default["totalExecutedTurnsAllArms"], 300000)
        self.assertEqual(res_default["profileCount"], 40)
        self.assertEqual(res_default["turnsPerProfile"], 2500)
        self.assertGreater(res_default["elapsedMs"], 0)
        self.assertGreater(res_default["turnsPerSecond"], 0)
        self.assertTrue(res_default["d4Redacted"])
        self.assertIn("mind_off", res_default["arms"])
        self.assertIn("mind_full_aacim_off", res_default["arms"])
        self.assertIn("mind_full_aacim_on", res_default["arms"])
        self.assertEqual(len(res_default["arms"]["mind_full_aacim_on"]["checkpoints"]), 8)
        self.assertTrue(res_default["deltaVsBaseline"]["driftBounded"])
        serialized = json.dumps(res_default)
        for forbidden in D4_FORBIDDEN_KEYS:
            self.assertNotIn(forbidden, serialized)

        # 2. Custom keyword arguments (compare_arms=False)
        res_custom = self.client.simulate_batch(
            mind_id,
            turns=4000,
            profile_count=10,
            checkpoints=4,
            seed=42,
            compare_arms=False,
        )
        self.assertEqual(
            self.state.requests_log[-1]["body"],
            {
                "turns": 4000,
                "profileCount": 10,
                "checkpoints": 4,
                "seed": 42,
                "compareArms": False,
            },
        )
        self.assertEqual(res_custom["totalExecutedTurnsAllArms"], 4000)
        self.assertEqual(list(res_custom["arms"].keys()), ["mind_full_aacim_on"])
        self.assertEqual(len(res_custom["arms"]["mind_full_aacim_on"]["checkpoints"]), 4)
        self.assertNotIn("deltaVsBaseline", res_custom)

        # 3. Positional dict (snake_case) and body= dict (camelCase)
        self.client.simulate_batch(
            mind_id,
            {"turns": 1200, "profile_count": 6, "checkpoints": 3, "seed": 7, "compare_arms": True},
        )
        self.assertEqual(
            self.state.requests_log[-1]["body"],
            {
                "turns": 1200,
                "profileCount": 6,
                "checkpoints": 3,
                "seed": 7,
                "compareArms": True,
            },
        )

        res_body_kw = self.client.simulate_batch(
            mind_id,
            body={"turns": 800, "profileCount": 4, "compareArms": False},
        )
        self.assertEqual(
            self.state.requests_log[-1]["body"],
            {"turns": 800, "profileCount": 4, "compareArms": False},
        )
        self.assertEqual(res_body_kw["requestedTurnsPerArm"], 800)

        # 4. Client-side validation rejects non-positive and invalid inputs
        for bad_kwargs in (
            {"turns": 0},
            {"turns": -5},
            {"turns": 1_000_001},
            {"turns": True},
            {"profile_count": 0},
            {"profile_count": -1},
            {"profile_count": 41},
            {"checkpoints": 0},
            {"checkpoints": 1},
            {"checkpoints": 21},
            {"seed": False},
            {"compare_arms": "yes"},
        ):
            with self.assertRaises(ValueError):
                self.client.simulate_batch(mind_id, **bad_kwargs)

        with self.assertRaises(ValueError):
            self.client.simulate_batch(mind_id, {"turns": 0})
        with self.assertRaises(ValueError):
            self.client.simulate_batch("")
        with self.assertRaises(ValueError):
            self.client.simulate_batch(mind_id, "not-a-mapping")  # type: ignore[arg-type]

        # 5. Server 404, 429, and 401 handling
        with self.assertRaises(AmeApiError) as ctx_404:
            self.client.simulate_batch("missing_mind")
        self.assertEqual(ctx_404.exception.status_code, 404)

        with self.assertRaises(AmeApiError) as ctx_429:
            self.client.simulate_batch(mind_id, seed=-9999)
        self.assertEqual(ctx_429.exception.status_code, 429)

        unauth_client = AmeClient(base_url=self.base_url, api_key="wrong-key")
        with self.assertRaises(AmeApiError) as ctx_401:
            unauth_client.simulate_batch(mind_id)
        self.assertEqual(ctx_401.exception.status_code, 401)

    def test_post_retries_and_timeout(self):
        client = AmeClient(max_retries=1, retry_base_delay=0, timeout=9)
        for key, calls in [(None, 1), (" ", 1), ("logical-turn", 2)]:
            def unavailable(req, timeout):
                self.assertEqual(timeout, 9)
                raise urllib.error.HTTPError(req.full_url, 503, "Busy", {}, io.BytesIO(b'{"code":"BUSY"}'))
            with mock.patch("urllib.request.urlopen", side_effect=unavailable) as send:
                with self.assertRaises(AmeApiError) as error:
                    client.create_mind(body={}, idempotency_key=key)
                self.assertEqual(error.exception.code, "BUSY")
                self.assertEqual(send.call_count, calls)
        with mock.patch("urllib.request.urlopen", side_effect=TimeoutError("timed out")) as send:
            with self.assertRaises(AmeApiError):
                client.create_mind(body={})
            self.assertEqual(send.call_count, 1)

    def test_server_delay_over_budget_is_not_retried(self):
        client = AmeClient(max_retry_after=0)
        def throttled(req, timeout):
            raise urllib.error.HTTPError(req.full_url, 429, "Busy", {"Retry-After": "30"}, io.BytesIO(b'{"code":"RATE_LIMITED"}'))
        with mock.patch("urllib.request.urlopen", side_effect=throttled) as send:
            with self.assertRaises(AmeApiError) as err:
                client.get_mind("test")
            self.assertEqual(err.exception.code, "RATE_LIMITED")
            self.assertEqual(send.call_count, 1)

    def test_turn_wire_keys(self):
        with mock.patch.object(self.client, "_request", return_value={}) as send:
            for call in [self.client.prepare, self.client.turn]:
                call("mind", body={"event_timestamp_iso": "2026-01-01T00:00:00Z", "voice_examples": ["hi"], "metadata": {"my_key": 1}})
                self.assertEqual(send.call_args.kwargs["body"], {"eventTimestampIso": "2026-01-01T00:00:00Z", "voiceExamples": ["hi"], "metadata": {"my_key": 1}})

    def test_retry_init_validation_and_defaults(self) -> None:
        self.assertEqual(self.client.max_retries, 3)
        self.assertAlmostEqual(self.client.retry_base_delay, 0.15)

        zero_client = AmeClient(base_url=self.base_url, max_retries=0, retry_base_delay=0.0)
        self.assertEqual(zero_client.max_retries, 0)
        self.assertEqual(zero_client.retry_base_delay, 0.0)

        for bad_kwargs in (
            {"max_retries": -1},
            {"max_retries": True},
            {"max_retries": 1.5},
            {"retry_base_delay": -0.01},
            {"retry_base_delay": True},
            {"retry_base_delay": float("nan")},
            {"retry_base_delay": float("inf")},
        ):
            with self.assertRaises(ValueError):
                AmeClient(base_url=self.base_url, **bad_kwargs)

    def test_retry_transient_429_and_503_html_recovery_to_200(self) -> None:
        with self.state.lock:
            self.state.scripted_responses.extend(
                [
                    {
                        "status": 429,
                        "content_type": "text/html; charset=utf-8",
                        "text": "<!DOCTYPE html><html><body>429 Too Many Requests</body></html>",
                    },
                    {
                        "status": 503,
                        "content_type": "text/html; charset=utf-8",
                        "text": "<html><body>503 Service Unavailable</body></html>",
                    },
                    {
                        "status": 200,
                        "json": {"mindId": "retry_probe", "recovered": True},
                    },
                ]
            )

        fast_client = AmeClient(
            base_url=self.base_url,
            api_key=EXPECTED_AME_API_KEY,
            max_retries=3,
            retry_base_delay=0.01,
        )
        res = fast_client.get_mind("retry_probe")
        self.assertTrue(res["recovered"])
        probe_reqs = [r for r in self.state.requests_log if r["path"] == "/v1/minds/retry_probe"]
        self.assertEqual(len(probe_reqs), 3)

    def test_retry_502_504_and_urlerror_recovery_and_exhaustion(self) -> None:
        with self.state.lock:
            self.state.scripted_responses.extend(
                [
                    {"status": 502, "text": "<html><body>Bad Gateway</body></html>"},
                    {"status": 504, "text": "Gateway Timeout"},
                    {"status": 200, "json": {"mindId": "retry_probe", "recovered": "502_504"}},
                ]
            )

        fast_client = AmeClient(
            base_url=self.base_url,
            api_key=EXPECTED_AME_API_KEY,
            max_retries=3,
            retry_base_delay=0.01,
        )
        res = fast_client.get_mind("retry_probe")
        self.assertEqual(res["recovered"], "502_504")

        # URLError transient recovery -> 200
        attempts = {"count": 0}

        class _FakeResp:
            status = 200

            def __enter__(self) -> _FakeResp:
                return self

            def __exit__(self, exc_type: Any, exc: Any, tb: Any) -> None:
                return None

            def read(self) -> bytes:
                return b'{"ok": true}'

        def _flaky_urlopen(req: Any, timeout: float = 30.0) -> Any:
            attempts["count"] += 1
            if attempts["count"] <= 2:
                raise urllib.error.URLError("temporary dns glitch")
            return _FakeResp()

        with mock.patch("urllib.request.urlopen", side_effect=_flaky_urlopen):
            ok_res = fast_client.health()
        self.assertTrue(ok_res["ok"])
        self.assertEqual(attempts["count"], 3)

        # URLError exhaustion
        exhaust_attempts = {"count": 0}

        def _always_fail_urlopen(req: Any, timeout: float = 30.0) -> Any:
            exhaust_attempts["count"] += 1
            raise urllib.error.URLError("connection refused")

        with mock.patch("urllib.request.urlopen", side_effect=_always_fail_urlopen):
            with self.assertRaises(AmeApiError) as ctx_url:
                fast_client.health()
        self.assertEqual(ctx_url.exception.status_code, 0)
        self.assertIn("Transport error:", ctx_url.exception.message)
        self.assertEqual(exhaust_attempts["count"], 4)

    def test_html_error_body_sanitization_preserves_raw_body(self) -> None:
        html_503 = "<!DOCTYPE html><html><body><h1>503 Upstream Down</h1></body></html>"
        html_502 = "  <HTML><BODY>502 Proxy Error</BODY></HTML>"
        for status, raw_html, expected_reason in (
            (503, html_503, "Service Unavailable"),
            (502, html_502, "Bad Gateway"),
        ):
            self.state.reset()
            with self.state.lock:
                self.state.scripted_responses.extend(
                    [
                        {"status": status, "text": raw_html},
                        {"status": status, "text": raw_html},
                        {"status": status, "text": raw_html},
                    ]
                )
            fast_client = AmeClient(
                base_url=self.base_url,
                api_key=EXPECTED_AME_API_KEY,
                max_retries=2,
                retry_base_delay=0.01,
            )
            with self.assertRaises(AmeApiError) as ctx:
                fast_client.get_mind("retry_probe")

            self.assertEqual(ctx.exception.status_code, status)
            self.assertEqual(
                ctx.exception.message,
                f"HTTP {status} response from AME Gateway ({expected_reason})",
            )
            self.assertEqual(ctx.exception.body, raw_html.strip())
            probe_reqs = [r for r in self.state.requests_log if r["path"] == "/v1/minds/retry_probe"]
            self.assertEqual(len(probe_reqs), 3)

    def test_retry_after_header_honored_and_capped(self) -> None:
        with self.state.lock:
            self.state.scripted_responses.extend(
                [
                    {
                        "status": 429,
                        "headers": {"Retry-After": "0.06"},
                        "json": {"error": "rate_limited", "message": "Slow down"},
                    },
                    {"status": 200, "json": {"mindId": "retry_probe", "ok": True}},
                ]
            )

        fast_client = AmeClient(
            base_url=self.base_url,
            api_key=EXPECTED_AME_API_KEY,
            max_retries=2,
            retry_base_delay=0.01,
        )
        t0 = time.monotonic()
        res = fast_client.get_mind("retry_probe")
        elapsed = time.monotonic() - t0

        self.assertTrue(res["ok"])
        self.assertGreaterEqual(elapsed, 0.045)
        self.assertEqual(fast_client._compute_retry_delay(0, "999"), 60.0)
        self.assertEqual(fast_client._compute_retry_delay(0, "30"), 30.0)
        self.assertEqual(AmeClient(max_retry_after=8)._compute_retry_delay(0, "30"), 8)
        self.assertAlmostEqual(fast_client._compute_retry_delay(0, "1.25"), 1.25)

    def test_zero_retries_on_401_and_non_transient_statuses(self) -> None:
        fast_client = AmeClient(
            base_url=self.base_url,
            api_key=EXPECTED_AME_API_KEY,
            max_retries=3,
            retry_base_delay=0.01,
        )
        for status in (400, 401, 403, 404, 409, 422, 500):
            self.state.reset()
            with self.state.lock:
                self.state.scripted_responses.append(
                    {
                        "status": status,
                        "json": {"error": f"err_{status}", "message": f"Non-retryable {status}"},
                    }
                )
            with self.assertRaises(AmeApiError) as ctx:
                fast_client.get_mind("retry_probe")
            self.assertEqual(ctx.exception.status_code, status)
            probe_reqs = [r for r in self.state.requests_log if r["path"] == "/v1/minds/retry_probe"]
            self.assertEqual(len(probe_reqs), 1, f"Expected 1 attempt (0 retries) for HTTP {status}")

    def test_v451_bearer_auth_idempotency_lifecycle_usage_and_cache_hints(self) -> None:
        bearer_client = AmeClient(
            base_url=self.base_url,
            api_key=EXPECTED_AME_API_KEY,
            auth_mode="bearer",
        )
        self.assertEqual(bearer_client.livez()["status"], "alive")
        self.assertEqual(bearer_client.readyz()["status"], "ready")

        mind = bearer_client.create_mind(
            "companion_chat",
            {"name": "Sora", "role": "Companion", "language": "en"},
            idempotency_key="py-idem-create-1",
        )
        listed = bearer_client.list_minds(limit=10, offset=0)
        self.assertEqual(listed["total"], 1)
        self.assertEqual(listed["minds"][0]["mindId"], mind["mindId"])

        def _oai_with_usage(url: str, headers: dict[str, str], payload: dict[str, Any]) -> dict[str, Any]:
            self.state.llm_requests["openai"].append({"url": url, "headers": headers, "body": payload})
            return {
                "choices": [{"message": {"role": "assistant", "content": "Hello with cache hints!"}}],
                "usage": {
                    "prompt_tokens": 240,
                    "completion_tokens": 32,
                    "prompt_tokens_details": {"cached_tokens": 180},
                },
            }

        adapter = create_llm_adapter(
            "openai",
            "gpt-4o-mini",
            api_key="sk-py-short",
            transport=_oai_with_usage,
        )
        settled = run_turn_with_local_llm(
            bearer_client,
            mind["mindId"],
            "Hey Sora!",
            adapter,
            direct_eval=True,
            idempotency_key="py-idem-turn-1",
        )
        self.assertEqual(settled["reply"], "Hello with cache hints!")
        self.assertEqual(
            self.state.llm_requests["openai"][-1]["body"]["prompt_cache_key"],
            "test-prefix",
        )

        usage = bearer_client.get_usage()
        self.assertEqual(usage["totalPromptTokens"], 240)
        self.assertEqual(usage["totalCompletionTokens"], 32)
        self.assertEqual(usage["totalCachedTokens"], 180)

        ant_hints = apply_cache_hints(
            {"systemPrompt": "Sys", "messages": [], "providerCacheHints": {"anthropic": {"systemCacheControl": {"type": "ephemeral", "ttl": "1h"}}}},
            "anthropic",
        )
        self.assertEqual(ant_hints["system_blocks"][0]["cache_control"], {"type": "ephemeral", "ttl": "1h"})
        self.assertEqual(apply_cache_hints({"providerCacheHints": {"openai": {"prompt_cache_retention": "24h"}}}, "openai", supports_extended_retention=True)["body_patch"]["prompt_cache_retention"], "24h")

        deleted = bearer_client.delete_mind(mind["mindId"])
        self.assertTrue(deleted["deleted"])
        self.assertEqual(bearer_client.list_minds()["total"], 0)

        bearer_reqs = [
            r for r in self.state.requests_log if r["headers"].get("authorization") == f"Bearer {EXPECTED_AME_API_KEY}"
        ]
        self.assertGreaterEqual(len(bearer_reqs), 4)

    def test_api_error_empty_body_code_and_bool_timeout_validation(self) -> None:
        self.assertIsNone(AmeApiError(400, "Bad request", body={}).code)
        self.assertIsNone(AmeApiError(400, "Bad request", body={"error": "", "code": ""}).code)
        self.assertEqual(AmeApiError(404, "Missing", body={"error": "not_found"}).code, "NOT_FOUND")
        self.assertEqual(AmeApiError(409, "Stale", body={"code": "TICKET_REVISION_STALE"}).code, "TICKET_REVISION_STALE")

        for bad_timeout in (True, False):
            with self.assertRaises(ValueError):
                AmeClient(base_url=self.base_url, timeout=bad_timeout)
        for bad_retry_after in (True, False):
            with self.assertRaises(ValueError):
                AmeClient(base_url=self.base_url, max_retry_after=bad_retry_after)

    def test_personal_agent_v120_endpoints_and_profiles(self) -> None:
        mind = self.client.create_mind(DOMAIN_PROFILES["personal_agent"])
        self.assertEqual(mind["domain"], "personal_agent")
        mind_id = mind["mindId"]

        ing = self.client.ingest_memory(
            mind_id,
            "Slack #finance: Q4 budget approved",
            epistemic_tier="EPISODIC",
            connector_id="slack",
            category="inbox",
            salience=0.9,
            tags=["slack", "finance"],
        )
        self.assertEqual(ing["turnIndex"], 0)
        self.assertEqual(ing["connectorId"], "slack")

        listed = self.client.list_memories(mind_id, connector_id="slack", epistemic_tier="EPISODIC")
        self.assertEqual(len(listed["memories"]), 1)

        searched = self.client.search_memories(mind_id, "budget", connector_id="slack", limit=5)
        self.assertEqual(len(searched["results"]), 1)
        self.assertGreater(searched["results"][0]["score"], 0)

        prep = self.client.prepare(
            mind_id,
            "Wire vendor payout",
            action_candidate={
                "tool_name": "stripe.payout",
                "risk_level": "irreversible",
                "reversibility": "irreversible",
                "connector_id": "stripe",
            },
            connector_context={
                "connector_id": "stripe",
                "scope_level": "admin",
                "token_surrogate_ref": "surr_stripe_01",
            },
        )
        self.assertEqual(prep["actionRiskGate"]["decision"], "require_hitl")
        self.assertTrue(prep["actionRiskGate"]["requiresUserConfirmation"])
        last_prep_body = self.state.requests_log[-1]["body"]
        self.assertEqual(last_prep_body["actionCandidate"]["toolName"], "stripe.payout")
        self.assertEqual(last_prep_body["connectorContext"]["tokenSurrogateRef"], "surr_stripe_01")

        settled = self.client.settle(
            mind_id,
            prep["turnTicketId"],
            "Awaiting explicit approval.",
            connector_context={"connector_id": "stripe", "scope_level": "admin"},
            action_outcome={"tool_name": "stripe.payout", "status": "cancelled"},
        )
        self.assertEqual(settled["actionRiskGate"]["decision"], "require_hitl")

        egress_ok = self.client.check_egress(mind_id, "email", "Meeting moved to 10:00 UTC")
        self.assertEqual(egress_ok["verdict"], "pass")

        egress_block = self.client.check_egress(mind_id, "slack", "Leak sk-secret-1234")
        self.assertEqual(egress_block["verdict"], "block")

        rev = self.client.revoke_connector(mind_id, "slack", reason="user_disconnect", cascade_memories=True)
        self.assertEqual(rev["status"], "revoked")
        self.assertEqual(rev["invalidatedMemoriesCount"], 1)

        search_after = self.client.search_memories(mind_id, "budget")
        self.assertEqual(len(search_after["results"]), 0)
        search_incl = self.client.search_memories(mind_id, "budget", include_revoked=True)
        self.assertEqual(len(search_incl["results"]), 1)

        tick = self.client.idle_tick(
            mind_id,
            2.0,
            reason="calendar_check",
            proactive_trigger_input={
                "trigger_kind": "calendar_due",
                "urgency_score": 0.9,
                "user_focus_state": "idle",
            },
        )
        self.assertTrue(tick["proactiveVerdict"]["shouldWakeUp"])
        self.assertEqual(tick["proactiveVerdict"]["channel"], "push")

    def test_openapi_v130_list_and_get_presets(self) -> None:
        unauth_client = AmeClient(base_url=self.base_url)
        listed = unauth_client.list_presets()
        fetched = unauth_client.get_presets()
        self.assertTrue(listed["ok"])
        self.assertTrue(listed["d4Redacted"])
        self.assertEqual(
            [preset["id"] for preset in listed["presets"]],
            [
                "nano_on_device",
                "edge_standalone",
                "hybrid_edge_moe",
                "mid_moe_standalone",
                "frontier_full",
            ],
        )
        self.assertEqual(fetched, listed)


if __name__ == "__main__":
    unittest.main(verbosity=2)
