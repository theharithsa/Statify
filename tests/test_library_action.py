"""Run both library bot guards and their verdict check against local fixtures."""
import os
from pathlib import Path
import re
import tempfile
from textwrap import dedent
import unittest
from unittest.mock import patch

import test_good_things_action as runner


WORKFLOW = (Path(__file__).resolve().parents[1] / '.github/workflows/library.yml').read_text(encoding='utf-8')
SCRIPTS = [dedent(body) for body in re.findall(r'^        run: \|\n((?:          .*\n)+)', WORKFLOW, re.M)]


class LibraryWorkflowTests(unittest.TestCase):
    def test_private_identity_only_and_separate_jobs(self):
        self.assertEqual(len(SCRIPTS), 2)
        self.assertEqual(WORKFLOW.count('uses:'), 1)
        self.assertEqual(re.findall(r'[\w-]+: write', WORKFLOW), ['id-token: write'])
        self.assertLess(WORKFLOW.index('run: |'), WORKFLOW.index('uses:'))
        for prefix in ('thoughts-', 'wisdom-'):
            self.assertIn('statify-bot/' + prefix, WORKFLOW)
            self.assertIn('statify-bot/' + prefix, runner.WORKFLOW)
        for value in ('pull_request_target', 'secrets.', 'checkout', 'collector', 'continue-on-error'):
            self.assertNotIn(value, WORKFLOW.lower())
        self.assertIn('vars.LIBRARY_INVOKER', WORKFLOW)
        self.assertIn('create_credentials_file: false', WORKFLOW)
        self.assertIn('export_environment_variables: false', WORKFLOW)

    @unittest.skipUnless(os.name == 'posix' and runner.BASH and runner.JQ, 'requires a POSIX shell and jq')
    def test_only_matching_service_and_commit_can_pass(self):
        shell = runner.JudgeShellTests()
        for kind, drop in [('thoughts', 'life-123'), ('wisdom', 'wisdom-river-0123456789abcdef')]:
            url = f'https://judge{kind}-1234.us-central1.run.app'
            env = runner.BOT | {'GITHUB_HEAD_REF': f'statify-bot/{kind}-2027-01-04', 'URL': url}
            with tempfile.TemporaryDirectory() as folder:
                self.assertEqual(shell.run_script(SCRIPTS[0], env, folder).returncode, 0)
                for change in ({'GITHUB_ACTOR_ID': '5566'}, {'AUTHOR': '222'}, {'ORIGIN': 'bad/fork'},
                               {'URL': runner.URL}, {'URL': url + '.evil'}, {'GITHUB_HEAD_REF': 'statify-bot/other'}):
                    self.assertNotEqual(shell.run_script(SCRIPTS[0], env | change, folder).returncode, 0)
            with patch.object(runner, 'SCRIPTS', SCRIPTS), patch.object(runner, 'URL', url):
                self.assertEqual(shell.call(runner.PASS).returncode, 0)
                shell.deny(dict(runner.PASS, sha='ff' * 20))
                shell.deny(dict(runner.PASS, drop=[drop]))
                shell.deny(runner.PASS, status=302)
                shell.deny(dict(runner.PASS, verdict='revise', drop=[drop + '\n::injected']))
                result = shell.call(dict(runner.PASS, verdict='revise', drop=[drop]))
                self.assertEqual(result.returncode, 1)
                self.assertIn('DROP:' + runner.SHA + ':' + drop, result.stdout)
