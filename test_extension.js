"use strict";

const assert = require("assert");
const { detectDirection, renderMarkdownToSmartHtml } = require("./extension.js");

assert.strictEqual(detectDirection("Hello world"), "ltr");
assert.strictEqual(detectDirection("سلام دنیا"), "rtl");
assert.strictEqual(detectDirection("این دستور `git status` است"), "rtl");
assert.strictEqual(detectDirection("Run `npm test` now"), "ltr");

const md = "# سلام\nاین یک متن با `npm install` است.\n```js\nconst x = 1;\n```\nEnglish line.";
const html = renderMarkdownToSmartHtml(md);
assert.ok(html.includes('<h1 dir="rtl">'), "RTL heading expected");
assert.ok(html.includes('<code dir="ltr">npm install</code>'), "Inline code must be LTR");
assert.ok(html.includes('<pre dir="ltr"><code class="language-js">const x = 1;</code></pre>'), "Code block must be LTR");
assert.ok(html.includes('<p dir="ltr">English line.</p>'), "English paragraph must be LTR");

console.log("Smart RTL Node.js tests: PASSED");
