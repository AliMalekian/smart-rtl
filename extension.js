"use strict";

const { execFileSync } = require("child_process");

const RTL_CHAR_RE = /[\u0590-\u08FF\uFB1D-\uFDFD\uFE70-\uFEFC]/;
const LTR_CHAR_RE = /[A-Za-z]/;

const FALLBACK_FONTS = [
  "Vazirmatn",
  "Tahoma",
  "Segoe UI",
  "IRANSans",
  "Noto Sans Arabic",
  "Arial",
  "Calibri",
];

function detectDirection(text) {
  if (!text) return "ltr";
  const rtlIdx = text.search(RTL_CHAR_RE);
  if (rtlIdx === -1) return "ltr";
  const ltrIdx = text.search(LTR_CHAR_RE);
  if (ltrIdx === -1) return "rtl";
  return rtlIdx < ltrIdx ? "rtl" : "ltr";
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function listSystemFonts() {
  try {
    if (process.platform === "win32") {
      const psCmd =
        "Add-Type -AssemblyName System.Drawing; " +
        "(New-Object System.Drawing.Text.InstalledFontCollection).Families.Name | " +
        "Sort-Object -Unique";
      const out = execFileSync("powershell", ["-NoProfile", "-Command", psCmd], {
        encoding: "utf8",
        timeout: 6000,
      });
      const fonts = out
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (fonts.length > 0) return fonts;
    } else {
      const out = execFileSync("fc-list", [":", "family"], {
        encoding: "utf8",
        timeout: 6000,
      });
      const set = new Set();
      for (const line of out.split(/\r?\n/)) {
        for (const part of line.split(",")) {
          const name = part.trim();
          if (name) set.add(name);
        }
      }
      const fonts = Array.from(set).sort((a, b) => a.localeCompare(b));
      if (fonts.length > 0) return fonts;
    }
  } catch (_) {
    // Fallback cleanly if font listing command is unavailable
  }
  return FALLBACK_FONTS.slice();
}

function renderInlineCode(escapedLine) {
  return escapedLine.replace(/`([^`]+)`/g, '<code dir="ltr">$1</code>');
}

function renderMarkdownToSmartHtml(markdown, rtlEnabled = true) {
  const lines = String(markdown).replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inCode = false;
  let codeLang = "";
  let codeBuf = [];

  for (const line of lines) {
    const fence = line.match(/^```(.*)$/);
    if (fence) {
      if (!inCode) {
        inCode = true;
        codeLang = fence[1].trim();
        codeBuf = [];
      } else {
        const cls = codeLang ? ` class="language-${escapeHtml(codeLang)}"` : "";
        out.push(`<pre dir="ltr"><code${cls}>${escapeHtml(codeBuf.join("\n"))}</code></pre>`);
        inCode = false;
        codeLang = "";
        codeBuf = [];
      }
      continue;
    }

    if (inCode) {
      codeBuf.push(line);
      continue;
    }

    if (line.trim() === "") {
      out.push("");
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const dir = rtlEnabled ? detectDirection(heading[2]) : "ltr";
      out.push(`<h${level} dir="${dir}">${renderInlineCode(escapeHtml(heading[2]))}</h${level}>`);
      continue;
    }

    const bullet = line.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      const dir = rtlEnabled ? detectDirection(bullet[1]) : "ltr";
      out.push(`<div class="li" dir="${dir}">&bull; ${renderInlineCode(escapeHtml(bullet[1]))}</div>`);
      continue;
    }

    const dir = rtlEnabled ? detectDirection(line) : "ltr";
    out.push(`<p dir="${dir}">${renderInlineCode(escapeHtml(line))}</p>`);
  }

  return out.join("\n");
}

function buildWebviewHtml(markdown, options = {}) {
  const fonts = Array.isArray(options.fonts) && options.fonts.length > 0 ? options.fonts : FALLBACK_FONTS;
  const selectedFont = options.fontFamily || "Tahoma";
  const fontSize = Number(options.fontSize) || 15;
  const rtlEnabled = options.enabled !== false;
  const body = renderMarkdownToSmartHtml(markdown, rtlEnabled);

  const fontOptions = fonts
    .map((f) => {
      const sel = f === selectedFont ? " selected" : "";
      return `<option value="${escapeHtml(f)}"${sel}>${escapeHtml(f)}</option>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  :root {
    --rtl-font: "${escapeHtml(selectedFont)}", Tahoma, "Segoe UI", system-ui, sans-serif;
    --rtl-size: ${fontSize}px;
  }
  * { box-sizing: border-box; }
  body {
    font-family: var(--rtl-font);
    font-size: var(--rtl-size);
    margin: 0;
    padding: 0;
    line-height: 1.8;
    background: var(--vscode-editor-background, #0f172a);
    color: var(--vscode-editor-foreground, #e2e8f0);
  }
  .toolbar {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    padding: 10px 18px;
    background: var(--vscode-titleBar-activeBackground, #1e293b);
    border-bottom: 1px solid rgba(148,163,184,0.25);
    direction: ltr;
  }
  .toolbar label { font-size: 12px; opacity: 0.85; }
  .toolbar select, .toolbar button {
    font-family: system-ui, sans-serif;
    font-size: 12px;
    padding: 5px 10px;
    border-radius: 6px;
    border: 1px solid rgba(148,163,184,0.35);
    background: #0f172a;
    color: #e2e8f0;
    cursor: pointer;
  }
  .toolbar button.active {
    background: #0284c7;
    border-color: #38bdf8;
    color: #ffffff;
  }
  .content { padding: 20px 28px; max-width: 900px; margin: 0 auto; }
  p, .li, h1, h2, h3, h4, h5, h6 {
    unicode-bidi: plaintext;
    text-align: start;
  }
  pre {
    background: #1e293b;
    color: #e2e8f0;
    padding: 14px;
    border-radius: 8px;
    overflow-x: auto;
    direction: ltr !important;
    text-align: left !important;
  }
  code {
    direction: ltr !important;
    unicode-bidi: isolate !important;
    background: rgba(148,163,184,0.2);
    padding: 2px 5px;
    border-radius: 4px;
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.9em;
  }
  pre code { background: transparent; padding: 0; }
</style>
</head>
<body>
  <div class="toolbar">
    <button id="toggleBtn" class="${rtlEnabled ? "active" : ""}">RTL: ${rtlEnabled ? "ON" : "OFF"}</button>
    <label for="fontSelect">Font:</label>
    <select id="fontSelect">${fontOptions}</select>
    <label for="sizeSelect">Size:</label>
    <select id="sizeSelect">
      ${[13, 14, 15, 16, 18, 20, 22].map((sz) => `<option value="${sz}"${sz === fontSize ? " selected" : ""}>${sz}px</option>`).join("")}
    </select>
  </div>
  <div class="content" id="content">${body}</div>
  <script>
    const vscode = typeof acquireVsCodeApi === "function" ? acquireVsCodeApi() : null;
    const fontSelect = document.getElementById("fontSelect");
    const sizeSelect = document.getElementById("sizeSelect");
    const toggleBtn = document.getElementById("toggleBtn");
    let rtlOn = ${rtlEnabled ? "true" : "false"};

    fontSelect.addEventListener("change", () => {
      document.documentElement.style.setProperty("--rtl-font", '"' + fontSelect.value + '", Tahoma, system-ui, sans-serif');
      if (vscode) vscode.postMessage({ type: "setFont", value: fontSelect.value });
    });
    sizeSelect.addEventListener("change", () => {
      document.documentElement.style.setProperty("--rtl-size", sizeSelect.value + "px");
      if (vscode) vscode.postMessage({ type: "setFontSize", value: Number(sizeSelect.value) });
    });
    toggleBtn.addEventListener("click", () => {
      rtlOn = !rtlOn;
      toggleBtn.textContent = "RTL: " + (rtlOn ? "ON" : "OFF");
      toggleBtn.classList.toggle("active", rtlOn);
      if (vscode) vscode.postMessage({ type: "toggleRtl", value: rtlOn });
    });
  </script>
</body>
</html>`;
}

function activate(context) {
  const vscode = require("vscode");
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  const cfg = () => vscode.workspace.getConfiguration("smartRtl");

  function refreshStatusBar() {
    const enabled = cfg().get("enabled", true);
    const font = cfg().get("fontFamily", "Tahoma");
    statusBar.text = `$(globe) RTL: ${enabled ? "ON" : "OFF"} · ${font}`;
    statusBar.tooltip = "Smart RTL: Click to open BiDi preview (change font via Smart RTL: Select System Font)";
    statusBar.command = "smartRtl.openPreview";
    statusBar.show();
  }

  let activePanel = null;
  let cachedFonts = null;

  function getFonts() {
    if (!cachedFonts) cachedFonts = listSystemFonts();
    return cachedFonts;
  }

  function updatePanelHtml(editor) {
    if (!activePanel || !editor) return;
    activePanel.webview.html = buildWebviewHtml(editor.document.getText(), {
      fonts: getFonts(),
      fontFamily: cfg().get("fontFamily", "Tahoma"),
      fontSize: cfg().get("fontSize", 15),
      enabled: cfg().get("enabled", true),
    });
  }

  const openCmd = vscode.commands.registerCommand("smartRtl.openPreview", () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage("Smart RTL: Open a Markdown or text file first.");
      return;
    }
    if (!activePanel) {
      activePanel = vscode.window.createWebviewPanel(
        "smartRtlPreview",
        "Smart RTL Preview",
        vscode.ViewColumn.Beside,
        { enableScripts: true }
      );
      activePanel.onDidDispose(() => { activePanel = null; });
      activePanel.webview.onDidReceiveMessage(async (msg) => {
        if (msg.type === "setFont") {
          await cfg().update("fontFamily", msg.value, vscode.ConfigurationTarget.Global);
          refreshStatusBar();
        } else if (msg.type === "setFontSize") {
          await cfg().update("fontSize", msg.value, vscode.ConfigurationTarget.Global);
        } else if (msg.type === "toggleRtl") {
          await cfg().update("enabled", msg.value, vscode.ConfigurationTarget.Global);
          refreshStatusBar();
          updatePanelHtml(vscode.window.activeTextEditor);
        }
      });
    } else {
      activePanel.reveal(vscode.ViewColumn.Beside);
    }
    updatePanelHtml(editor);
  });

  const fontCmd = vscode.commands.registerCommand("smartRtl.selectFont", async () => {
    const fonts = getFonts();
    const current = cfg().get("fontFamily", "Tahoma");
    const picked = await vscode.window.showQuickPick(fonts, {
      placeHolder: `Select system font for Smart RTL (current: ${current})`,
      matchOnDescription: true,
    });
    if (picked) {
      await cfg().update("fontFamily", picked, vscode.ConfigurationTarget.Global);
      refreshStatusBar();
      updatePanelHtml(vscode.window.activeTextEditor);
      vscode.window.showInformationMessage(`Smart RTL font set to: ${picked}`);
    }
  });

  const toggleCmd = vscode.commands.registerCommand("smartRtl.toggleEnabled", async () => {
    const next = !cfg().get("enabled", true);
    await cfg().update("enabled", next, vscode.ConfigurationTarget.Global);
    refreshStatusBar();
    updatePanelHtml(vscode.window.activeTextEditor);
    vscode.window.showInformationMessage(`Smart RTL is now ${next ? "ON" : "OFF"}`);
  });

  const docChange = vscode.workspace.onDidChangeTextDocument((e) => {
    if (activePanel && vscode.window.activeTextEditor && e.document === vscode.window.activeTextEditor.document) {
      updatePanelHtml(vscode.window.activeTextEditor);
    }
  });

  refreshStatusBar();
  context.subscriptions.push(statusBar, openCmd, fontCmd, toggleCmd, docChange);
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
  detectDirection,
  listSystemFonts,
  renderMarkdownToSmartHtml,
  buildWebviewHtml,
};
