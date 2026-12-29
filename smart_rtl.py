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
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import List, Optional

CONFIG_PATH = Path.home() / ".config" / "smart-rtl" / "config.json"


def load_default_font() -> str:
    try:
        if CONFIG_PATH.is_file():
            data = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
            font = data.get("fontFamily")
            if isinstance(font, str) and font.strip():
                return font.strip()
    except Exception:
        pass
    return ""


def save_default_font(font_family: str) -> Path:
    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    CONFIG_PATH.write_text(json.dumps({"fontFamily": font_family}, indent=2), encoding="utf-8")
    return CONFIG_PATH

FALLBACK_FONTS = [
    "Vazirmatn",
    "Tahoma",
    "Segoe UI",
    "IRANSans",
    "Noto Sans Arabic",
    "Arial",
]


def list_system_fonts() -> List[str]:
    try:
        if sys.platform == "win32":
            cmd = [
                "powershell",
                "-NoProfile",
                "-Command",
                "Add-Type -AssemblyName System.Drawing; "
                "(New-Object System.Drawing.Text.InstalledFontCollection).Families.Name | Sort-Object -Unique",
            ]
            out = subprocess.check_output(cmd, text=True, timeout=6, stderr=subprocess.DEVNULL)
            fonts = [line.strip() for line in out.splitlines() if line.strip()]
            if fonts:
                return fonts
        else:
            out = subprocess.check_output(["fc-list", ":", "family"], text=True, timeout=6, stderr=subprocess.DEVNULL)
            seen = set()
            for line in out.splitlines():
                for part in line.split(","):
                    if part.strip():
                        seen.add(part.strip())
            if seen:
                return sorted(seen)
    except Exception:
        pass
    return list(FALLBACK_FONTS)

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
    font-family: {font_css};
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


def convert_file(src: Path, dst: Path, font_family: Optional[str] = None) -> None:
    text = src.read_text(encoding="utf-8")
    body = render_markdown(text)
    universal_stack = 'system-ui, -apple-system, "Segoe UI", Tahoma, Arial, sans-serif'
    if font_family:
        font_css = f'"{html.escape(font_family)}", {universal_stack}'
    else:
        font_css = universal_stack
    page = HTML_TEMPLATE.format(
        title=html.escape(src.name),
        font_css=font_css,
        body=body,
    )
    dst.write_text(page, encoding="utf-8")


def interactive_pick_font() -> str:
    fonts = list_system_fonts()
    current = load_default_font()
    print(f"Smart RTL - System Font Picker ({len(fonts)} installed, current: {current})")
    query = input("Filter keyword (blank = show popular Persian/UI fonts): ").strip()
    if query:
        matches = [f for f in fonts if query.lower() in f.lower()]
    else:
        popular_re = re.compile(
            r"^(Vazirmatn|IRANSans|IRANYekan|B Nazanin|B Mitra|B Yekan|B Roya|B Zar|B Koodak|Tahoma|Segoe UI|Dubai|Shabnam|Sahel|Dana|Noto Sans Arabic)",
            re.IGNORECASE,
        )
        matches = [f for f in fonts if popular_re.search(f)] or fonts[:30]

    if not matches:
        print(f"[WARN] No fonts matching '{query}'. Keeping '{current}'.")
        return current

    print("")
    for idx, fname in enumerate(matches[:50], start=1):
        mark = " *" if fname == current else ""
        print(f"  [{idx:>2}] {fname}{mark}")
    if len(matches) > 50:
        print(f"  ... ({len(matches) - 50} more; type a narrower filter next time)")

    sel = input("\nSelect font number (blank = keep current): ").strip()
    if sel.isdigit():
        i = int(sel) - 1
        if 0 <= i < min(50, len(matches)):
            chosen = matches[i]
            path = save_default_font(chosen)
            print(f"[OK] Saved default font: {chosen} ({path})")
            return chosen
    print(f"[INFO] Kept current font: {current}")
    return current


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        prog="smart-rtl",
        description="Convert mixed RTL/LTR Markdown or text files to BiDi-safe HTML.",
    )
    parser.add_argument("input", nargs="?", help="Input Markdown/text file.")
    parser.add_argument("-o", "--output", help="Output HTML file.")
    parser.add_argument("--font", default=None, help="System font family to use for prose/RTL text.")
    parser.add_argument("--set-font", default=None, help="Save a default system font for future Smart RTL runs.")
    parser.add_argument("--get-font", action="store_true", help="Print the currently saved default font.")
    parser.add_argument("--pick-font", action="store_true", help="Interactive numbered system font picker.")
    parser.add_argument("--list-fonts", action="store_true", help="List installed system fonts and exit.")
    args = parser.parse_args(argv)

    if args.list_fonts:
        for f in list_system_fonts():
            print(f)
        return 0

    if args.get_font:
        print(load_default_font())
        return 0

    if args.pick_font:
        interactive_pick_font()
        return 0

    if args.set_font:
        path = save_default_font(args.set_font.strip())
        print(f"[OK] Default Smart RTL font saved: {args.set_font.strip()} ({path})")
        return 0

    default_font = args.font or load_default_font()

    if not args.input:
        print("Smart RTL - Bidirectional Markdown to HTML Converter")
        raw = input("Enter input .md/.txt file path: ").strip().strip('"')
        if not raw:
            return 0
        src = Path(raw)
        dst = src.with_suffix(".rtl.html")
        font_choice = input(f"Font family (blank = {default_font}): ").strip() or default_font
    else:
        src = Path(args.input)
        dst = Path(args.output) if args.output else src.with_suffix(".rtl.html")
        font_choice = default_font

    if not src.is_file():
        print(f"[ERROR] File not found: {src}", file=sys.stderr)
        return 1

    convert_file(src, dst, font_family=font_choice)
    print(f"[OK] Saved BiDi-safe HTML (font: {font_choice}) to: {dst}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
