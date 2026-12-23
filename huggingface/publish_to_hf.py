#!/usr/bin/env python3
"""
Stage, security-audit, and publish Artificial Mind Engine Hugging Face Hub assets:
  - Space (Static):  <org>/ame-sandbox-live
  - Space (Static):  <org>/ame-benchmarks
  - Dataset:         <org>/cogeval-v1
  - Dataset:         <org>/ame-eval-traces
  - Collection:      <org> Stateful Cognitive Control & Long-Horizon Memory Stack

Runs a built-in Closed-IP (.ts blocklist) & Secret Guard BEFORE touching HF Hub.
Use `--dry-run` to validate all staging folders without HF_TOKEN.
"""

from __future__ import annotations

import argparse
import json
import os
import pathlib
import re
import shutil
import sys
import tempfile

import pyarrow.parquet as pq
from huggingface_hub import HfApi, get_token

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
HF_ROOT = pathlib.Path(__file__).resolve().parent

SECRET_RE = re.compile(
    r"(sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|hf_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)"
)


def parse_frontmatter(readme_path: pathlib.Path) -> dict[str, str]:
    text = readme_path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        raise ValueError(f"{readme_path} missing YAML frontmatter '---'")
    end = text.find("\n---\n", 4)
    if end == -1:
        raise ValueError(f"{readme_path} missing closing YAML frontmatter '---'")
    meta: dict[str, str] = {}
    for line in text[4:end].splitlines():
        if ":" in line and not line.startswith((" ", "-")):
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    return meta


def guard_directory(stage_dir: pathlib.Path) -> tuple[int, int]:
    file_count = 0
    total_bytes = 0
    for path in stage_dir.rglob("*"):
        if not path.is_file():
            continue
        file_count += 1
        total_bytes += path.stat().st_size
        rel = path.relative_to(stage_dir).as_posix()
        if path.suffix == ".ts" and not path.name.endswith(".d.ts"):
            raise RuntimeError(f"Closed-IP .ts file forbidden in HF bundle: {rel}")
        if path.suffix == ".parquet":
            table = pq.read_table(path)
            if table.num_rows <= 0:
                raise RuntimeError(f"Empty parquet table: {rel}")
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        m = SECRET_RE.search(content)
        if m:
            raise RuntimeError(f"Secret pattern detected in {rel} (value not printed)")
    return file_count, total_bytes


def copy_charts(charts_dst: pathlib.Path) -> None:
    """Copy every chart asset (SVG and PNG) that README.md and docs/*.html reference."""
    charts_dst.mkdir(parents=True, exist_ok=True)
    for pattern in ("*.svg", "*.png"):
        for chart in (REPO_ROOT / "docs" / "charts").glob(pattern):
            shutil.copy2(chart, charts_dst / chart.name)


def stage_sandbox_space(dest: pathlib.Path, sandbox_api_base: str = "https://artificialmind.me/ame-demo") -> dict[str, str]:
    src_space = HF_ROOT / "spaces" / "ame-sandbox-live"
    shutil.copy2(src_space / "README.md", dest / "README.md")
    html = (REPO_ROOT / "packages" / "sandbox-server" / "src" / "demo-ui.html").read_text(encoding="utf-8")
    if "</head>" not in html:
        raise ValueError("demo-ui.html missing closing </head> tag")
    api_inject = f"  <script>window.__AME_API_BASE__ = {json.dumps(sandbox_api_base)};</script>\n</head>"
    (dest / "index.html").write_text(html.replace("</head>", api_inject, 1), encoding="utf-8")
    shutil.copy2(REPO_ROOT / "spec" / "openapi.yaml", dest / "openapi.yaml")

    meta = parse_frontmatter(dest / "README.md")
    if meta.get("sdk") != "static" or meta.get("app_file") != "index.html":
        raise ValueError(f"Invalid Static Sandbox Space YAML in {dest / 'README.md'}: {meta}")
    return meta


def stage_benchmarks_space(dest: pathlib.Path) -> dict[str, str]:
    src_space = HF_ROOT / "spaces" / "ame-benchmarks"
    shutil.copy2(src_space / "README.md", dest / "README.md")
    shutil.copy2(REPO_ROOT / "docs" / "index.html", dest / "index.html")
    # index.html links to the API manuals and Paper 2 assets with relative paths, so bundle them with the Space.
    for manual in ("api-manual.html", "API_MANUAL_EN.md", "API_MANUAL_KO.md", "benchmarks.md", "architecture.md"):
        shutil.copy2(REPO_ROOT / "docs" / manual, dest / manual)
    p2_src = REPO_ROOT / "paper" / "followup-v48-slm"
    if p2_src.exists():
        p2_dst = dest / "paper" / "followup-v48-slm"
        p2_dst.mkdir(parents=True, exist_ok=True)
        for fname in (
            "AME_v48_SLM_Followup_Paper_EN.md",
            "AME_v48_SLM_Followup_Paper_EN.pdf",
        ):
            fp = p2_src / fname
            if fp.exists():
                shutil.copy2(fp, p2_dst / fname)
        fig_dst = p2_dst / "figures" / "en"
        fig_dst.mkdir(parents=True, exist_ok=True)
        for fig in (p2_src / "figures" / "en").glob("*.png"):
            shutil.copy2(fig, fig_dst / fig.name)
    charts_dst = dest / "charts"
    copy_charts(charts_dst)

    meta = parse_frontmatter(dest / "README.md")
    if meta.get("sdk") != "static" or meta.get("app_file") != "index.html":
        raise ValueError(f"Invalid Static Space YAML in {dest / 'README.md'}: {meta}")
    return meta


def stage_org_profile_readme(dest: pathlib.Path, org: str) -> dict[str, str]:
    charts_dst = dest / "charts"
    copy_charts(charts_dst)

    body = (REPO_ROOT / "README.md").read_text(encoding="utf-8")
    body = body.replace(
        "](./docs/charts/",
        f"](https://huggingface.co/spaces/{org}/README/resolve/main/charts/",
    )
    body = body.replace(
        "[Hugging Face Hub (Spaces & Datasets)](./huggingface/README.md)",
        (
            "[GitHub Repository](https://github.com/bearrhee/artificial-mind-engine) · "
            f"[Live Sandbox Space](https://huggingface.co/spaces/{org}/ame-sandbox-live) · "
            f"[Benchmark Explorer Space](https://huggingface.co/spaces/{org}/ame-benchmarks) · "
            f"[CogEval-v1 Dataset](https://huggingface.co/datasets/{org}/cogeval-v1) · "
            f"[Eval Traces Dataset](https://huggingface.co/datasets/{org}/ame-eval-traces)"
        ),
    )
    body = re.sub(
        r"!\[([^\]]*)\]\(\./(?!docs/charts/)([^)]+)\)",
        r"![\1](https://raw.githubusercontent.com/bearrhee/artificial-mind-engine/main/\2)",
        body,
    )
    body = re.sub(
        r"\]\(\./([^)]+)\)",
        r"](https://github.com/bearrhee/artificial-mind-engine/blob/main/\1)",
        body,
    )

    frontmatter = (
        "---\n"
        "title: README\n"
        "emoji: 🧠\n"
        "colorFrom: green\n"
        "colorTo: indigo\n"
        "sdk: static\n"
        "pinned: false\n"
        "---\n\n"
    )
    out_readme = dest / "README.md"
    out_readme.write_text(frontmatter + body, encoding="utf-8")
    meta = parse_frontmatter(out_readme)
    if meta.get("sdk") != "static":
        raise ValueError(f"Invalid Org Card YAML in {out_readme}: {meta}")
    return meta


def stage_dataset(name: str, dest: pathlib.Path) -> dict[str, str]:
    src = HF_ROOT / "datasets" / name
    shutil.copy2(src / "README.md", dest / "README.md")
    shutil.copytree(src / "data", dest / "data")
    if name == "ame-eval-traces":
        paper_src = REPO_ROOT / "paper"
        paper_dst = dest / "paper"
        paper_dst.mkdir(parents=True, exist_ok=True)
        for fname in (
            "AME_alphaXiv_Technical_Report_EN.md",
            "AME_alphaXiv_Technical_Report_EN.pdf",
            "AME_alphaXiv_Technical_Report_EN.tex",
            "references.bib",
        ):
            fpath = paper_src / fname
            if not fpath.exists():
                raise FileNotFoundError(f"Missing paper artifact for HF dataset staging: {fpath}")
            shutil.copy2(fpath, paper_dst / fname)
        arxiv_tar = paper_src / "AME_arXiv_Submission_EN.tar.gz"
        if arxiv_tar.exists():
            shutil.copy2(arxiv_tar, paper_dst / arxiv_tar.name)
        fig_src = paper_src / "figures" / "en"
        fig_dst = paper_dst / "figures" / "en"
        fig_dst.mkdir(parents=True, exist_ok=True)
        for fig in fig_src.glob("*.png"):
            shutil.copy2(fig, fig_dst / fig.name)
        p2_src = paper_src / "followup-v48-slm"
        if p2_src.exists():
            p2_dst = paper_dst / "followup-v48-slm"
            p2_dst.mkdir(parents=True, exist_ok=True)
            for fname in (
                "AME_v48_SLM_Followup_Paper_EN.md",
                "AME_v48_SLM_Followup_Paper_EN.pdf",
                "AME_v48_SLM_Followup_Paper_EN.tex",
                "AME_v48_SLM_arXiv_Submission_EN.tar.gz",
                "references.bib",
            ):
                fp = p2_src / fname
                if fp.exists():
                    shutil.copy2(fp, p2_dst / fname)
            p2_fig_dst = p2_dst / "figures" / "en"
            p2_fig_dst.mkdir(parents=True, exist_ok=True)
            for fig in (p2_src / "figures" / "en").glob("*.png"):
                shutil.copy2(fig, p2_fig_dst / fig.name)
    meta = parse_frontmatter(dest / "README.md")
    if not meta.get("license"):
        raise ValueError(f"Dataset YAML missing license in {dest / 'README.md'}")
    return meta


def ensure_collection(api: HfApi, org: str) -> None:
    title = "Stateful Cognitive Control & Long-Horizon Memory Stack (AME)"
    description = "AME v4.9 (OpenAPI 1.3.0): 6-domain×4-frontier hybrid matrix, live sandbox, 9 purpose presets + 1–6 multi-LLM routing, SLM/MoE & CogEval-v1."
    existing_slug = None
    try:
        for col in api.list_collections(owner=org):
            if col.title == title:
                existing_slug = col.slug
                break
    except Exception:
        existing_slug = None

    if existing_slug is None:
        col = api.create_collection(title=title, namespace=org, description=description, private=False)
        existing_slug = col.slug
    else:
        try:
            api.update_collection_metadata(collection_slug=existing_slug, description=description)
        except Exception as exc:
            print(f"[WARN] collection metadata update skipped: {exc}", file=sys.stderr)

    existing_items: dict[str, str] = {}
    try:
        col_obj = api.get_collection(existing_slug)
        for it in getattr(col_obj, "items", []) or []:
            if getattr(it, "item_id", None) and getattr(it, "item_object_id", None):
                existing_items[it.item_id] = it.item_object_id
    except Exception:
        pass

    desired_items = [
        (f"{org}/ame-sandbox-live", "space", "Interactive OpenAPI 3.1 contract sandbox (v1.3.0 · D2/D3/D4, HOT, FEP Lock — zero API key)"),
        (f"{org}/ame-benchmarks", "space", "Interactive Paper 1 + Paper 2 (AME v4.8) explorer: Gemma 4 E4B 71.18% ($0), Solar Mini 80.10% ($0.0176), Hybrid +10.67%p, LoCoMo 68.58%"),
        (f"{org}/cogeval-v1", "dataset", "Self-authored EN probes: D1 counterfactual, HOT abstention, FEP Lock, IGT-Conv, D2/D3/D4"),
        (f"{org}/ame-eval-traces", "dataset", "D4-redacted traces + v4.8 16-run SLM/MoE Parquet + Paper 1 & Paper 2 PDFs (CC BY 4.0)"),
        ("google/gemma-4-26B-A4B-it", "model", "26B open-weight backbone tested across Paper 1 (95.00% 5,000T recall) & Paper 2 (v4.8 78.70% All-8)"),
        ("xiaowu0162/longmemeval-cleaned", "dataset", "Upstream LongMemEval benchmark corpus evaluated in Track 4 (n=70) & v4.8 O2 (n=60, Temporal 65.45%)"),
    ]
    for item_id, item_type, note in desired_items:
        try:
            if item_id in existing_items:
                api.update_collection_item(
                    collection_slug=existing_slug,
                    item_object_id=existing_items[item_id],
                    note=note,
                )
            else:
                api.add_collection_item(
                    collection_slug=existing_slug,
                    item_id=item_id,
                    item_type=item_type,
                    note=note,
                    exists_ok=True,
                )
        except Exception as exc:
            print(f"[WARN] collection item {item_id} skipped: {exc}", file=sys.stderr)
    print(f"[COLLECTION READY] https://huggingface.co/collections/{existing_slug}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Stage and publish AME assets to Hugging Face Hub")
    parser.add_argument("--org", default="artificial-mind", help="Target HF organization/user namespace")
    parser.add_argument(
        "--sandbox-api-base",
        default="https://artificialmind.me/ame-demo",
        help="Public CORS sandbox backend URL injected into ame-sandbox-live Static Space",
    )
    parser.add_argument("--dry-run", action="store_true", help="Stage & verify locally without uploading")
    parser.add_argument("--only", choices=["all", "spaces", "datasets", "collection"], default="all")
    parser.add_argument("--skip-collection", action="store_true")
    parser.add_argument("--keep-stage", type=pathlib.Path, default=None, help="Optional directory to keep staged artifacts")
    args = parser.parse_args()

    token = os.environ.get("HF_TOKEN") or os.environ.get("HUGGINGFACE_HUB_TOKEN") or get_token()
    if not args.dry_run and not token:
        print("HF_TOKEN (or HUGGINGFACE_HUB_TOKEN or local hf cache login) is required unless --dry-run is set.", file=sys.stderr)
        return 1

    stage_root = args.keep_stage.resolve() if args.keep_stage else pathlib.Path(tempfile.mkdtemp(prefix="ame_hf_stage_"))
    stage_root.mkdir(parents=True, exist_ok=True)
    cleanup_needed = args.keep_stage is None

    try:
        if args.only in ("all", "datasets"):
            from build_hf_datasets import verify_datasets
            verify_datasets(HF_ROOT / "datasets")
        targets: list[tuple[str, str, str | None, pathlib.Path]] = []
        if args.only in ("all", "spaces"):
            d1 = stage_root / "ame-sandbox-live"
            d1.mkdir(parents=True, exist_ok=True)
            stage_sandbox_space(d1, sandbox_api_base=args.sandbox_api_base)
            c1, b1 = guard_directory(d1)
            print(f"[STAGED SPACE/static] {args.org}/ame-sandbox-live ({c1} files, {b1:,} bytes)")
            targets.append((f"{args.org}/ame-sandbox-live", "space", "static", d1))

            d2 = stage_root / "ame-benchmarks"
            d2.mkdir(parents=True, exist_ok=True)
            stage_benchmarks_space(d2)
            c2, b2 = guard_directory(d2)
            print(f"[STAGED SPACE/static] {args.org}/ame-benchmarks ({c2} files, {b2:,} bytes)")
            targets.append((f"{args.org}/ame-benchmarks", "space", "static", d2))

            d_org = stage_root / "org-readme"
            d_org.mkdir(parents=True, exist_ok=True)
            stage_org_profile_readme(d_org, args.org)
            c_org, b_org = guard_directory(d_org)
            print(f"[STAGED ORG-CARD/static] {args.org}/README ({c_org} files, {b_org:,} bytes)")
            targets.append((f"{args.org}/README", "space", "static", d_org))

        if args.only in ("all", "datasets"):
            for ds_name in ("cogeval-v1", "ame-eval-traces"):
                d_ds = stage_root / ds_name
                d_ds.mkdir(parents=True, exist_ok=True)
                stage_dataset(ds_name, d_ds)
                cd, bd = guard_directory(d_ds)
                print(f"[STAGED DATASET] {args.org}/{ds_name} ({cd} files, {bd:,} bytes)")
                targets.append((f"{args.org}/{ds_name}", "dataset", None, d_ds))

        if args.dry_run:
            print(f"[DRY-RUN COMPLETE] Staged & audited under {stage_root}")
            return 0

        api = HfApi(token=token)
        for repo_id, repo_type, space_sdk, local_dir in targets:
            create_kwargs: dict[str, object] = {
                "repo_id": repo_id,
                "repo_type": repo_type,
                "exist_ok": True,
                "private": False,
            }
            if repo_type == "space" and space_sdk:
                create_kwargs["space_sdk"] = space_sdk
            api.create_repo(**create_kwargs)  # type: ignore[arg-type]
            del_pats = None
            if repo_id == f"{args.org}/README":
                del_pats = ["index.html", "style.css"]
            elif repo_id in (f"{args.org}/ame-benchmarks", f"{args.org}/ame-eval-traces"):
                try:
                    existing_remote = api.list_repo_files(repo_id=repo_id, repo_type=repo_type)
                    ko_remote = [f for f in existing_remote if "_KO" in f or "/ko/" in f]
                    if ko_remote:
                        del_pats = ko_remote
                except Exception:
                    del_pats = None
            api.upload_folder(
                folder_path=str(local_dir),
                repo_id=repo_id,
                repo_type=repo_type,
                delete_patterns=del_pats,
                commit_message="Sync Artificial Mind Engine EN-only public assets",
            )
            print(f"[PUBLISHED] https://huggingface.co/{'datasets/' if repo_type == 'dataset' else 'spaces/'}{repo_id}")

        if args.only in ("all", "collection") and not args.skip_collection:
            ensure_collection(api, args.org)

        return 0
    finally:
        if cleanup_needed:
            shutil.rmtree(stage_root, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
