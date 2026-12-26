## Reader guide and website controls · 0.9.5 · 26 December 2026

[Issue #80](https://github.com/theharithsa/statify/issues/80) follows [website 0.9.4](https://github.com/theharithsa/statify/commit/99708dc98c834492e3d24acb30fdb033525e1775). The builder shares one footer across visible routes. Both packages check reader links, the MIT credit and the absence of release labels in task instructions. Test defaults and withdrawals against isolated Hosting. Review the [browser results](../../docs/preview-checks.md#reader-guide-and-website-controls) and verify live bytes and the receiver separately after publishing.

## Android screenshots · 0.9.3 · 26 December 2026

[Issue #76](https://github.com/theharithsa/statify/issues/76) follows [website 0.9.2](https://github.com/theharithsa/statify/commit/921f114dd86741936ecc89c43f0d3cef39f97fbf). The app link now targets the gallery. Public site tests check that both layouts include matching images, PDF, MP4 and poster. The PDF has a binary attribute. Run the repository checks before merging. Confirm the published revision and compare media with the checked files after Hosting completes.

## Linking a phone · 0.9.2 · 26 December 2026

[Issue #74](https://github.com/theharithsa/statify/issues/74) follows [website 0.9.1](https://github.com/theharithsa/statify/commit/c1e6f0126e85e15c2f65f5e78e948df1e3d0d56e). Keep both packages covered by the [build 25 guide tests](../../tests/test_public_docs.py). Check the local links, legacy labels and failure guidance. Use the [release plan](../../docs/release-plan.md#092--link-a-phone) before publishing. Device and service tests run separately.

## Preview controls · 0.9.1 · 26 December 2026

[Issue #72](https://github.com/theharithsa/statify/issues/72) follows [website 0.9.0](https://github.com/theharithsa/statify/commit/0d56051b02e8a8bdbaa7bbe66350b09b5118343b). Keep the frame isolated and the provider stubbed. The [browser suite](../../qa/usage.cjs) delays the receiver, revokes consent with a pending tap and checks the page view, first 11 actions and overflow. Check both site packages, local links and the unchanged receiver before [publication](../../docs/release-plan.md#091--preview-controls).

## Closed test packaging · 26 December 2026

[Issue #70](https://github.com/theharithsa/statify/issues/70) follows [website 0.8.1](https://github.com/theharithsa/statify/commit/2d9205b16727c35ca798651d8b5a77b996190adc). Verify the public test links and the local badge on both Hosting and Pages with [public guide checks](../../tests/test_public_docs.py). Run [consent checks](../../docs/usage.md) with the Hosting emulator. The home page has four new permitted labels for the invitation and outbound links. No completion or account result is inferred. Keep both policy versions accessible, verify app-side actions separately and preserve the existing routes and library header.

Local Python 3.12 checks passed with 120 tests and Ruff. The demo Hosting emulator and Chromium 160 passed consent, isolation, forged action rejection, feedback exclusion, offline withdrawal, cross-tab and blocked storage tests with a stub receiver. This run sent no real analytics. Verify live ingestion separately.

## Library response and backup availability · 26 December 2026

[Issue #68](https://github.com/theharithsa/statify/issues/68) follows [website 0.8.0](https://github.com/theharithsa/statify/commit/95c87074ddf108c3b2b74e7e06cfbc07c45f3463). The [setup signal](../../docs/firebase-hosting.md#closed-test-backup-availability) belongs only to the Firebase Hosting library response. Builds 20–22 recognise it for 30 minutes. Deployment needs no new API rewrites or change to library 6.

Run the [library checks](../../tests/test_library_hosting.py), both package builds and the [verifier](../../scripts/verify_hosting.py) against both origins at the merged revision. Check unconditional and ETag requests. During rollback, remove the signal, adjust tests and guides together, then check both domains again. Treat signed-in restore as a separate Android result.

## Publication compatibility · 25 December 2026

[Issue #48](https://github.com/theharithsa/statify/issues/48) starts at [the 0.6.1 release](https://github.com/theharithsa/statify/commit/bd81b3533d1a15447c3ad8a18c13fdc98e252bf8). The [shared cases](../../tests/test_library_hosting.py) gave matching decisions on 22 edits in the publisher and both reader states. The independent pins matched. No library edit ships in this change. Recheck the deployed version and both origins after publication.

## Reading data and isolated measurement · 25 December 2026

[Issue #46](https://github.com/theharithsa/statify/issues/46) builds on [website #45](https://github.com/theharithsa/statify/pull/45) at `e497dde72360c6c06dd85909752c733b909a2a13`. The [walkthrough](../../docs/preview-checks.md#reading-library-and-website-privacy) covers the local package and browser checks. The [library](../../docs/firebase-hosting.md#reading-library) and two verdict paths remain independent of the [optional website measurement](../../docs/usage.md).

All 110 local tests, Ruff and both package checks passed. The tests covered increasing versions, Android field lengths and reflection paragraphs, preserved identities, hidden records, canonical bytes, rejection of stale bot responses and opt-in isolation. No cloud deployment or live telemetry is established by these tests. Confirm the deployed revision, content bytes, revalidation, signed-in Android behaviour, private judge permissions and the separate receiver before reporting those as verified.

## Daily file validation · 25 December 2026

[Issue #40](https://github.com/theharithsa/statify/issues/40) adds a synchronous, keyless bot check. Seven local workflow tests passed using a fake HTTP transport, including refusal of forks and stale verdicts. Keep the live identity and required check setup for separately approved verification.

Reviewed from `19f423d6b7f1498ca2ef96dec9a2e60e3139443b`. The website build validates the file and both service status lines on all events. Test both package layouts, corrupt and oversized input, unexpected links, disabled batches and stale responses. Verify the final SHA and uncached file on both Hosting origins after deployment. Local tests establish no live judge or deployment result.

## Android route and verification · 25 December 2026

Website 0.5.0, [issue #38](https://github.com/theharithsa/statify/issues/38), reviewed from `0142e949d7202363b71af5c8616a0ba5e01e5378`. The exact `pausePresence` rewrite joins the previous 13 paths. The post-deploy job verifies every unsigned denial. Confirm the deployed service and scoped lookup before main, then [check both origins](../../docs/firebase-hosting.md#verify-separately) against the merge and record the result. No live writes are part of the verification. 82 foundation tests passed, including the simulated missing presence route and both package layouts.

# Statify tooling continuation

[Website issue 1](https://github.com/theharithsa/statify/issues/1) covers adoption of the [App Launchpad 1.20.0 source](https://github.com/theharithsa/app-launchpad-template/tree/ca35d3a7728cf3b42d1317639dc1c9efc7b8f6d7) in the public website repository. The inspected base is `fca7e52d609a9543ee4d370920f160336867873b`.

The [catalog](../catalog.json) registers the website and tooling with separate responsibilities. The foundation fixture copies the active website entrypoints without duplicating video and PDF assets for every catalog test. The public builder uses the Statify manifest, media and guide fragments. The existing Pages workflow handles deployment.

On the local working tree, `python3.12 scripts/check_foundation.py --ready` passed. With strict encoding warnings, `PYTHON=python3.12 sh scripts/check.sh` passed all 62 tests, including 11 foundation tests and 14 service catalog tests. These results precede the published candidate.

## Review and next checks

- Run the [tooling checks](SKILL.md) on the candidate commit and inspect the PR’s Linux and Windows results. Confirm the package targets `theharithsa/statify`.
- Verify branch rules and [Project](https://github.com/users/theharithsa/projects/10) intake against GitHub. Use the actual PR, release and Pages records for delivery state. Local validation does not establish deployment or a published version.
- There is no runtime telemetry or database migration for these tools. If publication fails, inspect the package run, Pages settings and deployment permissions before retrying.

Issue #6 adds privacy to the builder’s explicit fragment list at the 5935788 base. The public documentation suite confirms the support and deletion mailto links, visible addresses, subject and anchors. The local build and link checks passed. Verify the published artifact separately from CI.

Issue #8 extends the public documentation checks at base 13d5fc3. The eight local public documentation tests passed, including the Android support alias and separate learning and account deletion links. The builder and publishing workflow are unchanged. Compare the deployed learning and privacy pages with the merged revision.

Issue #10 starts from website base 4524485. Updated the generated title and metadata and added package checks for the two edition samples, versioned app guidance, cloud history controls and the Android releases link. The local package build, link checks and 67 tests passed. The existing public file allowlist, source revision marker and publishing workflow remain in force. Compare the PR’s aggregate check and deployed home and privacy pages with the actual candidate.

## Firebase Hosting and the new home

[Issue 12](https://github.com/theharithsa/statify/issues/12) starts from `074e1d6`. The root build packages nine guides, the C3 flight and the sample reader. Local Chromium checks passed at 320, 396 and 1366 pixels, with a separate no-script path. Validate the root and legacy builds independently. Use [the runbook](../../docs/firebase-hosting.md) for live checks, deployment identity and rollback. Track TLS, all 13 unsigned requests and the Android rollout separately. The [Android change](https://github.com/theharithsa/statify-mobile-android/issues/18) keeps Google and publisher traffic separate.

[Issue 14](https://github.com/theharithsa/statify/issues/14) follows the [first Firebase deployment](https://github.com/theharithsa/statify/actions/runs/51649091986) at `65dd7c1`. Finalising the release needed the service-specific lookup documented in [the deployment guide](../../docs/firebase-hosting.md). The second attempt published that revision. All 13 unsigned requests returned the expected denial on the default Firebase origin. The revised smoke test now checks every guide and switches to the custom domain when forwarding is enabled.

## Routing for issue #16

The Hosting configuration adds pausePresence beside pauseHistory and retains legacy routes. Compared 12 app calls with 14 allowed routes. Local Python 3.12 passed 73 cases, including typed route tests and public guide packaging. Main requires foundation. The new function, expiry policies and publisher lookup must be verified before a merge deploys the new site. No service IAM or runtime changes were made by this PR.
## Ownership check for #17

Applied App Launchpad candidate f074435 to the service check and Git fixtures. Local Python 3.12 checks passed with encoding warnings treated as errors. Verified the website main rule requires foundation. Read back CI on the current PR before merging. Existing app builds and deployment targets are unchanged.

## Standalone studio · #32

Reviewed the 97466f2 site package, the deployment workflow and the 14-callable contract. Added a static alias, a Pages subdirectory and source revision verification. The isolated demo Hosting emulator served the clean URL and redirected the trailing slash. All eight targeted Hosting tests passed, including a simulated missing studio. The full local suite passed 79 tests. Ruff and Node syntax checks passed. No Firebase resource was changed. Require the approved predecessor and its backend prerequisites before promotion.

## Website release boundary (#32)

The proposed pausePresence endpoint returned 404 before website publication. The site has no dependency on it. The combined change retains all 13 installed-client rewrites and adds only the studio alias and redirect. The earlier presence prerequisites apply when that API is added. Verify the published merge revision across the custom domain and all unsigned route denials using the [Hosting runbook](../../docs/firebase-hosting.md).

## Homepage tour · #34

Starting from `48528d11d918a98b6f628ffcb62d74bedfc73f1c`, the builder includes two local tour assets for the landing shell and a mount-specific Studio link in desktop navigation. The Studio, guides and recovery pages retain their own shells. Both site packages are covered by the tour isolation test in [the public docs suite](../../tests/test_public_docs.py). No change to Hosting rewrites, credentials, deployments or data access. Follow the [local review path](../../docs/preview-checks.md#homepage-tour) before promotion. The owner decides whether to merge the website PR, which would publish through the existing workflow.
