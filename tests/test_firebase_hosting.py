import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))

from build_public_docs import build
import verify_hosting as smoke


class FirebaseHostingTests(unittest.TestCase):
    def test_animation_and_migration_are_scoped_to_the_correct_origin(self):
        with tempfile.TemporaryDirectory() as temp, patch.dict('os.environ', STATIFY_FORWARD_PAGES='true'):
            for mode in (True, False):
                root = Path(temp) / str(mode)
                build(ROOT, root, hosting=mode, publish_for='theharithsa/statify')
                home = (root / 'index.html').read_text(encoding='utf-8')
                self.assertIn('src="./flight.js"', home)
                self.assertTrue((root / 'flight.js').is_file())
                for item in ('id="flight"', 'href="#preview"', 'id="switcher"', 'id="motion"',
                             'aria-label="Preview the 6 am edition"', 'aria-label="Preview the 6 pm edition"'):
                    self.assertIn(item, home)
                self.assertIn('rel="canonical" href="https://statify.today/"', home)
                self.assertNotIn('name="statify-forward"', (root / '404.html').read_text(encoding='utf-8'))
                for path in (root / 'docs').glob('*.html'):
                    guide = path.read_text(encoding='utf-8')
                    self.assertIn('rel="canonical" href="https://statify.today/docs/' + path.name + '"', guide)
                    self.assertEqual('name="statify-forward"' in guide, not mode)
                    self.assertNotIn('flight.js', guide)

    def test_only_mobile_callables_rewrite_to_their_services(self):
        config = json.loads((ROOT / 'firebase.json').read_text(encoding='utf-8'))
        self.assertEqual(set(config), {'hosting'})
        hosting = config['hosting']
        self.assertEqual(hosting['site'], 'statify-meet')
        self.assertEqual(hosting['public'], 'dist/public-docs')
        self.assertEqual(hosting['rewrites'][0],
                         {'source': '/motion-studio', 'destination': '/motion-studio.html'})
        self.assertEqual(hosting['rewrites'][1:], [
            {'source': '/api/' + name, 'run': {'serviceId': name.lower(), 'region': 'us-central1'}}
            for name in smoke.CALLABLES
        ])
        self.assertCountEqual(smoke.CALLABLES, [
            'searchCities', 'reportEdition', 'pauseHistory', 'getProfile', 'registerDevice',
            'unregisterDevice', 'updatePreferences', 'currentEdition', 'setTrainingConsent',
            'deleteAccount', 'requestTestNotification', 'pausePresence',
            'readArticle', 'recordEvent',  # Required for older installations.
        ])
        self.assertIn({'key': 'Cache-Control', 'value': 'private, no-store'},
                      next(row['headers'] for row in hosting['headers'] if row['source'] == '/api/**'))
        self.assertTrue({'prepareEditions', 'deliverEdition', 'processLearning'}.isdisjoint(smoke.CALLABLES))
        self.assertCountEqual(hosting['redirects'], [
            {'source': path, 'destination': '/docs/product.html', 'type': 302}
            for path in ('/docs', '/docs/')
        ] + [{'source': '/motion-studio/', 'destination': '/motion-studio', 'type': 302}])

    def test_studio_is_separate_and_uses_local_assets_on_both_mounts(self):
        with tempfile.TemporaryDirectory() as scratch, patch.dict(
                'os.environ', GITHUB_SHA='a' * 40, STATIFY_FORWARD_PAGES='true'):
            for hosting in (True, False):
                output = Path(scratch) / str(hosting)
                build(ROOT, output, hosting=hosting)
                home = (output / 'index.html').read_text(encoding='utf-8')
                path = 'motion-studio.html' if hosting else 'motion-studio/index.html'
                link = './motion-studio' if hosting else './motion-studio/index.html'
                studio = (output / path).read_text(encoding='utf-8')
                self.assertIn('href="' + link + '"', home)
                self.assertNotIn('data-effect=', home)
                self.assertNotIn('motion-studio.js', home)
                self.assertEqual('name="statify-forward"' in studio, not hosting)
                self.assertIn('name="source-revision" content="' + 'a' * 40 + '"', studio)
                self.assertIn('href="https://statify.today/motion-studio"', studio)
                for asset in ('flight.js', 'letter-release.js', 'motion-studio.js', 'motion-studio.css'):
                    self.assertIn(('./' if hosting else '../') + asset, studio)
                    self.assertTrue((output / asset).is_file())
                for term in ('{{root}}', 'claude:search', 'The brief to give Vero',
                             'Copy the brief', 'fonts.googleapis.com', 'contenteditable'):
                    self.assertNotIn(term, studio)
                for name in ('motion-studio.js', 'letter-release.js'):
                    script = (output / name).read_text(encoding='utf-8')
                    for term in ('fetch(', 'XMLHttpRequest', 'sendBeacon', 'localStorage',
                                 'sessionStorage', 'indexedDB', 'innerHTML', 'clipboard'):
                        self.assertNotIn(term, script)
                self.assertIn('autocomplete="off"', studio)
                self.assertIn('spellcheck="false"', studio)
                self.assertNotIn('<form', studio)

    def test_missing_studio_blocks_verification(self):
        revision = 'a' * 40
        marker = f'name="source-revision" content="{revision}"'.encode()

        def deployed(host, path):
            return (404 if path == '/motion-studio' or path.startswith('/api/') else 200), marker

        with patch.object(smoke, 'request', side_effect=deployed):
            with self.assertRaisesRegex(ValueError, '/motion-studio'):
                smoke.verify_pages('example.invalid', revision)

    def test_root_package_does_not_shadow_api_or_expose_private_inputs(self):
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp) / 'site'
            build(ROOT, output, hosting=True, publish_for='theharithsa/statify')
            self.assertFalse((output / 'api').exists())
            self.assertTrue((output / 'docs/product.html').is_file())
            recovery = (output / '404.html').read_text(encoding='utf-8')
            self.assertIn('href="/docs/product.html"', recovery)
            self.assertNotIn('href="/statify/', recovery)
            source = (ROOT / 'site/good-things.json').read_bytes()
            expected = [output / 'good-things.json'] if len(json.loads(source)['items']) <= 7 else []
            self.assertCountEqual(list(output.rglob('*.json')), [*expected, output / 'library.json'])
            if expected:
                self.assertEqual(expected[0].read_bytes(), source)
            for pattern in ('*.md', '.*', '*.key', '*.pem'):
                self.assertFalse(list(output.rglob(pattern)), pattern)

    def test_readback_rejects_a_stale_page_or_successful_unknown_path(self):
        revision = 'b' * 40
        marker = f'name="source-revision" content="{revision}"'.encode()
        with patch.object(smoke, 'request', return_value=(200, marker)):
            with self.assertRaisesRegex(ValueError, '/api/unknown-'):
                smoke.verify_pages('example.invalid', revision)
            with self.assertRaises(ValueError):
                smoke.verify_pages('example.invalid', 'a' * 40)

    def test_denial_check_rejects_redirects_and_generic_errors(self):
        for status, body in [(200, b'{}'), (302, b''), (401, b'{}'), (500, b'')]:
            with patch.object(smoke, 'request', return_value=(status, body)), self.assertRaises(ValueError):
                smoke.verify_denials('example.invalid', ['getProfile'])
        with patch.object(smoke, 'request', return_value=(401, b'{"error":{"status":"UNAUTHENTICATED"}}')):
            smoke.verify_denials('example.invalid', ['getProfile'])

    def test_presence_must_reject_unknown_clients_without_reading_or_joining(self):
        rejection = (401, b'{"error":{"status":"UNAUTHENTICATED"}}')
        with patch.object(smoke, 'request', return_value=rejection) as probe:
            smoke.verify_denials('example.invalid', smoke.CALLABLES)
            probe.assert_any_call('example.invalid', '/api/pausePresence', post=True)
            self.assertEqual(probe.call_count, 14)

        def missing_presence(host, path, *, post=False):
            return (404, b'') if path == '/api/pausePresence' else rejection

        with patch.object(smoke, 'request', side_effect=missing_presence):
            with self.assertRaisesRegex(ValueError, 'pausePresence'):
                smoke.verify_denials('example.invalid', smoke.CALLABLES)

    def test_a_stale_nested_guide_blocks_the_release_check(self):
        revision = 'a' * 40
        marker = f'name="source-revision" content="{revision}"'.encode()

        def deployed(host, path):
            if path == '/docs/learning.html':
                return 200, b'old release'
            return (404 if path.startswith('/api/unknown-') else 200), marker

        with patch.object(smoke, 'request', side_effect=deployed):
            with self.assertRaisesRegex(ValueError, '/docs/learning.html'):
                smoke.verify_pages('example.invalid', revision)
