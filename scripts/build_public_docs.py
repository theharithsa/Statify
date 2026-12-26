#!/usr/bin/env python3
"""Build the public site from curated inputs and validate local HTML links."""
import argparse
from html import escape
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
from urllib.parse import unquote, urlsplit

import good_things
import reading_library

ROOT = Path(__file__).resolve().parents[1]
GUIDES = {
    'product': 'App guide',
    'technical': 'Backend design',
    'learning': 'Thought categories',
    'settings': 'Settings',
    'sdlc': 'Development',
    'pipeline': 'Publishing',
    'privacy': 'Privacy',
    'terms': 'Terms',
    'security': 'Security',
}
MEDIA_SUFFIXES = {'.jpg', '.jpeg', '.png', '.webp', '.avif', '.mp4', '.webm', '.vtt', '.svg', '.ttf', '.txt', '.pdf'}


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids = set()
        self.links = []
        self.template_depth = 0
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        if tag == 'template':
            self.template_depth += 1
        if self.template_depth:
            return
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.add(attrs['id'])
        self.links.extend(attrs[key] for key in ('href', 'src', 'poster') if attrs.get(key))

    def handle_endtag(self, tag):
        if tag == 'template':
            self.template_depth -= 1


def validate_links(output, mount, workspace_path=None):
    pages = {file: Page(file.read_text(encoding='utf-8')) for file in output.rglob('*.html')}
    for file, page in pages.items():
        for link in page.links:
            url = urlsplit(link)
            if url.scheme or url.netloc:
                continue
            path = unquote(url.path)
            if workspace_path and path == workspace_path:
                continue
            if path.startswith(mount):
                target = (output / path[len(mount):]).resolve()
            elif path.startswith('/'):
                raise ValueError(f'{file.relative_to(output)}: link leaves the site: {link}')
            else:
                target = (file.parent / path).resolve() if path else file
            if not target.is_relative_to(output):
                raise ValueError(f'{file.relative_to(output)}: use a relative site link for {link}')
            # Hosting serves this exact extensionless alias via a static rewrite.
            if mount == '/' and target == output / 'motion-studio':
                target = output / 'motion-studio.html'
            if target.is_dir():
                target /= 'index.html'
            if not target.is_file():
                raise ValueError(f'{file.relative_to(output)}: missing target {link}')
            if url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
                raise ValueError(f'{file.relative_to(output)}: missing anchor {link}')


ERRORS = {
    404: ('Page not found', 'Check the spelling of the address or start again at the homepage.'),
    500: ('Something went wrong', 'Return home and check whether your last change was saved before trying again.'),
    501: ('This action is unavailable', 'The service does not support this action. Open the app guide to find the available steps.'),
    503: ('Temporarily unavailable', 'Give the service a little time and then return to the page you were using.'),
}


def https_url(value):
    url = urlsplit(value)
    if url.scheme != 'https' or not url.hostname or url.username or url.password:
        raise ValueError('Expected an HTTPS website URL.')
    return value


def primary_action(site, hosting):
    route = site.get('signInPath')
    if route:
        if not re.fullmatch(r'/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+', route):
            raise ValueError('Use a local path such as /signin.')
        origin = https_url(site['appOrigin'])
        parsed = urlsplit(origin)
        if parsed.path not in ('', '/') or parsed.query or parsed.fragment:
            raise ValueError('appOrigin must be an HTTPS origin.')
        label, url = 'Sign in', route if hosting else origin.rstrip('/') + route
    else:
        label, url = site['actionLabel'], https_url(site['actionUrl'])
    return f'<a class="cta" href="{escape(url)}">{escape(label)}</a>'


def site_footer(site, prefix, hosting):
    docs = prefix + 'docs/'
    studio = prefix + ('motion-studio' if hosting else 'motion-studio/index.html')
    github = 'https://github.com/' + escape(site['repository'])
    return f"""<footer class="footer">
<div class="footer-inner">
  <div class="footer-main">
    <div class="footer-brand">
      <a href="{prefix}index.html"><img width="32" height="32" src="{prefix}media/Statify-white.svg" alt="">Statify</a>
      <p>One thought each morning and evening.</p>
    </div>
    <nav aria-label="Explore Statify links">
      <a href="{docs}product.html">App guide</a>
      <a href="{docs}settings.html">Settings</a>
      <a href="{studio}">Motion Studio</a>
      <a href="{prefix}index.html#closed-test">Android test</a>
    </nav>
    <nav aria-label="Policies and support">
      <a href="{docs}privacy.html#support">Contact Statify</a>
      <a href="{docs}privacy.html">Privacy</a>
      <a href="{docs}terms.html">Terms</a>
      <a href="{docs}security.html">Security</a>
    </nav>
    <div class="usage-choice">
      <button id="usage" role="switch" aria-label="Usage analytics" aria-describedby="usage-note" aria-checked="false" type="button" hidden>Usage analytics</button>
      <p id="usage-note" role="status" hidden></p>
      <a href="{docs}privacy.html#website-analytics">What we count</a>
    </div>
  </div>
  <div class="footer-base">
    <small>© 2026 Vishruth Harithsa</small>
    <nav aria-label="Project">
      <a href="{github}">GitHub</a>
      <a href="{github}/blob/main/LICENSE">MIT License</a>
      <a href="{docs}technical.html">Developer docs</a>
      {primary_action(site, hosting)}
    </nav>
    <a href="#main" class="to-top" aria-label="Back to top">↑</a>
  </div>
</div>
</footer>"""


def shell(config, title, content, prefix, hosting, revision, error=False, slug=None):
    site = config['publicSite']
    name = escape(config['project'])
    logo = f'<img src="{prefix}media/Statify-black.svg" alt="" width="34" height="34">'
    stamp = f'<meta name="source-revision" content="{revision}">' if revision else ''
    docs = f'{prefix}docs/'
    robot = '<meta name="robots" content="noindex">' if error else ''
    canonical = 'https://statify.today/' + (f'docs/{slug}.html' if slug else '')
    home = not error and not slug
    if not error:
        robot += f'<link rel="canonical" href="{canonical}"><meta property="og:url" content="{canonical}">'
    if not hosting and not error and os.getenv('STATIFY_FORWARD_PAGES') == 'true':
        robot += '<meta name="statify-forward" content="enabled">'
    animation = (f'<script src="{prefix}flight.js" defer></script>'
                 f'<script src="{prefix}letter-release.js" defer></script>') if home else ''
    guide_link = (f'<a class="docs" href="{prefix}index.html#preview">Try Statify</a>' if slug == 'product'
                  else f'<a class="docs" href="{docs}product.html">App guide</a>')
    tour = ''
    if home:
        studio = './motion-studio' if hosting else './motion-studio/index.html'
        tour = ('<nav class="tour" aria-label="Explore">'
                '<a href="#screens">The app</a><a href="#personal">Personalisation</a>'
                f'<a href="{studio}">Motion Studio <span aria-hidden="true">↗</span></a></nav>')
        animation = ('<link rel="stylesheet" href="./journey.css">' + animation
                     + '<script src="./journey.js" defer></script>')
    page = 'home' if home else 'document'
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} | {name}</title>{stamp}{robot}
<meta name="description" content="One thought each morning and evening, with space to write privately. Try a sample edition and explore the Android app.">
<link rel="icon" href="{prefix}media/Statify-black.svg" type="image/svg+xml">
<link rel="stylesheet" href="{prefix}landing.css"><link rel="stylesheet" href="{prefix}guides.css">
<link rel="preload" href="{prefix}media/display.ttf" as="font" type="font/ttf" crossorigin>
<script src="{prefix}usage.js" defer></script>
{animation}<script src="{prefix}statify.js" defer></script>
<script src="{prefix}orbit.js" defer></script></head>
<body class="{page}"><a class="skip-link" href="#main">Skip to content</a>
<header class="wrap header"><a class="brand" href="{prefix}index.html">{logo}{name}</a>{tour}
<nav aria-label="Main">{guide_link}
<button id="motion" hidden title="Pause motion" aria-label="Pause motion">
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/><path d="m7 4 12 8-12 8Z"/></svg></button>
<button id="theme" hidden title="Dark mode" aria-label="Dark mode">
<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 13.1A9 9 0 1 1 10.9 3 7.4 7.4 0 0 0 21 13.1Z"/>
<g><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></g></svg></button></nav></header>
<main id="main" tabindex="-1">{content}</main>
{site_footer(site, prefix, hosting)}</body></html>"""


def render(slug, data, config, hosting, revision, fragment):
    title = GUIDES[slug]
    reader_pages = ('product', 'settings', 'learning')
    developer_pages = ('technical', 'sdlc', 'pipeline')
    if slug in reader_pages:
        tabs = reader_pages
    elif slug in developer_pages:
        tabs = developer_pages
    else:
        tabs = ('privacy', 'terms', 'security')
    menu = ' '.join(
        f'<a href="{key}.html"' + (' aria-current="page"' if key == slug else '') + f'>{GUIDES[key]}</a>'
        for key in tabs
    )
    sections = ''
    for heading, body in data['sections']:
        anchor = ' id="website-analytics"' if slug == 'privacy' and heading == 'Optional website analytics' else ''
        paragraphs = ''.join(f'<p>{escape(part)}</p>' for part in body.split('\n\n'))
        sections += f'<section{anchor}><h2>{escape(heading)}</h2>{paragraphs}</section>'
    if slug == 'pipeline':
        sections += '<section><h2>Delivery flow</h2><ol class="pipeline">' + ''.join(
            f'<li><strong>{escape(stage)}</strong><span>{escape(result)}</span></li>'
            for stage, result in data['stages']
        ) + '</ol></section>'
    links = list(data.get('links', []))
    if slug == 'security':
        links.insert(0, ('Report a vulnerability privately', config['publicSite']['securityReport']))
    if links:
        sections += '<ul>' + ''.join(
            f'<li><a href="{escape(https_url(url))}">{escape(label)}</a></li>' for label, url in links
        ) + '</ul>'
    article = fragment + sections
    kind = ''
    page_title = title
    if slug == 'product':
        topics = ''.join(f'<a href="#{escape(anchor)}">{escape(label)}</a>' for anchor, label in data['topics'])
        index = f'<nav class="guide-index" aria-label="In this guide">{topics}</nav>'
        article = f'<div class="guide-layout">{index}<div class="guide-copy">{article}</div></div>'
        kind = ' handbook'
        page_title = 'Using Statify'
    content = (f'<div class="wrap guide{kind}"><nav aria-label="Documentation">{menu}</nav>'
               f'<article><h1>{page_title}</h1><p class="lead">{escape(data["intro"])}</p>'
               f'{article}</article></div>')
    return shell(config, title, content, '../', hosting, revision, slug=slug)


def build(root, output, hosting=False, publish_for=None):
    config = json.loads((root / 'docs/public-guides.json').read_text(encoding='utf-8'))
    if not config['project'].strip() or set(config['guides']) != set(GUIDES):
        raise ValueError('Public guides must match the list of published pages.')
    site = config['publicSite']
    mount = '/' if hosting else site['pagesBase']
    if not re.fullmatch(r'/(?:[A-Za-z0-9_.-]+/)*', mount) or any(part in ('.', '..') for part in mount.split('/')):
        raise ValueError('Use a site mount such as / or /repository/.')
    if publish_for and site['repository'].casefold() != publish_for.casefold():
        raise ValueError('Set publicSite.repository and review the product, routes and policy facts for this repository before publishing.')
    revision = os.getenv('GITHUB_SHA')
    if revision and not re.fullmatch('[0-9a-f]{40}', revision):
        raise ValueError('Invalid GitHub source revision')
    output = output.resolve()
    with tempfile.TemporaryDirectory(prefix='app-launchpad-docs-') as scratch:
        staged = Path(scratch).resolve()
        batch = good_things.read_batch(root, candidates=os.getenv('GITHUB_EVENT_NAME') == 'pull_request')
        if hosting and batch is not None:
            (staged / good_things.FILE).write_bytes(batch)
        for asset in ('landing.css', 'guides.css', 'usage.js', 'statify.js', 'orbit.js', 'flight.js',
                      'journey.css', 'journey.js', 'letter-release.js', 'motion-studio.js', 'motion-studio.css'):
            source = root / 'site' / asset
            if not source.is_file() or source.is_symlink():
                raise ValueError(f'Expected a regular site file at {asset}')
            shutil.copyfile(source, staged / asset)
        library = reading_library.read(root)
        if hosting:
            (staged / reading_library.FILE).write_bytes(library)
            for filename in ('measure.html', 'measure.js'):
                source = root / 'site' / filename
                if not source.is_file() or source.is_symlink():
                    raise ValueError('Expected a regular measurement file.')
                shutil.copyfile(source, staged / filename)
        media = root / 'site/media'
        if media.is_dir() and not media.is_symlink():
            for source in sorted(media.iterdir()):
                if source.is_file() and not source.is_symlink() and source.suffix.lower() in MEDIA_SUFFIXES:
                    destination = staged / 'media' / source.name
                    destination.parent.mkdir(exist_ok=True)
                    shutil.copyfile(source, destination)
        def write(relative, page):
            target = staged / relative
            target.parent.mkdir(exist_ok=True, parents=True)
            target.write_text(page, encoding='utf-8', newline='\n')

        studio_file = root / 'site/motion-studio.html'
        if not studio_file.is_file() or studio_file.is_symlink():
            raise ValueError('Expected a regular Motion Studio page.')
        studio = studio_file.read_text(encoding='utf-8')
        stamp = f'<meta name="source-revision" content="{revision}">' if revision else ''
        if not hosting and os.getenv('STATIFY_FORWARD_PAGES') == 'true':
            stamp += '<meta name="statify-forward" content="enabled">'
        prefix = './' if hosting else '../'
        studio = studio.replace('<!-- revision -->', stamp).replace('{{root}}', prefix)
        studio = studio.replace('{{footer}}', site_footer(site, prefix, hosting))
        write('motion-studio.html' if hosting else 'motion-studio/index.html', studio)
        home = (root / 'site/index.html').read_text(encoding='utf-8')
        home = home.replace('{{studio}}', './motion-studio' if hosting else './motion-studio/index.html')
        home = home.replace('<!-- primary-action -->', primary_action(site, hosting))
        write('index.html', shell(config, 'A thought each morning and evening', home, './', hosting, revision))
        for code, (title, explanation) in ERRORS.items():
            files = [(f'errors/{code}.html', '../')]
            if code == 404:
                files.append(('404.html', mount))
            for filename, prefix in files:
                content = (f'<section class="wrap hero recovery">'
                           f'<p class="eyebrow">Error {code}</p><h1>{title}</h1><p class="lead">{explanation}</p>'
                           f'<nav class="primary-action" aria-label="Recovery"><a href="{prefix}index.html">Go home</a>'
                           f'<a href="{prefix}docs/product.html">Open the app guide</a></nav></section>')
                write(filename, shell(config, title, content, prefix, hosting, revision, error=True))
        guides = staged / 'docs'
        guides.mkdir()
        for slug, data in config['guides'].items():
            if not data['intro'].strip():
                raise ValueError(f'{slug}: introduction is required')
            for field in ('sections', 'stages') if slug == 'pipeline' else ('sections',):
                entries = data[field]
                if not isinstance(entries, list) or not entries or any(
                    not isinstance(entry, list) or len(entry) != 2
                    or any(not isinstance(value, str) or not value.strip() for value in entry)
                    for entry in entries
                ):
                    raise ValueError(f'{slug}: {field} must contain title and text pairs')
            fragment = ''
            if slug in ('product', 'technical', 'learning', 'privacy'):
                source = root / 'site/guides' / (slug + '.html')
                if source.is_symlink() or not source.is_file():
                    raise ValueError(f'{slug}: expected a guide fragment')
                fragment = source.read_text(encoding='utf-8')
            write('docs/' + slug + '.html', render(slug, data, config, hosting, revision, fragment))
        validate_links(staged, mount, site.get('signInPath') if hosting else None)
        if output.exists() and (not output.is_dir() or any(output.iterdir())):
            raise ValueError(f'Use an empty build output directory: {output}')
        shutil.copytree(staged, output, dirs_exist_ok=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, help='Use an empty output directory. Omit for a temporary validation build.')
    parser.add_argument('--hosting', action='store_true', help='Use root-mounted links and the local sign-in route.')
    parser.add_argument('--publish-for', help='Verify the public site belongs to this owner/repository.')
    args = parser.parse_args()
    try:
        if args.output:
            build(ROOT, args.output, args.hosting, args.publish_for)
        else:
            with tempfile.TemporaryDirectory(prefix='app-launchpad-docs-check-') as scratch:
                build(ROOT, Path(scratch), args.hosting, args.publish_for)
        print('Public documentation build and local links passed.')
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
        raise SystemExit(f'Public documentation build failed: {error}')
