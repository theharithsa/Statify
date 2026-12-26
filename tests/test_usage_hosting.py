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
        for term in ('googletagmanager', 'google-analytics', 'gtag(', 'dataLayer'):
            for source in (rules['/measure.html'], *(path.read_text(encoding='utf-8')
                            for path in (ROOT / 'site').glob('*.js'))):
                self.assertNotIn(term, source)

    def test_usage_is_optional_and_detached_from_guides_and_writing(self):
        usage = (ROOT / 'site/usage.js').read_text(encoding='utf-8')
        receiver = (ROOT / 'site/measure.js').read_text(encoding='utf-8')
        self.assertIn('statify.usage.opt-in.v1', usage)
        self.assertIn("choice === 'on' ? '1' : 'auto'", usage)
        self.assertIn("localStorage.getItem('statify.usage') === 'off'", usage)
        self.assertIn('globalPrivacyControl', usage)
        self.assertIn('doNotTrack', usage)
        self.assertIn('!event.isTrusted', usage)
        self.assertIn("frame.referrerPolicy = 'no-referrer'", usage)
        self.assertIn('e.source !== parent', receiver)
        self.assertIn('e.source !== frame.contentWindow', usage)
        self.assertIn("new Set(['home', 'studio'])", receiver)
        for term in ('/docs/', 'textarea', 'innerHTML', 'document.referrer', 'location.search', 'location.hash'):
            self.assertNotIn(term, usage + receiver)
