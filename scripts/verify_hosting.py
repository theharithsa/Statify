#!/usr/bin/env python3
"""Read back a Firebase Hosting release without credentials or redirects."""
import argparse
import http.client
import json
import re
import time

from build_public_docs import GUIDES, ROOT
import good_things
import reading_library

CALLABLES = (
    'searchCities', 'reportEdition', 'pauseHistory', 'pausePresence', 'getProfile', 'registerDevice',
    'unregisterDevice', 'updatePreferences', 'currentEdition', 'readArticle',
    'setTrainingConsent', 'recordEvent', 'deleteAccount', 'requestTestNotification',
)


def request(host, path, *, post=False):
    connection = http.client.HTTPSConnection(host, timeout=20)
    try:
        if post:
            connection.request('POST', path, b'{"data":{}}', {'Content-Type': 'application/json'})
        else:
            connection.request('GET', path)
        response = connection.getresponse()
        if path == '/' + good_things.FILE:
            mime = response.getheader('Content-Type', '').split(';', 1)[0].strip().lower()
            cache = response.getheader('Cache-Control', '').lower().split(',')
            if mime != 'application/json' or 'no-store' not in (value.strip() for value in cache):
                raise ValueError(f'{path} requires application/json and Cache-Control: no-store.')
        if path == '/' + reading_library.FILE:
            mime = response.getheader('Content-Type', '').split(';', 1)[0].strip().lower()
            cache = {v.strip().lower() for v in response.getheader('Cache-Control', '').split(',')}
            if (mime != 'application/json' or not {'no-cache', 'must-revalidate'} <= cache
                    or not response.getheader('ETag')):
                raise ValueError(f'{path} requires JSON, revalidation and an ETag.')
            if response.getheader('X-Statify-Backup') != 'restore-verified-v4':
                raise ValueError(f'{path} is missing the Android backup availability header.')
            return response.status, response.read(reading_library.MAX_BYTES + 1)
        return response.status, response.read(512_000)
    finally:
        connection.close()


def verify_pages(host, revision):
    marker = f'name="source-revision" content="{revision}"'.encode()
    pages = [('/', 200), ('/motion-studio', 200), *((f'/docs/{slug}.html', 200) for slug in GUIDES),
             (f'/api/unknown-{revision}', 404)]
    for path, expected in pages:
        status, body = request(host, path)
        if status != expected or marker not in body:
            raise ValueError(f'{path} returned {status}. Expected {expected} with revision {revision}.')

    path = '/' + good_things.FILE
    status, body = request(host, path)
    if status != 200 or body != good_things.read_batch(ROOT):
        raise ValueError(f'{path} returned {status}. Expected the exact checked file.')


    for asset in (reading_library.FILE, 'usage.js', 'measure.html', 'measure.js'):
        status, body = request(host, '/' + asset)
        if status != 200 or body != (ROOT / 'site' / asset).read_bytes():
            raise ValueError(f'/{asset} returned {status}. Expected the exact checked file.')


def verify_denials(host, routes):
    for name in routes:
        status, body = request(host, '/api/' + name, post=True)
        if status != 401 or json.loads(body).get('error', {}).get('status') != 'UNAUTHENTICATED':
            raise ValueError(f'{name} did not reject an unsigned request as expected (HTTP {status}).')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--host', required=True, choices=('statify-meet.web.app', 'statify.today'))
    parser.add_argument('--revision', required=True)
    parser.add_argument('--all-routes', action='store_true', help='Check all unsigned callable denials.')
    args = parser.parse_args()
    if not re.fullmatch(r'[a-f0-9]{40}', args.revision):
        parser.error('Use the full 40-character commit ID.')
    # Bound the wait for the CDN. Never retry a deployment to repeat a read-back.
    for attempt in range(4):
        try:
            verify_pages(args.host, args.revision)
            break
        except (OSError, ValueError, http.client.HTTPException):
            if attempt == 3:
                raise
            time.sleep(5)
    routes = CALLABLES if args.all_routes else ('getProfile',)
    verify_denials(args.host, routes)
    print(f'{args.host} served {args.revision}, including reading files, usage controls and the 404 page. Unsigned calls denied: {len(routes)}.')
