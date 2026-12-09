"""Zero-dependency HTTP client for the Artificial Mind Engine (AME) Gateway API."""

from __future__ import annotations

import json
import math
import os
import random
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Mapping, Sequence

from .domains import normalize_custom_schema, normalize_safety_policy

_RETRYABLE_HTTP_STATUSES = frozenset({429, 502, 503, 504})
_MAX_RETRY_DELAY_SECONDS = 5.0
_NUMERIC_RETRY_AFTER_RE = re.compile(r"^(?:\d+(?:\.\d+)?|\.\d+)$")

_LLM_KEY_MAP: dict[str, str] = {
    "provider_order": "providerOrder",
    "allow_fallbacks": "allowFallbacks",
    "prompt_cache_key": "promptCacheKey",
    "sampling_hints": "samplingHints",
    "provider": "provider",
    "model": "model",
    "api_key": "apiKey",
    "apiKey": "apiKey",
    "base_url": "baseUrl",
    "baseUrl": "baseUrl",
    "temperature": "temperature",
    "max_tokens": "maxTokens",
    "maxTokens": "maxTokens",
}

_CREATE_MIND_KEY_MAP: dict[str, str] = {
    "domain": "domain",
    "persona": "persona",
    "custom_schema": "customSchema",
    "customSchema": "customSchema",
    "safety_policy": "safetyPolicy",
    "safetyPolicy": "safetyPolicy",
}

_TURN_KEY_MAP: dict[str, str] = {
    "user_input": "userInput",
    "userInput": "userInput",
    "llm": "llm",
    "reward_signal": "rewardSignal",
    "rewardSignal": "rewardSignal",
    "outcome_tags": "outcomeTags",
    "outcomeTags": "outcomeTags",
    "direct_eval": "directEval",
    "directEval": "directEval",
    "prompt_cache_key": "promptCacheKey",
    "promptCacheKey": "promptCacheKey",
    "event_timestamp_iso": "eventTimestampIso",
    "occurred_at": "occurredAt",
    "voice_examples": "voiceExamples",
    "surfacing_mode": "surfacingMode",
    "speaker": "speaker",
    "action_candidate": "actionCandidate",
    "actionCandidate": "actionCandidate",
    "connector_context": "connectorContext",
    "connectorContext": "connectorContext",
    "metadata": "metadata",
}

_PREPARE_KEY_MAP: dict[str, str] = {
    "user_input": "userInput",
    "userInput": "userInput",
    "reward_signal": "rewardSignal",
    "rewardSignal": "rewardSignal",
    "outcome_tags": "outcomeTags",
    "outcomeTags": "outcomeTags",
    "direct_eval": "directEval",
    "directEval": "directEval",
    "prompt_cache_key": "promptCacheKey",
    "promptCacheKey": "promptCacheKey",
    "event_timestamp_iso": "eventTimestampIso",
    "occurred_at": "occurredAt",
    "voice_examples": "voiceExamples",
    "surfacing_mode": "surfacingMode",
    "speaker": "speaker",
    "action_candidate": "actionCandidate",
    "actionCandidate": "actionCandidate",
    "connector_context": "connectorContext",
    "connectorContext": "connectorContext",
    "metadata": "metadata",
}

_SETTLE_KEY_MAP: dict[str, str] = {
    "turn_ticket_id": "turnTicketId",
    "turnTicketId": "turnTicketId",
    "raw_reply": "rawReply",
    "rawReply": "rawReply",
    "reward_signal": "rewardSignal",
    "rewardSignal": "rewardSignal",
    "outcome_tags": "outcomeTags",
    "outcomeTags": "outcomeTags",
    "provider_used": "providerUsed",
    "providerUsed": "providerUsed",
    "model_used": "modelUsed",
    "modelUsed": "modelUsed",
    "usage": "usage",
    "event_timestamp_iso": "eventTimestampIso",
    "eventTimestampIso": "eventTimestampIso",
    "speaker": "speaker",
    "occurred_at": "occurredAt",
    "occurredAt": "occurredAt",
    "connector_context": "connectorContext",
    "connectorContext": "connectorContext",
    "action_outcome": "actionOutcome",
    "actionOutcome": "actionOutcome",
}

_USAGE_KEY_MAP: dict[str, str] = {
    "latency_ms": "latencyMs",
    "prompt_tokens": "promptTokens",
    "promptTokens": "promptTokens",
    "completion_tokens": "completionTokens",
    "completionTokens": "completionTokens",
    "cached_tokens": "cachedTokens",
    "cachedTokens": "cachedTokens",
}

_IDLE_TICK_KEY_MAP: dict[str, str] = {
    "elapsed_hours": "elapsedHours",
    "elapsedHours": "elapsedHours",
    "reason": "reason",
    "proactive_trigger_input": "proactiveTriggerInput",
    "proactiveTriggerInput": "proactiveTriggerInput",
}

_ACTION_CANDIDATE_KEY_MAP: dict[str, str] = {
    "tool_name": "toolName",
    "toolName": "toolName",
    "risk_level": "riskLevel",
    "riskLevel": "riskLevel",
    "reversibility": "reversibility",
    "target_summary": "targetSummary",
    "targetSummary": "targetSummary",
    "connector_id": "connectorId",
    "connectorId": "connectorId",
}

_CONNECTOR_CONTEXT_KEY_MAP: dict[str, str] = {
    "connector_id": "connectorId",
    "connectorId": "connectorId",
    "scope_level": "scopeLevel",
    "scopeLevel": "scopeLevel",
    "token_surrogate_ref": "tokenSurrogateRef",
    "tokenSurrogateRef": "tokenSurrogateRef",
    "delegated_scope": "delegatedScope",
    "delegatedScope": "delegatedScope",
}

_ACTION_OUTCOME_KEY_MAP: dict[str, str] = {
    "tool_name": "toolName",
    "toolName": "toolName",
    "status": "status",
    "summary": "summary",
}

_PROACTIVE_TRIGGER_KEY_MAP: dict[str, str] = {
    "trigger_kind": "triggerKind",
    "triggerKind": "triggerKind",
    "urgency_score": "urgencyScore",
    "urgencyScore": "urgencyScore",
    "user_focus_state": "userFocusState",
    "userFocusState": "userFocusState",
}

_CONNECTOR_REVOKE_KEY_MAP: dict[str, str] = {
    "reason": "reason",
    "cascade_memories": "cascadeMemories",
    "cascadeMemories": "cascadeMemories",
}

_EGRESS_CHECK_KEY_MAP: dict[str, str] = {
    "target_channel": "targetChannel",
    "targetChannel": "targetChannel",
    "payload_text": "payloadText",
    "payloadText": "payloadText",
    "expected_epoch": "expectedEpoch",
    "expectedEpoch": "expectedEpoch",
}

_INGEST_MEMORY_KEY_MAP: dict[str, str] = {
    "content": "content",
    "summary": "summary",
    "epistemic_tier": "epistemicTier",
    "epistemicTier": "epistemicTier",
    "connector_id": "connectorId",
    "connectorId": "connectorId",
    "category": "category",
    "salience": "salience",
    "tags": "tags",
    "metadata": "metadata",
    "occurred_at": "occurredAt",
    "occurredAt": "occurredAt",
}

_MEMORY_SEARCH_KEY_MAP: dict[str, str] = {
    "query": "query",
    "limit": "limit",
    "top_k": "topK",
    "topK": "topK",
    "epistemic_tier": "epistemicTier",
    "epistemicTier": "epistemicTier",
    "epistemic_tiers": "epistemicTiers",
    "epistemicTiers": "epistemicTiers",
    "connector_id": "connectorId",
    "connectorId": "connectorId",
    "category": "category",
    "include_revoked": "includeRevoked",
    "includeRevoked": "includeRevoked",
}

_SIMULATE_BATCH_KEY_MAP: dict[str, str] = {
    "turns": "turns",
    "profile_count": "profileCount",
    "profileCount": "profileCount",
    "checkpoints": "checkpoints",
    "seed": "seed",
    "compare_arms": "compareArms",
    "compareArms": "compareArms",
}


class AmeApiError(Exception):
    """Error raised when the AME Gateway returns a non-2xx HTTP status or transport failure."""

    def __init__(
        self,
        status_code: int,
        message: str,
        body: Any = None,
        endpoint: str = "",
    ) -> None:
        self.status_code = int(status_code)
        self.message = str(message)
        raw_code = (body.get("code") or str(body.get("error") or "").upper()) if isinstance(body, dict) else None
        self.code = str(raw_code) if raw_code else None
        self.body = body
        self.endpoint = str(endpoint)
        detail = (
            f"AME API error {self.status_code} at {self.endpoint}: {self.message}"
            if self.endpoint
            else f"AME API error {self.status_code}: {self.message}"
        )
        super().__init__(detail)


def _encode_path_segment(value: str, label: str) -> str:
    text = str(value).strip() if value is not None else ""
    if not text:
        raise ValueError(f"{label} must be a non-empty string.")
    return urllib.parse.quote(text, safe="")


def _normalize_provider_name(provider: str) -> str:
    cleaned = str(provider).strip().lower()
    if cleaned == "openai_compat":
        return "openai-compat"
    return cleaned


def _normalize_llm_config(llm: Mapping[str, Any]) -> dict[str, Any]:
    """Normalize snake_case LLM config fields to canonical OpenAPI LlmProviderConfig."""
    normalized = _normalize_mapping_keys(llm, _LLM_KEY_MAP)
    if "provider" in normalized:
        normalized["provider"] = _normalize_provider_name(str(normalized["provider"]))
    if isinstance(normalized.get("samplingHints"), Mapping):
        normalized["samplingHints"] = _normalize_mapping_keys(normalized["samplingHints"], {
            "max_tokens": "maxTokens", "top_p": "topP", "min_p": "minP",
            "presence_penalty": "presencePenalty", "frequency_penalty": "frequencyPenalty",
        })
    return normalized


def _normalize_mapping_keys(data: Mapping[str, Any], key_map: Mapping[str, str]) -> dict[str, Any]:
    """Normalize snake_case keys to OpenAPI camelCase while preferring canonical keys."""
    normalized: dict[str, Any] = {}
    ordered_items = sorted(data.items(), key=lambda item: item[0] == key_map.get(item[0], item[0]))
    for raw_key, value in ordered_items:
        if value is None:
            continue
        canonical_key = key_map.get(raw_key, raw_key)
        normalized[canonical_key] = value
    return normalized


def _validate_int_param(
    value: Any,
    label: str,
    *,
    minimum: int | None = None,
    maximum: int | None = None,
) -> int:
    """Validate an integer request parameter (rejecting booleans and out-of-range values)."""
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError(f"{label} must be an integer.")
    if minimum is not None and value < minimum:
        raise ValueError(f"{label} must be >= {minimum}.")
    if maximum is not None and value > maximum:
        raise ValueError(f"{label} must be <= {maximum}.")
    return value


def _get_header(headers: Any, name: str) -> str | None:
    """Return a header value case-insensitively from an HTTPMessage or mapping."""
    if headers is None:
        return None
    if hasattr(headers, "get"):
        val = headers.get(name)
        if val is not None:
            return str(val)
        lower_name = name.lower()
        if hasattr(headers, "items"):
            for k, v in headers.items():
                if str(k).lower() == lower_name:
                    return str(v) if v is not None else None
    return None


def _parse_retry_after_seconds(header_value: str | None) -> float | None:
    """Parse a numeric Retry-After seconds header."""
    if header_value is None:
        return None
    cleaned = str(header_value).strip()
    if not cleaned or not _NUMERIC_RETRY_AFTER_RE.match(cleaned):
        return None
    try:
        seconds = float(cleaned)
    except ValueError:
        return None
    if not math.isfinite(seconds) or seconds < 0.0:
        return None
    return seconds


def _is_html_body(raw_text: str) -> bool:
    """Return True if raw_text looks like an HTML document (<!doctype / <html)."""
    trimmed = raw_text.lstrip().lower()
    return trimmed.startswith("<!doctype") or trimmed.startswith("<html")


class AmeClient:
    """Synchronous stdlib-only client covering all endpoints of the AME Gateway API."""

    def __init__(
        self,
        base_url: str | None = None,
        api_key: str | None = None,
        timeout: float = 180.0,
        max_retries: int = 3,
        retry_base_delay: float = 0.15,
        auth_mode: str = "x-api-key",
        max_retry_after: float = 60.0,
        visitor_token: str | None = None,
    ) -> None:
        validated_max_retries = _validate_int_param(max_retries, "max_retries", minimum=0)
        if isinstance(retry_base_delay, bool) or not isinstance(retry_base_delay, (int, float)):
            raise ValueError("retry_base_delay must be a non-negative number.")
        resolved_retry_base_delay = float(retry_base_delay)
        if not math.isfinite(resolved_retry_base_delay) or resolved_retry_base_delay < 0.0:
            raise ValueError("retry_base_delay must be a non-negative finite number.")
        if auth_mode not in ("x-api-key", "bearer"):
            raise ValueError("auth_mode must be 'x-api-key' or 'bearer'.")

        resolved_base = base_url or os.environ.get("AME_BASE_URL") or "http://127.0.0.1:8090"
        self.base_url = str(resolved_base).rstrip("/")
        self.api_key = api_key if api_key is not None else os.environ.get("AME_API_KEY")
        self.auth_mode = auth_mode
        if isinstance(timeout, bool) or not isinstance(timeout, (int, float)) or not math.isfinite(timeout) or timeout <= 0:
            raise ValueError("timeout must be positive and finite")
        if isinstance(max_retry_after, bool) or not isinstance(max_retry_after, (int, float)) or not math.isfinite(max_retry_after) or not 0 <= max_retry_after <= 60:
            raise ValueError("max_retry_after must be between 0 and 60 seconds")
        self.max_retry_after = float(max_retry_after)
        self.visitor_token = visitor_token
        self.timeout = float(timeout)
        self.max_retries = validated_max_retries
        self.retry_base_delay = resolved_retry_base_delay

    def __enter__(self) -> AmeClient:
        return self

    def __exit__(self, exc_type: Any, exc: Any, tb: Any) -> None:
        self.close()

    def close(self) -> None:
        """Close hook for context-manager symmetry; urllib closes per request."""

    def _compute_retry_delay(self, attempt: int, retry_after_header: str | None = None) -> float:
        retry_after = _parse_retry_after_seconds(retry_after_header)
        if retry_after is not None:
            return min(self.max_retry_after, retry_after)
        exp_delay = self.retry_base_delay * (2**attempt)
        jitter = random.uniform(0.0, exp_delay * 0.25)
        return min(_MAX_RETRY_DELAY_SECONDS, exp_delay + jitter)

    def _request(
        self,
        method: str,
        path: str,
        *,
        body: Mapping[str, Any] | None = None,
        auth: bool = True,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        url = f"{self.base_url}{path}"
        headers: dict[str, str] = {"Accept": "application/json"}
        data: bytes | None = None

        if body is not None:
            data = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"

        if auth and self.api_key:
            if self.auth_mode == "bearer":
                headers["Authorization"] = f"Bearer {self.api_key}"
            else:
                headers["X-AME-API-Key"] = self.api_key

        if self.visitor_token:
            headers["X-AME-Visitor-Token"] = self.visitor_token
        if idempotency_key and idempotency_key.strip():
            headers["Idempotency-Key"] = str(idempotency_key)

        retries = self.max_retries if method in ("GET", "DELETE") or "Idempotency-Key" in headers else 0
        for attempt in range(retries + 1):
            req = urllib.request.Request(
                url,
                data=data,
                headers=dict(headers),
                method=method.upper(),
            )
            try:
                with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                    raw_text = resp.read().decode("utf-8", errors="replace").strip()
                    if not raw_text:
                        return {}
                    try:
                        parsed = json.loads(raw_text)
                    except json.JSONDecodeError as exc:
                        raise AmeApiError(
                            resp.status,
                            "Invalid JSON response from AME Gateway.",
                            body=raw_text,
                            endpoint=path,
                        ) from exc
                    if not isinstance(parsed, dict):
                        return {"data": parsed}
                    return parsed
            except urllib.error.HTTPError as exc:
                retry_after_header = _get_header(exc.headers, "Retry-After")
                try:
                    raw_error = exc.read().decode("utf-8", errors="replace").strip()
                finally:
                    exc.close()

                if (exc.code in _RETRYABLE_HTTP_STATUSES and attempt < retries
                        and (_parse_retry_after_seconds(retry_after_header) or 0) <= self.max_retry_after):
                    time.sleep(self._compute_retry_delay(attempt, retry_after_header))
                    continue

                parsed_body: Any = raw_error if raw_error else None
                error_message = str(exc.reason or f"HTTP {exc.code}")
                if raw_error:
                    try:
                        decoded = json.loads(raw_error)
                        parsed_body = decoded
                        if isinstance(decoded, dict):
                            error_message = str(
                                decoded.get("message")
                                or decoded.get("error")
                                or decoded.get("detail")
                                or error_message
                            )
                    except json.JSONDecodeError:
                        if _is_html_body(raw_error):
                            reason = str(exc.reason).strip() if exc.reason else "Gateway Error"
                            error_message = f"HTTP {exc.code} response from AME Gateway ({reason})"
                        else:
                            error_message = raw_error
                raise AmeApiError(exc.code, error_message, body=parsed_body, endpoint=path) from exc
            except (urllib.error.URLError, TimeoutError) as exc:
                if attempt < retries:
                    time.sleep(self._compute_retry_delay(attempt))
                    continue
                raise AmeApiError(0, f"Transport error: {getattr(exc, 'reason', exc)}", body=None, endpoint=path) from exc

        raise AmeApiError(0, "Request failed after retries", body=None, endpoint=path)

    def health(self) -> dict[str, Any]:
        """GET /v1/health — Gateway and sealed kernel health check (no API key required)."""
        return self._request("GET", "/v1/health", auth=False)

    def livez(self) -> dict[str, Any]:
        """GET /v1/livez — Liveness probe (no API key required)."""
        return self._request("GET", "/v1/livez", auth=False)

    def readyz(self) -> dict[str, Any]:
        """GET /v1/readyz — Readiness probe (no API key required)."""
        return self._request("GET", "/v1/readyz", auth=False)

    def list_presets(self) -> dict[str, Any]:
        """GET /v1/presets — Retrieve 5-Tier SLM and Hybrid MoE deployment presets (OpenAPI 1.3.0 / Kernel v4.8.0)."""
        return self._request("GET", "/v1/presets", auth=False)

    def get_presets(self) -> dict[str, Any]:
        """Alias for list_presets()."""
        return self.list_presets()

    def get_usage(self) -> dict[str, Any]:
        """GET /v1/usage — Retrieve tenant token, turn, and cache usage summary."""
        return self._request("GET", "/v1/usage")

    def list_minds(self, *, limit: int | None = None, offset: int | None = None) -> dict[str, Any]:
        """GET /v1/minds — List persistent Mind instances (D4-redacted summaries)."""
        query_params: dict[str, int] = {}
        if limit is not None:
            query_params["limit"] = _validate_int_param(limit, "limit", minimum=1, maximum=200)
        if offset is not None:
            query_params["offset"] = _validate_int_param(offset, "offset", minimum=0)
        qs = urllib.parse.urlencode(query_params)
        path = f"/v1/minds?{qs}" if qs else "/v1/minds"
        return self._request("GET", path)

    def create_mind(
        self,
        domain: Any = None,
        persona: Mapping[str, Any] | None = None,
        *,
        custom_schema: Mapping[str, Any] | None = None,
        safety_policy: Mapping[str, Any] | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds — Create an isolated persistent Mind instance."""
        if body is not None:
            payload = _normalize_mapping_keys(body, _CREATE_MIND_KEY_MAP)
        elif isinstance(domain, Mapping):
            payload = _normalize_mapping_keys(domain, _CREATE_MIND_KEY_MAP)
        elif hasattr(domain, "to_create_mind_request") and callable(domain.to_create_mind_request):
            payload = dict(domain.to_create_mind_request())
        else:
            if not domain:
                raise ValueError("domain must be provided when creating a Mind.")
            if persona is None:
                raise ValueError("persona must be provided when creating a Mind from a domain string.")
            payload = {
                "domain": str(domain),
                "persona": dict(persona),
            }

        if isinstance(payload.get("persona"), Mapping):
            payload["persona"] = _normalize_mapping_keys(payload["persona"], {"voice_examples": "voiceExamples", "timezone_offset_minutes": "timezoneOffsetMinutes"})
        if "customSchema" in payload and isinstance(payload["customSchema"], Mapping):
            payload["customSchema"] = normalize_custom_schema(payload["customSchema"])
        if "safetyPolicy" in payload and isinstance(payload["safetyPolicy"], Mapping):
            payload["safetyPolicy"] = normalize_safety_policy(payload["safetyPolicy"])

        if custom_schema is not None:
            payload["customSchema"] = normalize_custom_schema(custom_schema)
        if safety_policy is not None:
            payload["safetyPolicy"] = normalize_safety_policy(safety_policy)

        return self._request("POST", "/v1/minds", body=payload, idempotency_key=idempotency_key)

    def get_mind(self, mind_id: str) -> dict[str, Any]:
        """GET /v1/minds/{mindId} — Retrieve Mind metadata and D4-safe telemetry."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")
        return self._request("GET", f"/v1/minds/{encoded_mind}")

    def delete_mind(self, mind_id: str) -> dict[str, Any]:
        """DELETE /v1/minds/{mindId} — Delete a Mind instance and purge its state."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")
        return self._request("DELETE", f"/v1/minds/{encoded_mind}")

    def turn(
        self,
        mind_id: str,
        user_input: Any = None,
        llm: Mapping[str, Any] | None = None,
        *,
        reward_signal: float | None = None,
        outcome_tags: Sequence[str] | None = None,
        event_timestamp_iso: str | None = None,
        occurred_at: str | None = None,
        voice_examples: Sequence[str] | None = None,
        surfacing_mode: str | None = None,
        speaker: str | None = None,
        direct_eval: bool | None = None,
        prompt_cache_key: str | None = None,
        action_candidate: Mapping[str, Any] | None = None,
        connector_context: Mapping[str, Any] | None = None,
        metadata: Mapping[str, Any] | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds/{mindId}/turn — Mode A (Proxy BYO-LLM) atomic turn execution."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")

        if body is not None:
            payload = _normalize_mapping_keys(body, _TURN_KEY_MAP)
        elif isinstance(user_input, Mapping):
            payload = _normalize_mapping_keys(user_input, _TURN_KEY_MAP)
        else:
            if user_input is None:
                raise ValueError("user_input is required for client.turn().")
            if llm is None:
                raise ValueError("llm configuration is required for client.turn().")
            payload = {
                "userInput": str(user_input),
                "llm": _normalize_llm_config(llm),
            }

        if "llm" in payload and isinstance(payload["llm"], Mapping):
            payload["llm"] = _normalize_llm_config(payload["llm"])
        if llm is not None and body is not None:
            payload["llm"] = _normalize_llm_config(llm)
        if reward_signal is not None:
            payload["rewardSignal"] = float(reward_signal)
        if outcome_tags is not None:
            payload["outcomeTags"] = [str(tag) for tag in outcome_tags]
        if event_timestamp_iso is not None:
            payload["eventTimestampIso"] = event_timestamp_iso
        if occurred_at is not None:
            payload["occurredAt"] = occurred_at
        if voice_examples is not None:
            payload["voiceExamples"] = voice_examples
        if surfacing_mode is not None:
            payload["surfacingMode"] = surfacing_mode
        if speaker is not None:
            payload["speaker"] = speaker
        if direct_eval is not None:
            payload["directEval"] = bool(direct_eval)
        if prompt_cache_key is not None:
            payload["promptCacheKey"] = str(prompt_cache_key)
        if action_candidate is not None:
            payload["actionCandidate"] = _normalize_mapping_keys(action_candidate, _ACTION_CANDIDATE_KEY_MAP)
        elif isinstance(payload.get("actionCandidate"), Mapping):
            payload["actionCandidate"] = _normalize_mapping_keys(payload["actionCandidate"], _ACTION_CANDIDATE_KEY_MAP)
        if connector_context is not None:
            payload["connectorContext"] = _normalize_mapping_keys(connector_context, _CONNECTOR_CONTEXT_KEY_MAP)
        elif isinstance(payload.get("connectorContext"), Mapping):
            payload["connectorContext"] = _normalize_mapping_keys(payload["connectorContext"], _CONNECTOR_CONTEXT_KEY_MAP)
        if metadata is not None:
            payload["metadata"] = dict(metadata)

        return self._request(
            "POST",
            f"/v1/minds/{encoded_mind}/turn",
            body=payload,
            idempotency_key=idempotency_key,
        )

    def prepare(
        self,
        mind_id: str,
        user_input: Any = None,
        *,
        reward_signal: float | None = None,
        outcome_tags: Sequence[str] | None = None,
        event_timestamp_iso: str | None = None,
        occurred_at: str | None = None,
        voice_examples: Sequence[str] | None = None,
        surfacing_mode: str | None = None,
        speaker: str | None = None,
        direct_eval: bool | None = None,
        prompt_cache_key: str | None = None,
        action_candidate: Mapping[str, Any] | None = None,
        connector_context: Mapping[str, Any] | None = None,
        metadata: Mapping[str, Any] | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds/{mindId}/prepare — Mode B Step 1 (zero LLM key sent to AME)."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")

        if body is not None:
            payload = _normalize_mapping_keys(body, _PREPARE_KEY_MAP)
        elif isinstance(user_input, Mapping):
            payload = _normalize_mapping_keys(user_input, _PREPARE_KEY_MAP)
        else:
            if user_input is None:
                raise ValueError("user_input is required for client.prepare().")
            payload = {"userInput": str(user_input)}

        if reward_signal is not None:
            payload["rewardSignal"] = float(reward_signal)
        if outcome_tags is not None:
            payload["outcomeTags"] = [str(tag) for tag in outcome_tags]
        if event_timestamp_iso is not None:
            payload["eventTimestampIso"] = event_timestamp_iso
        if occurred_at is not None:
            payload["occurredAt"] = occurred_at
        if voice_examples is not None:
            payload["voiceExamples"] = voice_examples
        if surfacing_mode is not None:
            payload["surfacingMode"] = surfacing_mode
        if speaker is not None:
            payload["speaker"] = speaker
        if direct_eval is not None:
            payload["directEval"] = bool(direct_eval)
        if prompt_cache_key is not None:
            payload["promptCacheKey"] = str(prompt_cache_key)
        if action_candidate is not None:
            payload["actionCandidate"] = _normalize_mapping_keys(action_candidate, _ACTION_CANDIDATE_KEY_MAP)
        elif isinstance(payload.get("actionCandidate"), Mapping):
            payload["actionCandidate"] = _normalize_mapping_keys(payload["actionCandidate"], _ACTION_CANDIDATE_KEY_MAP)
        if connector_context is not None:
            payload["connectorContext"] = _normalize_mapping_keys(connector_context, _CONNECTOR_CONTEXT_KEY_MAP)
        elif isinstance(payload.get("connectorContext"), Mapping):
            payload["connectorContext"] = _normalize_mapping_keys(payload["connectorContext"], _CONNECTOR_CONTEXT_KEY_MAP)
        if metadata is not None:
            payload["metadata"] = dict(metadata)

        return self._request(
            "POST",
            f"/v1/minds/{encoded_mind}/prepare",
            body=payload,
            idempotency_key=idempotency_key,
        )

    def settle(
        self,
        mind_id: str,
        turn_ticket_id: Any = None,
        raw_reply: str | None = None,
        *,
        reward_signal: float | None = None,
        outcome_tags: Sequence[str] | None = None,
        provider_used: str | None = None,
        model_used: str | None = None,
        event_timestamp_iso: str | None = None,
        occurred_at: str | None = None,
        speaker: str | None = None,
        usage: Mapping[str, Any] | None = None,
        connector_context: Mapping[str, Any] | None = None,
        action_outcome: Mapping[str, Any] | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds/{mindId}/settle — Mode B Step 2 settlement into memory and telemetry."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")

        if body is not None:
            payload = _normalize_mapping_keys(body, _SETTLE_KEY_MAP)
        elif isinstance(turn_ticket_id, Mapping):
            payload = _normalize_mapping_keys(turn_ticket_id, _SETTLE_KEY_MAP)
        else:
            if not turn_ticket_id:
                raise ValueError("turn_ticket_id is required for client.settle().")
            if raw_reply is None:
                raise ValueError("raw_reply is required for client.settle().")
            payload = {
                "turnTicketId": str(turn_ticket_id),
                "rawReply": str(raw_reply),
            }

        if reward_signal is not None:
            payload["rewardSignal"] = float(reward_signal)
        if outcome_tags is not None:
            payload["outcomeTags"] = [str(tag) for tag in outcome_tags]
        if provider_used is not None:
            payload["providerUsed"] = _normalize_provider_name(provider_used)
        elif "providerUsed" in payload and payload["providerUsed"] is not None:
            payload["providerUsed"] = _normalize_provider_name(str(payload["providerUsed"]))
        if event_timestamp_iso is not None:
            payload["eventTimestampIso"] = event_timestamp_iso
        if occurred_at is not None:
            payload["occurredAt"] = occurred_at
        if speaker is not None:
            payload["speaker"] = speaker
        if model_used is not None:
            payload["modelUsed"] = str(model_used)
        if usage is not None:
            payload["usage"] = _normalize_mapping_keys(usage, _USAGE_KEY_MAP)
        elif isinstance(payload.get("usage"), Mapping):
            payload["usage"] = _normalize_mapping_keys(payload["usage"], _USAGE_KEY_MAP)
        if connector_context is not None:
            payload["connectorContext"] = _normalize_mapping_keys(connector_context, _CONNECTOR_CONTEXT_KEY_MAP)
        elif isinstance(payload.get("connectorContext"), Mapping):
            payload["connectorContext"] = _normalize_mapping_keys(payload["connectorContext"], _CONNECTOR_CONTEXT_KEY_MAP)
        if action_outcome is not None:
            payload["actionOutcome"] = _normalize_mapping_keys(action_outcome, _ACTION_OUTCOME_KEY_MAP)
        elif isinstance(payload.get("actionOutcome"), Mapping):
            payload["actionOutcome"] = _normalize_mapping_keys(payload["actionOutcome"], _ACTION_OUTCOME_KEY_MAP)

        return self._request(
            "POST",
            f"/v1/minds/{encoded_mind}/settle",
            body=payload,
            idempotency_key=idempotency_key,
        )

    def idle_tick(
        self,
        mind_id: str,
        elapsed_hours: Any = None,
        reason: str | None = None,
        *,
        proactive_trigger_input: Mapping[str, Any] | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds/{mindId}/idle-tick — D2 offline circadian/homeostasis progression."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")

        if body is not None:
            payload = _normalize_mapping_keys(body, _IDLE_TICK_KEY_MAP)
        elif isinstance(elapsed_hours, Mapping):
            payload = _normalize_mapping_keys(elapsed_hours, _IDLE_TICK_KEY_MAP)
        else:
            if elapsed_hours is None:
                raise ValueError("elapsed_hours is required for client.idle_tick().")
            payload = {"elapsedHours": float(elapsed_hours)}

        if reason is not None:
            payload["reason"] = str(reason)
        if proactive_trigger_input is not None:
            payload["proactiveTriggerInput"] = _normalize_mapping_keys(
                proactive_trigger_input, _PROACTIVE_TRIGGER_KEY_MAP
            )
        elif isinstance(payload.get("proactiveTriggerInput"), Mapping):
            payload["proactiveTriggerInput"] = _normalize_mapping_keys(
                payload["proactiveTriggerInput"], _PROACTIVE_TRIGGER_KEY_MAP
            )

        return self._request(
            "POST",
            f"/v1/minds/{encoded_mind}/idle-tick",
            body=payload,
            idempotency_key=idempotency_key,
        )

    def revoke_memory(self, mind_id: str, memory_id: str) -> dict[str, Any]:
        """DELETE /v1/minds/{mindId}/memories/{memoryId} — Request a scoped memory deletion receipt."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")
        encoded_memory = _encode_path_segment(memory_id, "memory_id")
        return self._request("DELETE", f"/v1/minds/{encoded_mind}/memories/{encoded_memory}")

    def list_memories(
        self,
        mind_id: str,
        *,
        limit: int | None = None,
        offset: int | None = None,
        epistemic_tier: str | None = None,
        connector_id: str | None = None,
        category: str | None = None,
        include_revoked: bool | None = None,
    ) -> dict[str, Any]:
        """GET /v1/minds/{mindId}/memories — List Mind memories with optional filters."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")
        query_params: dict[str, str | int] = {}
        if limit is not None:
            query_params["limit"] = _validate_int_param(limit, "limit", minimum=1, maximum=200)
        if offset is not None:
            query_params["offset"] = _validate_int_param(offset, "offset", minimum=0)
        if epistemic_tier is not None:
            query_params["epistemicTier"] = str(epistemic_tier)
        if connector_id is not None:
            query_params["connectorId"] = str(connector_id)
        if category is not None:
            query_params["category"] = str(category)
        if include_revoked is not None:
            query_params["includeRevoked"] = "true" if include_revoked else "false"
        qs = urllib.parse.urlencode(query_params)
        path = f"/v1/minds/{encoded_mind}/memories?{qs}" if qs else f"/v1/minds/{encoded_mind}/memories"
        return self._request("GET", path)

    def ingest_memory(
        self,
        mind_id: str,
        content: Any = None,
        *,
        summary: str | None = None,
        epistemic_tier: str | None = None,
        connector_id: str | None = None,
        category: str | None = None,
        salience: float | None = None,
        tags: Sequence[str] | None = None,
        metadata: Mapping[str, Any] | None = None,
        occurred_at: str | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds/{mindId}/memories — Ingest external memory without advancing turnCount."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")
        if body is not None:
            payload = _normalize_mapping_keys(body, _INGEST_MEMORY_KEY_MAP)
        elif isinstance(content, Mapping):
            payload = _normalize_mapping_keys(content, _INGEST_MEMORY_KEY_MAP)
        else:
            if content is None or not str(content).strip():
                raise ValueError("content is required for client.ingest_memory().")
            payload = {"content": str(content)}

        if summary is not None:
            payload["summary"] = str(summary)
        if epistemic_tier is not None:
            payload["epistemicTier"] = str(epistemic_tier)
        if connector_id is not None:
            payload["connectorId"] = str(connector_id)
        if category is not None:
            payload["category"] = str(category)
        if salience is not None:
            payload["salience"] = float(salience)
        if tags is not None:
            payload["tags"] = [str(tag) for tag in tags]
        if metadata is not None:
            payload["metadata"] = dict(metadata)
        if occurred_at is not None:
            payload["occurredAt"] = str(occurred_at)

        return self._request(
            "POST",
            f"/v1/minds/{encoded_mind}/memories",
            body=payload,
            idempotency_key=idempotency_key,
        )

    def search_memories(
        self,
        mind_id: str,
        query: Any = None,
        *,
        limit: int | None = None,
        epistemic_tier: str | None = None,
        connector_id: str | None = None,
        category: str | None = None,
        include_revoked: bool | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds/{mindId}/memories/search — Search memories lexically."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")
        if body is not None:
            payload = _normalize_mapping_keys(body, _MEMORY_SEARCH_KEY_MAP)
        elif isinstance(query, Mapping):
            payload = _normalize_mapping_keys(query, _MEMORY_SEARCH_KEY_MAP)
        else:
            if query is None or not str(query).strip():
                raise ValueError("query is required for client.search_memories().")
            payload = {"query": str(query)}

        if limit is not None:
            payload["limit"] = _validate_int_param(limit, "limit", minimum=1, maximum=100)
        elif "limit" in payload:
            payload["limit"] = _validate_int_param(payload["limit"], "limit", minimum=1, maximum=100)
        if epistemic_tier is not None:
            payload["epistemicTier"] = str(epistemic_tier)
        if connector_id is not None:
            payload["connectorId"] = str(connector_id)
        if category is not None:
            payload["category"] = str(category)
        if include_revoked is not None:
            payload["includeRevoked"] = bool(include_revoked)

        return self._request(
            "POST",
            f"/v1/minds/{encoded_mind}/memories/search",
            body=payload,
            idempotency_key=idempotency_key,
        )

    def revoke_connector(
        self,
        mind_id: str,
        connector_id: str,
        *,
        reason: str | None = None,
        cascade_memories: bool | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds/{mindId}/connectors/{connectorId}/revoke — Cascade D3 connector erasure."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")
        encoded_connector = _encode_path_segment(connector_id, "connector_id")
        payload = _normalize_mapping_keys(body, _CONNECTOR_REVOKE_KEY_MAP) if body is not None else {}
        if reason is not None:
            payload["reason"] = str(reason)
        if cascade_memories is not None:
            payload["cascadeMemories"] = bool(cascade_memories)
        return self._request(
            "POST",
            f"/v1/minds/{encoded_mind}/connectors/{encoded_connector}/revoke",
            body=payload,
            idempotency_key=idempotency_key,
        )

    def check_egress(
        self,
        mind_id: str,
        target_channel: Any = None,
        payload_text: str | None = None,
        *,
        expected_epoch: int | None = None,
        body: Mapping[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds/{mindId}/egress-check — Verify outbound payload against D4 guards."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")
        if body is not None:
            payload = _normalize_mapping_keys(body, _EGRESS_CHECK_KEY_MAP)
        elif isinstance(target_channel, Mapping):
            payload = _normalize_mapping_keys(target_channel, _EGRESS_CHECK_KEY_MAP)
        else:
            if not target_channel:
                raise ValueError("target_channel is required for client.check_egress().")
            if payload_text is None:
                raise ValueError("payload_text is required for client.check_egress().")
            payload = {
                "targetChannel": str(target_channel),
                "payloadText": str(payload_text),
            }
        if expected_epoch is not None:
            payload["expectedEpoch"] = _validate_int_param(expected_epoch, "expected_epoch", minimum=0)
        elif "expectedEpoch" in payload:
            payload["expectedEpoch"] = _validate_int_param(payload["expectedEpoch"], "expected_epoch", minimum=0)

        return self._request(
            "POST",
            f"/v1/minds/{encoded_mind}/egress-check",
            body=payload,
            idempotency_key=idempotency_key,
        )

    def get_telemetry(self, mind_id: str) -> dict[str, Any]:
        """GET /v1/minds/{mindId}/telemetry — D4-filtered public telemetry snapshot."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")
        return self._request("GET", f"/v1/minds/{encoded_mind}/telemetry")

    def simulate_batch(
        self,
        mind_id: str,
        body: Mapping[str, Any] | None = None,
        *,
        turns: int = 100000,
        profile_count: int = 40,
        checkpoints: int = 8,
        seed: int = 1337,
        compare_arms: bool = True,
        language: str | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        """POST /v1/minds/{mindId}/simulate-batch — Deterministic multi-arm batch convergence simulation."""
        encoded_mind = _encode_path_segment(mind_id, "mind_id")

        if body is not None:
            if not isinstance(body, Mapping):
                raise ValueError("body must be a mapping for client.simulate_batch().")
            payload = _normalize_mapping_keys(body, _SIMULATE_BATCH_KEY_MAP)
        else:
            payload = {
                "turns": turns,
                "profileCount": profile_count,
                "checkpoints": checkpoints,
                "seed": seed,
                "compareArms": compare_arms,
            }

        if language is not None:
            payload["language"] = language
        if "turns" in payload:
            payload["turns"] = _validate_int_param(
                payload["turns"], "turns", minimum=1, maximum=1_000_000
            )
        if "profileCount" in payload:
            payload["profileCount"] = _validate_int_param(
                payload["profileCount"], "profile_count", minimum=1, maximum=40
            )
        if "checkpoints" in payload:
            payload["checkpoints"] = _validate_int_param(
                payload["checkpoints"], "checkpoints", minimum=2, maximum=20
            )
        if "seed" in payload:
            payload["seed"] = _validate_int_param(payload["seed"], "seed")
        if "compareArms" in payload and not isinstance(payload["compareArms"], bool):
            raise ValueError("compare_arms must be a boolean.")

        return self._request(
            "POST",
            f"/v1/minds/{encoded_mind}/simulate-batch",
            body=payload,
            idempotency_key=idempotency_key,
        )
