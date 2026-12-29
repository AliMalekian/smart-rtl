---
name: smart-rtl
description: Convert mixed RTL/LTR Markdown (Persian, Arabic, Hebrew, Urdu) to BiDi-safe HTML with system font picker while keeping code blocks strictly LTR.
---

# Smart RTL

Use this skill when the user wants to render, preview, or convert mixed RTL/LTR text (Persian, Arabic, Hebrew, Urdu + English + code blocks) so RTL paragraphs align right-to-left while code blocks and inline code stay strictly left-to-right.

## Commands

- List installed system fonts:
  ``bash
  python e:/smart-rtl/smart_rtl.py --list-fonts
  ``
- Convert a Markdown/text file to BiDi-safe HTML using a chosen system font:
  ``bash
  python e:/smart-rtl/smart_rtl.py "<input.md>" -o "<output.html>" --font "Vazirmatn"
  ``
- VS Code / Cursor extension lives at `e:/smart-rtl` (Status Bar button, Editor Title Bar buttons, live font & size toolbar inside Preview).
