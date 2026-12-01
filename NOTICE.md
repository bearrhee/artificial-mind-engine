# Intellectual Property & Licensing Notice (Open Interface · Closed Kernel)

`artificial-mind-engine` follows an **Open Interface / Closed Kernel** architecture:

1. **Open-Source Scope (MIT License — code, documentation, deployment templates and Hugging Face packaging, including Parquet data; `paper/` is licensed separately under CC BY 4.0)**:
   - OpenAPI 3.1 Gateway specification (`spec/openapi.yaml`)
   - Client SDKs (`packages/sdk-ts`, `packages/sdk-python`) and Pluggable LLM provider adapters
   - Domain output adapters & application templates (`examples/game-npc`, `examples/companion-chat`, `examples/counseling-coach`)
   - Local contract sandbox server (`packages/sandbox-server`) for zero-key development and integration testing
   - Black-box verification & governance benchmark harness (`benchmarks/cogeval-locomo-harness`)

2. **Proprietary Closed-Kernel Scope (All Rights Reserved — Excluded from Source Repository)**:
   - The kernel is distributed as a sealed container image; its source is not part of this repository.
   - Use of the sealed container image or hosted API requires a separate commercial or evaluation license agreement.
