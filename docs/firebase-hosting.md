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

## Shared pause route for Android 0.5.0

Before publishing, deploy the authenticated `pausePresence` callable in `us-central1`. Verify both Firestore expiry policies and the publisher’s service-level lookup on `pausepresence`. The exact `/api/pausePresence` rewrite preserves authentication checks and the existing no-store header. Keep the previous 13 paths, including `readArticle` and `recordEvent`, for installed clients. The website’s sample button stays local.

The publishing job checks all 14 unsigned routes on its selected origin. Confirm both hosts respond with HTTP 401 and `UNAUTHENTICATED` before distributing build 11. Never perform a live join to test Hosting.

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
