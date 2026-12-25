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


def reader_cases(seed):
    """Return the same proposed public edits for CI and the local reader comparison."""
    def candidate():
        doc = deepcopy(seed)
        doc['version'] += 1
        return doc

    def lines(doc):
        return doc['thoughts']['thoughts']

    def ordinary(doc):
        return [t for t in lines(doc) if t['active'] and t['tone'] == 'ordinary']

    def revise(doc, row, value):
        row['text'] = value
        # Isolate thought validation from the exact-match check on its companion.
        if row['id'] in doc['reflections']:
            doc['reflections'][row['id']]['thought'] = value

    for field, value in (('text', 'Changed for this test.'), ('active', False), ('id', 'gentle-999999')):
        doc = candidate()
        row = next(t for t in lines(doc) if t['category'] == 'gentle')
        if field == 'id':
            lines(doc).append({**row, 'id': value, 'text': 'An extra line for this test.'})
        else:
            row[field] = value
        yield f'Gentle {field}', doc, False

    doc = candidate()
    doc['mornings'].append({**doc['mornings'][0], 'id': 'test-eighth', 'date': '2028-01-01'})
    yield 'eighth morning', doc, False
    doc = candidate()
    story = doc['mornings'][0]
    story['interest'] = 'science' if story['interest'] != 'science' else 'nature'
    yield 'changed morning interest', doc, False

    for label, value, expected in [('121', 'x' * 121, False), ('120', '🌤' * 120, True),
                                   ('link', 'See HTTPS here.', False), ('newline', 'One.\nTwo.', False)]:
        doc = candidate()
        revise(doc, ordinary(doc)[0], value)
        yield f'thought {label}', doc, expected
    doc = candidate()
    a, b = ordinary(doc)[:2]
    revise(doc, a, "What's here?")
    revise(doc, b, "WHAT’S  HERE?")
    yield 'normalized duplicate', doc, False

    doc = candidate()
    for i in range(len(lines(doc)), 2049):
        lines(doc).append({**lines(doc)[0], 'id': f'life-{i+10000}', 'text': f'Test line {i}.'})
    yield '2049 thoughts', doc, False
    for slot in (1, 3):
        doc = candidate()
        eligible = [t for t in lines(doc) if t['tone'] == 'ordinary' and slot in t['slots'] and t['active']]
        for item in eligible[59:]:
            item['active'] = False
        yield f'59 ordinary in slot {slot}', doc, False
    for n in (2500, 2501):
        doc = candidate()
        doc['reflections']['life-004']['reflection'] = 'x' * (n-4) + '\n\ny?'
        yield f'reflection {n}', doc, n == 2500
    for name, size in [('line', 1200), ('reference', 450), ('explanation', 2500)]:
        doc = candidate()
        doc['wisdom'][0][name] = 'x' * (size+1)
        yield f'wisdom {name}', doc, False

    doc = candidate()
    doc['mornings'][0]['title'] = 'A corrected title'
    yield 'morning correction', doc, True
    doc = candidate()
    doc['wisdom'][0]['explanation'] = 'A corrected explanation.'
    yield 'explanation correction', doc, True
    doc = candidate()
    doc['hidden'] = ['wisdom:wisdom-river', 'thought:life-001', 'reflection:life-004', 'news:jan27-roman']
    yield 'withdrawals', doc, True
    doc = candidate()
    new = {**ordinary(doc)[0], 'id': 'life-999989', 'text': 'A new line for a new companion.'}
    lines(doc).append(new)
    doc['reflections'][new['id']] = {'thought': new['text'], 'reflection': 'One paragraph.\n\nA question?',
                                     'reviewed': True}
    yield 'new reviewed reflection', doc, True


def accepts(before, candidate):
    try:
        library.check_update(before, library.validate(encode(candidate)))
        return True
    except ValueError:
        return False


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
        self.assertIn('git rev-parse HEAD^1', workflow)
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

    def test_reader_compatibility(self):
        for name, proposed, expected in reader_cases(self.packet):
            with self.subTest(name=name):
                self.assertEqual(accepts(self.packet, proposed), expected)

    def test_verse_changes_require_independent_pins(self):
        doc = deepcopy(self.packet)
        doc['version'] += 1
        doc['wisdom'][0]['line'] += '.'
        with self.assertRaisesRegex(ValueError, 'pins'):
            library.validate(encode(doc))
        # An older parent may have a different independent pin set.
        library.validate(encode(doc), historical=True)

    def test_revalidation_contract(self):
        path = '/library.json'
        headers = json.loads((ROOT / 'firebase.json').read_text(encoding='utf-8'))['hosting']['headers']
        expected = {h['key']: h['value'] for row in headers if row['source'] == path for h in row['headers']}
        self.assertEqual(expected, {'Content-Type': 'application/json; charset=utf-8',
                                    'Cache-Control': 'no-cache, must-revalidate',
                                    'X-Statify-Backup': 'restore-verified-v4'})
        self.assertEqual([row['source'] for row in headers for h in row['headers']
                          if h['key'].lower() == 'x-statify-backup'], [path])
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
