"""Offline contract and HTTPS read-back tests for One good thing."""
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))

from build_public_docs import build
import good_things as batch
import verify_hosting as smoke


def sample(day=1, **changes):
    return {
        'id': f'fixture-{day}', 'date': f'2027-03-{day:02}', 'interest': 'nature',
        'title': f'Test card {day}', 'text': f'This is fixture {day}. It is only a test.',
        'quote': f'This is a supporting sentence for fixture {day}.', 'source': 'NASA',
        'url': f'https://science.nasa.gov/earth/earth-observatory/test-{day}/',
        **changes,
    }


def packet(count, enabled=False):
    return {'enabled': enabled, 'items': [sample(i + 1) for i in range(count)]}


def encode(data):
    return (json.dumps(data, indent=2) + '\n').encode()


class GoodThingsTests(unittest.TestCase):
    def test_types_duplicate_keys_and_file_limit(self):
        for raw in (b'', b'\xff', b'{}', b'[]', b'{"enabled":false,"enabled":true,"items":[]}',
                    encode({'enabled': 0, 'items': []}), encode({'enabled': True, 'items': {}}),
                    encode(dict(packet(0), extra=None)), encode({'enabled': True, 'items': [None]}),
                    encode(packet(1)).replace(b'"id":', b'"id":"old", "id":'),
                    encode(packet(0)) + b' ' * batch.MAX_BYTES):
            with self.subTest(raw=raw[:40]), self.assertRaises(ValueError):
                batch.validate(raw)

    def test_closed_fields_dates_and_lengths(self):
        for values in ({'source': 'Other'}, {'extra': 'field'}, {'id': 'ab'}, {'id': 'AB-CD'},
                       {'id': 'a' * 65}, {'id': '-abc'}, {'date': '2027-02-29'}, {'date': '20270403'},
                       {'interest': 'politics'}, {'text': 'One sentence by itself.'}, {'text': 'Two. Short.'},
                       {'text': 'One. Two. Three. Four.'}, {'text': 'x' * 412 + '. Another.'},
                       {'title': ' '}, {'title': 'a' * 91}, {'title': 'Bad\u202e'}, {'title': '<b>Test</b>'},
                       {'title': 3}, {'quote': 'Too short'}, {'quote': 'a' * 351}, {'quote': 'Two\nlines'}):
            with self.subTest(values=values), self.assertRaises(ValueError):
                batch.validate(encode({'enabled': False, 'items': [sample(**values)]}))
        for field in sample():
            item = sample()
            del item[field]
            with self.subTest(field=field), self.assertRaises(ValueError):
                batch.validate(encode({'enabled': True, 'items': [item]}))
        for interest in ('science', 'nature', 'people'):
            item = sample(interest=interest, title='t' * 90, text='First sentence. Second? Third!')
            self.assertEqual(batch.validate(encode({'enabled': True, 'items': [item]})), [item])

    def test_exact_source_and_url(self):
        url = sample()['url']
        for link in (url.replace('https:', 'http:'), url.replace('gov/', 'gov.evil/'),
                     url.replace('gov/', 'gov:443/'), url.replace('science', 'user@science'),
                     url.replace('science', 'scıence'), url.replace('earth/', 'space/'),
                     url.replace('earth-observatory/', ''), url.replace('test-1/', 'one/two/'),
                     url.replace('test-1/', 'image-of-the-day/'), url.replace('test-1/', '../'), url.replace('test-1', '%74est'),
                     url.replace('test-1', 'a' * 513), url.rstrip('/'), url + '?tracking', url + '#part'):
            with self.subTest(link=link), self.assertRaises(ValueError):
                batch.validate(encode({'enabled': True, 'items': [sample(url=link)]}))

    def test_repeats_and_reversed_dates_fail_even_on_a_pr(self):
        for field in ('date', 'id', 'title', 'text', 'url'):
            data = packet(2)
            data['items'][1][field] = data['items'][0][field]
            with self.subTest(field=field), self.assertRaises(ValueError):
                batch.validate(encode(data), candidates=True)
        data = packet(2)
        data['items'].reverse()
        with self.assertRaises(ValueError):
            batch.validate(encode(data))

    def fixture(self, count, enabled=False):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        root = Path(scratch.name)
        shutil.copytree(ROOT / 'site', root / 'site')
        (root / 'docs').mkdir()
        shutil.copyfile(ROOT / 'docs/public-guides.json', root / 'docs/public-guides.json')
        skill = root / 'skills/service-website'
        skill.mkdir(parents=True)
        library = next(line for line in (ROOT / 'skills/service-website/SKILL.md').read_text(
            encoding='utf-8').splitlines() if line.startswith('Library batch: '))
        status = f'2027-03-01 / {count}' if count else 'empty'
        for name in ('SKILL.md', 'continuation.md'):
            (skill / name).write_text(batch.STATUS + status + '\n' + library + '\n', encoding='utf-8')
        (root / 'site' / batch.FILE).write_bytes(encode(packet(count, enabled)))
        return root

    def test_both_machine_lines_must_be_exact_and_unique(self):
        root = self.fixture(7)
        for name in ('SKILL.md', 'continuation.md'):
            path = root / 'skills/service-website' / name
            valid = path.read_text(encoding='utf-8')
            for change in ('', valid * 2, valid.replace('/ 7', '/ 6'), valid.replace('03-01', '03-02')):
                path.write_text(change, encoding='utf-8')
                with self.subTest(name=name, change=change), self.assertRaisesRegex(ValueError, name):
                    batch.read_batch(root)
            path.write_text(valid, encoding='utf-8')

    def test_pr_only_provisional_limit_never_packaged(self):
        root = self.fixture(12)
        with patch.dict('os.environ', GITHUB_EVENT_NAME='pull_request'):
            build(root, root / 'pr', hosting=True)
            self.assertFalse((root / 'pr' / batch.FILE).exists())
        for event in ('push', 'workflow_dispatch', ''):
            with patch.dict('os.environ', GITHUB_EVENT_NAME=event), self.assertRaisesRegex(ValueError, 'at most 7'):
                build(root, root / 'publish', hosting=True)
        with self.assertRaisesRegex(ValueError, 'at most 12'):
            batch.validate(encode(packet(13)), candidates=True)

    def test_publish_bytes_and_emergency_switch_only_on_firebase(self):
        for count, enabled in ((0, False), (7, True), (7, False)):
            root = self.fixture(count, enabled)
            (root / 'site/private.json').write_bytes(b'{}')
            with patch.dict('os.environ', GITHUB_EVENT_NAME='push'):
                build(root, root / 'live', hosting=True)
                build(root, root / 'legacy')
            self.assertCountEqual(list((root / 'live').rglob('*.json')),
                                  [root / 'live' / batch.FILE, root / 'live/library.json'])
            self.assertEqual((root / 'live' / batch.FILE).read_bytes(), encode(packet(count, enabled)))
            self.assertFalse(list((root / 'legacy').rglob('*.json')))
            for slug in ('product', 'privacy'):
                html = (root / f'live/docs/{slug}.html').read_text(encoding='utf-8')
                self.assertIn('id="one-good-thing"', html)
                if slug == 'product':
                    self.assertIn('One good thing', html)
                    self.assertIn('a story and its source', html)
                    self.assertIn('href="privacy.html#one-good-thing"', html)
                else:
                    self.assertIn('Android 0.5.0', html)
                    self.assertIn('AI', html)

    def test_hosting_and_live_response_headers(self):
        path = '/' + batch.FILE
        rules = json.loads((ROOT / 'firebase.json').read_text(encoding='utf-8'))['hosting']['headers']
        headers = {h['key']: h['value'] for row in rules if row['source'] == path for h in row['headers']}
        self.assertEqual(headers, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'})
        with patch.object(smoke.http.client, 'HTTPSConnection') as connect:
            response = connect.return_value.getresponse.return_value
            response.status = 200
            response.read.return_value = encode(packet(0))
            response.getheader.side_effect = headers.get
            self.assertEqual(smoke.request('example.invalid', path), (200, encode(packet(0))))
            for bad in ({}, {'Content-Type': 'text/html', 'Cache-Control': 'no-store'},
                        {'Content-Type': 'application/json', 'Cache-Control': 'no-cache'}):
                response.getheader.side_effect = bad.get
                with self.assertRaises(ValueError):
                    smoke.request('example.invalid', path)

    def test_live_readback_rejects_redirects_stale_or_reformatted_batches(self):
        revision = 'a' * 40
        marker = f'name="source-revision" content="{revision}"'.encode()
        root = self.fixture(7)
        expected = encode(packet(7))
        for status, body in ((302, expected), (404, b''), (200, encode(packet(7, True))), (200, expected.strip())):
            def request(host, path):
                if path == '/' + batch.FILE:
                    return status, body
                return (404 if path.startswith('/api/') else 200), marker

            with patch.object(smoke, 'ROOT', root), patch.object(smoke, 'request', side_effect=request):
                with self.subTest(status=status), self.assertRaisesRegex(ValueError, batch.FILE):
                    smoke.verify_pages('example.invalid', revision)
