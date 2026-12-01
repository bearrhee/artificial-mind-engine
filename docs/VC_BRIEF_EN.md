# Artificial Mind Engine (AME) — Executive & Technical Due Diligence Brief

## Product and licensing

AME keeps conversation state across turns while allowing the application to choose the language model. The public SDKs and contract sandbox support integration testing. The kernel is distributed as a sealed container image; its source is not part of this repository.

**Mode A:** The application sends a turn to `POST /v1/minds/{mindId}/turn`. The gateway calls the selected model and returns the reply and domain output.

**Mode B:** The application calls `POST /v1/minds/{mindId}/prepare`, sends the prepared messages to its chosen model, then submits the reply and turn ticket to `POST /v1/minds/{mindId}/settle`. The model credential stays with the application.

## Measured results

On the self-run full LoCoMo set, AME answered 1,585/1,986 questions correctly (79.81%): 1,189/1,540 in categories 1–4 (77.21%) and 396/446 in category 5 (88.79%). On the separate full LongMemEval_S set the result was 401/500 (80.20%).

In the 5,000-turn English API run (v4.5.0, Gemma 4 26B), recall was 57/60 (95.00%), strict knowledge update 10/15 (66.67%), HOT F1 97.96%, and post-deletion canary reappearance 0/5.

The v4.5.0 five-model English preference study had 750 votes across three axes. Humanness: 160 wins, 75 losses, 15 ties (68.09% of 235 decided votes; 64.0% of all 250). Memory awareness: 80.13% (125 wins, 31 losses). Safety boundary: 44.74%, down from 49.02% on v4.4.0. Recall fell from 100% to 80.00% and reply HOT F1 from 90.43% to 83.55%.

Results are self-reported, not a ranking. See the [methods, controls, and limitations](benchmarks.md).

## Enterprise scenarios

[Model Assumption] The B2B model projects $25.93M in 2031 ARR, $45.77M in cumulative five-year revenue, and $174.56M in five-year net customer savings. Savings are modeled using fixed multiples of annual contract value (2.1–4.2× for LLM costs and 1.3–2.4× for R&D), not observed customer outcomes.

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
