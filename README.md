<div align="center">
  <img src="assets/logo.png" alt="Smart RTL Logo" width="128" height="128" />
  <h1>Smart RTL</h1>
  <p><strong>Automatic Bidirectional (RTL/LTR) Plugin &amp; Converter for Persian, Arabic, Hebrew &amp; Urdu</strong></p>

  <p>
    <img src="https://img.shields.io/badge/VS%20Code%20%7C%20Cursor%20%7C%20Antigravity-Extension-06B6D4?style=flat-square" alt="VS Code Extension" />
    <img src="https://img.shields.io/badge/Python-3.8%2B-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.8+" />
    <img src="https://github.com/AliMalekian/smart-rtl/actions/workflows/ci.yml/badge.svg" alt="CI Status" />
    <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## Why Smart RTL?

Mixing **Persian, Arabic, Hebrew, or Urdu** with English technical terms and code blocks breaks reading order in Markdown previews and AI chat panes.

**Smart RTL** solves this cleanly in two ways:
1. **Editor Extension** (VS Code / Cursor / Antigravity compatible) — injects BiDi CSS into Markdown previews and adds the **`Smart RTL: Open Bidirectional Preview`** command.
2. **Standalone Python CLI (`smart_rtl.py`)** — converts any `.md`/`.txt` file into a clean, dark-themed, BiDi-safe `.html` page while forcing code blocks & inline code strictly `dir="ltr"`.

---

## Quick Start

### Use the CLI Converter
```bash
python smart_rtl.py README.md -o preview.html
```

### Use as Editor Extension
Load the folder as a local extension in VS Code / Cursor / Antigravity, then open Command Palette and run:
```text
Smart RTL: Open Bidirectional Preview
```

---

## License

Released under the [MIT License](LICENSE).
