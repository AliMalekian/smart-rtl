"use strict";

const RTL_CHAR_RE = /[\u0590-\u08FF\uFB1D-\uFDFD\uFE70-\uFEFC]/;
const LTR_CHAR_RE = /[A-Za-z]/;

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

function renderInlineCode(escapedLine) {
  return escapedLine.replace(/`([^`]+)`/g, '<code dir="ltr">$1</code>');
}

function renderMarkdownToSmartHtml(markdown) {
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
      const dir = detectDirection(heading[2]);
      out.push(`<h${level} dir="${dir}">${renderInlineCode(escapeHtml(heading[2]))}</h${level}>`);
      continue;
    }

    const bullet = line.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      const dir = detectDirection(bullet[1]);
      out.push(`<div class="li" dir="${dir}">&bull; ${renderInlineCode(escapeHtml(bullet[1]))}</div>`);
      continue;
    }

    const dir = detectDirection(line);
    out.push(`<p dir="${dir}">${renderInlineCode(escapeHtml(line))}</p>`);
  }

  return out.join("\n");
}

function activate(context) {
  const vscode = require("vscode");
  const disposable = vscode.commands.registerCommand("smartRtl.openPreview", () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage("Smart RTL: Open a Markdown or text file first.");
      return;
    }
    const panel = vscode.window.createWebviewPanel(
      "smartRtlPreview",
      "Smart RTL Preview",
      vscode.ViewColumn.Beside,
      { enableScripts: false }
    );
    const body = renderMarkdownToSmartHtml(editor.document.getText());
    panel.webview.html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  body { font-family: system-ui, -apple-system, Tahoma, sans-serif; padding: 20px 28px; line-height: 1.75; }
  p, .li, h1, h2, h3, h4, h5, h6 { unicode-bidi: plaintext; text-align: start; }
  pre { background: #1e293b; color: #e2e8f0; padding: 14px; border-radius: 8px; overflow-x: auto; direction: ltr; text-align: left; }
  code { direction: ltr; unicode-bidi: isolate; background: rgba(148,163,184,0.2); padding: 2px 5px; border-radius: 4px; font-family: Consolas, monospace; }
  pre code { background: transparent; padding: 0; }
</style>
</head>
<body>${body}</body>
</html>`;
  });
  context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
  detectDirection,
  renderMarkdownToSmartHtml,
};
