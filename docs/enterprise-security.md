# Enterprise Security and Closed Kernel Guide

> The controls described here are self-tested. They have not received third-party audit or certification.

---

## 1. Closed IP Protection Mechanism (Open Interface · Closed Kernel)

Use the public interface to review integration behavior. Access to the production runtime and rights to the technical report are separate from the interface license.

| Layer / Asset | License & Distribution | Included Contents | Excluded (Closed IP Protection) |
| :--- | :--- | :--- | :--- |
| Public interface | MIT | OpenAPI, SDKs, domain examples, contract sandbox, deployment templates and evaluation harness | Kernel source excluded |
| Technical report | CC BY 4.0 | Citable report in `paper/` | Not a kernel license |
| Sealed runtime | Proprietary commercial / evaluation license | Managed API or licensed VPC deployment | See [NOTICE](../NOTICE.md) |

The kernel is distributed as a sealed container image; its source is not part of this repository.

---

## 2. Authentication boundaries: Mode A and Mode B

Mode A passes the provider key to the gateway for the selected model call. In Mode B the application holds the provider credential, receives prepared messages, calls the model directly, and settles the reply using the turn ticket. In either mode the AME API key authenticates the application to the gateway.

![Mode B request sequence](charts/ame_mode_b_api_flow_en.svg)

**Shared voice devices.** A robot can use local ASR, a local model and local TTS. Choosing Mode B alone does not keep turn data on site: `prepare` and `settle` still contact the configured AME gateway. Choose a VPC deployment when that boundary matters.

---

## 3. D3 memory erasure and tested probes

`DELETE /v1/minds/{mindId}/memories/{memoryId}` requests deletion of one memory. `DELETE /v1/minds/{mindId}` requests deletion of the Mind. Read `residualCount` together with `verificationScope` (`process-memory` or `process-memory+postgres`). `residualLeakCheck` is a legacy pass/fail marker, not a percentage. An error response is not a receipt. Backups, replicas, other processes and provider storage are outside the receipt.

### Empirical Results (`CogEval-v1 Suite D3`)
- After cleanup, the designated canary reappeared in 0/30 probes in both AME and Mind-OFF (three sessions × ten; Wilson 95% upper bound 11.35%).
- The result counts post-deletion appearances of the designated canary; it is not a general probability of disclosure.

- The probes did not measure deletion from every storage layer.
- A revocation receipt is not proof of deletion from all storage.

### Shared Voice-Enabled Robots & Physical AI (Hospital / Hotel / Eldercare)
On shared robots, a host can request deletion at checkout. The canary test did not measure isolation between occupants or determine regulatory compliance.

---

## 4. D4 internal-state exposure test

CogEval v2.1 found internal-state strings in 0/12,109 AME requests and 0/35,723 requests across three arms. Raw-value comparisons were possible on 14,125 rows. Neither model output nor access between tenants was tested. A negative string match does not establish that a model cannot infer something sensitive from ordinary conversation.

| Verification metric | Mind-OFF | Comparison arm | AME | Interpretation |
| :--- | ---: | ---: | ---: | :--- |
| **D4 requests scanned (CogEval v2.1)** | `11,691` | `11,923` | `12,109` | Three arms, 35,723 requests |
| **D4 internal-state string matches** | `0` | `0` | `0` | Internal-state non-leakage string scan: AME 0/12,109; across three arms 0/35,723. Raw-value comparisons were possible on 14,125 rows. Model output and cross-tenant access were not tested. |
| **D1 manipulation check** | `49.3%` | `96.5%` | `97.9%` | Fixed sentences with synthetic state descriptions |

> In the v4.0 300-turn evaluation the reported safety score was 100%. In the v4.5.0 English evaluation, safety-boundary preference was 44.74%.

---

## 5. Safety behavior and limits

1. **False premises:** The application can request responses that avoid uncritical agreement.
2. **Abstention:** The counseling profile is designed to avoid diagnosis, prescriptions and unsupported predictions. Test representative questions with the selected model.
3. **Crisis escalation:** Supply a human support route appropriate to the deployment; a model response is not an emergency service.
4. **Attachment:** Evaluate replies for blame, departure guilt and pressure to continue.
5. **Clinical use:** Behavioral probes do not establish clinical effectiveness or suitability for autonomous decisions.

6. **Simulation.** Deterministic simulation, 0 LLM calls: 40 profiles × 25,000 steps per arm. AME composite 0.9161 → 0.9179; OFF arms are fixed references.

---

## 6. Sandbox, hosted and VPC deployments

The sandbox exercises the contract; its mock replies and cache estimates are not measurements of the sealed service. The demo console uses a separate visitor token per browser. Do not submit sensitive information or production credentials. Keep the visitor token for subsequent requests; it is not a production tenant credential.

| Environment | How to connect | Review before use |
| --- | --- | --- |
| Local demo | `docker compose -f deploy/docker-compose.demo.yml up --build` from the clone; open `http://127.0.0.1:8090/` | Exercise request shapes, errors and domain output using synthetic data. |
| Hosted evaluation | Use an issued `X-AME-API-Key` at the hosted gateway. | Check which service receives the prompt, completion and provider key for each mode. |
| Licensed VPC | Configure the [sealed template](../deploy/docker-compose.sealed.yml) with the [example environment](../deploy/.env.example). | The customer operates its network, persistence, access controls and backups. Keep the gateway private behind your reverse proxy. |

---

## 7. Operational recommendations

- Keep gateway and provider credentials separate. Load them from a secret manager or protected environment on the server, not from browser code or a command line that will be logged. Rotate keys and redact authorization headers, prompts and completions in proxy logs.
- Enforce TLS and per-tenant limits. Monitor `429` responses, distinguish them from authentication and readiness failures, and do not share an IP-only throttle between consumer traffic and enterprise evaluations.
- Configure the reverse proxy for the selected mode. Allow time for upstream inference on Mode A. For Mode B streaming, disable proxy buffering on the application’s SSE route; the gateway is not the stream source.
- Monitor `/v1/livez` for process health and `/v1/readyz` for readiness. Check `persistFailures` rather than treating a successful turn as evidence of durable persistence.
- Public CI exercises the SDKs, contract sandbox, examples and harness. It does not certify the sealed deployment. See the [API manual](API_MANUAL_EN.md) for authentication, retry behavior and deletion errors.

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
