import json
import os
import re
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))

from build_public_docs import build
from check_docs_impact import has_decision


class PublicDocsTests(unittest.TestCase):
    def scaffold(self, parent):
        root = parent / 'repo'
        shutil.copytree(ROOT / 'site', root / 'site')
        shutil.copytree(ROOT / 'skills/service-website', root / 'skills/service-website')
        (root / 'docs').mkdir()
        shutil.copyfile(ROOT / 'docs/public-guides.json', root / 'docs/public-guides.json')
        return root

    def test_build_publishes_only_curated_content_with_revision(self):
        with tempfile.TemporaryDirectory() as scratch:
            parent = Path(scratch)
            root = self.scaffold(parent)
            (root / 'site/internal.html').write_text('Private fixture', encoding='utf-8', newline='\n')
            (root / 'docs/private-runbook.md').write_text('Private fixture', encoding='utf-8', newline='\n')
            config = root / 'docs/public-guides.json'
            data = json.loads(config.read_text(encoding='utf-8'))
            data['guides']['settings']['intro'] = '<b>Example</b>'
            config.write_text(json.dumps(data), encoding='utf-8', newline='\n')
            output = parent / 'out'
            with patch.dict(os.environ, {'GITHUB_SHA': 'a' * 40}):
                build(root, output)
            self.assertEqual(
                {path.name for path in (output / 'docs').iterdir()},
                {'product.html', 'technical.html', 'learning.html', 'settings.html', 'sdlc.html', 'pipeline.html', 'privacy.html', 'terms.html', 'security.html'},
            )
            self.assertFalse((output / 'internal.html').exists())
            self.assertFalse((output / 'docs/private-runbook.md').exists())
            guide = (output / 'docs/settings.html').read_text(encoding='utf-8')
            self.assertIn('&lt;b&gt;Example&lt;/b&gt;', guide)
            self.assertIn('name="source-revision" content="' + 'a' * 40, guide)

    def test_preview_and_guides_are_distinct_and_complete(self):
        with tempfile.TemporaryDirectory() as scratch:
            output = Path(scratch) / 'site'
            build(ROOT, output, publish_for='theharithsa/statify')
            home = (output / 'index.html').read_text(encoding='utf-8')
            self.assertIn('data-orbit="history"', home)
            self.assertIn('id="today"', home)
            self.assertIn('docs/learning.html', home)
            for guide in (output / 'docs').glob('*.html'):
                self.assertNotIn('id="today"', guide.read_text(encoding='utf-8'))
            for asset in ('orbit.js', 'statify.js', 'media/Statify-white.svg',
                          'media/body.ttf', 'media/display.ttf', 'media/OFL-PlusJakartaSans.txt'):
                self.assertTrue((output / asset).is_file(), asset)
            learning = (output / 'docs/learning.html').read_text(encoding='utf-8')
            self.assertIn('id="control"', learning)
            self.assertIn('id="storage"', learning)
            self.assertIn('BigQuery', learning)

    def test_beta_offers_two_edition_samples_and_current_tour(self):
        with tempfile.TemporaryDirectory() as scratch:
            output = Path(scratch) / 'site'
            build(ROOT, output, publish_for='theharithsa/statify')
            home = (output / 'index.html').read_text(encoding='utf-8')
            script = (output / 'statify.js').read_text(encoding='utf-8')
            for label in ('Morning', 'Evening'):
                self.assertIn(f'aria-label="{label}"', home)
            for element in ('id="writing"', 'id="write"', 'id="release"', 'id="keep"',
                            'autocomplete="off"', 'spellcheck="false"', 'docs/product.html#talk'):
                self.assertIn(element, home)
            for term in ('id="reader"', 'class="story"', 'weather', '/api/', 'localStorage', 'fetch('):
                self.assertNotIn(term, home + script)
            self.assertIn('data-orbit="1"', home)
            self.assertIn('data-slot="3"', home)
            self.assertIn('Next edition at 6 pm', home)
            self.assertIn('statify-mobile-android/releases', home)
            self.assertNotRegex((home + script).lower(), r'\b(midnight|midday|noon|six hours)\b')
            self.assertFalse(any(output.rglob('thoughts.json')))
            guide = (output / 'docs/product.html').read_text(encoding='utf-8')
            for phrase in ('Your first edition', 'shared count', '6 am and 6 pm', 'Saved → Thoughts',
                           'Write a private note', 'Keep it', 'Let it go', 'tel:14416', 'https://findahelpline.com/', 'Statify on Android', 'Read the tour'):
                self.assertIn(phrase, guide)
            self.assertNotIn('Original design preview', guide)

    def test_signed_out_help_uses_app_tasks_and_shared_licensed_footer(self):
        license_text = (ROOT / 'LICENSE').read_text(encoding='utf-8')
        self.assertIn('MIT License', license_text)
        copyright_line = next(line for line in license_text.splitlines() if line.startswith('Copyright (c) '))
        credit = copyright_line.replace('Copyright (c) ', '© ')
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                for path in out.rglob('*.html'):
                    if path.name == 'measure.html':
                        continue
                    page = path.read_text(encoding='utf-8')
                    self.assertEqual(page.count('<footer'), 1, path)
                    footer = page.split('<footer', 1)[1]
                    self.assertEqual(footer.count(credit), 1, path)
                    self.assertIn('href="https://github.com/theharithsa/statify/blob/main/LICENSE"', footer)
                    self.assertIn('privacy.html#website-analytics', footer)
                    self.assertEqual(footer.count('id="usage"'), 1, path)
                    self.assertIn('href="#main"', footer)
                for name in ('product', 'settings', 'learning'):
                    page = (out / 'docs' / f'{name}.html').read_text(encoding='utf-8')
                    article = page.split('<article>', 1)[1].split('</article>', 1)[0]
                    self.assertNotRegex(re.sub('<[^>]+>', '', article), r'(?i)\b(builds?|\d+\.\d+\.\d+)\b')
                    nav = page.split('aria-label="Documentation">', 1)[1].split('</nav>', 1)[0]
                    self.assertEqual(nav.count('aria-current="page"'), 1)
                    self.assertNotIn('technical.html', nav)
                    self.assertNotIn('pipeline.html', nav)
                guide = (out / 'docs/product.html').read_text(encoding='utf-8')
                nav = guide.split('aria-label="In this guide">', 1)[1].split('</nav>', 1)[0]
                for target in ('testing', 'home', 'keep', 'saved', 'link-device', 'backup',
                               'widgets', 'city', 'talk', 'walkthrough'):
                    self.assertIn(f'href="#{target}"', nav)
                    self.assertEqual(guide.count(f'id="{target}"'), 1)

    def test_android_gallery_and_tour_ship_in_both_packages(self):
        shots = {'morning', 'reflection', 'evening', 'share-dark', 'story',
                 'wisdom', 'timeline', 'calendar', 'settings-dark'}
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (False, True):
                output = Path(scratch) / str(hosting)
                build(ROOT, output, hosting=hosting, publish_for='theharithsa/statify')
                home = (output / 'index.html').read_text(encoding='utf-8')
                self.assertIn('href="#screens">The app', home)
                self.assertEqual(home.count('id="screens"'), 1)
                entries = re.findall(
                    r'<a href="(media/android-25-([^"]+)\.webp)" data-shot="\2">\s*'
                    r'<img src="\1" alt="([^"]+)"[^>]+width="1080" height="2400"', home)
                self.assertEqual({slug for _, slug, _ in entries}, shots)
                self.assertEqual(len(entries), len(shots))
                self.assertEqual(len({alt for _, _, alt in entries}), len(entries))
                for asset, _, _ in entries:
                    with (output / asset).open('rb') as image:
                        header = image.read(12)
                        self.assertEqual(header[:4] + header[8:], b'RIFFWEBP', asset)
                guide = (output / 'docs/product.html').read_text(encoding='utf-8')
                for filename, url, magic in (
                    ('Statify-poster.jpg', 'Statify-poster.jpg', b'\xff\xd8'),
                    ('Statify.pdf', 'Statify.pdf?v=guide', b'%PDF-'),
                    ('Statify.mp4', 'Statify.mp4?v=25', b'ftyp'),
                ):
                    self.assertIn(f'"../media/{url}"', guide)
                    with (output / 'media' / filename).open('rb') as media:
                        self.assertIn(magic, media.read(12), filename)

    def test_public_guides_match_the_reader_and_keep_the_preview_local(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                output = Path(scratch) / str(hosting)
                build(ROOT, output, hosting=hosting, publish_for='theharithsa/statify')
                for name, phrases in {
                    'product': ['100 unique Statify accounts', 'Skip for now', '24 hours to restore it',
                                'Report this thought', 'privacy.html#presence'],
                    'learning': ['Use these categories', 'every third edition', 'no longer learns'],
                    'technical': ['pausePresence', 'without joining', 'no news'],
                    'settings': ['Personalisation', 'Remove past learned preferences', 'Sync categories'],
                    'privacy': ['48 hours after the first person', 'Sync categories', 'Android backup',
                                'Website analytics starts on', 'earlier versions'],
                }.items():
                    page = (output / 'docs' / f'{name}.html').read_text(encoding='utf-8')
                    for phrase in phrases:
                        self.assertIn(phrase, page)
                    self.assertNotIn('0.5.0 (10)', page)
                    self.assertNotIn('planned 0.5.0', page)
                for path in output.rglob('*.js'):
                    script = path.read_text(encoding='utf-8')
                    for term in ('/api/', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'gtag('):
                        self.assertNotIn(term, script, f'{path.name} must stay local')

    def test_policy_three_distinguishes_app_editions_from_the_local_website(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                preview = (out / 'index.html').read_text(encoding='utf-8')
                script = (out / 'statify.js').read_text(encoding='utf-8')
                for stale in ('I’m here', 'id="join"', '#join', 'id="presence"', 'pausePresence'):
                    self.assertNotIn(stale, preview + script)
                self.assertIn('docs/privacy.html#presence', preview)
                self.assertIn('You won’t join the Android edition count', preview)
                policy = (out / 'docs/privacy.html').read_text(encoding='utf-8')
                count = policy.split('<section id="presence">', 1)[1].split('</section>', 1)[0]
                for phrase in ('Android 0.7.0 (14)', 'accept version 3 and sign in', 'open the current edition online',
                               'Android 0.5.0 (11)', 'Android 0.6.1 (13)', 'only when you tap', 'I’m here',
                               'different cities share one total', 'at least three accounts',
                               'temporary marker', '48 hours after the first person', 'cleanup can take longer',
                               'removes your marker', 'does not subtract from the total'):
                    self.assertIn(phrase, count)
                self.assertIn('even with analytics and cloud history off', policy)
                self.assertIn('separate from the shared edition total and the optional January usage count', policy)
                self.assertIn('We don’t record your screen', policy)
                guide = (out / 'docs/product.html').read_text(encoding='utf-8')
                for phrase in ('once per edition', 'Stay with this thought', 'One good thing',
                               'One wise line', 'full page', 'Some thoughts stand alone', 'Read the source', 'butterfly'):
                    self.assertIn(phrase, guide)

    def test_android_invitation_and_feedback_in_both_packages(self):
        join = 'https://groups.google.com/g/statify-android-closed-test'
        accept = 'https://play.google.com/apps/testing/com.theharithsa.statify'
        store = 'https://play.google.com/store/apps/details?id=com.theharithsa.statify'
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                home = (out / 'index.html').read_text(encoding='utf-8')
                product = (out / 'docs/product.html').read_text(encoding='utf-8')
                steps = home.split('id="closed-test"', 1)[1].split('id="preview"', 1)[0]
                for section in (steps, product):
                    self.assertLess(section.index(join), section.index(accept))
                    self.assertLess(section.index(accept), section.index(store))
                    for target in (join, accept, store):
                        self.assertIn(f'href="{target}" rel="noopener noreferrer" target="_blank"', section)
                    self.assertIn('100 unique Statify accounts', section)
                    self.assertIn('mailto:harithsaofficial@gmail.com?subject=Statify%20Android%20test%20feedback', section)
                    self.assertIn('recovery keys and QR codes', section)
                    self.assertNotIn('50 registered accounts', section)
                self.assertIn('href="#closed-test"', home)
                self.assertEqual(home.count('alt="Get it on Google Play"'), 2)
                self.assertIn('Already a tester?', home.split('id="closed-test"', 1)[0])
                self.assertEqual((out / 'media/google-play-badge.png').read_bytes(),
                                 (ROOT / 'site/media/google-play-badge.png').read_bytes())
                self.assertNotIn('src="https://play.google.com/', home)

    def test_build_25_links_before_sign_in_and_discloses_relay_retention(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                pages = {name: (out / f'docs/{name}.html').read_text(encoding='utf-8')
                         for name in ('product', 'settings', 'privacy', 'technical', 'terms')}
                guide = pages['product'].split('id="link-device"', 1)[1].split('<h2', 1)[0]
                steps = ('On the new phone', 'Link device', 'On a linked phone',
                         'Settings → Saved &amp; sync → Manage devices → Link device',
                         'Scan the code on your new phone', 'Approve the link', 'Continue with Google',
                         'the same Google account')
                offsets = [guide.index(step) for step in steps]
                self.assertEqual(offsets, sorted(offsets))
                self.assertNotIn('Scan a code', guide)
                for term in ('primary phone', 'link three more', 'Keep both phones together', 'three minutes',
                             'Signing out alone keeps a phone linked', 'privacy.html#devices',
                             'privacy.html#support', 'A recovery key alone can’t link a phone'):
                    self.assertIn(term, guide)
                devices = pages['privacy'].split('id="devices"', 1)[1].split('</section>', 1)[0]
                current, older = devices.split('Builds 23 and 24.', 1)
                for term in ('temporary public key', 'single-use code', 'three minutes', 'product.html#link-device',
                             'one encrypted transfer', 'when it’s claimed', '24 hours', '15 minutes'):
                    self.assertIn(term, current)
                self.assertNotIn('contains your recovery key', current)
                self.assertIn('contains your recovery key', older)
                self.assertIn('pending transfers and link request fingerprints', pages['privacy'])
                self.assertIn('choose Link device on its sign-in screen', pages['settings'])
                self.assertIn('Continue with Google', pages['settings'])
                self.assertIn('temporary private key in memory', pages['technical'])
                self.assertIn('0.13.0 (25)', pages['terms'])

    def test_build_23_discloses_default_sync_and_key_handling(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                for name, terms in {
                    'privacy': ('Version 6 · 26 December 2026', 'Android 0.12.0 (23)', 'Sync my saves',
                                'checked by default', 'Clear the box before agreeing', 'interests or beliefs',
                                'Earlier choices to stop sync stay in effect', 'random installation identifier',
                                'id="devices"', 'Manage devices', 'cannot erase data already saved',
                                'recovery key automatically', 'QR code', 'linked device records',
                                'Website analytics starts on', 'clicks on the closed test steps'),
                    'product': ('Agree and continue', 'Sync my saves', 'Saved &amp; sync',
                                'Manage devices', 'Link a phone', 'Scan the code', 'Restore with a key',
                                'Save image', '9:16', 'About Statify'),
                    'technical': ('a random installation ID', 'up to four phones per account'),
                    'settings': ('Sync my saves', 'Earlier choices', 'About Statify', 'scan the code'),
                    'terms': ('0.12.0 (23)', 'checked by default', 'end-to-end encrypted', 'opt-outs'),
                }.items():
                    page = (out / f'docs/{name}.html').read_text(encoding='utf-8')
                    for term in terms:
                        self.assertIn(term, page, f'{name} needs {term}')

    def test_reading_saved_and_city_guides_in_both_packages(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                for page, terms in {
                    'product': ('Check for updated readings', 'href="#library"', 'id="library"',
                                'Settings → About Statify → Check for updates', 'readings are up to date',
                                'Read the source', 'Profile → Saved → Thoughts', 'Read reflection',
                                'Read writing', 'reflection has been withdrawn', 'time zone'),
                    'settings': ('Your city', 'Check for updates',
                                 'first line stays the same', 'region and time zone'),
                    'technical': ('product.html#library', 'after the edition expires',
                                  'thought ID and words must both match', 'conflicting signals',
                                  'previous local thought'),
                }.items():
                    html = (out / f'docs/{page}.html').read_text(encoding='utf-8')
                    for term in terms:
                        self.assertIn(term, html, f'{page} needs {term}')

    def test_sync_explains_existing_choices_and_distinguishes_cloud_deletion(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                for page, should_show in {
                    'index': ('docs/product.html#saved-sync', 'bookmarks can sync across four linked phones'),
                    'docs/product': ('id="saved-sync"', 'privacy.html#saved-sync',
                                     'Settings → Saved &amp; sync', 'Sync saved readings',
                                     'Turn on', 'confirm with', 'Retry syncing readings',
                                     'Retry deleting synced readings', 'leaves bookmarks on your phones'),
                    'docs/settings': ('Sync saved readings', 'Earlier choices to stop syncing',
                                      'Retry deleting synced readings', 'Retry syncing readings'),
                    'docs/privacy': ('product.html#saved-sync', 'Build 22 requires version 5',
                                     'synced readings, cloud history, encrypted writing backup'),
                    'docs/technical': ('savedEnable', 'Library 6', '160 active thoughts',
                                       'notice version 5', 'privacy.html#saved-sync'),
                    'docs/terms': ('0.11.0 (22)', 'including beliefs'),
                    'docs/learning': ('privacy.html#saved-sync', 'do not select your next thought'),
                }.items():
                    html = (out / f'{page}.html').read_text(encoding='utf-8')
                    for term in should_show:
                        self.assertIn(term, html, f'{page} needs {term}')
                    for obsolete in ('From books', 'Settings → Reading library',
                                     'Saving a verse does not tell Statify'):
                        self.assertNotIn(obsolete, html)
                policy = (out / 'docs/privacy.html').read_text(encoding='utf-8')
                self.assertEqual(policy.count('id="saved-sync"'), 1)
                section = policy.split('id="saved-sync"', 1)[1].split('</section>', 1)[0]
                for term in ('Off by default', 'on each phone', 'existing and future bookmarks',
                             'One good thing', 'wisdom', '4,096', 'dates', 'quote-only', 'beliefs',
                             'not end-to-end encrypted', 'never includes your writing',
                             'Signing out', 'Offline changes', 'deletes the cloud list',
                             'remain on your phones', 'Retry deleting synced readings',
                             '#cloud-history', '#analytics', '#writing-backup'):
                    self.assertIn(term, section)
                self.assertNotIn('365 days', section)

    def test_optional_backup_setup_and_local_recovery_in_both_packages(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                for page, terms in {
                    'index': ('your phone encrypts kept writing before upload',
                              'Only phones with your key can read it', 'docs/product.html#backup',
                              'docs/privacy.html#writing-backup', 'Sync my saves'),
                    'docs/product': ('Recover a note', 'on the same phone',
                                     'Restore to Saved', 'Delete now', '24 hours to recover the note',
                                     'only copy', 'Already have a recovery key?', 'Delete copy'),
                    'docs/settings': ('Writing &amp; backup', '24 hours', 'Recovery key offline',
                                      'rotate the key', 'keep both copies'),
                    'docs/privacy': ('Version 5 · 26 December 2026', 'builds 20–22',
                                     'Android 0.10.2 (21)', 'The 24-hour recovery window',
                                     'Accepting the agreement alone leaves backup off', 'Turn on backup',
                                     'Neither Cloud history nor Sync saved readings'),
                    'docs/technical': ('Builds 20–22', 'manage an existing backup', 'agreement 4',
                                       'a separate choice to create or restore a backup'),
                }.items():
                    html = (out / f'{page}.html').read_text(encoding='utf-8')
                    for term in terms:
                        self.assertIn(term, html, f'{page} needs {term}')
                    for stale in ('X-Statify-Backup', 'setup is paused', 'pause new backup setup',
                                  'restore-verified-v4', 'signed-in restore is verified'):
                        self.assertNotIn(stale, html)
                guide = (out / 'docs/product.html').read_text(encoding='utf-8')
                steps = guide.split('<h2 id="backup">', 1)[1].split('<h2 id="widgets">', 1)[0]
                for step in ('Sync my saves', 'creates a recovery key automatically',
                             'Turn on writing sync', 'keep it offline', 'link your new phone',
                             'Restore with a key', 'Restore &amp; back up', 'If a note differs',
                             'Rotate recovery key', 'Keep both keys', 'Retry backup',
                             'Delete cloud backup', 'Notes on this phone stay in Saved'):
                    self.assertIn(step, steps, f'Backup guide needs {step}')
                self.assertNotIn('<input', steps)

    def test_backup_widget_and_location_boundaries_in_both_packages(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                for page, terms in {
                    'index': ('docs/privacy.html#writing-backup', 'docs/product.html#widgets'),
                    'docs/product': ('Use approximate location', 'Check location', 'id="backup"',
                                     'Settings → Saved &amp; sync → Writing &amp; backup', 'id="widgets"', 'Days here',
                                     'And you?', 'All in one', 'exact thought', 'withdrawn', '24 hours'),
                    'docs/privacy': ('Version 5 · 26 December 2026', 'Builds 19, 20 and 21 require version 4',
                                     'id="writing-backup"', 'Backup starts off', 'end-to-end encrypted',
                                     'backup size, revision and request times', 'recovery key offline',
                                     'Access ends after 24 hours', 'removal from storage can take longer',
                                     'delete the backup or your account', 'id="widgets"', 'adds no visit',
                                     'AI to help draft and review', 'We don’t record your screen'),
                    'docs/settings': ('Writing &amp; backup', 'rotate the key', 'Home screen widgets'),
                    'docs/technical': ('reportEdition', 'pauseHistory', 'Firestore', '30 seconds',
                                       'https://statify.today/library.json', '24-hour recovery area'),
                }.items():
                    html = (out / f'{page}.html').read_text(encoding='utf-8')
                    for term in terms:
                        self.assertIn(term, html, f'{page} needs {term}')
                    for stale in ('We never upload your words', 'You cannot recover your writing',
                                  'upcoming Android build 14', 'Written and checked by AI'):
                        self.assertNotIn(stale, html)

    def test_city_writing_and_photo_in_both_signed_out_guides(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                for slug, terms in {
                    'product': ('Settings → Your city', 'Use approximate location', 'Keep this city manually',
                                'privacy.html#city-and-photo', 'region and time zone', 'Animate artwork',
                                'Profile → Saved → Writing', 'Read writing', 'Edit writing',
                                '2 am on Friday', 'Older notes', 'Timeline', 'Calendar'),
                    'privacy': ('Version 5 · 26 December 2026', 'id="city-and-photo"', 'product.html#city',
                                'directly from Google', 'thumbnail in memory', 'your network address',
                                'only the selected city identifier', 'no device coordinates',
                                'Profile → Saved → Writing', 'product.html#saved', 'first local save'),
                    'technical': ('city ID', 'Manual searches', 'first saved the note'),
                    'settings': ('Use approximate location', 'Read writing', 'Animate artwork'),
                }.items():
                    html = (out / 'docs' / f'{slug}.html').read_text(encoding='utf-8')
                    for term in terms:
                        self.assertIn(term, html, f'{slug} needs {term}')
                    self.assertNotIn('upcoming 0.7.0', html)
                    self.assertNotRegex(html, r'(?i)navigator[.]geolocation|googleusercontent[.]com|ggpht[.]com')

    def test_january_policy_is_one_signed_out_route_with_distinct_choices(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (True, False):
                out = Path(scratch) / str(hosting)
                build(ROOT, out, hosting=hosting, publish_for='theharithsa/statify')
                home = (out / 'index.html').read_text(encoding='utf-8')
                self.assertIn('href="docs/privacy.html">Policy notes and privacy', home)
                policy = (out / 'docs/privacy.html').read_text(encoding='utf-8')
                self.assertEqual(policy.count('rel="canonical" href="https://statify.today/docs/privacy.html"'), 1)
                for anchor in ('policy-notes', 'sources', 'report', 'one-good-thing', 'analytics',
                               'on-device', 'support', 'presence', 'delete-account', 'contact'):
                    self.assertEqual(policy.count(f'id="{anchor}"'), 1)
                for term in ('Version 5 · 26 December 2026', '1 to 7 January 2027', '18 and over',
                             'medical or religious advice', 'without signing in', 'Agree and continue',
                             'Don’t agree', 'Declining alone deletes nothing', 'earlier versions',
                             'Your private writing stays on this phone', 'no account ID, city',
                             '30 days to prevent duplicate reports', 'month you joined', 'no advertising scripts',
                             'Android 0.6.1 (13)', 'last good copy', 'harmful, incorrect or other',
                             'named edition', 'AI never rewrites the quoted line', 'do not speak for any faith',
                             'awaiting review stay out', 'Report a mistake', 'mailto:harithsaofficial@gmail.com',
                             'Yes, share', 'No, thanks', 'only after you choose Yes',
                             'device or session identifier', 'no name or account ID',
                             'opening a reflection', 'opening the good news card', 'opening the wisdom card',
                             'We stop recording now. A few actions already recorded may still be sent.'):
                    self.assertIn(term, policy)
                guide = (out / 'docs/product.html').read_text(encoding='utf-8')
                for anchor in ('policy-notes', 'analytics', 'one-good-thing', 'sources', 'report'):
                    self.assertIn(f'href="privacy.html#{anchor}"', guide)
                for stale in ('after your second pause', 'only choosing <strong>Yes</strong>',
                              'planned optional daily download'):
                    self.assertNotIn(stale, guide + policy)
                settings = (out / 'docs/settings.html').read_text(encoding='utf-8')
                for phrase in ('Daily card starts on', 'Analytics starts off', 'Policy notes'):
                    self.assertIn(phrase, settings)
                for page in (out / 'docs').glob('*.html'):
                    self.assertNotIn('dynatrace', page.read_text(encoding='utf-8').lower())

    def test_landing_tour_is_isolated_and_export_formats_match(self):
        with tempfile.TemporaryDirectory() as scratch:
            for hosting in (False, True):
                output = Path(scratch) / str(hosting)
                build(ROOT, output, hosting=hosting, publish_for='theharithsa/statify')
                home = (output / 'index.html').read_text(encoding='utf-8')
                studio = 'motion-studio.html' if hosting else 'motion-studio/index.html'
                for asset in ('journey.css', 'journey.js'):
                    self.assertIn('./' + asset, home)
                    self.assertTrue((output / asset).is_file())
                    for page in (studio, '404.html', 'docs/product.html'):
                        self.assertNotIn(asset, (output / page).read_text(encoding='utf-8'))
                for section in ('preview', 'personal', 'journal', 'history', 'sharing', 'about'):
                    self.assertEqual(home.count(f'id="{section}"'), 1)
                for height in (1080, 1350, 1920):
                    self.assertEqual(home.count(f'data-format="{height}"'), 1)
                    self.assertEqual(home.count(f'data-height="{height}"'), 1)
                self.assertIn('id="themes"', home)
                self.assertIn('id="try-writing"', home)
                self.assertIn('Category preview', home)
                self.assertEqual(home.count('<textarea'), 1)
                decoration = (output / 'journey.js').read_text(encoding='utf-8')
                for term in ('textarea', '#writing', 'fetch(', 'sendBeacon', 'localStorage',
                             'sessionStorage', '/api/', 'innerHTML', 'geolocation'):
                    self.assertNotIn(term, decoration)

    def test_cloud_history_and_device_saves_have_separate_controls(self):
        with tempfile.TemporaryDirectory() as scratch:
            output = Path(scratch) / 'site'
            build(ROOT, output, publish_for='theharithsa/statify')
            policy = (output / 'docs/privacy.html').read_text(encoding='utf-8')
            settings = (output / 'docs/settings.html').read_text(encoding='utf-8')
            for phrase in ('id="cloud-history"', 'id="on-device"', 'id="presence"', '48 hours', 'Cloud history starts off',
                           '365 days', '31 recorded days', 'Cloud history never includes your words',
                           '24 hours', 'seven days', '30 days', 'lock screen',
                           'Delete%20my%20Statify%20cloud%20history', 'Sync interests', 'GDELT',
                           'Open-Meteo', 'Gemini', 'Optional learning', '0.4.1', '0.5.0'):
                self.assertIn(phrase, policy)
            for control in ('Retry removing cloud history', 'Clear cloud history',
                            'Delete device saves', 'Remember editions'):
                self.assertIn(control, policy)
                self.assertIn(control, settings)
            technical = (output / 'docs/technical.html').read_text(encoding='utf-8')
            for phrase in ('pausePresence', 'three', '6 am', '6 pm', 'reviewed line',
                           'Retired IDs', 'two reminders', '24 hours'):
                self.assertIn(phrase, technical)

    def test_deletion_and_support_are_accessible_without_the_app(self):
        with tempfile.TemporaryDirectory() as scratch:
            output = Path(scratch) / 'out'
            build(ROOT, output, publish_for='theharithsa/statify')
            policy = (output / 'docs/privacy.html').read_text(encoding='utf-8')
            self.assertIn('id="delete-account"', policy)
            self.assertIn('id="support"', policy)
            support = policy.split('<section id="support">', 1)[1].split('</section>', 1)[0]
            self.assertIn('<h2 id="contact">Contact Statify</h2>', support)
            self.assertIn('Delete your Statify account', policy)
            self.assertIn('What deletion removes', policy)
            email = 'harithsaofficial@gmail.com'
            self.assertIn(f'href="mailto:{email}?subject=Delete%20my%20Statify%20account">{email}</a>', policy)
            self.assertIn(f'href="mailto:{email}">{email}</a>', support)
            self.assertNotIn('under App support', policy)

    def test_learning_data_removal_is_separate_from_account_deletion(self):
        with tempfile.TemporaryDirectory() as scratch:
            output = Path(scratch) / 'out'
            build(ROOT, output, publish_for='theharithsa/statify')
            learning = (output / 'docs/learning.html').read_text(encoding='utf-8')
            controls = learning.split('<h2 id="control">', 1)[1].split('<h2', 1)[0]
            self.assertIn('Delete your Statify learning data', controls)
            self.assertIn('Settings → Personalisation', controls)
            self.assertIn('Learn from my activity', controls)
            self.assertIn('Retry removing learned preferences', controls)
            self.assertIn('30 days', controls)
            self.assertIn('What you keep', controls)
            email = 'harithsaofficial@gmail.com'
            subject = 'Delete%20my%20Statify%20learning%20data'
            self.assertIn(f'href="mailto:{email}?subject={subject}">{email}</a>', controls)
            self.assertIn('Delete%20my%20Statify%20cloud%20history', controls)
            self.assertIn('learning choice and scores unchanged', controls)
            self.assertIn('href="privacy.html#cloud-history"', controls)
            self.assertNotIn('Delete%20my%20Statify%20account', controls)
            self.assertIn('href="privacy.html#delete-account"', controls)

    def test_build_rejects_missing_anchor_without_touching_output(self):
        with tempfile.TemporaryDirectory() as scratch:
            parent = Path(scratch)
            root = self.scaffold(parent)
            landing = root / 'site/index.html'
            landing.write_text(landing.read_text(encoding='utf-8').replace('docs/settings.html', 'docs/settings.html#unknown'), encoding='utf-8', newline='\n')
            output = parent / 'out'
            with self.assertRaisesRegex(ValueError, 'missing anchor'):
                build(root, output)
            self.assertFalse(output.exists())

    def test_hosting_and_pages_keep_their_sign_in_and_nested_error_destinations(self):
        with tempfile.TemporaryDirectory() as scratch:
            parent = Path(scratch)
            root = self.scaffold(parent)
            config = root / 'docs/public-guides.json'
            data = json.loads(config.read_text(encoding='utf-8'))
            data['publicSite'].update(signInPath='/signin', appOrigin='https://weather.example', pagesBase='/forecast/')
            config.write_text(json.dumps(data), encoding='utf-8', newline='\n')
            for mode, mount, signin in [(False, '/forecast/', 'https://weather.example/signin'), (True, '/', '/signin')]:
                out = parent / str(mode)
                build(root, out, hosting=mode)
                error = (out / '404.html').read_text(encoding='utf-8')
                self.assertIn(f'href="{mount}docs/product.html"', error)
                self.assertIn(f'href="{signin}"', error)
                for page in ('index.html', 'docs/privacy.html', 'docs/terms.html', 'docs/security.html', 'errors/501.html'):
                    self.assertIn('aria-label="Policies and support"', (out / page).read_text(encoding='utf-8'))
            with self.assertRaisesRegex(ValueError, 'review the product'):
                build(root, parent / 'other', publish_for='someone/other')

    def test_decision_must_appear_in_visible_impact_section(self):
        heading = '## Documentation impact\n\n'
        for decision in ['Updated: Product handbook', 'No change: Internal refactor']:
            self.assertTrue(has_decision((heading + decision).replace('\n', '\r\n')))
        for body in [
            heading + '<!-- Updated: mention guides here -->',
            heading + 'Updated: ',
            heading + '~~~md\nNo change: example\n~~~',
            heading + '## Testing\nUpdated: Unit tests',
            'Updated: Product handbook',
        ]:
            self.assertFalse(has_decision(body), body)

    def test_ci_reads_pr_event(self):
        with tempfile.TemporaryDirectory() as scratch:
            event = Path(scratch) / 'event.json'
            for body, code in [(None, 1), ('## Documentation impact\nUpdated: Settings guide', 0)]:
                event.write_text(json.dumps({'pull_request': {'body': body}}), encoding='utf-8', newline='\n')
                result = subprocess.run(
                    [sys.executable, ROOT / 'scripts/check_docs_impact.py'],
                    env={**os.environ, 'GITHUB_EVENT_NAME': 'pull_request', 'GITHUB_EVENT_PATH': str(event)},
                    capture_output=True, text=True,
                timeout=10, encoding='utf-8')
                self.assertEqual(result.returncode, code, result.stderr)
