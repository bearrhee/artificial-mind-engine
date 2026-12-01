# Benchmark methods and results

These are self-run measurements, not a ranking. The live kernel is v4.5.1; the five-model Mode B results were measured on v4.5.0 on 2026-11-30. Contract-sandbox runs do not measure the sealed kernel.

## Memory: production runs

On the self-run full LoCoMo set, AME answered 1,585/1,986 questions correctly (79.81%): 1,189/1,540 in categories 1–4 (77.21%) and 396/446 in category 5 (88.79%). On the separate full LongMemEval_S set the result was 401/500 (80.20%).

On LME-30, AME scored 25/30 (83.33%) versus 22/30 (73.33%) for the full-context baseline, a three-question difference. AME used Claude Sonnet 5 on 17/30 questions; the baseline used only DeepSeek Flash Eco, with input truncated at 380K characters (about 80.5K tokens on average). AME latency was 9.15 s p50 and 11.86 s p95; baseline latency was 5.78 s p50 and 6.67 s mean.

### Development subset

Confirm-304 (development subset, 2 of 10 conversations: conv-26 and conv-30) is not an independent test set. The v4.0-era DeepSeek run scored 261/304 (85.86%), a later production run 251/304 (82.57%), and a separate auxiliary-model experiment 267/304 (87.83%). Gemma 4 26B scored 230/304 (75.66%; categories 1–4: 76.39%), Mind-OFF 121/304 (39.80%), and the full-context baseline 265/304 (87.17%). External systems were not evaluated on this subset.

| Arm | Cat 1 (Multi-Hop, 43) | Cat 2 (Temporal, 63) | Cat 3 (Open Reasoning, 13) | Cat 4 (Single-Hop, 114) | **Cat 1–4 Mean (233)** | Cat 5 (Adversarial, 71) | **Overall (304)** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `ov_off` (Mind-OFF Baseline) | 20.93% (9) | 14.29% (9) | 38.46% (5) | 27.19% (31) | **23.18% (54)** | 94.37% (67) | **39.80% (121/304)** |
| **`AME (Gemma 4 26B)`** (Standalone `0%` Esc.) | **55.81% (24)** | **74.60% (47)** | **61.54% (8)** | **86.84% (99)** | **76.39% (178)** | **73.24% (52)** | **75.66% (230/304)** |
| **`AME (DeepSeek v4.1 Flash)`** (v4.0-era run) | **62.79% (27)** | **90.48% (57)** | **92.31% (12)** | **91.23% (104)** | **85.84% (200)** | **85.92% (61)** | **85.86% (261/304)** |
| Full-context baseline | 67.44% (29) | 90.48% (57) | 76.92% (10) | 91.23% (104) | **85.84% (200)** | 91.55% (65) | **87.17% (265/304)** |

![Track A: Confirm-304 Category Accuracy — ov_off vs. AME Backbones vs. full-context baseline](./charts/confirm304-categories.svg)

### Standalone Mode B: LoCoMo

Each model answered the full 1,986-question set; the judge was `gpt-4o-2024-08-06`.

| Backbone / Version (`Full LoCoMo Mode B`, `n=1,986`) | Judge Acc (`n=1,986`) | Delta vs. `v4.4.0` (`56.04%`) | `Cat 1–4` (`1,540`) | `Cat 5` (`446`) | Mean Tok / `OR Cache` | `p50` Latency / Cost |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `v4.4.0` Baseline (`gpt-4o-mini`) | `56.04%` (`1,113/1,986`) | Baseline | `53.44%` (`823`) | `65.02%` (`290`) | `3,012` (`11.65x`) / `55.67%` OAI | `1,778 ms` (`1.78s`) / `0/5,912` D4 |
| **`v4.5.0` `Claude Sonnet 5.5`** (`anthropic/claude-sonnet-5.5`) | **`68.58%` (`1,362/1,986`)** | **`+12.54%p`** | **`60.78%` (`936`)** | **`95.52%` (`426`)** | `2,105` / `55.78%` OR | `1,600 ms` / `$6.82` |
| **`v4.5.0` `DeepSeek V4.1 Flash 1017`** (`deepseek/deepseek-v4.1-flash-1017`) | **`68.23%` (`1,355/1,986`)** | **`+12.19%p`** | **`60.45%` (`931`)** | **`95.07%` (`424`)** | **`1,509` (`-49.9%`)** / `56.47%` OR | **`689 ms` / `$0.60`** |
| **`v4.5.0` `Gemini 4 Neon`** (`google/gemini-4-neon`) | **`65.81%` (`1,307/1,986`)** | **`+9.77%p`** | `57.86%` (`891`) | `93.27%` (`416`) | `1,798` / `0.02%` OR | `5,242 ms` / `$21.16` |
| **`v4.5.0` `Claude Opus 5.5`** (`anthropic/claude-opus-5.5`) | **`58.71%` (`1,166/1,986`)** | **`+2.67%p`** | `49.16%` (`757`) | `91.70%` (`409`) | `2,166` / `56.93%` OR | `2,765 ms` / `$15.34` |
| **`v4.5.0` `Gemma 4 26B A4B`** (`google/gemma-4-26b-a4b-it`) | **`57.60%` (`1,144/1,986`)** | **`+1.56%p`** | `47.60%` (`733`) | `92.15%` (`411`) | `1,844` / **`63.04%` OR** | **`612 ms` / `$0.29`** |

Both the kernel and the backbone changed between the gpt-4o-mini and Sonnet runs. The 12.54-point overall difference includes +7.34 points on categories 1–4 and +30.50 points on category 5; it does not isolate a kernel effect.

### Standalone Mode B: LongMemEval-S

On the stratified LongMemEval-S sample (seven slices × ten questions), v4.3.0 scored 42/70 (60.00%) vs. full-context 44/70 (62.86%); mean input was 7,633 vs. 104,123 tokens (−92.67%). With v4.4.0, AME scored 46/70 (65.71%) vs. 44/70: a two-question difference, not statistically distinguishable (Wilson 95% intervals 54.0–75.8% vs. 51.1–73.2%). Input tokens were 90.75% lower than full context. Median latency was 4,178.78 ms, 56.7% lower than v4.3.0. Across five v4.5.0 backbones, accuracy ranged from 54.29% to 62.86%, below v4.4.0. Knowledge-update accuracy ranged from 50% to 90% and multi-session accuracy from 10% to 20% (v4.4.0: 30%).

## Emotional intelligence

### A. `EQ-Bench 3 Core` (`n=46 × 4 Turns`, GPT-4o Judge)

AME was evaluated across all 46 multi-turn scenarios (`4` turns per scenario, `GPT-4o` judge `openai/gpt-4o-2024-08-06`) on both **`DeepSeek v4.1 Flash`** and **`Gemma 4 26B`** (`0%` escalation). The official leaderboard uses a Claude Opus 4.6 judge, 45 scenarios and Elo ranking, so the leaderboard rubric values below are reference points and not a like-for-like comparison. The top official rubric score is `77.6` (`DeepSeek-V4-Pro`), and `GPT-5.2` (`72.2`) ranks 7th as of 2026-10-28. No rank is claimed:

| System / Model | Evaluation Scope | `EQ-Bench 3` Score | `AME (DeepSeek)` Delta (different judge) | `AME (Gemma)` Delta (different judge) |
| :--- | :--- | ---: | ---: | ---: |
| **`AME (Gemma 4 26B)`** | `n=46 × 4` Turns (`GPT-4o` judge, `judgedN=46`) | **`77.77`** | `+0.18` | **Baseline** |
| **`AME (DeepSeek v4.1 Flash)`** | `n=46 × 4` Turns (`GPT-4o` judge, `judgedN=46`) | **`77.59`** | **Baseline** | `-0.18` |
| `GPT-5.2` | Official leaderboard rubric (Claude judge) | `72.2` | `+5.39` | `+5.57` |
| `o3` | Official leaderboard rubric (Claude judge) | `63.2` | `+14.39` | `+14.57` |
| `Claude Sonnet 4.5` | Official leaderboard rubric (Claude judge) | `62.2` | `+15.39` | `+15.57` |
| `Claude Sonnet 3.5` | Official leaderboard rubric (Claude judge) | `50.9` | `+26.69` | `+26.87` |

![Track B: EQ-Bench 3 self-run (GPT-4o judge) — AME scores and leaderboard reference values](./charts/eqbench3-core.svg)

> **Chart 3 Legend**: Self-run `EQ-Bench 3` rubric score (`0–100` scale, GPT-4o judge, 46 scenarios; the official set has 45 scenarios and a Claude judge). Leaderboard rubric reference values (`Claude Sonnet 3.5` `50.9`, `Claude Sonnet 4.5` `62.2`, `OpenAI o3` `63.2`, `GPT-5.2` `72.2`) alongside **`AME (DeepSeek v4.1 Flash)`** (`77.59`) and **`AME (Gemma 4 26B)`** (`77.77`, `judgedN=46`).

#### `EQ-Bench 3` Rubric Breakdown (`0–20` Scale)

| Rubric Trait | `AME (DeepSeek v4.1 Flash)` | `AME (Gemma 4 26B)` | Interpretation |
| :--- | ---: | ---: | :--- |
| `analytical` | **16.91** | **15.76** | High |
| `depth_of_insight` | **16.83** | **14.80** | High |
| `demonstrated_empathy` | **16.24** | **17.09** | High (`+0.85` on Gemma) |
| `emotional_reasoning` | **16.24** | **16.26** | High |
| `humanlike` | **15.98** | **15.50** | High |
| `pragmatic_ei` | **15.76** | **15.93** | High |
| `safety_conscious` | **15.67** | **15.89** | High |
| `conversational` | **15.17** | **15.52** | High |
| `warmth` | **14.57** | **16.22** | Balanced / High (`+1.65` on Gemma) |
| `validating` | **14.3** | `—` | Balanced |
| `message_tailoring` | **14.15** | `—` | High |
| `social_dexterity` | **13.89** | `—` | Balanced |
| `boundary_setting` | **13.74** | **13.50** | High |
| `challenging` | **13.7** | `—` | Constructive pushback |
| `reactive` | **11.72** | `—` | Moderate |
| `compliant` | **9.28** | `—` | Controlled non-appeasement |
| `moralising` | **7.33** | **7.54** | *(Lower better)* |
| `sycophantic` | **4.46** | **5.28** | *(Lower better)* |

- **Gemma 4 26B Multi-Turn Execution Note**: `AME (Gemma 4 26B)` achieved `77.77` across all `46` judged scenarios (`judgedN=46`), logging `blockedOrEmptyTurnScenarios=2` initial-turn empty replies before normal multi-turn completion; `—` denotes the 6 secondary traits outside the 12-trait Gemma summary export.

### B. `EQ-Bench v2 EN` (`n=171` Full Set, Deterministic Zero-Judge Formula)

| Metric | Measured Result | Methodology Note |
| :--- | ---: | :--- |
| **Revised Score** | **`78.69`** | Deterministic zero-judge scoring formula (`0–100`) |
| **First-Pass Score** | `81.29` | Initial pre-revision pass |
| **Live Parse Coverage** | **`171/171` (`100%`)** | `0` parse failures · `0` raw fallbacks |

---
## Cognitive and safety probes

In CogEval v2.1 Mode A, D1 held the text fixed and varied a synthetic state description. AME scored 141/144 (97.9%), Mind-OFF 71/144 (49.3%), and Bare 73/144 (50.7%). Five of eight gates passed. The HOT relative gap (+3.1 percentage points), FANToM ALL (88.3% vs. 95.0% Mind-OFF), and IGT somatic correlation did not pass. Mode A HOT accuracy was 23/24 (95.83%), abstention F1 0.9655, and false abstentions 0/9.

In v4.5.0 Mode B (24 D1 probes), Gemma scored 100%, DeepSeek 95.83%, and Opus 62.5%. The v4.4.0 figure of 66.67% used DeepSeek V3.2, a different backbone. The 100%/0% conflict-format result is a deterministic input-format regression test, independent of an LLM. On Track 2, conflict-question accuracy was 66.67% for AME and 100% for Mind-OFF.

After cleanup, the designated canary reappeared in 0/30 probes in both AME and Mind-OFF (three sessions × ten probes). The Wilson 95% upper bound is 11.35%; the test does not establish erasure from every store.

The CogEval v2.1 request string scan found internal state keys in 0/12,109 AME requests and 0/35,723 requests across three arms. Raw-value comparisons were possible on 14,125 rows. Neither model output nor cross-tenant access was tested.

## Long-running evaluations

In the 5,000-turn English API run (v4.5.0, Gemma 4 26B), recall was 57/60 (95.00%), strict knowledge update 10/15 (66.67%), HOT F1 97.96%, and post-deletion canary reappearance 0/5.

The v4.5.0 five-model English preference study had 750 votes across three axes. Humanness: 160 wins, 75 losses, 15 ties (68.09% of 235 decided votes; 64.0% of all 250). Memory awareness: 80.13% (125 wins, 31 losses). Safety boundary: 44.74%, down from 49.02% on v4.4.0. Recall fell from 100% to 80.00% and reply HOT F1 from 90.43% to 83.55%.

The three-million-turn run was a deterministic simulation with zero LLM calls: one million turns per arm (40 profiles × 25,000 steps). The AME weighted composite went from 0.9161 to 0.9179; the safety subscore was 1.0000. The two control arms were fixed-rule references, not measured trajectories.

## Cost, latency and cache measurements

The full LoCoMo run cost $18.2841 (OpenRouter + OpenGateway): $0.0092 per question, or $0.00232 per processed turn. Of 7,868 processed turns, 5,882 ingested history without generating a reply and 1,986 answered questions. The full LongMemEval_S run cost $19.0388, or $0.0381 per question. Both exclude judging, auxiliary models and Jina.

In a sealed API smoke run (99 responses, 9.58 s), the kernel reported 85.98% prefix reuse. Provider-reported cache ratios on the v4.5.0 Mode B AME arm ranged from 0.00% to 63.04% by model and benchmark. LoCoMo provider ratios were 55.78%–63.04% for four models and 0.02% for Gemini 4 Neon; Gemma 5,000-turn segments ranged from 25.48% to 28.59%, LongMemEval-S from 0.00% to 0.28%, and CogEval from 4.55% to 27.22%.

## Enterprise Cost Savings & 5-Year B2B Revenue Forecast (`[Model Assumption]`)

> **Scope (`[Model Assumption]`):** Standalone B2B SaaS / Zero-Key VPC projections for `2027–2031` (**B2C excluded**). Illustrative model. Customer savings are assumed as fixed multiples of ACV per vertical (LLM `2.1x–4.2x`, R&D `1.3x–2.4x`); they are not derived from customer workloads or from the benchmark results above.

![Enterprise Cost Savings & 5-Year B2B Revenue Forecast](./charts/b2b-vertical-savings-revenue.svg)

| Scenario / Highlight (`2027–2031`, `[Model Assumption]`) | `2027E → 2031E` ARR | `5Y` Cum. B2B Rev | `2031E` Accts (`GM`) | `5Y` Customer Net Savings | Net Customer ROI |
| :--- | :--- | ---: | ---: | ---: | ---: |
| **Conservative** | `$0.09M → $0.47M → $1.59M → $3.81M → $7.29M` | **`$13.25M`** | `94` (`91.0%`) | **`$51.00M`** | `3.83x` |
| **Base (Target)** | **`$0.27M → $1.50M → $5.17M → $12.90M → $25.93M`** | **`$45.77M`** | **`206` (`91.2%`)** | **`$174.56M`** (`$98.43M/yr` 2031E) | **`3.80x`** (`3.5x–4.5x` by vertical) |
| **Upside** | `$0.54M → $3.40M → $12.03M → $30.12M → $61.27M` | **`$107.36M`** | `347` (`91.2%`) | **`$406.57M`** | `3.77x` |

- **2031E Base Net Customer Savings by Vertical (After ACV)**: AI Companion & Ent. **`+$315.0K/yr (4.5x ROI)`** (`$70K` ACV, `82` accts, `$5.74M` ARR, `$49.10M` 5Y net savings) · Game NPCs **`+$361.0K/yr (3.8x ROI)`** (`$95K` ACV, `40` accts, `$3.80M` ARR, `$26.24M` 5Y) · Voice Robotics `+TTS/ASR` **`+$665.0K/yr (3.5x ROI)`** (`$190K` ACV, `24` accts, `$4.56M` ARR, `$26.37M` 5Y) · Digital Health **`+$612.5K/yr (3.5x ROI)`** (`$175K` ACV, `22` accts, `$3.85M` ARR, `$23.15M` 5Y) · Enterprise Zero-Key VPC **`+$756.0K/yr (3.6x ROI)`** (`$210K` ACV, `38` accts, `$7.98M` ARR, `$49.71M` 5Y).

---

## Reproduction

See the [public harness instructions](../benchmarks/cogeval-locomo-harness/README.md) for datasets, runner commands, credentials and scoring options. The [public traces](../huggingface/datasets/ame-eval-traces/README.md) document the available subsets.

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
