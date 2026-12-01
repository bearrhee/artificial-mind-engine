# AME architecture

Artificial Mind Engine (AME) maintains conversation state across turns and periods of inactivity. An application can change its language model while continuing to use the same mind ID.

## Open interface and sealed kernel

The [OpenAPI contract](../spec/openapi.yaml), SDKs, sandbox and benchmark harness are public. The sandbox exercises the interface; its behavior is not evidence about the sealed service. The kernel is distributed as a sealed container image; its source is not part of this repository.

## Five conceptual layers

| Layer | Role |
| --- | --- |
| Brainstem and homeostasis | Maintains continuity between interactions, including time spent idle. |
| Selective attention | Distinguishes information relevant to the current interaction. |
| Global workspace | Brings relevant context to the current turn. |
| Metacognition | Supports abstention when the available information does not justify an answer. |
| Memory and governance | Supports recall and user-requested deletion. |

## Calling the API

**Mode A:** The application sends a turn to `POST /v1/minds/{mindId}/turn`. The gateway calls the selected model and returns the reply and domain output.

**Mode B:** The application calls `POST /v1/minds/{mindId}/prepare`, sends the prepared messages to its chosen model, then submits the reply and turn ticket to `POST /v1/minds/{mindId}/settle`. The model credential stays with the application.

See the [API manual](API_MANUAL_EN.md) for request and response examples, and the [benchmark report](benchmarks.md) for measured results and limitations.
