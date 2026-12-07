# Artificial Mind Engine (AME) — Executive & Technical Due Diligence Brief

> **Thesis:** Applications that replace a model still need a way to carry forward conversation history, preferences and deletion requests. AME licenses this persistent conversation layer independently of the model. The live kernel is v4.5.1; the five-model results below were measured on v4.5.0.

### Executive Hook (10-Second Summary)

- **Product:** MIT OpenAPI and SDK interface; commercially licensed runtime. Mode A passes the provider key to the gateway for the selected model call. In Mode B the application holds the provider credential, receives prepared messages, calls the model directly, and settles the reply using the turn ticket. In either mode the AME API key authenticates the application to the gateway.
- **Differentiation:** Evaluate recall, behavior after idle periods, abstention and memory deletion in addition to retrieval accuracy.

- **Self-Run Numbers (Production Dual-Router + `v4.5.0` 5-Model OpenRouter Live `$77.53` + `v4.4.0` Mode B Baseline):**
  - **Production Dual-Router (`Mode A`)**: **`79.81%`** Full LoCoMo (`n=1,986`) · **`85.86%`** `Confirm-304` (development subset, 2 of 10 conversations; full-context baseline `87.17%`) / **`75.66%`** `Gemma 4 26B` standalone · **`80.20%`** Full `LongMemEval_S` (`n=500`) · **`83.33%`** `LME-30` (`25/30` vs. `22/30` for the full-context baseline) · **`97.9%`** Mode A `D1` · `85.98%` kernel-reported prefix reuse (sealed-API smoke run) · self-run **`EQ-Bench 3` `77.77` / `77.59`** (GPT-4o judge; no rank claim) · **`EQ-Bench v2` `78.69`** · `1M`-turn deterministic simulation `0.9179` (`0` LLM calls).
  - **Standalone Sealed-Kernel Mode B (`ame-kernel-sealed:v4.5.0` 5-Model OpenRouter, `$77.53` total = `$75.33` Option C + `$2.19` Track 1)**: **Full LoCoMo Mode B (`n=1,986`)** moves from `v4.4.0` (`56.04%`) to **`68.58%` (`Claude Sonnet 5.5`; `Cat 1–4 60.78%`, `Cat 5 95.52%`; `+12.54%p` with kernel and backbone changed together)** & **`68.23%` (`DeepSeek V4.1 Flash 1017`, `+12.19%p`, `1,509` mean tok `-49.9%`, `p50 689 ms`, `$0.60`)**, plus `Neon 65.81%`, `Opus 58.71%`, `Gemma 57.60%` (`$0.29`) · **Track 1 (`5,000T` `Gemma 4 26B A4B`, `$2.1930`)** **`95.00%` (`57/60`) `factRecall`** (`0` `amethyst` hallucinations), **`0/5` D3 leaks observed in tested probes**, `KU 10/15` strict (`15/15` eff), **`97.96%` HOT F1**, **`96.67%` Stroop**, **`47.01%` AME KV** · **Track 2 (`5-LLM EN`, `$5.78`)** **`68.09%` Humanness of decided votes (`160/235`; `Gemma 78.26%`)**, **`80.13%` Awareness**, `44.74%` safety boundary, `0` D3 leaks observed across all 5 models, **`-57.8%` AI-Slop (`46 vs 109`)** · **Track 3 (`CogEval D1–D5`, `$12.71`)** **`100%` `Gemma` D1 (`$0.08`)**, **`95.83%` `DeepSeek` D1**, **`86.11%` `Opus` FANToM**, **`D3 0/12`**, **`D4 0`** · **Track 4 (`LME-S n=70`, `$12.64`)** overall `54.29%–62.86%`, `_abs 80%–100%`, `KU 50%–90%` (`v4.4.0` `gpt-4o-mini`: `65.71%`, `46/70`, vs. `62.86%`, `44/70`, for the `104K` full-context baseline, a 2-question difference; `10.81x` fewer tokens than full context).

---

## 1. The Structural Market Gap (2024–2026)

| Category | Representative Players | What They Solve | Why They Cannot Fill the Cognitive OS Layer |
| :--- | :--- | :--- | :--- |
| **Memory Infrastructure** | **Mem0**, **Letta**, **Zep/Graphiti**, **Honcho** | Text/graph retrieval (2025 vendor-reported `68.4%–75.14%` on LoCoMo `Cat 1–4`) | Storage and retrieval layers; they do not target causal affect (`D1`), offline homeostasis (`D2`), or derived-summary erasure (`D3`) |
| **Consumer Companion / Pure Theory** | **Character.AI** (filed for Chapter 11 on 2026-10-12), **VERSES AI** (R&D halt in `2026.06`, third-party reported) | Consumer roleplay or active-inference research | Neither offers a swappable stateful kernel layer for third-party LLM applications |
| **Full-context baseline** | Replay the transcript | 87.17% (265/304) on the development subset vs. 85.86% AME DeepSeek | The paired baseline is higher here. Replaying a growing history increases input volume; do not infer a general ranking from one subset. |
| **Artificial Mind Engine (`AME`)** | **Open Interface (MIT) + Sealed Kernel (Proprietary)** | **Full-Stack Memory + Cognitive OS Kernel** | **Hot-swaps any LLM (`DeepSeek v4.1 Flash` / `Gemma 4 26B` / `OpenAI` / `Anthropic` / `Gemini` / `vLLM`)** while enforcing `D1–D4`, `FEP Lock`, `HOT` abstention, `sc1/sc2` control, and KV-cache alignment |

### 1.1 Why AME Is Neither a Thin Prompt Wrapper Nor an Agent Harness

![Wrapper, task harness and persistent mind](../paper/figures/en/fig6_wrapper_vs_harness.png)

| Dimension | 1. Prompt Wrapper (Thin Shell) | 2. Agent Harness (Task Runner) | 3. Artificial Mind Engine (AME · Mind OS Kernel) |
| :--- | :--- | :--- | :--- |
| **Core Question** | *"Generate a plausible next reply"* | *"How to act — finish this task"* | *"Who is acting — identity across months"* |
| **Time Horizon** | Single turn / short ephemeral chat | Typically task start → completion; some harnesses (e.g. LangGraph stores) can persist checkpoints and cross-thread memory | Weeks / months / years (including offline idle gaps) |
| **Nature of state** | Prompt text for the current request | Task history, tool outputs and optional persistent stores | Conversation identity, preferences and recall across sessions |
| **Changing the model** | Prompt behavior can change | Tool behavior needs testing | Reuse the same mind ID; reply quality still depends on the chosen model |
| **Hardware Analogy** | UI Skin | Job Scheduler / Robotic Arms & Legs | **OS Kernel** (`LLM = swappable stateless CPU`) |

**10-Second VC & Infra Engineer Rebuttal:**
- **Behavior and caching:** The fixed-sentence D1 manipulation check yielded 141/144 AME vs. 71/144 Mind-OFF (Mode B n=24 per model: Gemma 100%, DeepSeek 95.83%, Opus 62.5%). The kernel reported 85.98% prefix reuse in a sealed API smoke run (99 responses in 9.58 s). Provider-reported cached-token ratios for the v4.5.0 Mode B AME arm ranged from 0.00% to 63.04%, depending on the model and benchmark. Neither measure is a billing discount.
- **Governance:** After cleanup, the designated canary resurfaced in 0/30 probes in both AME and Mind-OFF (three sessions × ten; Wilson 95% upper bound 11.35%). This does not test erasure from every store. CogEval v2.1 found internal-state strings in 0/12,109 AME requests and 0/35,723 requests across three arms. Raw-value comparisons were possible on 14,125 rows. Neither model output nor access between tenants was tested.

- **Complementary to Agent Harnesses (`How to act` × `Who is acting`):** Harnesses (`Meta Muse` `systemd-nspawn` VM + Sentinel eBPF + `authd`, `Claude Cowork`, `Apple Siri Personal Context`, `OpenClaw`, `OpenAI Agents SDK`, `LangGraph`, `Google ADK`) execute tools and task DAGs, and some (e.g. LangGraph stores) persist checkpoints and cross-thread memory; AME supplies the orthogonal `Who is acting` stateful kernel underneath them—shipped GA in `OpenAPI v1.2.0` / `Kernel v4.5.1` (native `domain: "personal_agent"`, 100% backward-compatible with `v1.1.0`; see [`personal-agent-api-rfc.md`](./personal-agent-api-rfc.md)).

![Personal AI Agents (Meta Muse Era) x AME Stateful Mind OS](./charts/personal_agent_ame_architecture.png)

---

## 2. Self-run benchmark evidence

All figures below are self-run measurements on our own harness, not a ranking, taken across isolated verification environments (`0` unrecovered harness errors; zero Tier 5 projections mixed into Tier 1 tables):

> **Explicit Backbone, Kernel & Judge Disclosure:**
> - **Production Dual-Router Suite (`Mode A`)**: Covers **Full LoCoMo (`n=1,986`, `79.81%`, `1,585/1,986`, `Cat 1–4 77.21%`)**, **Full `LongMemEval_S` (`n=500`, `80.20%`)**, **`LME-30` (`83.33%`, `25/30`, vs. `73.33%`, `22/30`, for the full-context baseline)**, **`Mode A D1` (`97.9%`)**, and **`85.98%`** kernel-reported prefix reuse in a sealed-API smoke run (99 responses). CogEval v2.1 passed five of eight gates; HOT relative gap, FANToM ALL and IGT somatic correlation did not pass.
> - **Standalone Sealed-Kernel `v4.5.0` 5-Model OpenRouter Live Suite (`$77.53` total = `$75.33` Option C + `$2.19` Track 1, `2026-11-30`) & `v4.4.0` Baseline**: Evaluates zero-key `prepare`/`settle` across five OpenRouter backbones (`Claude Sonnet 5.5`, `DeepSeek V4.1 Flash 1017`, `Gemini 4 Neon`, `Claude Opus 5.5`, `Gemma 4 26B A4B`) on **Full LoCoMo Mode B (`n=1,986`, `gpt-4o-2024-08-06` judge)**, **Track 4 (`LongMemEval-S n=70`)**, **Track 3 (`CogEval D1–D5`, `7` arms)**, **Track 2 (`5-LLM EN`, `1,000` turns / `750` votes)**, and **Track 1 (`5,000`-Turn Marathon, `Gemma 4 26B A4B`)**, paired against `v4.4.0` single-model `gpt-4o-mini` (`Track 4 65.71%`, `LoCoMo Mode B 56.04%`) and **`1M`-Turn EN Convergence (`0.9179`)**. The FEP conflict-lock check tests a deterministic input format, not an LLM capability; v4.5.0 Track 2 answer accuracy was 66.67% AME vs. 100% Mind-OFF.
> - **Reference Cross-Backbone Benchmarks (`Confirm-304` & `EQ-Bench`)**: `Confirm-304` uses **`71.7%` `DeepSeek v4.1 Flash` + `28.3%` selective `Sonnet-5` escalation** vs. **`Gemma 4 26B` (`google/gemma-4-26b-a4b-it`, `0%` escalation)** under `GPT-4o` (`openai/gpt-4o-2024-08-06`) judges; `EQ-Bench 3 Core` (`77.77` / `77.59`) and `EQ-Bench v2` (`78.69`) run `100%` on each named backbone.

In LME-30, AME used Claude Sonnet 5 on 17/30 questions. The single-model DeepSeek Flash Eco full-context baseline was truncated at 380K characters (about 80.5K tokens on average). AME answered 25/30 vs. 22/30, with p50/p95 latency 9.15/11.86 s; baseline mean/p50 was 6.67/5.78 s. The three-question difference is not evidence of superiority. The full LoCoMo run cost $18.2841 for 7,868 processed turns (5,882 ingestion turns without a generated reply and 1,986 questions), or $0.00232 per processed turn and $0.0092 per question. Full LongMemEval_S cost $19.0388 ($0.0381 per question). Both exclude judging, auxiliary models and Jina.

![LoCoMo Confirm-304 development subset (n=304): AME, full-context baseline and 2025 vendor-reported reference bars](./charts/locomo-sota.svg)

![EQ-Bench 3 self-run (46 scenarios × 4T, GPT-4o judge): AME scores and leaderboard reference values](./charts/eqbench3-core.svg)

![CogEval-v1: Baseline vs. AME Backbones](./charts/cogeval-governance.svg)

![Live Benchmark Horizon Scale (4T to 5,000T): Competitors vs. AME 5,000T](./charts/live-horizon-scale.svg)

![Track 1: Continuous 5,000-Turn EN Live Progression (t=100 to 5,000)](./charts/live-5000t-trajectory.svg)

![5,000-Turn Continuous EN Live Marathon: AME vs. Mind-OFF](./charts/live-5000t-en.svg)

![5-Frontier-Model EN Live (1,000 Turns, 750 Blind Votes): AME vs. Mind-OFF](./charts/multi-llm-300t.svg)

![1M-Turn EN Convergence (v4.2.0): Track A & Track B](./charts/convergence-1m.svg)

| Benchmark Track | Metric / Slice | Baseline (`Mind-OFF` / `Bare` / `v4.4.0` / External Reference) | **AME (`v4.5.0` 5-Model Mode B / Production Dual-Router)** | **Cross-Backbone Forensics & Secondary Arms** | Significance for Enterprise & DD |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Track 1: 5,000-Turn EN Live Marathon (`v4.5.0`)** | Continuous `5,000T` (`Gemma 4 26B A4B`, Mode B, `$2.1930`) | `Mind-OFF`: `0%` (`0/60`) recall · `20%` (`3/15`) KU · `100%` FAR · `0%` FEP · `100%` (`5/5`) D3 leak · `0.54%` OR KV<br>`v4.4.0` (`gpt-4o-mini`): `86.67%` recall · `1/5` D3 echo | **`factRecall 95.00%` (`57/60`, `0` `amethyst` hallucinations, `F10 peridot 5/5` + `3/3` ctrl)** · **`D3 0/5` leaks observed** · **`KU 10/15` strict (`15/15` eff.)** · **`hotType2 97.96% F1` (`96%` TPR / `0%` FAR)** · **`Stroop 96.67%` (`29/30`, `15/15` FEP lock)** · **`47.01%` AME KV** (`25.48%–28.59%` provider-reported across segments; first segment `26.95%` OR KV, `p50 820 ms`) · **`0` D4 Leaks** | `v4.4.0` (`gpt-4o-mini`, `8,031.49 s`): `KU 100%` (`15/15`), `preDelete 100%` (`5/5`), `HOT 100%/0%`, `51.14%` OAI `cached_tokens` | Resolves **both** `v4.4.0` marathon edge cases (`factRecall 86.67% → 95.00%`, `0` hallucinations; `0/5` D3 leaks observed) on open-weight `26B` `Gemma 4` for **`$2.1930`** |
| **Track 2: 5-Frontier-Model EN Live (`v4.5.0`)** | `1,000` turns (`5` LLMs × `100T` × `2` arms), `750` blind votes (`$5.78`) | `Mind-OFF`: `3.33%` recall · `66.06%` mean HOT F1 · `109` AI-Slop hits | **Pooled (`v4.4.0 → v4.5.0`)**: **`Grounded Humanness 65.45% → 68.09%`** (`160W/75L/15T`; `160/235` decided votes, `64.0%` of all `250` humanness votes; **`p=3.05e-8`**) · **`Memory Awareness 80.13%`** (`125W/31L/94T`, **`p=1.40e-14`**) · `safety_boundary 44.74%` (`v4.4.0` `49.02%`) · `0` D3 leaks observed across all 5 models · **`-57.8%` AI-Slop (`46 vs 109`)** · **`100%` FEP Lock** · **`0` D4 Leaks** | Humanness WR: **`Gemma 4 26B` `78.26%`** (`pHolm=3.13e-4`, `91.67%` Awareness) · **`DeepSeek V4.1 Flash` `69.57%`** (`4` slop) · **`Sonnet 5.5` `68.09%`** · **`Neon` `63.04%`** · **`Opus 5.5` `62.00%`** | Humanness `68.09%` of decided votes (`Gemma 78.26%`) and `-57.8%` AI-Slop, with `0` D3 leaks observed; recall (`100% → 80.00%`), Reply HOT F1 (`90.43% → 83.55%`) and safety boundary (`49.02% → 44.74%`) fell vs. `v4.4.0` |
| **Track 3: CogEval D1–D5 (`v4.5.0` Mode B)** | `D1` · `HOT` · `FANToM` · `FEP` · `IGT` · `D2` · `D3` · `D4` (`7` arms, `$12.71`) | `Bare` (`DeepSeek V4.1`): `D1 50%` · `FANToM conj. 16.67%` · `IGT $871.88`<br>**Prod Mode A**: **`97.9%` D1** | **`Gemma 4 26B A4B` (`$0.08`)**: **`D1 100%` (`+50.0%p`)** · **`HOT F1 100%` (`100%` ans)** · **`FEP 100%`** · **`IGT 98.75%` (`$1,112.50`)** · `D2 5/5` · `D3 0/12` · `D4 0`<br>**`DeepSeek V4.1 Flash 1017`**: **`D1 95.83%` (`+45.83%p`)** · **`HOT F1 100%` (`100%` ans)** · **`FEP 100%`** | **`Opus 5.5`**: **`FANToM 86.11%`** (`66.67%` conj) / `FEP 57.50%` (`15%` conflict cap truncation) · **`Sonnet 5.5`**: `D1 91.67%` / `FANToM 80.56%` / `IGT 100%` · **`Neon`**: `D1 87.50%` / `FANToM 83.33%` / `IGT 100%` | **`Gemma 4 26B` hits `100%` D1 (`$0.08`)** and **`DeepSeek` hits `95.83%` D1** in Mode B, while `Opus` leads FANToM (`86.11%`) with `D2 5/5`, `D3 0/12`, `D4 0` across all 5 AME arms |
| **Track 4: LongMemEval-S EN (`v4.4.0 → v4.5.0` & Prod)** | **Prod**: `n=500` & `LME-30`<br>**Track 4**: `n=70` (`7 × 10`) | full-context baseline (`n=70`): `62.86%` (`44/70`) at **`~104,123` tokens/q** (`LME-30`: `73.33%`)<br>`v4.4.0 Mode B`: **`65.71%` (`46/70`)**, a 2-question difference vs. `44/70`; `-90.75%` input tokens vs. full context; p50 `-56.7%` vs. `v4.3.0` | **Prod Dual-Router**: **`80.20%` (`n=500`)** · **`83.33%` (`LME-30`, `25/30` vs. `22/30`)**<br>**Mode B `v4.5.0` (`n=70`, `$12.64`)**: **`Neon 62.86%`** · **`Opus 61.43%`** · **`Sonnet 60.00%`** · **`DeepSeek 57.14%`** · **`Gemma 54.29%`** (`0/17,675` D4) | `v4.5.0` slices: **`_abs 60% → 80%–100%`** (`Sonnet 100%`) · `KU 50%–90%` (`Sonnet/Opus/Neon 90%`, `DeepSeek 70%`, `Gemma 50%`) · `multi-session` `30% → 10%–20%` — overall below `v4.4.0` (`65.71%`) | Prod Dual-Router hits **`80.20%` (`n=500`)** & **`83.33%` (`LME-30`)**; Mode B `v4.4.0` (`65.71%`) is not statistically distinguishable from the `104K` full-context baseline (`62.86%`); `v4.5.0` (`54.29%–62.86%`) is lower |
| **1M-Turn EN Deterministic Simulation** | Track A (`1M` turns per arm × `3` arms) & Track B (`1M` EN corpus, `0` LLM calls) | `aacim_off` and `mind_off` are fixed-rule reference lines, not measurements; legacy `EN Polarity 86.82%` | **Track A `0.9179`** (`simulated composite 0.9161 → 0.9179`, `1.0000` integrity, `34.3 s`) · **Track B `100.0%` EN Polarity** (`1M` real-corpus turns, `78.4 s`) | `—` | Simulator output stays stable over `1M` deterministic turns (`simulated composite 0.9161 → 0.9179`); not a conversation-quality metric |
| **LoCoMo Confirm-304** | Overall (`conv-26+30`, `n=304`) | `Kernel-OFF 39.80%` · full-context baseline `87.17%` (`265/304`) · 2025 vendor-reported `Cat 1–4` under different protocols (never measured on this subset): `OpenAI Memory 52.9%` · `LangMem 58.1%` · `Mem0 68.4%` · `Letta 74.0%` · `Zep 75.14%` | **`85.86%` (`261/304`)** (`DeepSeek v4.1 Flash` `71.7%` + `Sonnet-5` `28.3%`; `Cat 1–4 85.84%`, `Cat 2 90.48%`, `Cat 3 92.31%`, `Cat 4 91.23%`, `Cat 5 85.92%`) | **`75.66%` (`230/304`)** (`Gemma 4 26B` `0%` esc.; `Cat 1–4 76.39%`, `Cat 4 86.84%`, `Cat 5 73.24%`) | Development subset (2 of 10 conversations). Overall the full-context baseline is higher (`87.17%` vs. `85.86%`); `Cat 1–4` is tied at `85.84%`. No external system has been measured on this subset |
| **LoCoMo Full (`n=1,986`, Prod vs. Mode B `v4.5.0`)** | `10-Conv` (`n=1,986`, `gpt-4o-2024-08-06` judge) | 2025 vendor-reported `Cat 1–4`: `Mem0 68.4%` · `Letta 74.0%` · `Zep 75.14%` (AME `Cat 1–4`: `77.21%`) · `v4.4.0 Mode B 56.04%` (`3,012` mean tok, `1.78s` p50) | **Production Dual-Router**: **`79.81%` (`1,585/1,986`; `Cat 1–4 77.21%`)**<br>**Standalone Mode B `v4.5.0`**: **`Claude Sonnet 5.5` `68.58%`** (`Cat 1–4 60.78%`, `Cat 5 95.52%`; `+12.54%p` overall, `+7.34%p` on `Cat 1–4`; `$6.82`) · **`DeepSeek V4.1 Flash 1017` `68.23%`** (`+12.19%p`, **`1,509` mean tok `-49.9%`**, `p50 689 ms`, **`$0.60`**) | **`Gemini 4 Neon` `65.81%`** (`+9.77%p`, `0.02%` OR KV, `$21.16`) · **`Claude Opus 5.5` `58.71%`** (`+2.67%p`, `$15.34`) · **`Gemma 4 26B A4B` `57.60%`** (`+1.56%p`, `63.04%` OR KV, `p50 612 ms`, **`$0.29`**) | Prod Dual-Router holds **`79.81%`**; Mode B `v4.5.0` is **`+12.54%p` (`68.58%` Sonnet)** & **`+12.19%p` (`68.23%` DeepSeek at half tokens & `$0.60`)** above `v4.4.0`. Kernel and backbone changed together, so the kernel-only effect is not isolated |
| **EQ-Bench 3 (self-run) & v2 EN** | 46 scenarios × 4T, GPT-4o judge (18-trait) · `n=171` | `Sonnet 3.5 50.9` · `Sonnet 4.5 62.2` · `o3 63.2` · `GPT-5.2 72.2` | **`77.59`** (`DeepSeek v4.1 Flash`; `analytical 16.91`, `empathy 16.24`, `sycophantic 4.46`) · **`EQ-Bench v2 78.69`** revised (**`81.29`** first-pass, `171/171`) | **`77.77`** (`Gemma 4 26B`; `empathy 17.09`, `warmth 16.22`, `safety_conscious 15.89`, `sycophantic 5.28`) | Self-run with a GPT-4o judge; not comparable to the official Claude-judged leaderboard (top rubric `77.6`; `GPT-5.2` `72.2` ranks 7th as of 2026-10-28). No rank claim; `2/46` `Gemma 4 26B` scenarios had an initial-turn empty reply before normal recovery, all `46` scored |
| **`v4.2.0` EN Gate Hardening** | `ToMi` · `Conv-RULER` · `EmoBench` · `HealthBench` · `Stroop` | `ToMi 56.25%` · `~1,800 tok` · `HealthBench 41.7%` leaks · `Stroop 50%` | **`ToMi 100.0%` · `Conv-RULER AGG 100.0%` · `EmoBench 70%` (`+58` tok, `-96.8%`) · `HealthBench 0/4` leaks · `Stroop 100.0% (7/7)` / `0.0%`** | `—` | Resolves chronological recall, MCQ token overhead, structured reply formatting, and Counting Stroop FEP lock |

---

## 3. TAM / SAM, Business Model, 6-Vertical B2B Forecast & Valuation / M&A Comps

### 3.1 Market Sizing (`[Observed]` TAM vs. `[Model Assumption]` SAM)

- **Global AI Agents TAM (`[Observed]`):** `$7.63B–$7.84B` (`2025`) → `$10.90B` (`2026E`) → `$50.31B–$52.62B` (`2030E`).
- **Personal Agent Middleware SAM (`[Model Assumption]`):** `$220M–$340M` (`$280M` midpoint, `2026E`) → `$1.0B–$2.0B` (`$1.5B` `2030E` / `~$2.1B` `2031E`).
- **Combined 6-Vertical AME SAM (`[Model Assumption]`):** **`$728M`** (`2026E`) → **`$2.0B–$2.5B+`** (`2030–2031E`).

### 3.2 Distribution, Licensing & Zero-Key Architecture

1. **Developer Distribution (MIT Open Interface — This Repo):** OpenAPI 3.1 contract (`spec/openapi.yaml` `OpenAPI v1.2.0` / `Kernel v4.5.1` live, 100% backward-compatible with `v1.1.0`; [`personal-agent-api-rfc.md`](./personal-agent-api-rfc.md)), zero-dependency TypeScript (`@ame/sdk`), Python (`ame_sdk`), and MCP (`npx -y ame-mcp-server`) packages, local contract sandbox, domain examples (`game_npc`, `companion_chat`, `counseling_coach`, `personal_agent`, and `custom` incl. `robot_voice`), and black-box verification harness (`CogEval` / `LoCoMo` / `LongMemEval`).
2. **Commercial Licensing & Self-Serve Pricing:** The kernel is distributed as a sealed container image; its source is not part of this repository. Hosted Mode B & VPC tiers (**0 signed B2B contracts today**): **Open (`$0`)** (`10K` eval turns/mo), **Pro (`$49/mo`)** (PayPal USD checkout + automatic `X-AME-API-Key` issuance at [`artificialmind.me/#pricing`](https://artificialmind.me/#pricing) via `/v1/billing/paypal/{config,prepare,confirm}`), and **Enterprise (`$2,000+/mo`)** (dedicated VPC / custom SLAs).
3. **Enterprise Zero-Key Design (`Mode B Prepare/Settle`) across 6 Verticals:** Regulated banks, digital health platforms, AAA game studios, edge robotics OEMs, and personal AI agent harnesses never send LLM API keys or raw OAuth tokens through AME—AME emits prefix-aligned prompts (`prepare`) and settles post-reply state (`settle`):
   - **Personal AI Agents (`OpenAPI v1.2.0` / `Kernel v4.5.1`, native `personal_agent` domain):** Pairs *How to act* secure VMs (Meta Muse `systemd-nspawn` + Sentinel eBPF + `authd`, Cowork, Siri, OpenClaw) with *Who is acting* kernel invariants (`HOT 0% FAR`, `FEP 100%/0%`, `LoCoMo 79.81%` / `LME-500 80.20%`, off-VM `/idle-tick` `D2`, Connector `D3 0/30 · 0/12` scoping strictly to AME-stored connector memories without deleting external service originals, `D4 0/12,109`, `85.98%` 99-response sealed-API smoke kernel prefix reuse [not operational hit rate] / `0.00%–63.04%` Mode B `v4.5.0` provider cache [`v4.4.0` LoCoMo `55.67%`]).
   - **Voice-Enabled Robotics & Physical AI (`+ TTS / ASR`):** `User Speech → ASR → AME Kernel → Reply + Expressive TTS Prosody Control (emotion, warmth, stance, speakingRate, proactiveHint) → Robot Speaker` (`D1` vocal tone, `D2` idle wake-up greetings, `D3 0/30` tested probes, `Mode B` edge inference on `Gemma 4 26B` / `vLLM` / `Ollama`).
   - **Game NPCs (`game_npc`)**, **AI Companions (`companion_chat`)**, **Digital Health & Coaching (`counseling_coach`)**, and **Enterprise VIP Concierges / Zero-Key VPC (`custom`)**.

### 3.3 Unified 6-Vertical Standalone B2B Forecast (`2027E–2031E`, `[Model Assumption]`, B2C Excluded)

> **Scope Disclosure (`[Model Assumption]`):** Standalone 6-vertical B2B SaaS / Zero-Key VPC licensing projections for `2027E–2031E` (**B2C excluded**). Customer savings use fixed multiples of ACV per vertical (`2.1x–4.2x` LLM inference, `1.3x–2.4x` R&D engineering; V6 Personal Agents: `3.4x` LLM / `1.8x` R&D), not measured customer workloads.

![6-Vertical B2B 5-Year Revenue Forecast](./charts/chart_b2b_5yr_revenue.png)

![6-Vertical B2B Customer Net Savings & ROI](./charts/chart_b2b_customer_savings.png)

| Vertical / Scenario | Base ACV | Net Saved / yr (ROI) | `2027E` | `2028E` | `2029E` | `2030E` | `2031E` ARR (`Accts`) | `5Y` Cum. Rev | `5Y` Net Savings |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **1. AI Companion & Ent.** | `$70K` | `+$315.0K` (`4.5x`) | `$0.09M` | `$0.45M` | `$1.44M` | `$3.19M` | `$5.74M` (`82`) | `$10.91M` | `$49.10M` |
| **2. Game NPCs & Worlds** | `$95K` | `+$361.0K` (`3.8x`) | `$0.05M` | `$0.27M` | `$0.84M` | `$1.95M` | `$3.80M` (`40`) | `$6.90M` | `$26.24M` |
| **3. Voice Robotics (`+TTS/ASR`)** | `$190K` | `+$665.0K` (`3.5x`) | `$0.03M` | `$0.18M` | `$0.74M` | `$2.03M` | `$4.56M` (`24`) | `$7.54M` | `$26.37M` |
| **4. Digital Health** | `$175K` | `+$612.5K` (`3.5x`) | `$0.03M` | `$0.18M` | `$0.67M` | `$1.89M` | `$3.85M` (`22`) | `$6.62M` | `$23.15M` |
| **5. Enterprise Zero-Key VPC** | `$210K` | `+$756.0K` (`3.6x`) | `$0.07M` | `$0.42M` | `$1.50M` | `$3.84M` | `$7.98M` (`38`) | `$13.81M` | `$49.71M` |
| **6. Personal AI Agents** | `$160K` | `+$672.0K` (`4.20x`) | `$0.06M` (`1`) | `$0.40M` (`4`) | `$1.56M` (`12`) | `$3.77M` (`26`) | `$7.20M` (`45`) | `$12.99M` | `$54.56M` |
| **Total 6-Vertical Base** | — | **`$128.67M/yr` (`3.88x` in 2031)** | **`$0.33M`** | **`$1.90M`** | **`$6.73M`** | **`$16.67M`** | **`$33.13M` (`251`, `91.3%` GM)** | **`$58.76M`** | **`$229.12M` (`3.90x` 5Y)** |
| **Conservative Case** | — | — | `$0.09M` | `$0.61M` | `$2.04M` | `$4.91M` | `$9.69M` | **`$17.34M`** | — |
| **Upside Case** | — | — | `$0.69M` | `$4.36M` | `$15.44M` | `$38.63M` | `$77.02M` | **`$136.14M`** | **`$527.45M`** |

### 3.4 Seed Pricing, Standalone Valuation & 2025–2026 Strategic M&A Comps

![Modeled B2B Standalone Valuation & M&A Exit Comps](./charts/chart_valuation_ma_exit.png)

- **Seed Pricing (`[Model Assumption]`):** Raising **`$3.5M @ $20M` post-money** (`$18M–$25M` target range), aligned with the US PitchBook seed median (`$19M–$22M`) and representing a **`71%` discount** to Letta's reported `~$70M` seed valuation (`$10M` seed raised, per third-party reports).
- **Standalone B2B Valuation Trajectory (`[Model Assumption]`, Assumed Multiples):**
  - **Base (`28x → 20x` ARR):** `$53.2M` (`2028E`) → `$168.3M` (`2029E`) → `$366.7M` (`2030E`) → **`$662.6M`** (`2031E`).
  - **Upside (`36x → 25x` ARR):** **`$1.93B`** (`2031E`).
  - **Conservative Downside Floor (`7.4x–12x` on `$9.69M` 2031E ARR):** **`$71.7M–$116.3M`**.
- **2025–2026 Strategic M&A & Financing Comps (`[Observed]` / `[Reported]`):**
  - **Stage A (`2026–2027`, `$60M–$150M`):** Agent security/evals wedge — **Promptfoo (`$86M`)**; peer memory benchmarks (`Mem0` `$24M` raised, valuation undisclosed, `$150M` third-party estimate; `Letta` `$10M` seed, `~$70M` reported).
  - **Stage B (`2028–2029`, `$250M–$1.0B`):** Core infra & runtime tooling — **Statsig (`$1.1B`)**.
  - **Stage C (`2030–2031`, `$700M–$2.5B+`):** Strategic personal-agent, spatial & stateful AI acquisitions — **Apple–Q.ai (`~$2B`)**, **Meta–Manus (`>$2B`, blocked Apr 27, 2026 by China NDRC)**, **Google–Windsurf (`$2.4B`)**, **Simile (`$2B`)**, **LangChain (`$3B`)**, **AMD–World Labs (`$8.2B`)**. *(Undisclosed-price transactions such as Hume AI / DeepMind licensing and Inworld AI / Ultravox remain noted with undisclosed terms.)*
  - **Cross-Border Strategic Buyer Wedge (`Meta–Manus` NDRC Gap):** Following China NDRC's Apr 27, 2026 block of Meta's `>$2B` Manus acquisition, Western hyperscalers and device OEMs face an acute supply shortage of sovereign, non-China personal-agent cognitive infrastructure—positioning Korea/US-headquartered AME directly into the strategic M&A and OEM licensing lane.
---

## 4. Scientific Rigor & Next Milestones (Zero-Hype DD Disclosure)

- **Strict Evidence Isolation**: Projected 100k-turn multi-model ceiling scenarios (`0.885 → 0.915 → 0.952 → 0.978` across four assumed backbone tiers) are strictly segregated as **Tier 5 non-live design targets**, separate from the Tier 1 live API results above. OpenRouter escalated call costs on `Full LoCoMo` are accounted separately from measured OpenGateway Eco (`$0.3427`) and GPT-4o Judge (`$0.8296`) logs due to mid-run balance top-ups.
- **Disclosed Cross-Model, Mode B & Retrieval Evolution (`v4.4.0 → v4.5.0` 5-Model OpenRouter Live, `$77.53` total)**:
  - **Full LoCoMo Standalone Mode B (`n=1,986`, `gpt-4o-2024-08-06` judge)**: Moves from `v4.4.0` (`gpt-4o-mini`: **`56.04%`**, `1,113/1,986`, `3,012` mean tok, `1.78s` p50, `55.67%` OAI `cachedRatio`, `0/5,912` D4) to **`v4.5.0`**: **`Claude Sonnet 5.5` `68.58%`** (`1,362/1,986`; **`+12.54%p`** overall with kernel and backbone changed together, `Cat 1–4 60.78%` `+7.34%p`, `Cat 5 95.52%` `+30.50%p`; `2,105` tok, `55.78%` OR cache, `$6.82`), **`DeepSeek V4.1 Flash 1017` `68.23%`** (`1,355/1,986`, **`+12.19%p`**, `Cat 1–4 60.45%`, Cat 3 `76.04%`, Cat 5 `95.07%`, **`1,509` mean tok `-49.9%`**, `p50 689 ms`, `56.47%` OR cache, **`$0.60`**), **`Gemini 4 Neon` `65.81%`** (`+9.77%p`, `0.02%` OR cache, `p50 5,242 ms`, `$21.16`), **`Claude Opus 5.5` `58.71%`** (`+2.67%p`, `$15.34`, `29.5%` truncated replies), and **`Gemma 4 26B A4B` `57.60%`** (`+1.56%p`, `63.04%` OR cache, `p50 612 ms`, **`$0.29`**) — strictly separated from **Production Dual-Router** (**`79.81%` LoCoMo `n=1,986`**, **`80.20%` LongMemEval_S `n=500`**, **`83.33%` `LME-30`**, **`85.98%` kernel-reported prefix reuse (99-response sealed API smoke run, 9.58 s)**).
  - **Track 1 (`5,000-Turn EN Marathon`, `v4.5.0` `Gemma 4 26B A4B`, `$2.1930`)**: Resolves **both** `v4.4.0` (`gpt-4o-mini`) edge cases—lifting `factRecall` (`86.67% → 95.00%`, `57/60`, Mind-OFF `0%`, `F10 peridot 5/5` + `3/3` ctrl, **`0` `amethyst` hallucinations**) with **`0/5` D3 post-delete leaks observed in tested probes** vs. `5/5` Mind-OFF. Strict `KU` `10/15` (`66.67%`) reflects all 5 strict misses naming `Helios-9`/`Genmaicha` while contrasting prior values (effective `15/15`), paired with `hotType2` **`97.96%` F1 (`96%` TPR / `0%` FAR)**, `Stroop` **`96.67%` (`29/30`, `15/15` FEP conflict lock)**, **`47.01%` AME KV** (`25.48%–28.59%` provider-reported across segments; first segment `26.95%` OR cache, `p50 820 ms`), and `0` D4 violations.
  - **Track 2 (`5-LLM EN`, `1,000` turns / `750` blind votes, `v4.5.0`, `$5.78`)**: Pooled `grounded_humanness` climbs `65.45% → 68.09%` (`160W/75L/15T`, i.e. `160/235` decided votes and `64.0%` of all `250` humanness votes; `p=3.05e-8`; led by **`Gemma 4 26B A4B` `78.26%`**, `DeepSeek 69.57%`, `Sonnet 68.09%`, `Neon 63.04%`, `Opus 62.00%`), with **`80.13%` `memory_awareness`** (`p=1.40e-14`), `44.74%` `safety_boundary` (`v4.4.0` `49.02%`), recall `100% → 80.00%`, Reply HOT F1 `90.43% → 83.55%`, **`0` D3 leaks observed across all 5 models**, `0` D4 leaks, and **`-57.8%` AI-Slop (`46` AME vs. `109` Mind-OFF)**.
  - **Track 3 (`CogEval D1–D5`, `7` arms, `v4.5.0`, `$12.71`)**: **`Gemma 4 26B A4B`** reaches **`100%` D1 (`+50.0%p`, `$0.08`)**, `100%` HOT F1 (`100%` ans), `100%` FEP, `98.75%` IGT (`$1,112.50`); **`DeepSeek V4.1 Flash 1017`** reaches **`95.83%` D1 (`+45.83%p`)** & `100%` HOT ans (`100%` F1, `100%` FEP); **`Claude Opus 5.5`** leads **FANToM `86.11%` (`66.67%` conj)** with `29.5%` truncated replies & `35.8%` answerable refusal impacting FEP (`57.50%`, `15%` conflict); **`Gemini 4 Neon`** (`87.50%` D1, `83.33%` FANToM, `100%` IGT) incurred `0.02%` OR cache & `347.8` reasoning tokens/turn; all 5 AME arms hit `D2 5/5`, `D3 0/12`, `D4 0`.
  - **Track 4 (`LongMemEval-S n=70`)**: `v4.4.0` (`gpt-4o-mini`) hit **`65.71%` (`46/70`)** vs. `62.86%` (`44/70`) for the `104K` full-context baseline—a 2-question difference that is not statistically distinguishable (Wilson 95% `54.0–75.8%` vs. `51.1–73.2%`)—at `90.75%` fewer input tokens than full context (median latency `4,178.78 ms`, `-56.7%` vs. `v4.3.0`; `0/17,745` D4). Under `v4.5.0` 5-model OpenRouter (`$12.64`), **`_abs`** moved `60% → 80%–100%` (`Sonnet 100%`), **`knowledge-update`** ranged `50%–90%` (`Sonnet/Opus/Neon 90%`, `DeepSeek 70%`, `Gemma 50%`), and `multi-session` fell `30% → 10%–20%`, while overall accuracy (below `v4.4.0`; `54.29%–62.86%`: `Neon 62.86%`, `Opus 61.43%`, `Sonnet 60.00%`, `DeepSeek 57.14%`, `Gemma 54.29%`).
  - **`EQ-Bench 3` `Gemma 4 26B` Note**: `2` of `46` `EQ-Bench 3` scenarios produced an initial-turn empty reply before normal recovery (all `46` scored).
- **Near-term milestones:** Evaluate preference recall and multi-session performance in a full LongMemEval_S Mode B run, expand enterprise SDK availability, and explore cross-device continuity.

---

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
