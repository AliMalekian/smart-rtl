# Smart RTL (Codex / Agent Instructions)

To convert mixed RTL/LTR Markdown files to BiDi-safe HTML with a system font:
- List fonts: `python smart_rtl.py --list-fonts`
- Convert: `python smart_rtl.py input.md -o output.html --font "Tahoma"`
- Tests: `python -m unittest discover -v && node test_extension.js`
