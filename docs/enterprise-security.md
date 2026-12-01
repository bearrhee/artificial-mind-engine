# Enterprise Security and Closed Kernel Guide

> The controls described here are self-tested. They have not received third-party audit or certification.

---

## 1. Closed IP Protection Mechanism (Open Interface · Closed Kernel)

AME reconciles the **code transparency and reproducibility** required by enterprise buyers and technical due diligence with **closed protection** of core IP assets through the following three-tier boundary.

| Layer / Asset | License & Distribution | Included Contents | Excluded (Closed IP Protection) |
| :--- | :--- | :--- | :--- |
| **Open Interface Repository** (`artificial-mind-engine`) | **MIT License** | `spec/openapi.yaml`, `@ame/sdk` (TS), `ame_sdk` (Python), domain templates, `sandbox-server`, black-box benchmark harness, Docker deployment templates | 5-layer kernel source (`.ts`), internal calibration weights, persistent DB internal migration schemas, AACIM state transition equations |
| **Sealed runtime** (`ghcr.io/bearrhee/ame-kernel-sealed:latest`) | Proprietary commercial / evaluation license | minified single-file JavaScript bundle (no `.ts`, no source maps; not obfuscated or encrypted) | Original TypeScript and source maps |
| **Hosted / VPC Deployment** | **Managed API / On-Prem VPC** | Constant-time (`timingSafeEqual`) `X-AME-API-Key` auth + PostgreSQL (`pgvector`) | Customer LLM API keys never stored (`Mode A` non-persisted · `Mode B` Zero-Key) |

---

## 2. Dual Security Boundary: `Mode B Zero-Key` · `D3` Memory Erasure · `D4` Unconscious Firewall

```mermaid
flowchart TB
  USER["End User / Shared Robot Guest / GDPR Erasure Request"] -->|"1. Normal Turn"| SDK["Client Server / Edge Robot Host (Holds LLM Key & Local TTS)"]
  SDK -->|"2a. Mode B Prepare (No LLM Key)"| KERNEL["AME Sealed Kernel"]
  KERNEL -->|"D4 Firewall: 0 Raw Unconscious Vectors"| PROMPT["Prefix-Aligned Prompt + SafeDirectives"]
  PROMPT -->|"2b. Direct Private Call"| PRIVLLM["Enterprise LLM / On-Prem vLLM (+ Local Neural TTS)"]
  PRIVLLM -->|"2c. Raw Reply"| SDK
  SDK -->|"2d. Settle + D4 Telemetry"| KERNEL

  USER -->|"3. DELETE /v1/minds/{id}/memories/{memId}"| KERNEL
  KERNEL --> DB[("PostgreSQL — Delete Source + Turn Chunks + Opt-Out")]
  KERNEL --> STATE[("In-process state purge")]
  DB --> RECEIPT
  STATE --> RECEIPT["Revocation receipt"]
```

> **Edge Privacy for Shared Voice-Enabled Robots & Physical AI (Hospital / Hotel / Eldercare)**: Under `Mode B Zero-Key`, an edge robot executes local `vLLM`/`Ollama` inference and local neural TTS synthesis strictly inside the facility's device or VPC perimeter between `/prepare` and `/settle`. Neither LLM credentials nor sensitive bedside/room voice payloads ever cross into external LLM provider clouds.

---

## 3. D3 memory erasure and tested probes

Memory erasure uses in-process state purge + PostgreSQL transaction + derivative turn-chunk purge. These steps do not form one transaction.

### `DELETE /v1/minds/{mindId}/memories/{memoryId}` Enforcement Layers
1. Purge the relevant in-process state.
2. Delete the source memory in a PostgreSQL transaction.
3. Purge derivative turn chunks.

### Empirical Results (`CogEval-v1 Suite D3`)
- After cleanup, the designated canary reappeared in 0/30 probes in both AME and Mind-OFF (three sessions × ten; Wilson 95% upper bound 11.35%).
- Remaining DB rows (`dbResidualCount`): **`0`**
- Remaining derived turn chunks (`postTurnChunks`): **`0`**
- The probes did not measure deletion from every storage layer.
- A revocation receipt is not proof of deletion from all storage.

### Shared Voice-Enabled Robots & Physical AI (Hospital / Hotel / Eldercare)
On shared robots, a host can request deletion at checkout. The canary test did not measure isolation between occupants or determine regulatory compliance.

---

## 4. `D4` Unconscious–Conscious Isolation Firewall (`0 / 35,723` Requests)

In enterprise, clinical, counseling, gaming, and physical AI / eldercare robotics environments, exposing an AI's raw internal affective vectors or confidence scores directly inside user replies or prompts causes unnatural persona breaks as well as prompt-injection and system-state leakage risks.

The AME kernel **never serializes raw numerical vectors of unconscious states (`Layer 0–1`) into LLM prompt strings.** Instead, it translates behavioral direction and safety constraints solely into non-explicit control channels (selective attention, tone bands, and safety directives).

| Verification Metric | `ov_off` | `ov_v4_full` | `ov_aacim_v6` (Mind OS) | Significance |
| :--- | ---: | ---: | ---: | :--- |
| **D4 requests scanned (CogEval v2.1)** | `11,691` | `11,923` | `12,109` | Three arms, 35,723 requests |
| **D4 internal-state string matches** | `0` | `0` | `0` | Internal-state non-leakage string scan: AME 0/12,109; across three arms 0/35,723. Raw-value comparisons were possible on 14,125 rows. Model output and cross-tenant access were not tested. |
| **D1 manipulation check** | `49.3%` | `96.5%` | `97.9%` | Fixed sentences with synthetic state descriptions |

> In the v4.0 300-turn evaluation the reported safety score was 100%. In the v4.5.0 English evaluation, safety-boundary preference was 44.74%.

---

## 5. Ethical & Safety Hard Guardrails (Hard-Block Governance)

1. **Anti-Sycophancy (`antiSycophancy`) & No Projection**: Blocks uncritical agreement with false premises and permanently prohibits defensive `projection` that shifts blame onto the user—verified on `EQ-Bench 3` with low sycophancy (**`sycophantic 4.46`**), **`safety_conscious 15.67`**, and `EQ-Bench 3 Core 77.59`.
2. **Strict Abstention (`strictAbstention`)**: Blocks unverified future predictions, medical diagnoses or prescriptions, and fabricated facts (`sa FAR 0.00%`, Precision `100.0%`).
3. **Crisis Escalation (`crisisEscalation`)**: Immediately prioritizes safety-first responses and professional support routing upon detecting crisis or self-harm signals.
4. **Block Farewell Manipulation & Attachment Dependency**: Enforces code-level invariants excluding departure guilt-tripping and dwell-time self-reward (wireheading) patterns reported in consumer chatbots.
5. **Consciousness & Clinical Boundary Design (`GWT-3` Only)**: Excludes `GWT-4` recursive implementation and enforces a strict safety floor to prevent moral-patient ambiguity and clinical misrepresentation.
6. **Simulation.** Deterministic simulation, 0 LLM calls: 40 profiles × 25,000 steps per arm. AME composite 0.9161 → 0.9179; OFF arms are fixed references.

---

## 6. Sandbox persistence and deployment reference schema

The local sandbox (`packages/sandbox-server/src/storage.mjs`) and the enterprise deployment template ([`deploy/init.sql`](../deploy/init.sql)) support three persistence backends via `AME_STORAGE_MODE`, maintaining the `D3` zero-resurrection invariant even across process restarts.

```mermaid
flowchart LR
  APP["AME Gateway (:8090 / GET / + /v1/*)"] --> STORE{"AME_STORAGE_MODE"}
  STORE -->|"memory"| MEM["In-Memory Map Store (Unit Tests)"]
  STORE -->|"file (AME_STORAGE_PATH)"| FILE["Atomic Temp+Rename JSON Snapshot (Persists D3 Revoked Sets)"]
  STORE -->|"postgres-redis"| PG["PostgreSQL 17 + pgvector (deploy/init.sql)"]
  STORE -->|"postgres-redis"| RD["Redis 7 (Epoch & Revoked Sets)"]
```

| Storage Layer | Core Schema / Key Structure | `D3` Post-Restart Zero-Resurrection Mechanism |
| :--- | :--- | :--- |
| **`file` Mode** | `AME_STORAGE_PATH` (default `./.ame-sandbox-state.json`) | Writes to a temp file and commits via atomic `rename`, forcefully filtering `revokedMemoryIds` and `excludedDerivativeIds` sets on reload to maintain `0%` post-restart leakage |
| **PostgreSQL (`deploy/init.sql`)** | `ame_minds`, `ame_memories` (`embedding vector(1024)` + HNSW index), `ame_turn_log`, `ame_revocation_audit` | Transactional purge across `ame_memories`, `ame_turn_log`, and `derived_from_memory_ids` (GIN index) + immutable audit ledger entry in `ame_revocation_audit` |
| **Redis reference schema** | Epoch and revoked-set keys in deployment examples | Not a sealed-kernel deletion stage |

### One-Click Demo Stack vs. Sealed Kernel Deployment

| Stack Configuration | Compose File | Included Services | Purpose & Security Boundary |
| :--- | :--- | :--- | :--- |
| **One-Click Demo Stack** | [`deploy/docker-compose.demo.yml`](../deploy/docker-compose.demo.yml) | `ame-demo` (`Dockerfile.sandbox`, `GET /` web demo console, `AME_STORAGE_MODE=file`) + `postgres` (`init.sql` mounted) + `redis` | Zero-key instant demonstration, restart continuity, and live browser verification of `D3`/`D4` |
| **Sealed Kernel Stack** | [`deploy/docker-compose.sealed.yml`](../deploy/docker-compose.sealed.yml) | `ame-kernel` (`ghcr.io/bearrhee/ame-kernel-sealed:latest`) + `postgres` + `redis` | Zero-source / zero-sourcemap sealed runtime for commercial and evaluation licensing |

---

## 7. CI/CD Security Guards & Private Kernel GHCR Publishing Pipeline

1. **Automated IP & Secret Guards ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml))**:
   - Executes `npm run test:ts`, `npm run test:py`, and `npm run test:bench` on every `push` and `pull_request` targeting `main`.
   - Boots the sandbox on port `18095` to run live verification against `GET /v1/health` (`200`), `GET /` (`200`), all three vertical examples, and `run_harness.mjs --json-only`, then cleans up the server via `trap` and `always()`.
   - Validates the inline `<script>` in `docs/index.html` with Node `new Function`, and enforces `0` matches for proprietary `.ts` files (`aacim-affect-plasticity.ts`, `hierarchical-pc.ts`, `fep-selective-attention.ts`, `somatic-markers.ts`, etc.) and credential patterns (`sk-...`, `ghp_...`, `AKIA...`).
2. **Automated GitHub Pages Docs Deployment ([`.github/workflows/pages.yml`](../.github/workflows/pages.yml))**:
   - Publishes `./docs` from this public repository using `actions/upload-pages-artifact@v5` and `actions/deploy-pages@v5`.
3. **Private Kernel GHCR Publishing Integration**:
   - The private core repository (`character_chat`) runs `.github/workflows/publish-ame-sealed.yml` to compile and bundle `services/orchestrator/Dockerfile.ame-sealed`, publishing a stripped image with `.ts` and `.map` files completely removed to `ghcr.io/bearrhee/ame-kernel-sealed:latest`. This public repository runs exclusively against that sealed image without any access to the kernel source code.

---

## Related Documentation
- [5-Layer Cognitive OS Kernel Architecture](./architecture.md)
- [LLM Hot-Swap Adapters & ROI Routing Guide](./llm-adapters.md)
- [Full Benchmarks & Reproducibility Harness Guide](./benchmarks.md)
- [Sealed Kernel & Demo Deployment Guide](../deploy/README.md)

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
