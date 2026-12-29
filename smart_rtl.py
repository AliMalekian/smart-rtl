#!/usr/bin/env python3
"""
Smart RTL - Standalone CLI converter from Markdown/text to BiDi-safe HTML.
Auto-detects RTL paragraphs (Persian, Arabic, Hebrew, Urdu) while keeping
code blocks, inline code, and LTR text strictly left-to-right.
Zero external dependencies (Python 3.8+).
"""

from __future__ import annotations

import argparse
import html
import re
import sys
from pathlib import Path
from typing import List, Optional

RTL_RE = re.compile(r"[\u0590-\u08FF\uFB1D-\uFDFD\uFE70-\uFEFC]")
LTR_RE = re.compile(r"[A-Za-z]")
INLINE_CODE_RE = re.compile(r"`([^`]+)`")

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{title}</title>
<style>
  body {{
    font-family: system-ui, -apple-system, "Vazirmatn", "Segoe UI", Tahoma, sans-serif;
    max-width: 820px;
    margin: 32px auto;
    padding: 0 20px;
    line-height: 1.8;
    background: #0f172a;
    color: #e2e8f0;
  }}
  h1, h2, h3, h4, h5, h6, p, .li {{
    unicode-bidi: plaintext;
    text-align: start;
  }}
  pre {{
    background: #1e293b;
    color: #38bdf8;
    padding: 14px 16px;
    border-radius: 10px;
    overflow-x: auto;
    direction: ltr;
    text-align: left;
  }}
  code {{
    direction: ltr;
    unicode-bidi: isolate;
    background: rgba(148, 163, 184, 0.2);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: 0.92em;
  }}
  pre code {{ background: transparent; padding: 0; }}
</style>
</head>
<body>
{body}
</body>
</html>
"""


def detect_direction(text: str) -> str:
    m_rtl = RTL_RE.search(text)
    if not m_rtl:
        return "ltr"
    m_ltr = LTR_RE.search(text)
    if not m_ltr:
        return "rtl"
    return "rtl" if m_rtl.start() < m_ltr.start() else "ltr"


def _inline_code(escaped: str) -> str:
    return INLINE_CODE_RE.sub(r'<code dir="ltr">\1</code>', escaped)


def render_markdown(md_text: str) -> str:
    lines = md_text.replace("\r\n", "\n").split("\n")
    out: List[str] = []
    in_code = False
    code_lang = ""
    code_buf: List[str] = []

    for line in lines:
        if line.startswith("```"):
            if not in_code:
                in_code = True
                code_lang = line[3:].strip()
                code_buf = []
            else:
                cls = f' class="language-{html.escape(code_lang)}"' if code_lang else ""
                out.append(f'<pre dir="ltr"><code{cls}>{html.escape(chr(10).join(code_buf))}</code></pre>')
                in_code = False
                code_lang = ""
                code_buf = []
            continue

        if in_code:
            code_buf.append(line)
            continue

        if not line.strip():
            continue

        hm = re.match(r"^(#{1,6})\s+(.*)$", line)
        if hm:
            lvl = len(hm.group(1))
            d = detect_direction(hm.group(2))
            out.append(f'<h{lvl} dir="{d}">{_inline_code(html.escape(hm.group(2)))}</h{lvl}>')
            continue

        bm = re.match(r"^[-*]\s+(.*)$", line)
        if bm:
            d = detect_direction(bm.group(1))
            out.append(f'<div class="li" dir="{d}">&bull; {_inline_code(html.escape(bm.group(1)))}</div>')
            continue

        d = detect_direction(line)
        out.append(f'<p dir="{d}">{_inline_code(html.escape(line))}</p>')

    return "\n".join(out)


def convert_file(src: Path, dst: Path) -> None:
    text = src.read_text(encoding="utf-8")
    body = render_markdown(text)
    page = HTML_TEMPLATE.format(title=html.escape(src.name), body=body)
    dst.write_text(page, encoding="utf-8")


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        prog="smart-rtl",
        description="Convert mixed RTL/LTR Markdown or text files to BiDi-safe HTML.",
    )
    parser.add_argument("input", nargs="?", help="Input Markdown/text file.")
    parser.add_argument("-o", "--output", help="Output HTML file.")
    args = parser.parse_args(argv)

    if not args.input:
        print("Smart RTL - Bidirectional Markdown to HTML Converter")
        raw = input("Enter input .md/.txt file path: ").strip().strip('"')
        if not raw:
            return 0
        src = Path(raw)
        dst = src.with_suffix(".rtl.html")
    else:
        src = Path(args.input)
        dst = Path(args.output) if args.output else src.with_suffix(".rtl.html")

    if not src.is_file():
        print(f"[ERROR] File not found: {src}", file=sys.stderr)
        return 1

    convert_file(src, dst)
    print(f"[OK] Saved BiDi-safe HTML to: {dst}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
