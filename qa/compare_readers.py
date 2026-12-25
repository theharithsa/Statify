"""Offline only. Run with the trusted functions directory from the deployed release."""
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tests'))
from test_library_hosting import accepts, encode, library, reader_cases


def compare(functions):
    seed = json.loads(library.read(ROOT))
    with (functions / 'wisdom-pins.json').open(encoding='utf-8') as file:
        if library.digest(json.load(file)) != library.WISDOM_PINS:
            raise ValueError('The deployed pin set does not match the website')
    cases = list(reader_cases(seed))
    candidates = [encode(doc).decode('utf-8') for _, doc, _ in cases]
    script = """
        const {parse} = require('./catalog');
        const [raw, candidates] = JSON.parse(require('node:fs').readFileSync(0, 'utf8'));
        const before = parse(raw);
        console.log(JSON.stringify(candidates.map(candidate => {
            try { parse(candidate); parse(candidate, before); return true; }
            catch { return false; }
        })));
    """
    result = subprocess.run(['node', '-e', script], cwd=functions, check=True,
                            input=json.dumps([encode(seed).decode('utf-8'), candidates]),
                            capture_output=True, encoding='utf-8')
    for (name, doc, expected), parsed in zip(cases, json.loads(result.stdout), strict=True):
        if parsed != expected or accepts(seed, doc) != expected:
            raise ValueError(f'Disagreement on {name}')
    print(f'Publisher and reader agree on {len(cases)} edits. Independent wisdom pins match.')


if __name__ == '__main__':
    compare(Path(sys.argv[1]).resolve(strict=True))
