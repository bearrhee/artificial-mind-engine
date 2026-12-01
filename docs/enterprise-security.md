# Enterprise security and deployment

## Interface and licensing

The kernel is distributed as a sealed container image; its source is not part of this repository. See the [licensing notice](../NOTICE.md).

## Provider credentials

**Mode A:** The application sends a turn to `POST /v1/minds/{mindId}/turn`. The gateway calls the selected model and returns the reply and domain output.

**Mode B:** The application calls `POST /v1/minds/{mindId}/prepare`, sends the prepared messages to its chosen model, then submits the reply and turn ticket to `POST /v1/minds/{mindId}/settle`. The model credential stays with the application.

## Deletion requests

`DELETE /v1/minds/{mindId}/memories/{memoryId}` requests deletion of the identified memory and returns a receipt.

After cleanup, the designated canary reappeared in 0/30 probes in both AME and Mind-OFF (three sessions × ten probes). The Wilson 95% upper bound is 11.35%; the test does not establish erasure from every store.

## Internal-state exposure test

The CogEval v2.1 request string scan found internal state keys in 0/12,109 AME requests and 0/35,723 requests across three arms. Raw-value comparisons were possible on 14,125 rows. Neither model output nor cross-tenant access was tested.

## Deployment

The local contract sandbox is for integration testing. For licensed deployments, configure the [sealed container template](../deploy/docker-compose.sealed.yml) using the [example environment](../deploy/.env.example). See the [API manual](API_MANUAL_EN.md) for authentication and the [benchmark report](benchmarks.md) for evaluation scope.

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
