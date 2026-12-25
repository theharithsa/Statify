"""Exercise the judge workflow's real guard and verdict scripts without credentials or a network."""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from textwrap import dedent
import unittest


ROOT = Path(__file__).resolve().parents[1]
WORKFLOW = (ROOT / '.github/workflows/good-things.yml').read_text(encoding='utf-8')
SCRIPTS = [dedent(body) for body in re.findall(r'^        run: \|\n((?:          .*\n)+)', WORKFLOW, re.M)]
BASH = shutil.which('bash')
JQ = shutil.which('jq')
SHA = 'ab' * 20
URL = 'https://judgegoodthings-1234.us-central1.run.app'
ID = 'gt-' + 'a1' * 12
PASS = {'pr': 123, 'sha': SHA, 'verdict': 'pass', 'drop': []}
BOT = {
    'EXPECTED': '1234', 'AUTHOR': '1234', 'GITHUB_ACTOR_ID': '1234',
    'GITHUB_REPOSITORY': 'theharithsa/statify', 'ORIGIN': 'theharithsa/statify',
    'GITHUB_HEAD_REF': 'statify-bot/good-things-2027-01-04', 'URL': URL,
}
# Restrict PATH to the isolated test directory. The only curl is this shell function.
MOCK = r"""
curl() {
    printf '%s\0' "$@" >> args
    printf '%s' "$BODY" > verdict.json
    printf '%s' "$STATUS"
    return "$TRANSPORT"
}
"""


class JudgeWorkflowTests(unittest.TestCase):
    def test_only_keyless_auth_between_guard_and_judge(self):
        self.assertIn('  pull_request:\n    branches: [main]', WORKFLOW)
        self.assertIn("startsWith(github.head_ref, 'statify-bot/')", WORKFLOW)
        self.assertIn('github.event.pull_request.user.id == vars.GOOD_THINGS_BOT_ID', WORKFLOW)
        self.assertEqual(len(SCRIPTS), 2)
        self.assertLess(WORKFLOW.index('run: |'), WORKFLOW.index('uses:'))
        self.assertLess(WORKFLOW.index('uses:'), WORKFLOW.rindex('run: |'))
        self.assertEqual(WORKFLOW.count('uses:'), 1)
        self.assertRegex(WORKFLOW, r'uses: google-github-actions/auth@[a-f0-9]{40}\n')
        self.assertEqual(re.findall(r'[\w-]+: write', WORKFLOW), ['id-token: write'])
        for value in ('permissions: {}', 'token_format: id_token', 'id_token_audience: ${{ env.URL }}',
                      'create_credentials_file: false', 'export_environment_variables: false',
                      'HEAD: ${{ github.event.pull_request.head.sha }}', 'PR: ${{ github.event.pull_request.number }}'):
            self.assertIn(value, WORKFLOW)
        for value in ('pull_request_target', 'secrets.', 'checkout', 'collector', 'continue-on-error'):
            self.assertNotIn(value, WORKFLOW.lower())


@unittest.skipUnless(os.name == 'posix' and BASH and JQ, 'requires a POSIX shell and jq')
class JudgeShellTests(unittest.TestCase):
    def run_script(self, script, env, folder):
        return subprocess.run([BASH, '--noprofile', '--norc', '-c', script], cwd=folder,
                              env={'PATH': folder, **env}, capture_output=True, encoding='utf-8', timeout=5)

    def test_guard_before_oidc(self):
        with tempfile.TemporaryDirectory() as folder:
            result = self.run_script(SCRIPTS[0], BOT, folder)
            self.assertEqual(result.returncode, 0, result.stderr)
            for override in ({'EXPECTED': ''}, {'EXPECTED': '0', 'AUTHOR': '0', 'GITHUB_ACTOR_ID': '0'},
                             {'AUTHOR': '12345'}, {'GITHUB_ACTOR_ID': '12345'}, {'ORIGIN': 'fork/statify'},
                             {'GITHUB_REPOSITORY': 'fork/statify', 'ORIGIN': 'fork/statify'},
                             {'GITHUB_HEAD_REF': 'statify-bot/other'}, {'URL': URL + '.invalid'},
                             {'URL': URL.replace('judge', 'collect')}, {'URL': URL.replace('https', 'http')}):
                with self.subTest(override=override):
                    self.assertNotEqual(self.run_script(SCRIPTS[0], BOT | override, folder).returncode, 0)

    def call(self, body, status=200, transport=0):
        env = {'PR': '123', 'HEAD': SHA, 'URL': URL, 'ID_TOKEN': 'test-identity',
               'BODY': body if isinstance(body, str) else json.dumps(body),
               'STATUS': str(status), 'TRANSPORT': str(transport)}
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / 'jq').symlink_to(JQ)
            (root / 'python3').symlink_to(sys.executable)
            result = self.run_script(MOCK + SCRIPTS[1], env, folder)
            args = (root / 'args').read_bytes().decode('utf-8').split('\0')[:-1]
            self.assertEqual(args.count(URL), 1)
            self.assertEqual(args[-1], URL)
            self.assertEqual(args.count('--data'), 1)
            self.assertEqual(json.loads(args[args.index('--data') + 1]), {'pr': 123, 'sha': SHA})
            self.assertIn('Authorization: Bearer test-identity', args)
            self.assertIn('--fail', args)
            self.assertLessEqual(int(args[args.index('--max-time') + 1]), 555)
            self.assertLessEqual(int(args[args.index('--max-filesize') + 1]), 4096)
            self.assertFalse(set(args).intersection({'--location', '-L', '--insecure', '-k'}))
            self.assertNotIn('test-identity', result.stdout + result.stderr)
            return result

    def deny(self, body, **options):
        result = self.call(body, **options)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(result.stdout, '')

    def test_invalid_request_never_calls_the_judge(self):
        valid = {'PR': '123', 'HEAD': SHA, 'URL': URL, 'ID_TOKEN': 'test-identity'}
        with tempfile.TemporaryDirectory() as folder:
            for change in ({'ID_TOKEN': ''}, {'PR': '1.2'}, {'PR': '0'}, {'HEAD': SHA + '\n'}, {'HEAD': ''}):
                with self.subTest(change=change):
                    result = self.run_script(MOCK + SCRIPTS[1], valid | change, folder)
                    self.assertEqual(result.returncode, 1, result.stderr)
                    self.assertFalse((Path(folder) / 'args').exists())

    def test_exact_pass_and_bounded_revise(self):
        result = self.call(PASS)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, '')
        for count in (1, 12):
            ids = [f'gt-{i:024x}' for i in range(count)]
            result = self.call(dict(PASS, verdict='revise', drop=ids))
            self.assertEqual(result.returncode, 1, result.stderr)
            self.assertEqual(result.stdout, f"::error title=Editorial verdict::DROP:{SHA}:{','.join(ids)}\n")

    def test_unavailable_or_redirected_judge_cannot_pass(self):
        for status in (201, 204, 302, 401, 500):
            with self.subTest(status=status):
                self.deny(PASS, status=status)
        for code in (22, 28, 63):
            with self.subTest(transport=code):
                self.deny(PASS, transport=code)

    def test_ambiguous_and_stale_verdicts(self):
        for body in ('', 'null', '[', '[]', '{}', json.dumps(PASS) * 2, json.dumps(PASS) + '\n{}',
                     '{"verdict":"deny",' + json.dumps(PASS)[1:], json.dumps(PASS).replace('123', '0123'),
                     json.dumps(PASS) + ' ' * 4096,
                     dict(PASS, pr=124), dict(PASS, pr='123'), dict(PASS, pr=123.0), dict(PASS, sha='ff' * 20),
                     dict(PASS, extra=True), dict(PASS, verdict='deny'), dict(PASS, verdict='revise'),
                     dict(PASS, drop=[ID]), dict(PASS, verdict='revise', drop=[ID], sha='00' * 20)):
            with self.subTest(body=body):
                self.deny(body)

    def test_invalid_ids_never_reach_an_annotation(self):
        for drop in (ID, [ID, ID], [None], [42], ['A' * 24], [ID[:-1]], [ID + '0'], [ID + '\n'],
                     [ID + ',bad'], [ID + '\n::warning::injected'], [f'gt-{i:024x}' for i in range(13)]):
            with self.subTest(drop=drop):
                self.deny(dict(PASS, verdict='revise', drop=drop))
