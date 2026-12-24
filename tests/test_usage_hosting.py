from pathlib import Path
import json
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))

from build_public_docs import build


class UsageTests(unittest.TestCase):
    def test_switch_and_boundary(self):
        for hosting in (True, False):
            with tempfile.TemporaryDirectory() as temp:
                out = Path(temp)
                build(ROOT, out, hosting=hosting)
                self.assertEqual((out / 'measure.html').is_file(), hosting)
                self.assertEqual((out / 'measure.js').is_file(), hosting)
                for path in out.rglob('*.html'):
                    if path.name == 'measure.html':
                        continue
                    page = path.read_text(encoding='utf-8')
                    self.assertEqual(page.count('id="usage"'), 1, path)
                    self.assertEqual(page.count('usage.js'), 1, path)
                    self.assertEqual(page.count('aria-describedby="usage-note"'), 1, path)
                    self.assertEqual(page.count('id="usage-note" role="status"'), 1, path)
                    self.assertNotIn('googletagmanager.com', page)
                    self.assertNotIn('dynatrace', page.casefold())

    def test_only_frame_can_load_external_scripts(self):
        config = json.loads((ROOT / 'firebase.json').read_text(encoding='utf-8'))
        rules = {r['source']: h['value'] for r in config['hosting']['headers']
                 for h in r['headers'] if h['key'] == 'Content-Security-Policy'}
        self.assertEqual(set(rules), {'**', '/measure.html'})
        self.assertIn("default-src 'self'", rules['**'])
        self.assertNotIn('script-src', rules['**'])
        self.assertIn("frame-ancestors 'none'", rules['**'])
        self.assertIn('frame-ancestors https://statify.today;', rules['/measure.html'])
        self.assertNotIn('unsafe-inline', rules['/measure.html'])
