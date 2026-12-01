# Artificial Mind Engine (AME)

> **"LLMs are swappable stateless CPUs; Artificial Mind Engine is the proprietary stateful cognitive OS kernel responsible for persistence, adaptability, and emotional coherence."**

[![Hugging Face Hub](https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-artificial--mind-FFD21E.svg)](https://huggingface.co/artificial-mind)
[![Technical Report PDF](https://img.shields.io/badge/Technical%20Report-v4.5.3%20EN%20PDF-1E3A5F.svg)](./paper/AME_alphaXiv_Technical_Report_EN.pdf)
[![Zenodo DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.24652170-1d4ed8.svg)](https://doi.org/10.5281/zenodo.24652170)
[![alphaXiv Preprint](https://img.shields.io/badge/alphaXiv-2611.stateful--cognition-0f766e.svg)](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)

**Quick Navigation:** [Zenodo DOI (10.5281/zenodo.24652170)](https://doi.org/10.5281/zenodo.24652170) · [alphaXiv Preprint](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory) · [Technical Report (PDF)](./paper/AME_alphaXiv_Technical_Report_EN.pdf) · [Technical Report (Markdown)](./paper/AME_alphaXiv_Technical_Report_EN.md) · [B2B Mode B API Manual (Interactive HTML)](./docs/api-manual.html) · [API Manual EN](./docs/API_MANUAL_EN.md) · [API Manual KO](./docs/API_MANUAL_KO.md) · [Website (artificialmind.me)](https://artificialmind.me) · [Hugging Face Hub (Spaces & Datasets)](./huggingface/README.md) · [Live Hosted Interactive Demo](https://thesoulthread.com/ame-demo/) · [GitHub Pages Showcase](https://bearrhee.github.io/artificial-mind-engine/) · [Interactive Web Showcase (HTML)](./docs/index.html) · [OpenAPI 3.1 Contract](./spec/openapi.yaml) · [1-Page Executive VC Brief](./docs/VC_BRIEF_EN.md) · [5-Layer Architecture](./docs/architecture.md) · [Full Benchmarks](./docs/benchmarks.md)

## Open interface and sealed kernel

The public repository contains the [API contract](./spec/openapi.yaml), SDKs, domain examples, contract sandbox, deployment templates and evaluation harness. The kernel is distributed as a sealed container image; its source is not part of this repository. See the [architecture overview](./docs/architecture.md) and [security notes](./docs/enterprise-security.md).

**Mode A:** The application sends a turn to `POST /v1/minds/{mindId}/turn`. The gateway calls the selected model and returns the reply and domain output.

**Mode B:** The application calls `POST /v1/minds/{mindId}/prepare`, sends the prepared messages to its chosen model, then submits the reply and turn ticket to `POST /v1/minds/{mindId}/settle`. The model credential stays with the application.

## Quickstart

Start the local sandbox from the repository root. It tests the contract without access to the sealed kernel.

```bash
npm run sandbox
# In another terminal:
npm run example:game
npm run example:chat
npm run example:counseling
npm run bench:smoke
```

For a containerized sandbox, run `docker compose -f deploy/docker-compose.demo.yml up --build`. Licensed evaluators can use the [sealed deployment template](./deploy/docker-compose.sealed.yml).

## Switching models

### TypeScript (`@ame/sdk`)

```ts
import { AmeClient, createLlmAdapter, runTurnWithLocalLlm } from '@ame/sdk';

const client = new AmeClient({ baseUrl: 'http://127.0.0.1:8090', apiKey: process.env.AME_API_KEY });
const mind = await client.createMind({ domain: 'game_npc', persona: { name: 'Torin', role: 'Dwarven Blacksmith', language: 'en' } });

// 3-line hot-swap: DeepSeek -> Anthropic -> Gemini -> OpenAI -> OpenRouter -> Ollama/vLLM
await client.turn(mind.mindId, { userInput: 'Can you forge a masterwork mithril sword?', llm: { provider: 'deepseek', model: 'deepseek-chat', apiKey: process.env.DEEPSEEK_API_KEY } });
await client.turn(mind.mindId, { userInput: 'What were the terms of our deal yesterday?', llm: { provider: 'anthropic', model: 'claude-sonnet-4-5', apiKey: process.env.ANTHROPIC_API_KEY } });
await client.turn(mind.mindId, { userInput: 'Cut the price in half.', llm: { provider: 'openai-compat', model: 'qwen2.5:14b', baseUrl: 'http://127.0.0.1:11434/v1' } });

// Mode B Zero-Key: Run private/local LLM without sending API keys to AME, then settle
const adapter = createLlmAdapter({ provider: 'openai-compat', model: 'llama-3.3-70b', baseUrl: 'http://127.0.0.1:8000/v1' });
const settled = await runTurnWithLocalLlm(client, mind.mindId, { userInput: 'Fair enough—I will pay 500 gold.', adapter, rewardSignal: 50 });
```

### Python (`ame_sdk` — Zero Dependencies, Stdlib Only)

```python
from ame_sdk import AmeClient, create_llm_adapter, run_turn_with_local_llm

client = AmeClient(base_url="http://127.0.0.1:8090")
mind = client.create_mind(domain="companion_chat", persona={"name": "Seoyeon", "role": "AI Companion", "language": "en"})

# Mode A: Instant provider hot-swap (OpenAI <-> Gemini <-> OpenRouter)
client.turn(mind["mindId"], user_input="I'm really nervous about today's presentation.", llm={"provider": "openai", "model": "gpt-4o-mini", "apiKey": OPENAI_KEY})
client.turn(mind["mindId"], user_input="What did I say I was nervous about earlier?", llm={"provider": "gemini", "model": "gemini-2.5-flash", "apiKey": GEMINI_KEY})

# Mode B: Zero-Key Prepare -> Local/Private LLM -> Settle
local_llm = create_llm_adapter(provider="openai-compat", model="qwen2.5:14b", base_url="http://127.0.0.1:11434/v1")
res = run_turn_with_local_llm(client, mind["mindId"], user_input="Thankfully it went smoothly!", adapter=local_llm, reward_signal=40)
```

See the [adapter guide](./docs/llm-adapters.md) and [domain guide](./docs/domain-guide.md).

## Measured results

On the self-run full LoCoMo set, AME answered 1,585/1,986 questions correctly (79.81%): 1,189/1,540 in categories 1–4 (77.21%) and 396/446 in category 5 (88.79%). On the separate full LongMemEval_S set the result was 401/500 (80.20%).

In the 5,000-turn English API run (v4.5.0, Gemma 4 26B), recall was 57/60 (95.00%), strict knowledge update 10/15 (66.67%), HOT F1 97.96%, and post-deletion canary reappearance 0/5.

In a sealed API smoke run (99 responses, 9.58 s), the kernel reported 85.98% prefix reuse. Provider-reported cache ratios on the v4.5.0 Mode B AME arm ranged from 0.00% to 63.04% by model and benchmark.

These results are self-reported, not a ranking. See the [benchmark report](./docs/benchmarks.md) for models, baselines, costs and limitations, and the [harness guide](./benchmarks/cogeval-locomo-harness/README.md) for runnable examples.

## Enterprise scenarios

[Model Assumption] The B2B model projects $25.93M in 2031 ARR, $45.77M in cumulative five-year revenue, and $174.56M in five-year net customer savings. Savings are modeled using fixed multiples of annual contract value (2.1–4.2× for LLM costs and 1.3–2.4× for R&D), not observed customer outcomes. See the [enterprise brief](./docs/VC_BRIEF_EN.md).

## 8. Technical Report & Citation

* **PDF (EN, `v4.5.3`, corrected; not yet deposited):** [`paper/AME_alphaXiv_Technical_Report_EN.pdf`](./paper/AME_alphaXiv_Technical_Report_EN.pdf)
* **Concept DOI (Zenodo, CC BY 4.0; resolves to the latest deposited version):** [https://doi.org/10.5281/zenodo.24652170](https://doi.org/10.5281/zenodo.24652170). The archived `v4.5.2` deposit is `10.5281/zenodo.24712522`.
* **alphaXiv Preprint:** [https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory](https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory)
* **Markdown · LaTeX · BibTeX:** [`AME_alphaXiv_Technical_Report_EN.md`](./paper/AME_alphaXiv_Technical_Report_EN.md) · [`AME_alphaXiv_Technical_Report_EN.tex`](./paper/AME_alphaXiv_Technical_Report_EN.tex) · [`references.bib`](./paper/references.bib)

```bibtex
@techreport{rhee2026ame,
  title       = {Decoupling Stateful Cognition from Stateless Foundation Models: Long-Horizon Memory, Causal Behavioral Control, and Sub-Cent Unit Economics},
  author      = {Rhee, Shin-young and Kim, Jae-young and Yoo, Ki-won},
  institution = {Artificial Mind Inc.},
  year        = {2026},
  month       = {dec},
  doi         = {10.5281/zenodo.24652170},
  url         = {https://doi.org/10.5281/zenodo.24652170},
  note        = {Version 4.5.3 (corrected; not yet deposited). alphaXiv preprint: https://www.alphaxiv.org/abs/2611.stateful-cognition-long-horizon-memory}
}
```

---

**License:** Public interface code, documentation, deployment templates and Hugging Face packaging are licensed under the [MIT License](./LICENSE). The technical report in `paper/` is licensed CC BY 4.0. The closed-source kernel runtime and proprietary cognitive algorithms retain all rights under [NOTICE.md](./NOTICE.md).

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shin-young Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
