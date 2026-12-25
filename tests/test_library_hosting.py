"""Tests for the byte-level reading contract, release history and HTTP revalidation."""
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from build_public_docs import build
import reading_library as library
import verify_hosting as smoke


def encode(packet):
    return (json.dumps(packet, indent=2, ensure_ascii=False) + '\n').encode('utf-8')


class PublicLibraryTests(unittest.TestCase):
    def setUp(self):
        self.raw = library.read(ROOT)
        self.packet = library.validate(self.raw)

    def test_initial_seed_and_notification_files(self):
        if self.packet['version'] == 1:
            self.assertEqual(hashlib.sha256(self.raw).hexdigest(), library.ORIGINAL)
            self.assertEqual(library.status(self.packet), 'Library batch: 1 / 171 / 11')
        for hosting in (False, True):
            with tempfile.TemporaryDirectory() as scratch:
                path = Path(scratch) / library.FILE
                build(ROOT, Path(scratch), hosting=hosting)
                self.assertEqual(path.exists(), hosting)
                if hosting:
                    self.assertEqual(path.read_bytes(), self.raw)

    def test_untrusted_or_noncanonical_inputs_never_enter_the_package(self):
        for malformed in [self.raw[:-1], self.raw.replace(b'\n', b'\r\n'), b'\xff',
                          b' ' * (library.MAX_BYTES + 1), b'[]', b'{"id":0,"id":1}']:
            with self.assertRaises(ValueError):
                library.validate(malformed)
        for key, value in [('version', True), ('hidden', ['news:made-up']),
                           ('hidden', ['thought:life-001'] * 2), ('secret', 'unknown')]:
            with self.assertRaises(ValueError):
                library.validate(encode({**self.packet, key: value}))
        for kind, field, value in [('thoughts', 'reviewed', False), ('thoughts', 'slots', [True]),
                                   ('thoughts', 'id', 'wrong-001'), ('thoughts', 'extra', 'tracking'),
                                   ('thoughts', 'text', '🌤' * 161), ('wisdom', 'line', 'a' * 4001),
                                   ('mornings', 'title', 'x' * 91), ('mornings', 'text', 'short'),
                                   ('wisdom', 'sourceUrl', 'https://archive.org.invalid/x'),
                                   ('wisdom', 'explanation', '<script>'), ('mornings', 'date', '2027-02-29'),
                                   ('mornings', 'url', 'https://science.nasa.gov/x?reader=1')]:
            candidate = deepcopy(self.packet)
            group = candidate['thoughts']['thoughts'] if kind == 'thoughts' else candidate[kind]
            group[0][field] = value
            with self.subTest(kind=kind, field=field), self.assertRaises(ValueError):
                library.validate(encode(candidate))
        candidate = deepcopy(self.packet)
        candidate['reflections']['life-004']['reviewed'] = False
        with self.assertRaises(ValueError):
            library.validate(encode(candidate))

    def test_reflection_structure_matches_android_reader(self):
        entry = self.packet['reflections']['life-004']
        for value in ('One paragraph?', 'Two.\n\n\nThree?', 'One.\n\nTwo.', 'One?\n\nTwo?',
                      'x ' * 200 + 'x\n\nwhy?', '🌤' * 2500 + '\n\nWhy?'):
            entry['reflection'] = value
            with self.assertRaises(ValueError):
                library.validate(encode(self.packet))
        entry['reflection'] = 'A short paragraph.\n\nOne question?'
        library.validate(encode(self.packet))

    def test_corrections_and_withdrawals_require_a_higher_version(self):
        old = self.packet
        library.check_update(old, deepcopy(old))
        new = {**old, 'hidden': ['thought:life-001', 'reflection:life-004',
                                  'wisdom:wisdom-river', 'news:jan27-roman']}
        if old['hidden'] == new['hidden']:
            new['hidden'] = []
        with self.assertRaises(ValueError):
            library.check_update(old, new)
        new['version'] += 1
        library.check_update(old, library.validate(encode(new)))
        for kind in ('mornings', 'wisdom', 'reflections'):
            with self.assertRaises(ValueError):
                library.check_update(old, {**new, kind: {} if kind == 'reflections' else []})
        modified = deepcopy(new)
        rows = modified['thoughts']['thoughts']
        rows[0], rows[1] = rows[1], rows[0]
        with self.assertRaises(ValueError):
            library.check_update(old, modified)
        modified = deepcopy(new)
        next(item for item in modified['thoughts']['thoughts'] if not item['active'])['active'] = True
        with self.assertRaises(ValueError):
            library.check_update(old, modified)

    def test_ci_checks_real_history_and_two_skill_receipts(self):
        workflow = (ROOT / '.github/workflows/firebase-hosting.yml').read_text(encoding='utf-8')
        self.assertIn('github.event.pull_request.base.sha || github.event.before', workflow)
        self.assertLess(workflow.index('scripts/reading_library.py'), workflow.index('upload-artifact'))
        with patch.object(library.subprocess, 'check_output', side_effect=[b'exists', self.raw]):
            library.verify_base(ROOT, 'c' * 40)
        with self.assertRaises(ValueError):
            library.verify_base(ROOT, '--invalid')
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            skill = root / 'skills/service-website'
            skill.mkdir(parents=True)
            (root / 'site').mkdir()
            (root / 'site/library.json').write_bytes(self.raw)
            for name in ['SKILL.md', 'continuation.md']:
                (skill / name).write_text(library.status(self.packet), encoding='utf-8')
            self.assertEqual(library.read(root), self.raw)
            for name in ['SKILL.md', 'continuation.md']:
                (skill / name).write_text(library.status(self.packet) + '\nLibrary batch: stale', encoding='utf-8')
                with self.assertRaisesRegex(ValueError, name):
                    library.read(root)
                (skill / name).write_text(library.status(self.packet), encoding='utf-8')

    def test_revalidation_contract(self):
        path = '/library.json'
        headers = json.loads((ROOT / 'firebase.json').read_text(encoding='utf-8'))['hosting']['headers']
        expected = {h['key']: h['value'] for row in headers if row['source'] == path for h in row['headers']}
        self.assertEqual(expected, {'Content-Type': 'application/json; charset=utf-8',
                                    'Cache-Control': 'no-cache, must-revalidate'})
        expected['ETag'] = '"fixture"'
        with patch.object(smoke.http.client, 'HTTPSConnection') as connect:
            response = connect.return_value.getresponse.return_value
            response.status, response.read.return_value = 200, self.raw
            response.getheader.side_effect = expected.get
            self.assertEqual(smoke.request('example.invalid', path), (200, self.raw))
            for header in expected:
                response.getheader.side_effect = {**expected, header: ''}.get
                with self.assertRaises(ValueError):
                    smoke.request('example.invalid', path)
