# Statify tooling continuation

## Website usage controls

The local follow-up to `7b8d41d610f9a5c39aa5b7c7aa78494ffa8820b3` addresses a failed preference write that could re-enable measurement after an offline withdrawal. The switch now explains storage failures. In a disposable Chromium context, the [browser regression suite](../../qa/usage.cjs) passed keyboard activation, cross-tab withdrawal with a genuinely full quota, complete denial of writes and removal, simulated page restoration and reload. The Hosting emulator used local responses and stub providers. Both public package builds passed, as did all 82 foundation tests. The footer switch and status message fit in 16 keyboard checks across widths of 320 and 1280 pixels, light and dark appearance, home, Studio, Privacy and the recovery page. Check the reviewed commit and regional privacy requirements before publication. Live delivery and ingestion are separate checks.

For [issue 36](https://github.com/theharithsa/statify/issues/36) keep [measurement](../../docs/usage.md) isolated from all writing and sample choices. Build both targets. Keep the measurement document exclusive to Hosting and its narrow CSP separate from the parent. Verify both origins against the local Hosting emulator and preserve the 13 production rewrites. Confirm the [browser tests](../../qa/usage.cjs) and rerun them on the reviewed head before deploying. Only the preceding website revision was authorized for publication.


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
