import unittest
import smart_rtl


class TestSmartRtl(unittest.TestCase):
    def test_direction_detection(self):
        self.assertEqual(smart_rtl.detect_direction("Hello world"), "ltr")
        self.assertEqual(smart_rtl.detect_direction("سلام دنیا"), "rtl")
        self.assertEqual(smart_rtl.detect_direction("این دستور `git status` است"), "rtl")
        self.assertEqual(smart_rtl.detect_direction("English first سلام"), "ltr")

    def test_render_keeps_code_ltr(self):
        md = "# سلام\nمتن با `npm test` است\n```python\nprint(1)\n```\nEnglish."
        out = smart_rtl.render_markdown(md)
        self.assertIn('<h1 dir="rtl">', out)
        self.assertIn('<code dir="ltr">npm test</code>', out)
        self.assertIn('<pre dir="ltr"><code class="language-python">print(1)</code></pre>', out)
        self.assertIn('<p dir="ltr">English.</p>', out)


if __name__ == "__main__":
    unittest.main()
