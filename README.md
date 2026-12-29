<div align="center">
  <img src="assets/logo.png" alt="Smart RTL Logo" width="128" height="128" />
  <h1>Smart RTL</h1>
  <p><strong>Bidirectional (RTL/LTR) Plugin &amp; Converter for Persian, Arabic, Hebrew &amp; Urdu — Keeping Code Blocks Strictly LTR</strong></p>

  <p>
    <img src="https://img.shields.io/badge/VS%20Code%20Extension-v1.1.0-06B6D4?style=flat-square" alt="VS Code Extension" />
    <img src="https://img.shields.io/badge/Antigravity%20%7C%20Claude%20%7C%20Codex-Skill%20Ready-8B5CF6?style=flat-square" alt="Agent Ready" />
    <img src="https://img.shields.io/badge/Python-3.8%2B-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.8+" />
    <img src="https://github.com/AliMalekian/smart-rtl/actions/workflows/ci.yml/badge.svg" alt="CI Status" />
    <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## Why Smart RTL?

Mixing **Persian, Arabic, Hebrew, or Urdu** with English technical terms and code blocks breaks reading order in Markdown previews and HTML exports.

**Smart RTL** automatically applies `dir="rtl"` to RTL paragraphs while keeping every code block, inline code span, and English paragraph strictly `dir="ltr"`.

## Key Features
- **Automatic RTL/LTR detection** per heading, bullet, and paragraph
- **Strict LTR code isolation** for fenced code blocks and inline ``code``
- **Portable font stack by default** (`system-ui, -apple-system, "Segoe UI", Tahoma, Arial, sans-serif`) so generated HTML never breaks on machines missing custom fonts
- **Optional system font picker** (`--list-fonts`, `--pick-font`, `--font "<name>"`)
- **VS Code Extension** with Status Bar button, Editor Title Bar buttons, and live Preview toolbar (RTL ON/OFF, font & size selectors)

## Usage by Platform

### Standalone CLI (Windows / Linux / macOS)
``bash
# Convert Markdown to portable BiDi-safe HTML (no hardcoded local font)
python smart_rtl.py README.md -o preview.html

# Optional: inspect or pick an installed system font
python smart_rtl.py --list-fonts
python smart_rtl.py --pick-font
python smart_rtl.py README.md -o preview.html --font "Tahoma"
``

### Antigravity Plugin
Copy this folder to `~/.gemini/config/plugins/smart-rtl/` (contains `plugin.json` and `skills/smart-rtl/SKILL.md`).

### Claude Code Plugin
Contains `.claude-plugin/plugin.json` and `skills/smart-rtl/SKILL.md`.

### Codex
Contains `AGENTS.md` and `skills/smart-rtl/SKILL.md`.

### VS Code / Cursor Extension
Copy to `~/.vscode/extensions/alimalekian.smart-rtl-1.1.0` and reload the window to get:
- Status Bar button: `RTL: ON`
- Editor Title Bar buttons on Markdown/text files
- Live Preview toolbar with RTL toggle, font selector, and font size selector

> **Note:** Third-party plugins cannot inject CSS or change the font/direction of the native built-in chat panel inside Antigravity, Claude, or Codex desktop apps. Smart RTL applies cleanly to Markdown/HTML previews and editor webviews.

## Testing
``bash
python -m unittest discover -v
node test_extension.js
``

## License
Released under the [MIT License](LICENSE).

---

## Complete Zero-Dependency Toolkit

### AI Agent & Developer Tools
| Tool | Purpose |
| :--- | :--- |
| **[Smart RTL](https://github.com/AliMalekian/smart-rtl)** | BiDi RTL/LTR Markdown converter & VS Code extension keeping code blocks strictly LTR |
| **[AgentGuard](https://github.com/AliMalekian/agentguard-cli)** | Command safety shield & `PreToolUse` JSON hook for AI coding agents |
| **[TokenTrim](https://github.com/AliMalekian/tokentrim-cli)** | Log compressor, context packer & token-savings estimator |
| **[PromptSync](https://github.com/AliMalekian/promptsync-cli)** | Sync one `PROMPT_RULES.md` across CLAUDE.md, AGENTS.md, .cursorrules, Copilot & Antigravity |
| **[MCP-Doctor](https://github.com/AliMalekian/mcp-doctor)** | MCP JSON config health checker across Claude, Cursor, VS Code & Antigravity |

### Windows & Linux System Tools
| Tool | Purpose |
| :--- | :--- |
| **[NetFix](https://github.com/AliMalekian/netfix-tool)** | Network repair, proxy/DNS reset, captive portal helper & live speed monitor |
| **[PortGuard](https://github.com/AliMalekian/portguard-tool)** | Port inspector, conflict detector, dev-port dashboard & process manager |
| **[DiskRescue](https://github.com/AliMalekian/diskrescue-tool)** | Storage analyzer, large-file finder & safe temp/dev cache cleaner |
| **[PCInspect](https://github.com/AliMalekian/pcinspect-tool)** | Used PC hardware health checker, battery report & CPU/RAM/Disk benchmark |
| **[SpeedTune](https://github.com/AliMalekian/speedtune-tool)** | Low-resource performance tuner, Hibernate/Sleep & startup app manager |
