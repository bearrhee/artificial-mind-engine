# Hugging Face Hub Packaging (`artificial-mind`)

The organization publishes the MIT interface, packaging and Parquet datasets. Files under `paper/` are CC BY 4.0.

## Published Asset Map (`https://huggingface.co/artificial-mind`)

| Asset Type | Repository ID | Source Contents | Purpose |
| :--- | :--- | :--- | :--- |
| **Organization Card** | [`artificial-mind/README`](https://huggingface.co/artificial-mind) | Root `README.md` + `docs/charts/*.{svg,png}` (with rewritten Hub/GitHub links) | Organization main profile page mirrored from GitHub `README.md` |
| **Static Space (Live UI)** | [`artificial-mind/ame-sandbox-live`](https://huggingface.co/spaces/artificial-mind/ame-sandbox-live) | `huggingface/spaces/ame-sandbox-live/README.md` + `packages/sandbox-server/src/demo-ui.html` (`window.__AME_API_BASE__ = https://thesoulthread.com/ame-demo`) + `spec/openapi.yaml` | Zero-key, zero-sleep interactive OpenAPI 3.1 Console connected to live public sandbox (`deploy/Dockerfile.sandbox` for local self-hosting) |
| **Static Space** | [`artificial-mind/ame-benchmarks`](https://huggingface.co/spaces/artificial-mind/ame-benchmarks) | `huggingface/spaces/ame-benchmarks/README.md` + `docs/index.html` + chart assets and the three API manual files | Zero-cost interactive chart explorer & live SVG showcase |
| **Dataset (Parquet)** | [`artificial-mind/cogeval-v1`](https://huggingface.co/datasets/artificial-mind/cogeval-v1) | `huggingface/datasets/cogeval-v1/` (7 Parquet subsets) | Self-authored EN cognitive control probes (`D1`, `HOT`, `FEP`, `IGT-Conv`, `D2`, `D3`, `D4`) |
| **Dataset (Parquet)** | [`artificial-mind/ame-eval-traces`](https://huggingface.co/datasets/artificial-mind/ame-eval-traces) | Six Parquet subsets and `paper/` | Per-turn traces and versioned benchmark summaries. Technical report v4.5.3 (corrected; not yet deposited); concept DOI `10.5281/zenodo.24652170`. |

> **All-in-One `$0` Organization Hosting:** Static Spaces, Parquet Datasets, and Collections run at zero cost under [`artificial-mind`](https://huggingface.co/artificial-mind) without requiring PRO/Team subscriptions and without 48-hour Space hibernation. The full local REST container remains self-hostable via `deploy/Dockerfile.sandbox`.
>
> **Why no empty `Models` repo?** AME is a **model-agnostic cognitive OS kernel** rather than fixed neural weights. Hosting weightless API wrappers under HF `Models` violates platform best-effort guidelines and gains zero discovery traction; Spaces + Parquet Datasets + Collections + Papers align natively with HF trending signals without exposing closed-kernel IP.

## Local Verification (Dry Run — No Token Required)

```bash
# Validate committed files. Regeneration requires unpublished run artifacts: --from-scratch --scratch-dir <path>.
python huggingface/build_hf_datasets.py --verify-only

# 2. Stage both Spaces, both datasets and the organization card locally, verify YAML frontmatter, Parquet readability & Closed-IP/Secret guard
python huggingface/publish_to_hf.py --org artificial-mind --dry-run
```

## Live Publish (Requires `artificial-mind` Org & Write `HF_TOKEN`)

1. Create the **`artificial-mind`** organization on Hugging Face (`https://huggingface.co/organizations/new`).
2. Generate a write token (`https://huggingface.co/settings/tokens`) with write scope to `artificial-mind`.
3. Either run locally or add **`HF_TOKEN`** as a GitHub Repository Secret (`Settings -> Secrets and variables -> Actions -> HF_TOKEN`):

```bash
HF_TOKEN=hf_xxx python huggingface/publish_to_hf.py --org artificial-mind
```

When `HF_TOKEN` is set in GitHub Actions Secrets, pushing changes under `huggingface/`, the selected docs and chart assets, `paper/`, `packages/sandbox-server/`, `packages/sdk-ts/`, or `spec/openapi.yaml` automatically runs [`.github/workflows/sync-huggingface.yml`](../.github/workflows/sync-huggingface.yml).
