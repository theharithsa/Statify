"""Validate public reading data, the batch receipts and stable identities across releases."""
from collections import Counter
from datetime import date
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlsplit

from good_things import _object

FILE = 'library.json'
MAX_BYTES = 1024 * 1024
STATUS = 'Library batch: '
ORIGINAL = '493030f062773f18ff312dd94d6cd335faae74692396f263ca4d2c538f9d2579'
# Firebase's reader keeps these fields fixed across versions, even after a cold start.
# The wisdom digest comes from independently verified passages, never the incoming file.
THOUGHT_HEADER = 'e21d543bacd744d1e8213fd62fcb502b6f14b30746c5b19eb27de261f9c6f3fd'
GENTLE = 'a52f4ec6a5fc9e94c021341b23952e2fb6380e4e76bcdb64216acbb9faa1d1dc'
MORNING_IDENTITIES = 'db1a570addc3e4fad0e09227c688e056c6f93b3cb07ed1a16470819eaa662c46'
MORNING_FIELDS = ('id', 'source', 'url', 'interest', 'date')
WISDOM_PINS = '55d7d54a96bc4e569890d494f77fd6b2ef56c63068200de877b6056ed91f36ea'
THOUGHT = {'id', 'text', 'category', 'slots', 'style', 'tone', 'reviewed', 'active'}
WISDOM = {'name', 'art', 'tradition', 'line', 'reference', 'translator', 'year',
          'sourceUrl', 'explanation', 'id'}
NEWS = {'title', 'text', 'source', 'url', 'interest', 'date', 'id'}
ART = {'river', 'door', 'moon', 'pool', 'lamp', 'star', 'tree', 'fire', 'web', 'lotus', 'dawn'}
WISDOM_HOSTS = {'en.wikisource.org', 'archive.org', 'sacred-texts.com', 'ebible.org',
                'avestaml.com', 'www.gutenberg.org'}
NEWS_HOSTS = {'science.nasa.gov', 'iucn.org', 'ich.unesco.org', 'birdwatchireland.ie',
              'www.cosmos.esa.int', 'www.unesco.org'}


def require(condition, message):
    if not condition:
        raise ValueError(f'{FILE}: {message}')


def digest(value):
    encoded = json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    return hashlib.sha256(encoded.encode('utf-8')).hexdigest()


def text(value):
    return (isinstance(value, str) and value and value == value.strip()
            and all(c == '\n' or c.isprintable() and c not in '<>' for c in value))


def field(value, limit):
    # Android's String.length() counts UTF-16 code units, including both surrogate halves.
    return text(value) and len(value.encode('utf-16-le')) <= limit * 2


def reflection(value):
    return (field(value, 5000) and len(value) <= 2500 and value.count('?') == 1 and value.endswith('?')
            and len(value.split()) <= 200 and '\n\n' in value and '\n\n\n' not in value)


def link(value, hosts):
    url = urlsplit(value)
    return (url.scheme == 'https' and url.netloc in hosts and url.path.startswith('/')
            and not url.query and not any(c.isspace() for c in value) and '\\' not in value)


def rows(items, fields, kind):
    require(isinstance(items, list) and items, f'empty {kind}')
    seen = set()
    for item in items:
        require(isinstance(item, dict) and set(item) == fields, f'{kind} fields')
        item_id = item['id']
        require(isinstance(item_id, str) and re.fullmatch('[a-z][a-z0-9-]{2,63}', item_id)
                and item_id not in seen, f'invalid or repeated {kind} ID')
        seen.add(item_id)
        yield item


def validate(raw, *, historical=False):
    require(len(raw) <= MAX_BYTES, 'exceeds 1 MiB')
    packet = json.loads(raw.decode('utf-8'), object_pairs_hook=_object)
    require(isinstance(packet, dict) and set(packet) == {
        'version', 'thoughts', 'reflections', 'wisdom', 'mornings', 'hidden'}, 'fields')
    version = packet['version']
    require(type(version) is int and 0 < version <= 2147483647, 'invalid version')
    lib = packet['thoughts']
    require(isinstance(lib, dict) and set(lib) == {
        'version', 'language', 'slots', 'categories', 'showUnreviewed', 'thoughts'}
        and lib['language'] == 'en' and lib['showUnreviewed'] is False
        and type(lib['version']) is int and lib['version'] == 1
        and lib['slots'] == ['midnight', 'morning', 'noon', 'evening']
        and isinstance(lib['categories'], dict), 'thought metadata')
    require(digest({k: v for k, v in lib.items() if k != 'thoughts'}) == THOUGHT_HEADER,
            'thought metadata differs from the reader')
    require(isinstance(lib['thoughts'], list) and len(lib['thoughts']) <= 2048, 'thought count')
    possible, thoughts, texts = set(), {}, set()
    for item in rows(lib['thoughts'], THOUGHT, 'thought'):
        cat, slots = item['category'], item['slots']
        require(text(cat) and cat in lib['categories']
                and re.fullmatch(re.escape(cat) + '-[0-9]{3,6}', item['id'])
                and field(item['text'], 320) and len(item['text']) <= 120
                and 'http' not in item['text'].lower() and '\n' not in item['text']
                and item['reviewed'] is True
                and type(item['active']) is bool and isinstance(slots, list) and slots
                and all(type(s) is int and 0 <= s <= 3 for s in slots)
                and len(set(slots)) == len(slots)
                and (not item['active'] or set(slots) & {1, 3})
                and item['style'] in ('reflective', 'practical', 'motivational', 'gentle')
                and item['tone'] in ('ordinary', 'gentle')
                and (cat == 'gentle') == (item['tone'] == 'gentle') == (item['style'] == 'gentle'),
                'invalid thought')
        key = " ".join(item['text'].lower().replace("’", "'").split())
        require(key not in texts, 'duplicate thought')
        texts.add(key)
        thoughts[item['id']] = item
        possible.add('thought:' + item['id'])
    require(digest([t for t in thoughts.values() if t['category'] == 'gentle']) == GENTLE,
            'Gentle entries must match the reader. Use hidden to withdraw one.')
    require(isinstance(packet['reflections'], dict), 'invalid reflections')
    for key, entry in packet['reflections'].items():
        require(key in thoughts and isinstance(entry, dict) and set(entry) == {
            'thought', 'reflection', 'reviewed'} and entry['reviewed'] is True
            and reflection(entry['reflection']) and entry['thought'] == thoughts[key]['text'],
            'reflection must match its reviewed thought')
        possible.add('reflection:' + key)
    require(isinstance(packet['wisdom'], list) and len(packet['wisdom']) <= 108, 'wisdom count')
    traditions = Counter()
    seeds = {}
    for item in rows(packet['wisdom'], WISDOM, 'wisdom'):
        require(all(field(item[k], 4000) for k in WISDOM - {'year'})
                and len(item['line']) <= 1200 and len(item['reference']) <= 450
                and len(item['explanation']) <= 2500
                and type(item['year']) is int and 0 < item['year'] <= 2026
                and item['art'] in ART and link(item['sourceUrl'], WISDOM_HOSTS)
                and re.fullmatch('wisdom-' + item['art'] + '(?:-[a-f0-9]{16})?', item['id']),
                'invalid wisdom')
        metadata = [item[k] for k in ('name', 'translator', 'year', 'tradition', 'sourceUrl')]
        if item['id'] == 'wisdom-' + item['art']:
            seeds[item['art']] = metadata
        require(seeds.get(item['art']) == metadata, 'wisdom edition does not match the approved source')
        traditions[item['tradition']] += 1
        require(traditions[item['tradition']] <= 12, 'too many readings from one tradition')
        possible.add('wisdom:' + item['id'])
    require(set(seeds) == ART, 'missing original wisdom entries')
    # Old files may use earlier pins. Only the publication candidate needs today's pins.
    if not historical:
        pins = {w['id']: {k: w[k] for k in ('name', 'year', 'sourceUrl', 'line')}
                for w in packet['wisdom']}
        require(digest(pins) == WISDOM_PINS, 'verify and deploy the independent wisdom pins first')
    days = set()
    for item in rows(packet['mornings'], NEWS, 'morning'):
        require(all(text(item[k]) for k in NEWS) and link(item['url'], NEWS_HOSTS)
                and item['interest'] in ('science', 'nature', 'people')
                and len(item['title']) <= 90 and 20 <= len(item['text']) <= 420
                and '\n' not in item['title'] + item['text']
                and date.fromisoformat(item['date']).isoformat() == item['date']
                and item['date'] not in days, 'invalid morning')
        days.add(item['date'])
        possible.add('news:' + item['id'])
    require(digest([[m[k] for k in MORNING_FIELDS] for m in packet['mornings']]) == MORNING_IDENTITIES,
            'keep the seven approved mornings and their identities')
    hidden = packet['hidden']
    require(isinstance(hidden, list) and all(text(key) and key in possible for key in hidden)
            and len(hidden) == len(set(hidden)), 'invalid withdrawal')
    for slot in (1, 3):
        require(sum(t['active'] and slot in t['slots'] and t['tone'] == 'ordinary'
                    for t in thoughts.values()) >= 60, 'retain 60 active ordinary thoughts per edition')
        require(any(t['active'] and slot in t['slots'] and t['tone'] == 'gentle'
                    and 'thought:' + t['id'] not in hidden for t in thoughts.values()),
                'retain a gentle fallback for both editions')
    require(raw == (json.dumps(packet, ensure_ascii=False, indent=2) + '\n').encode('utf-8'),
            'use two-space UTF-8 JSON and one final newline')
    return packet


def check_update(old, new):
    if old == new:
        return
    require(new['version'] > old['version'], 'increase the version for every change')
    for key, value in old['thoughts'].items():
        if key != 'thoughts':
            require(new['thoughts'][key] == value, 'thought metadata changed')
    require(set(old['reflections']) <= set(new['reflections']), 'keep all reflection IDs')
    for before, after, stable in [
        (old['thoughts']['thoughts'], new['thoughts']['thoughts'], ('id', 'category', 'slots', 'tone', 'style')),
        (old['wisdom'], new['wisdom'], ('id', 'art', 'tradition', 'name', 'year', 'translator', 'sourceUrl')),
        (old['mornings'], new['mornings'], MORNING_FIELDS),
    ]:
        require(len(after) >= len(before), 'never remove rows, withdraw by ID')
        for first, second in zip(before, after):
            require(all(first[k] == second[k] for k in stable), 'reordered or reused ID')
            if first.get('active') is False:
                require(first == second, 'keep retired entries intact')


def status(packet):
    return f"{STATUS}{packet['version']} / {len(packet['thoughts']['thoughts'])} / {len(packet['wisdom'])}"


def read(root):
    source = root / 'site' / FILE
    require(source.is_file() and not source.is_symlink(), 'expected a regular file')
    with source.open('rb') as fh:
        raw = fh.read(MAX_BYTES + 1)
    packet = validate(raw)
    if packet['version'] == 1:
        require(hashlib.sha256(raw).hexdigest() == ORIGINAL, 'initial reviewed library changed')
    for name in ('SKILL.md', 'continuation.md'):
        path = root / 'skills/service-website' / name
        require(path.is_file() and not path.is_symlink(), 'expected a regular skill file')
        lines = path.read_text(encoding='utf-8').splitlines()
        require([line for line in lines if line.strip().startswith(STATUS.rstrip())] == [status(packet)],
                f'{name}: expected one line reading "{status(packet)}"')
    return raw


def verify_base(root, base):
    require(re.fullmatch('[a-f0-9]{40}', base), 'missing base commit')
    candidate = read(root)
    target = 'site/' + FILE
    if not subprocess.check_output(['git', 'ls-tree', base, '--', target], cwd=root):
        require(hashlib.sha256(candidate).hexdigest() == ORIGINAL, 'initial reviewed library changed')
        return
    previous = subprocess.check_output(['git', 'show', f'{base}:{target}'], cwd=root)
    before, after = validate(previous, historical=True), validate(candidate)
    if previous != candidate:
        require(after['version'] > before['version'], 'increase the version for every file change')
    check_update(before, after)


if __name__ == '__main__':
    verify_base(Path(__file__).resolve().parents[1], sys.argv[1])
    print('Reading history, reviewed IDs, content version and skill receipts passed.')
