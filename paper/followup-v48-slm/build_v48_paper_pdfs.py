# -*- coding: utf-8 -*-
"""
Compile publication-grade Paper 2 PDFs (`AME_v48_SLM_Followup_Paper_EN.pdf` &
`AME_v48_SLM_Followup_Paper_KO.pdf`) via Playwright Chromium (`channel="msedge"`),
export LaTeX + arXiv submission bundle (`AME_v48_SLM_arXiv_Submission_EN.tar.gz`),
render 150 DPI QA PNGs, and run a strict Trade-Secret / Zero-Math Audit across all
generated deliverables.
"""

from __future__ import annotations

import html
import os
import re
import subprocess
import tarfile
import tempfile
import base64
from pathlib import Path

import markdown
import pymupdf
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
QA_ROOT = Path(os.environ.get("AME_PAPER2_QA_DIR", Path(tempfile.gettempdir()) / "ame-paper2-qa"))

FORBIDDEN_TERMS = [
    "emotion-engine.ts",
    "slm-precompute.ts",
    "d4Emotion",
    "f08Score",
    "src/mind",
    "src/awareness",
    "dialogue-progress-runtime",
    "brainstem-panksepp",
    "composeMindContext",
    "cc_orchestrator",
    "cc_worker",
    "ov_off",
    "ov_aacim_v6",
    "EXTRACT_FACTS_DENSE_MODEL",
]


def preprocess_md_for_html(md_text: str, lang: str, base_dir: Path) -> tuple[str, str, list[str], int]:
    lines = md_text.splitlines()
    title = lines[0].lstrip("# ").strip()
    hr_idx = next(i for i, ln in enumerate(lines[1:], start=1) if ln.strip() == "---")
    header_lines = lines[1:hr_idx]
    body_lines = lines[hr_idx + 1 :]
    body_md = "\n".join(body_lines)

    # Fix nested markdown lists
    fixed_lines: list[str] = []
    for ln in body_md.splitlines():
        if re.match(r"^   [-*] ", ln):
            ln = " " + ln
        elif re.match(r"^[-*] ", ln) and fixed_lines and fixed_lines[-1].strip().endswith(":"):
            fixed_lines.append("")
        fixed_lines.append(ln)
    body_md = "\n".join(fixed_lines)

    # Convert Mermaid code fences cleanly into <div class="mermaid">...</div>
    mermaid_count = 0

    def _mermaid_repl(m: re.Match[str]) -> str:
        nonlocal mermaid_count
        mermaid_count += 1
        code = html.escape(m.group(1).strip())
        return f'\n<div class="mermaid-wrap"><div class="mermaid">\n{code}\n</div></div>\n'

    body_md = re.sub(r"```mermaid\s*\n([\s\S]*?)```", _mermaid_repl, body_md)

    # Convert figure markdown + caption to embedded base64 <figure>
    def _fig_repl(m: re.Match[str]) -> str:
        alt = html.escape(m.group(1).strip())
        rel_path = m.group(2).strip()
        cap = m.group(3).strip()
        img_file = (base_dir / rel_path).resolve()
        if not img_file.exists():
            raise FileNotFoundError(f"Missing figure file: {img_file}")
        b64 = base64.b64encode(img_file.read_bytes()).decode("ascii")
        cap_html = markdown.markdown(cap, extensions=["extra"]).strip()
        if cap_html.startswith("<p>") and cap_html.endswith("</p>"):
            cap_html = cap_html[3:-4]
        return (
            f'<figure class="paper-figure">\n'
            f'  <img src="data:image/png;base64,{b64}" alt="{alt}" />\n'
            f'  <figcaption>{cap_html}</figcaption>\n'
            f'</figure>'
        )

    body_md = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)\s*\n\*([^\n]+)\*", _fig_repl, body_md)

    body_html = markdown.markdown(
        body_md,
        extensions=["tables", "fenced_code", "sane_lists", "smarty"],
    )
    return title, body_html, header_lines, mermaid_count


def build_header_html(title: str, header_lines: list[str]) -> str:
    metadata = markdown.markdown("\n".join(header_lines), extensions=["extra"])
    return (
        f'<header class="paper-header"><div class="top-rule"></div>'
        f'<div class="doc-badge">AME v4.8 · Paper 2 Follow-Up Technical Report · Artificial Mind Inc.</div>'
        f'<h1 class="paper-title">{html.escape(title)}</h1>{metadata}</header>'
    )


def render_pdf(md_path: Path, pdf_path: Path, lang: str, browser) -> int:
    md_text = md_path.read_text(encoding="utf-8")
    title, body_html, header_lines, mermaid_count = preprocess_md_for_html(md_text, lang, HERE)
    header_html = build_header_html(title, header_lines)

    if lang == "en":
        body_font = '"Georgia", "Times New Roman", "Liberation Serif", serif'
        head_font = '"Segoe UI", "Helvetica Neue", "Arial", sans-serif'
        running_left = "Artificial Mind Engine (AME v4.8) — Commercial & Edge Follow-Up Report (Paper 2)"
    else:
        body_font = '"Malgun Gothic", "Noto Sans KR", "Apple SD Gothic Neo", sans-serif'
        head_font = '"Malgun Gothic", "Noto Sans KR", "Segoe UI", sans-serif'
        running_left = "Artificial Mind Engine (AME v4.8) — 엣지·모바일·MoE 상용 후속 보고서 (Paper 2)"

    mermaid_script = (
        '<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>\n'
        '<script>mermaid.initialize({ startOnLoad: true, theme: "neutral", flowchart: { useMaxWidth: true, htmlLabels: true } });</script>'
        if mermaid_count > 0
        else ""
    )

    full_html = f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8" />
<title>{html.escape(title)}</title>
<style>
  @page {{ size: letter; margin: 0.7in 0.7in 0.72in 0.7in; }}
  * {{ box-sizing: border-box; }}
  body {{ font-family: {body_font}; font-size: 9.6pt; line-height: 1.52; color: #1F2937; background: #FFFFFF; margin: 0; padding: 0; }}
  .paper-header {{ text-align: center; padding-bottom: 11px; border-bottom: 1.5px solid #CBD5E1; margin-bottom: 14px; }}
  .paper-header ul {{ list-style: none; padding: 0; margin: 6px auto 0 auto; text-align: left; font-size: 8.3pt; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 5px; padding: 7px 12px; }}
  .top-rule {{ height: 4px; background: linear-gradient(90deg, #1E3A5F 0%, #059669 65%, #2563EB 100%); margin-bottom: 10px; border-radius: 2px; }}
  .doc-badge {{ font-family: {head_font}; font-size: 7.6pt; font-weight: 700; letter-spacing: 0.08em; color: #059669; margin-bottom: 6px; text-transform: uppercase; }}
  h1.paper-title {{ font-family: {head_font}; font-size: 15.8pt; line-height: 1.26; font-weight: 800; color: #0F172A; margin: 0 auto 8px auto; max-width: 97%; }}
  h2 {{ font-family: {head_font}; font-size: 12pt; font-weight: 800; color: #1E3A5F; margin: 16px 0 6px 0; padding-bottom: 3px; border-bottom: 1px solid #E2E8F0; break-after: avoid; }}
  h3 {{ font-family: {head_font}; font-size: 10.2pt; font-weight: 700; color: #0F172A; margin: 12px 0 4px 0; break-after: avoid; }}
  p {{ margin: 0 0 7px 0; text-align: justify; }}
  blockquote {{ margin: 9px 0 11px 0; padding: 9px 13px; background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 4px solid #1E3A5F; border-radius: 4px; break-inside: avoid; }}
  ul, ol {{ margin: 4px 0 8px 0; padding-left: 18px; }}
  li {{ margin-bottom: 3.5px; }}
  code {{ font-family: "Consolas", "Courier New", monospace; font-size: 8.4pt; background: #F1F5F9; color: #0F172A; padding: 0.5px 3px; border-radius: 3px; }}
  pre {{ background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 4px; padding: 8px 10px; font-size: 8pt; line-height: 1.4; white-space: pre-wrap; word-break: break-word; break-inside: avoid; }}
  table {{ width: 100%; border-collapse: collapse; margin: 9px 0 8px 0; font-family: {head_font}; font-size: 8.0pt; line-height: 1.35; break-inside: avoid; }}
  thead tr {{ border-top: 1.8px solid #1E3A5F; border-bottom: 1.2px solid #1E3A5F; background: #F8FAFC; }}
  th {{ padding: 5px 5.5px; font-weight: 700; color: #0F172A; text-align: left; }}
  td {{ padding: 4.5px 5.5px; border-bottom: 0.6px solid #E2E8F0; vertical-align: top; }}
  tbody tr:last-child td {{ border-bottom: 1.8px solid #1E3A5F; }}
  figure.paper-figure {{ margin: 11px 0; padding: 7px; border: 1px solid #E2E8F0; border-radius: 5px; background: #FFFFFF; text-align: center; break-inside: avoid; }}
  figure.paper-figure img {{ width: 100%; max-width: 100%; height: auto; display: block; margin: 0 auto 5px auto; }}
  figure.paper-figure figcaption {{ font-size: 8.1pt; line-height: 1.4; color: #475569; text-align: left; font-style: italic; padding: 0 3px; }}
  .mermaid-wrap {{ margin: 10px 0; padding: 8px; border: 1px solid #E2E8F0; border-radius: 5px; background: #FAFCFF; text-align: center; break-inside: avoid; }}
  .mermaid svg {{ max-width: 100%; height: auto; }}
  hr {{ border: none; border-top: 1px solid #E2E8F0; margin: 9px 0; }}
  a {{ color: #1D4ED8; text-decoration: none; }}
</style>
</head>
<body>
{header_html}
<main>{body_html}</main>
{mermaid_script}
</body>
</html>
"""
    tmp_html = HERE / f"_tmp_render_{lang}.html"
    tmp_html.write_text(full_html, encoding="utf-8")

    page = browser.new_page()
    page.goto(tmp_html.as_uri(), wait_until="networkidle")
    if mermaid_count > 0:
        page.wait_for_function(f"document.querySelectorAll('.mermaid svg').length >= {mermaid_count}", timeout=15000)

    header_tpl = (
        f'<div style="width:100%;font-size:7pt;color:#64748B;font-family:sans-serif;'
        f'padding:0 0.7in;display:flex;justify-content:space-between;">'
        f'<span>{html.escape(running_left)}</span>'
        f'<span>Artificial Mind Inc. · Open-Interface / Sealed-Kernel</span></div>'
    )
    footer_tpl = (
        '<div style="width:100%;font-size:7.3pt;color:#64748B;font-family:sans-serif;'
        'text-align:center;padding:0 0.7in;">'
        '<span class="pageNumber"></span> / <span class="totalPages"></span></div>'
    )
    page.pdf(
        path=str(pdf_path),
        format="Letter",
        print_background=True,
        display_header_footer=True,
        header_template=header_tpl,
        footer_template=footer_tpl,
        margin={"top": "0.66in", "bottom": "0.64in", "left": "0.66in", "right": "0.66in"},
    )
    page.close()
    tmp_html.unlink(missing_ok=True)

    qa_dir = QA_ROOT / lang
    qa_dir.mkdir(parents=True, exist_ok=True)
    for old in qa_dir.glob("page_*.png"):
        old.unlink()
    with pymupdf.open(str(pdf_path)) as doc:
        n_pages = len(doc)
        for idx, p in enumerate(doc):
            if idx < 4:
                p.get_pixmap(dpi=150).save(str(qa_dir / f"page_{idx + 1:02d}.png"))
    return n_pages


def export_submission_sources() -> None:
    for lang in ("EN", "KO"):
        manuscript = HERE / f"AME_v48_SLM_Followup_Paper_{lang}.md"
        options = ["-V", "CJKmainfont=Malgun Gothic"] if lang == "KO" else []
        subprocess.run([
            "pandoc", "--from=markdown-implicit_figures-smart", "--to=latex", "--standalone",
            "--wrap=none", "--syntax-highlighting=none", "-V", "geometry:margin=0.7in",
            *options, "--output", manuscript.with_suffix(".tex").name, manuscript.name,
        ], cwd=HERE, check=True)
    files = [
        HERE / "AME_v48_SLM_Followup_Paper_EN.tex",
        HERE / "references.bib",
        *sorted((HERE / "figures" / "en").glob("*.png")),
    ]
    with tarfile.open(HERE / "AME_v48_SLM_arXiv_Submission_EN.tar.gz", "w:gz") as bundle:
        for file in files:
            bundle.add(file, arcname=file.relative_to(HERE))


def run_firewall_audit() -> None:
    targets = [
        HERE / "AME_v48_SLM_Followup_Paper_EN.md",
        HERE / "AME_v48_SLM_Followup_Paper_EN.tex",
        HERE / "AME_v48_SLM_Followup_Paper_KO.md",
        HERE / "AME_v48_SLM_Followup_Paper_KO.tex",
        HERE / "references.bib",
        HERE / "AME_v48_SLM_Followup_Paper_EN.pdf",
        HERE / "AME_v48_SLM_Followup_Paper_KO.pdf",
    ]
    leaks: list[str] = []
    for p in targets:
        if p.suffix == ".pdf":
            with pymupdf.open(str(p)) as doc:
                txt = "\n".join(page.get_text("text") for page in doc)
        else:
            txt = p.read_text(encoding="utf-8")
        for term in FORBIDDEN_TERMS:
            if term in txt:
                leaks.append(f"{p.name}: forbidden `{term}`")
    if leaks:
        raise AssertionError("FIREWALL_FAIL:\n" + "\n".join(leaks))
    print(f"FIREWALL_PASS: Verified {len(targets)} files with 0 forbidden disclosures.")


def main() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge")
        n_en = render_pdf(
            HERE / "AME_v48_SLM_Followup_Paper_EN.md",
            HERE / "AME_v48_SLM_Followup_Paper_EN.pdf",
            "en",
            browser,
        )
        n_ko = render_pdf(
            HERE / "AME_v48_SLM_Followup_Paper_KO.md",
            HERE / "AME_v48_SLM_Followup_Paper_KO.pdf",
            "ko",
            browser,
        )
        browser.close()
    print(f"Rendered EN PDF: {n_en} pages -> AME_v48_SLM_Followup_Paper_EN.pdf")
    print(f"Rendered KO PDF: {n_ko} pages -> AME_v48_SLM_Followup_Paper_KO.pdf")
    export_submission_sources()
    run_firewall_audit()


if __name__ == "__main__":
    main()
