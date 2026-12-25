"""Validate the public One good thing file. Source review stays in the private backend."""
from datetime import date
import json
import re
import unicodedata

FILE = 'good-things.json'
MAX_BYTES = 64 * 1024
MAX_ITEMS = 7
MAX_CANDIDATES = 12
FIELDS = {'id', 'date', 'interest', 'title', 'text', 'quote', 'source', 'url'}
URL = re.compile(r'https://science\.nasa\.gov/earth/earth-observatory/[a-z0-9-]+/')
STATUS = 'Good things batch: '


def _object(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError(f'{FILE}: duplicate JSON key')
    return obj


def _plain(value):
    return (isinstance(value, str) and value and value.strip() == value
            and all(char.isprintable() and char not in '<>' for char in value))


def validate(raw, *, candidates=False):
    if len(raw) > MAX_BYTES:
        raise ValueError(f'{FILE}: file too large')
    data = json.loads(raw.decode('utf-8'), object_pairs_hook=_object)
    if (not isinstance(data, dict) or set(data) != {'enabled', 'items'}
            or not isinstance(data['enabled'], bool) or not isinstance(data['items'], list)):
        raise ValueError(f'{FILE}: expected a boolean enabled and an items list')
    items = data['items']
    limit = MAX_CANDIDATES if candidates else MAX_ITEMS
    if len(items) > limit:
        raise ValueError(f'{FILE}: expected at most {limit} items')
    seen = {field: set() for field in ('id', 'title', 'text', 'url')}
    previous = ''
    for index, item in enumerate(items, 1):
        label = f'{FILE} item {index}'
        if (not isinstance(item, dict) or set(item) != FIELDS
                or not all(_plain(value) for value in item.values())):
            raise ValueError(f'{label}: expected exactly eight plain text fields')
        if not re.fullmatch('[a-z0-9][a-z0-9-]{2,63}', item['id']):
            raise ValueError(f'{label}: invalid id')
        day = item['date']
        if not re.fullmatch('[0-9]{4}-[0-9]{2}-[0-9]{2}', day) or day <= previous:
            raise ValueError(f'{label}: use increasing YYYY-MM-DD dates')
        date.fromisoformat(day)
        previous = day
        if item['interest'] not in ('science', 'nature', 'people'):
            raise ValueError(f'{label}: unknown interest')
        if len(item['title']) > 90 or not 10 <= len(item['quote']) <= 350:
            raise ValueError(f'{label}: invalid title or supporting quote length')
        text = item['text']
        if (not 20 <= len(text) <= 420 or text[-1] not in '.!?'
                or len(re.findall(r'[.!?](?: |$)', text)) not in (2, 3)):
            raise ValueError(f'{label}: expected two or three sentences')
        if (item['source'] != 'NASA' or len(item['url']) > 512 or not URL.fullmatch(item['url'])
                or item['url'].endswith('/image-of-the-day/')):
            raise ValueError(f'{label}: unapproved source or link')
        for field, values in seen.items():
            key = ' '.join(unicodedata.normalize('NFKC', item[field]).casefold().split())
            if key in values:
                raise ValueError(f'{label}: duplicate {field}')
            values.add(key)
    return items


def read_batch(root, *, candidates=False):
    source = root / 'site' / FILE
    if source.is_symlink() or not source.is_file():
        raise ValueError(f'{FILE}: expected a regular file')
    with source.open('rb') as fh:
        raw = fh.read(MAX_BYTES + 1)
    items = validate(raw, candidates=candidates)
    status = f"{items[0]['date']} / {len(items)}" if items else 'empty'
    for name in ('SKILL.md', 'continuation.md'):
        path = root / 'skills/service-website' / name
        if path.is_symlink() or not path.is_file():
            raise ValueError(f'{name}: expected a regular file')
        lines = path.read_text(encoding='utf-8').splitlines()
        if [line for line in lines if line.strip().startswith(STATUS.rstrip())] != [STATUS + status]:
            raise ValueError(f'{name}: expected one line reading "{STATUS}{status}"')
    # Keep candidate batches larger than a week out of every deployable package.
    return raw if len(items) <= MAX_ITEMS else None
