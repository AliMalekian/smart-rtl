"use strict";

const assert = require("assert");
const {
  detectDirection,
  listSystemFonts,
  renderMarkdownToSmartHtml,
  buildWebviewHtml,
} = require("./extension.js");

assert.strictEqual(detectDirection("Hello world"), "ltr");
assert.strictEqual(detectDirection("سلام دنیا"), "rtl");
assert.strictEqual(detectDirection("این دستور `git status` است"), "rtl");
assert.strictEqual(detectDirection("Run `npm test` now"), "ltr");

const md = "# سلام\nاین یک متن با `npm install` است.\n```js\nconst x = 1;\n```\nEnglish line.";
const html = renderMarkdownToSmartHtml(md, true);
assert.ok(html.includes('<h1 dir="rtl">'), "RTL heading expected");
assert.ok(html.includes('<code dir="ltr">npm install</code>'), "Inline code must be LTR");
assert.ok(html.includes('<pre dir="ltr"><code class="language-js">const x = 1;</code></pre>'), "Code block must be LTR");
assert.ok(html.includes('<p dir="ltr">English line.</p>'), "English paragraph must be LTR");

const htmlOff = renderMarkdownToSmartHtml("# سلام", false);
assert.ok(htmlOff.includes('<h1 dir="ltr">'), "Disabled RTL should force LTR");

const fonts = listSystemFonts();
assert.ok(Array.isArray(fonts) && fonts.length > 0, "System fonts list should be non-empty");

const webHtml = buildWebviewHtml(md, { fonts: fonts.slice(0, 5), fontFamily: fonts[0], fontSize: 16, enabled: true });
assert.ok(webHtml.includes('id="toggleBtn"'), "Toolbar RTL toggle button expected");
assert.ok(webHtml.includes('id="fontSelect"'), "Font selector dropdown expected");
assert.ok(webHtml.includes('id="sizeSelect"'), "Font size selector expected");

console.log(`Smart RTL v1.1.0 Node.js tests: PASSED (detected ${fonts.length} system fonts)`);
