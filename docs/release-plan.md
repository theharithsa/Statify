# Release impact and verification plan

## 0.9.6 · Phone preview framing

[Issue #82](https://github.com/theharithsa/statify/issues/82) updates website framing only. Run the [phone preview checks](preview-checks.md#phone-preview-framing) on the gallery, Saved and the enlarged viewer. After publishing, compare the served stylesheet and repeat the viewer checks. Revert the framing change if the new crop obscures any app controls.

## 0.9.5 · Reader guide and website controls

[Issue #80](https://github.com/theharithsa/statify/issues/80) covers the homepage, shared footer, reader guides and PDF. Check the [reader flow](preview-checks.md#reader-guide-and-website-controls) in both packages. Keep Android release history in engineering and policy records. The website [usage switch](usage.md) starts on for the two existing preview pages only. No changes to Android, the backend or event names.

Verify the revision, served PDF and policy together on Firebase. If a previous opt-out starts measurement or an excluded action reaches the frame, remove the loader or revert this website change with its notice. Preserve stored choices and re-run the browser checks before publishing a correction.

## 0.9.4 · Preview transitions

[Issue #78](https://github.com/theharithsa/statify/issues/78) adjusts the interactive homepage. Keep the existing screenshots, downloads, public sample copy, opt-in measurement scope and Android app unchanged. Verify the [browser checks](testing.md#preview-motion) and [visual checks](preview-checks.md#preview-transitions) before release. Confirm the public revision and rerun the controls on statify.today after Firebase publishes.

If a browser shows a blank preview, a mismatched link or unreadable labels, revert the website change together and check both editions, Saved, sharing and reduced motion again.

## 0.9.3 · Android screenshots

[Issue #76](https://github.com/theharithsa/statify/issues/76) refreshes the public preview and guide using [Android 0.13.0 (25)](https://github.com/theharithsa/statify-mobile-android/tree/2e91f5146535a121772792932f1cb6f9ea2ea127). Review [both website packages](preview-checks.md), keep the existing media paths, check the revision on Firebase Hosting and compare the deployed images and downloads with the checked files. This website release leaves Android, the reading library, analytics and all API routes unchanged.

For recovery, revert the website change as a unit, including the navigation, samples, related tests and media. Use a fresh version on the restored links if old downloads are cached. Run the site checks and verify the deployed revision again.

## 0.9.2 · Link a phone

[Issue #74](https://github.com/theharithsa/statify/issues/74) updates the [Android guide](../site/guides/product.html#link-device), [device privacy notes](../site/guides/privacy.html#devices), settings, terms and technical guide for Android 0.13.0 (25). Keep version 6, the 100-account limit, public library, site design and optional measurement unchanged. These instructions apply to readers who have build 25 installed. Check actual track availability separately.

Run the [linking walkthrough](preview-checks.md#android-build-25-linking) against both generated packages. Confirm the served guides match the checked revision after publication. Verify sign-in, approval, restore, refusal, expiry and removal separately on Android and the service. If labels or steps change, correct the affected guides together in a reviewed patch. Keep the relay disclosure visible while the service is active.

## 0.9.1 · Preview controls

[Issue #72](https://github.com/theharithsa/statify/issues/72) updates the [local controller](../site/usage.js) and [isolated browser checks](../qa/usage.cjs). Run the [verification steps](usage.md#verification) with a delayed frame and a fresh opt-in. Check both packages and confirm the served controller matches the reviewed revision. If counts or consent checks fail, restore the 0.9.0 controller through a reviewed patch. Preserve the consent key, receiver, public guides, library, Hosting routes and Android testing links. The existing policy covers optional preview counts and the same exclusions. No Android or backend change is required.

## 0.9.0 · Android closed test

[Issue #70](https://github.com/theharithsa/statify/issues/70) covers the [public test invitation](../site/index.html#closed-test), optional [measurement](usage.md), Android 23 guides and [policy version 6](../site/guides/privacy.html#policy-notes). Verify the 100-account service limit and tester group before inviting readers. Confirm the [two packages](preview-checks.md#android-build-23-guides), all 14 routes and the correct policy revision on both hosts. Keep the Android notice, device access, service and Play disclosures in step before release. Verify actual enrolment, signed-in sync, key transfer and removal on devices separately. Confirm each Play track before announcing availability.

If an invitation breaks, retain the app guide, support and policy. Correct the affected link or withdraw the invitation using a reviewed change. Do not revert policy 6 once build 23 is distributed. The test uses the existing Group and Play test track. The website does not create memberships, grant accounts or install the app.

## 0.5.0 · Android reader companion

[Issue #38](https://github.com/theharithsa/statify/issues/38) updates the site, nine-guide package and Hosting routing. It does not change app code, enable usage tracking, migrate user data or change permissions. The website maintainer verifies the callable, its expiry policies and service lookup permission before merging. On main, Firebase Hosting publishes automatically. Keep the previous 13 routes alongside the new one.

Check the [preview](preview-checks.md) and [Hosting procedure](firebase-hosting.md#verify-separately). Record the merge SHA, workflow, source revision on both hosts and all 14 unsigned denials in the release handoff. Hold the Android rollout if verification fails. Before build 11 reaches testers, the previous site revision is `0142e949d7202363b71af5c8616a0ba5e01e5378`. Afterwards a recovery must keep the new route.

## Release checklist

Record the maintainer model and [delivery path](../.agents/skills/app-launchpad/references/github-release.md#choose-the-delivery-path).
When the owner chooses a weekly cadence, record the window and time zone,
version policy, milestone, candidate revision and urgent-patch path.
See [weekly release cadence](../.agents/skills/app-launchpad/references/github-release.md#weekly-production-releases-with-frequent-staging).

| Release record | Evidence to fill in |
| --- | --- |
| Change and owner | Issue, outcome, PR and authorization |
| Candidate | Version, checked head, merge and artifact identity |
| Deployment | Environment, workflow run, attempt and observed outcome |
| Impact | UI, contracts, data migrations and config bindings |
| Operator readiness | Telemetry, recovery target and rollback constraints |
| Checks | Predeploy gate, postdeploy verification and docs review |

## Production documentation review

Review these files in the release PR and record the decision under **Documentation impact**.

- **README.md** — reconcile the shipped highlights, current version references, setup commands, screenshots, and links to the app and docs.
- **CHANGELOG.md** — write a dated entry for the version with shipped changes, compatibility notes and any operator action.
- **SECURITY.md** — confirm supported versions, access and data boundaries, and the private reporting route. Keep sensitive operational details in private runbooks.
- **Affected guides** — update product, technical, settings, SDLC, CI/CD, contribution, and operator Markdown when the release changes their instructions. Verify generated references and public-site links.

Record why an unaffected guide still applies. Build and check the curated docs
before approval. Follow the [first-time reader walkthrough](../.agents/skills/app-launchpad/references/product-launch.md#first-time-reader-walkthrough) on the candidate and verify the public URLs and source revision after publishing.

Record the applicable [risk-based checks](../.agents/skills/app-launchpad/references/testing.md#checks-by-change-risk),
approval and release/restore evidence. Record explicit exclusions for layers the project does not use.
After an app deployment, verify version/SHA, service revisions, public/protected routes, and docs separately. For enabled telemetry, record transport and tenant evidence separately. Do not write customer data for verification without authorization.

After tag/release verification, check that shipped issues and merged PRs use the
release milestone, including items previously in backlog triage. Close released
milestones only after all intended work is resolved; record unfinished work in its
next agreed milestone. Verify GitHub state rather than treating a local changelog
as milestone-closure evidence.

Track SDLC events from intake/development through review/checks/merge, release/deployment, runtime verification and rollback. Document source authority, stable IDs, safe fields, delivery/recovery, and source-to-tenant proof separately from application signal evidence.
