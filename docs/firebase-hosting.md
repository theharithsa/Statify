# Publishing Statify to Firebase Hosting

[statify.today](https://statify.today/) is the public site for Statify. The [app guide](https://statify.today/docs/product.html) and [privacy controls](https://statify.today/docs/privacy.html#cloud-history) work without signing in. The [Pages workflow](../.github/workflows/product-pages.yml) keeps previous links under `/statify/` available.

## Check a change

Use Python 3.12 in a clean checkout. The builder requires a new or empty output directory.

```sh
python3.12 -m unittest discover -s tests -p 'test_*hosting*.py' -v
GITHUB_SHA="$(git rev-parse HEAD)" python3.12 scripts/build_public_docs.py --hosting --output dist/public-docs --publish-for theharithsa/statify
python3.12 -m http.server 8080 --bind 127.0.0.1 --directory dist/public-docs
```

Check the landing page, a nested guide, the privacy links and the media. Stop the server with Ctrl+C. This server serves static files only. For redirects, headers and the custom recovery page, run the Firebase CLI Hosting emulator against an isolated demo project. Avoid calling the live API while testing the preview.

The [Hosting configuration](../firebase.json) publishes only the curated build. Root-relative recovery links work from an unknown nested route. Both `/docs` and `/docs/` direct readers to the app guide. HTML, scripts and styles revalidate on each visit. Media can stay cached for one day. Change a filename when a media update must be immediate.

## One good thing

Firebase Hosting serves the public [daily story file](../site/good-things.json) at `https://statify.today/good-things.json`. The web preview never downloads it. The legacy Pages package omits it. Every build [checks the file](../scripts/good_things.py) and a single matching batch line in both the [website skill](../skills/service-website/SKILL.md) and [continuation](../skills/service-website/continuation.md). Use `Good things batch: empty` for zero items. Otherwise use the first date and total, for example `Good things batch: 2026-12-28 / 7`.

A pull request may carry up to 12 candidates. Batches above seven stay out of the package and fail builds on main and manual runs. A published batch has at most one item per day in increasing date order. A missing date means no card. Each item needs a distinct ID, title, summary and source URL, a supporting sentence, and an interest of `science`, `nature` or `people`. The initial source allowlist covers only direct NASA Earth Observatory articles. Credit NASA as the original source. Statify writes the summaries and takes responsibility for their accuracy. Structural validation runs offline. The private judge checks source text and accuracy against the proposed commit before publication.

**Emergency stop.** A maintainer can set only `enabled` to `false` in the file. Keep the items intact. In the same reviewed PR, document the reason and recovery checks in both website skill files without changing the batch lines. Check the current main revision before merging. After the Hosting workflow runs, [verify both origins](#verify-separately) from that checkout. Confirm that the response is the exact disabled file, with JSON content type and `Cache-Control: no-store`. Clients hide the daily card on their next check. A saved copy stays on its reader’s device. Preserve the disabled flag in later batches and check it before any rollback. Restore it only through a separate approved release.

The initial batch stays disabled through the full dry run. Before enabling, verify that **Daily card** starts on and closed, switching it off stops new file requests, and **Analytics** stays off until a separate Yes. Check the source and AI label, local saves, offline behaviour, [policy notes](preview-checks.md#january-policy-notes) and Play data safety form. Public content remains readable by anyone even when disabled.

### Required verdict for weekly bot updates

After separate approval, register the numeric GitHub App bot user ID as `GOOD_THINGS_BOT_ID`, and non-secret `GOOD_THINGS_PROVIDER`, `GOOD_THINGS_INVOKER` and `GOOD_THINGS_JUDGE_URL` repository variables. Use the exact canonical HTTPS Cloud Run origin without a trailing slash as the audience. Never use the Hosting deployment identity or a stored key. The issuer must restrict federation to this repository, this workflow on a pull request to main, the approved bot actor ID and its weekly head prefix. The dedicated caller can only invoke the private judge. No function route belongs on Hosting.

The [verdict workflow](../.github/workflows/good-things.yml) checks the bot and same-repo branch, sends the PR number and current head SHA once, and waits. A matching pass with an empty rejection list succeeds. A revision fails with a bounded list of rejected content IDs in an annotation. The private collector can read that failure, remove entries and push a new commit for fresh checks. Timeouts, unexpected responses, other edits on that branch and stale replies fail. The workflow has no checkout, repository write permission, editorial rules, storage keys or publication step.

Before enabling repository auto-merge require `foundation`, `Check Firebase site` and `good-things` from GitHub Actions on an up-to-date main, with no bot bypass. Keep the check mandatory for that bot and branch prefix. Ordinary human PRs skip the judge and remain subject to manual review. Keep the bot installation restricted to this public repository and contents and pull requests write permissions. Its public PR and history expose even discarded candidates, so use only cleared, public evidence.

Rehearse with the switch off. Confirm a planted false story fails, only the three content paths change on revision, the new head earns a new verdict and an unexpected fourth path blocks the merge. Verify the resulting Hosting release separately. For failures, close pending bot PRs, pause collection, revoke the dedicated invoker if needed and leave the existing Hosting identity intact.

## Release

[Firebase Hosting](../.github/workflows/firebase-hosting.yml) checks the root build on pull requests without deployment credentials. A push to `main` or a manual run on `main` can publish to the `statify-meet` site. The publishing job downloads the checked artifact from that run, checks its digest, verifies the pinned CLI binary and rejects an outdated branch head. It runs only the Hosting deploy target. Public build artifacts expire after three days.

The deployment uses [Google Workload Identity Federation](https://github.com/google-github-actions/auth) with these GitHub Actions repository variables.

| Variable | Value |
| --- | --- |
| `FIREBASE_WORKLOAD_IDENTITY_PROVIDER` | Full provider resource name starting with the Google Cloud project number under `projects/` |
| `FIREBASE_DEPLOY_SERVICE_ACCOUNT` | Dedicated Hosting deployer service account email |

Restrict the provider to this owner and repository using numeric IDs, the workflow on `refs/heads/main`, and push or manual events. Grant that principal Workload Identity User on the deployment account. Give the account Firebase Hosting Admin in the target project. The only additional permission required for these Cloud Run rewrites is `run.services.get`, granted on each of the 14 public services using the custom role `statifyHostingRouteReader`. Reconcile the service-level bindings whenever the route list changes. Exclude both scheduled workers and the task handler. The publisher does not need permission to deploy functions or read user records. Keep credentials out of Git and the build. For an access incident, disable the provider or remove its impersonation grant. Inspect IAM and release history before reenabling deployment.

## Motion Studio

The [standalone page](../site/motion-studio.html) uses a static rewrite at `/motion-studio`. The slash form redirects to it. Check `/motion-studio.html` when using the simple HTTP server above. Use the Firebase Hosting emulator to check the actual alias, cache headers and the return to the homepage. The Pages build serves `/statify/motion-studio/index.html` with relative links. Neither studio path is a Cloud Run service.

After an approved release, verify that `https://statify.today/motion-studio` serves the exact revision alongside the home page and guides. Test the [browser paths](preview-checks.md#motion-studio) without real writing. Keep the original design study and review notes outside the site.

## Saved readings and agreement 5

[Issue #66](https://github.com/theharithsa/statify/issues/66) retains all 14 routes. Android 0.11.0 (22) uses the existing signed <code>/api/pauseHistory</code> route for optional saved readings. The [public explanation](../site/guides/privacy.html#saved-sync) covers references, potential disclosure of beliefs and removal. Before making the feature available, confirm the published revision, Android notice and Play disclosures. Verify the signed-in flow separately with synthetic bookmarks. The website cannot activate sync.

Follow the [guide checks](preview-checks.md#android-build-22-guides) and [reading release procedure](#reading-library). Verify all 160 source links and parent texts against the private approval record. The public library stores the words. The reviewed Firestore revision and Android assets carry the corresponding source links. Verify both before promising a source link on a device. A site deploy is not a Firestore write. Avoid rolling the policy back while build 22 is in use.

## Closed test backup availability

[Issue #68](https://github.com/theharithsa/statify/issues/68) makes new setup available in Android builds 20–22 on both test tracks. They use the same response header. The previous pauses in [closed build 20](https://github.com/theharithsa/statify/issues/60) and [build 21](https://github.com/theharithsa/statify/issues/64) describe those releases at launch. Internal build 19 offered setup independently.

Set `X-Statify-Backup: restore-verified-v4` only on the exact `/library.json` path in [Firebase Hosting](../firebase.json). The value is the Android client’s existing switch. It records no restore result. An accepted library response with this header offers setup for 30 minutes in memory. A subsequent accepted response with a missing or different value closes setup. A network failure does not renew the window. Library contents, guide text and GitHub Pages cannot open it.

Backup starts off. Readers [save and confirm a key](../site/guides/product.html#backup) or restore a backup with the existing key and account. Keep the [policy](../site/guides/privacy.html#writing-backup), app notice and Play disclosures aligned. Check the [signed-out guides](preview-checks.md#android-build-22-guides) separately from the signed-in Android flow.

1. Check the header rules and library tests before deploying. Preserve the exact library bytes, API rewrites and privacy routes.
2. On `statify.today` and `statify-meet.web.app`, fetch the library without a validator. Require HTTP 200, the committed bytes, JSON, revalidation directives, an ETag and the exact setup header. Send that ETag in `If-None-Match`. Require the same setup header on HTTP 304 or a fresh HTTP 200 with the matching bytes. Check that other paths omit it.
3. Record device evidence separately. With a signed-in test account and synthetic note, check that a wrong key fails, the correct key restores on a second device and deleting the backup leaves local writing in Saved. Record only the build and outcome. Keep keys and writing out of logs and screenshots.

To pause new setup again, remove the library header and update the corresponding checks and guides in one reviewed change. Verify both response paths on both hosts and allow up to 30 minutes for already opened windows to expire. Preserve existing-key restore, deletion and the 24-hour local recovery area. This rollback must not erase any reader’s notes or backup.

## Android build 19 and the website

[Issue #58](https://github.com/theharithsa/statify/issues/58) keeps all 14 named routes. The signed Android application uses a separate operation on `/api/pauseHistory` for encrypted writing backup. It receives reviewed Firestore explanations alongside the hidden-item response from `/api/reportEdition`. Keep the existing account and app checks, private response headers and the original public `/library.json` path. The preview and guides do not call either API or handle keys. Never use personal writing to test them.

Before admitting testers, verify the [version 4 policy](../site/guides/privacy.html#writing-backup) and [guide links](preview-checks.md#android-build-19-guides) at the actual deployed revision. Check the Android notice, Play disclosures, signed-in backup lifecycle, key rotation, removal, update and offline behaviour independently. A static website check cannot establish those outcomes. A rollback must keep the policy accessible to build 19 readers and retain the routes installed clients use.

## Shared pause route for Android

Before publishing, deploy the authenticated `pausePresence` callable in `us-central1`. Verify both Firestore expiry policies and the publisher’s service-level lookup on `pausepresence`. The exact `/api/pausePresence` rewrite preserves authentication checks and the existing no-store header. Keep the previous 13 paths, including `readArticle` and `recordEvent`, for installed clients. The website sample has no join button and does not call this route. Builds 11 and 13 require a tap. In build 14 an online opening after policy version 3 agreement and sign-in requests a join. Confirm the [signed-out policy](../site/guides/privacy.html#presence), app notice and Play disclosures before shipping the new behaviour.

The publishing job checks all 14 unsigned routes on its selected origin. Confirm both hosts respond with HTTP 401 and `UNAUTHENTICATED` before distributing an Android update. Never perform a live join to test Hosting.

## Verify separately

Check the [workflow run](https://github.com/theharithsa/statify/actions/workflows/firebase-hosting.yml) and the Hosting release marked with the merge commit. The job checks the Firebase origin during setup. When `STATIFY_FORWARD_PAGES` is enabled, the same job checks statify.today directly. The website and its nine guides must match the merged commit. A separate request to a nonexistent path must return the recovery page with status 404. When the custom domain is connected, run the following from that merged revision.

```sh
for host in statify.today statify-meet.web.app; do
  python3.12 scripts/verify_hosting.py --host "$host" --revision "$(git rev-parse HEAD)" --all-routes || exit 1
done
```

The [verification script](../scripts/verify_hosting.py) requires a valid TLS certificate, matching source revisions on the home, Motion Studio, guide, privacy and recovery pages, and an HTTP 401 with the callable error code for unsigned POSTs. It sends no credentials or user IDs. These probes can incur invocation costs. Check signed-in Android behaviour separately before releasing a client which depends on the domain.

## Routing and recovery

The fourteen case-sensitive `/api/<callable>` paths use [Hosting rewrites](https://firebase.google.com/docs/hosting/full-config) to the existing second-generation functions’ Cloud Run service IDs in `us-central1`. This keeps the Hosting job independent of function deployment privileges. The mobile SDK still supplies Firebase Auth and App Check. The static preview never calls these routes. Push workers and schedules have no rewrite. The [Hosting timeout](https://firebase.google.com/docs/hosting/cloud-run) is 60 seconds. Investigate a 504 against total request time, including cold starts and external providers.

A completed file upload is only an intermediate step. A 403 mentioning `run.services.get` during finalisation means Hosting could not inspect a destination. Compare the named service and region with the explicit allowlist. Correct the missing service binding and rerun the failed job on the current main revision. The [first deployment](https://github.com/theharithsa/statify/actions/runs/51649091986) required this correction.

If a release check fails, verify the deployed revision before retrying. A failed check after a successful upload can leave the new release live. Repeat the read-back directly using the recorded SHA. For a broken release, restore a known good Hosting version with compatible API rewrites, revert the source through a reviewed PR and verify both origins again. Rolling back the website leaves stored data and function revisions unchanged. Once build 11 is distributed, keep the presence route even if you restore earlier page content. An old Hosting version without that route would break joining.

## Custom domain

For the apex, use the A and ownership TXT values shown for statify.today by Firebase Hosting. Preserve the ownership record after validation. The www CNAME points to the project Hosting site and the Hosting redirect targets statify.today. Inspect both the authoritative records and Firebase’s host, ownership and certificate states. Verify HTTPS and the redirect path in a browser before switching links or distributing the Android client. Keep the legacy service endpoints for existing app installations.

## Older URLs

Set the repository variable `STATIFY_FORWARD_PAGES` to `true` only after TLS and the Hosting release checks succeed on statify.today. Run the [Pages workflow](../.github/workflows/product-pages.yml) on main. Each legacy HTML page forwards to its own canonical URL, preserving anchors such as `#delete-account` and dropping query strings. Static content remains readable when JavaScript is disabled. To suspend forwarding, set the variable to `false` and rebuild Pages.

## Reading library

[The public library](../site/library.json) is served on Firebase Hosting at `/library.json`. It contains reviewed content only. The first edition uses the Android release candidate’s identical thoughts, reflections and morning stories. The eleven wisdom readings add permanent IDs. No reader identity or history belongs here.

Before editing, check the current reader limits. Keep the seven morning identities, including interests, and the Gentle set fixed. To withdraw one, use its hidden key. Keep at least 60 active ordinary thoughts in each edition, at most 2,048 thoughts total and at most 108 wisdom readings. A thought can use up to 120 Unicode characters on one line. Avoid links and duplicate wording. A reflection needs two or more paragraphs, up to 2,500 characters and 200 words, with one question at the end.

Changing a quoted passage or adding a wisdom ID needs a separate source check. Withdraw the affected passage first if necessary. Deploy the independently reviewed pin to the report service, then update the website pin digest in a reviewed code change before publishing the matching text. Never compute the expected digest from the incoming library. An explanation can be corrected independently. A hold stays in effect until resolved separately.

1. Keep all prior IDs in order. Append compatible entries and preserve retired thoughts. A correction keeps the same identity and the corrected text passes separate editorial review. For a withdrawal, add `thought:<id>`, `reflection:<thoughtId>`, `wisdom:<wisdomId>` or `news:<id>` to `hidden`. Never recycle an ID.
2. Raise the top-level version for every change. Use UTF-8, two-space indentation, one final newline and at most 1 MiB. Change the single Library batch line in both website skill files to reflect the version, thought count and wisdom count. Leave the independent Good things batch receipt intact.
3. Run `python3 scripts/reading_library.py "$(git rev-parse origin/main)"`, then the Hosting tests and both site builds. CI compares the actual base before uploading an artifact. Manual releases use the first parent of the checked commit. For a release check, run `python3 qa/compare_readers.py /trusted/reader/functions` with a trusted checkout of the deployed reader. This local check runs the same edits against the publisher, a cold reader and a reader already serving the current file. It also compares the independently deployed pin set. Keep the reader checkout outside this repository. The public library does not ship on GitHub Pages. The post-deployment check compares exact bytes and requires JSON, the revalidation headers and an ETag.
4. Confirm the live ETag supports a conditional GET and returns fresh bytes after a change. Allow up to five minutes for a warm service to refresh. Test an authenticated report against the new version as well as correction, offline fallback and withdrawal on Android. To recover, publish the last checked content under a higher version with the same history. Never roll the version backwards.

The [library verdict](../.github/workflows/library.yml) accepts only registered same-repository bot branches named `statify-bot/thoughts-YYYY-MM-DD` or `statify-bot/wisdom-YYYY-MM-DD`. It uses the existing bot ID and identity provider, a dedicated `LIBRARY_INVOKER`, and the corresponding `THOUGHTS_JUDGE_URL` or `WISDOM_JUDGE_URL`. The caller receives no editorial keys. Keep federation scoped to the exact repository, actor, branch and workflow. Require the library check on these branches alongside the site and foundation checks. The private judge checks the three allowed paths, immutable earlier records, sources and exact revision. A drop verdict fails the check and exposes only rejected public IDs for revision. A new revision needs a new pass. A missing judge, invalid URL, timeout or stale verdict blocks the bot. Human review remains separate. A passing build does not activate scheduling, automation, secrets or roles.
