---
name: service-foundation-tooling
description: Maintain Statify repository checks, service registration, public site builder and GitHub Actions. Use for changes to the tooling or delivery pipeline.
---

# Statify foundation tooling

The repository owner `theharithsa` maintains the Python standard-library scripts and GitHub Actions workflows. Read the [catalog](../catalog.json), [continuation](continuation.md) and [service contract](../../.agents/skills/app-launchpad/references/services.md). For preview content and visual acceptance, use the [website skill](../service-website/SKILL.md).

## Reader guides and shared footer

Keep reader navigation separate from engineering and policy navigation in [the builder](../../scripts/build_public_docs.py). Use one footer on all visible routes, including errors and Motion Studio. Derive the GitHub destination from the configured repository. Test the credit against LICENSE, each shortcut against its target and the compact controls in [both packages](../../docs/testing.md#reader-guide-and-website-controls).

Preserve the historical off value and the full-storage withdrawal marker. Exercise a new browser on the homepage and Studio, verify the default is distinct from explicit agreement, then test withdrawal and reload. Keep the external receiver stubbed during QA.

## Publishing preview media

The landing navigation in `scripts/build_public_docs.py` links The app to `#screens`. Preserve the interactive `#preview` anchor as well. Use `tests/test_public_docs.py` to check both output layouts for direct screenshot links, alt text, image dimensions, file signatures and versioned guide links. Keep PDFs binary in `.gitattributes` to preserve byte offsets. Check live bytes after publishing.

## Device guide checks

Run the [public guide tests](../../tests/test_public_docs.py) for changes to device linking or backup guidance. Keep the build 25 ordering check for both output paths. Test the single-use encrypted transfer, expiry, removal and replay retention wording separately from legacy recovery instructions. Verify the [keyboard walkthrough](../../docs/preview-checks.md#android-build-25-linking) when navigation changes. Do not place real transfer data in fixtures.

## Hosting deployment

Review [the deployment guide](../../docs/firebase-hosting.md), `firebase.json`, the Hosting workflow and `scripts/verify_hosting.py` together. Keep root recovery links and a canonical link on each guide. Verify matching routes in the Android client. The build job has no cloud identity. Reject stale deployment heads. Verify both the default origin and statify.today with the exact source SHA. Keep deployments limited to Hosting.

### Delayed measurement frame

Exercise the [browser suite](../../qa/usage.cjs) with the real controller and receiver, a local Hosting emulator and a stub analytics provider. Delay the frame script to verify that the first 11 permitted taps follow the page view, additional early taps disappear and later taps still count. Turn analytics off with a pending action and check that the next session starts clean. Keep the same [action names and privacy boundary](../../docs/usage.md).

### Public Android test

Run [package checks](../../tests/test_public_docs.py) on both layouts. Keep Google enrolment, Play invitations and feedback as links activated only by the reader. Serve the approved badge locally. The [website measurement tests](../../qa/usage.cjs) must use an isolated demo origin and stub receiver. Wait for the receiver in the frame before checking its actions. Restrict test link labels to the home page and require a trusted action while measurement is enabled. Never collect URLs, app installation outcomes, member details, support clicks or private content. Review [rollback](../../docs/release-plan.md#090--android-closed-test) separately from app delivery.

### Writing backup availability

Check the [Hosting control](../../docs/firebase-hosting.md#closed-test-backup-availability), [library tests](../../tests/test_library_hosting.py) and [live verifier](../../scripts/verify_hosting.py) together. Keep `X-Statify-Backup: restore-verified-v4` scoped to the exact `/library.json` response. Reject a missing, wrong or duplicated value. Check fresh and conditional GETs on both hosts, including 304 responses and exact bytes for 200 responses. Do not place this signal in HTML, the library content or the Pages package.

Android builds 20–22 share the 30-minute setup window. Coordinate removal with guide and test changes. Verify expiry without disturbing existing backups or local recovery. Keep Hosting results separate from signed-in device evidence.

## Reading release and browser isolation

Protect the live catalog using the [reader comparison](../../qa/compare_readers.py) and the [publishing sequence](../../docs/firebase-hosting.md#reading-library). Preserve the seven morning identities and Gentle entries. Use a hidden key for withdrawals. A verse correction or addition requires an independently verified service pin before publication. Keep the signed release’s limits on thoughts, reflection text, wisdom, and minimum rotation coverage. Check history on manual releases too.

Check Android field limits and reflection structure before a correction. A reflection uses at least two paragraphs, one blank line between them, up to 200 words and one closing question. A malformed row can invalidate the whole update.

Validate [reading history](../../scripts/reading_library.py) against the actual PR base and push predecessor. Keep the reviewed seed digest fixed, IDs stable and prior inactive lines intact. Verify a release with exact bytes for both files, the controller and isolated frame. Keep the [library verdict](../../.github/workflows/library.yml) separate from the news verdict. Authorize the registered same-repository actor and intended judge before requesting a short-lived identity. These jobs must never check out PR code or receive editorial credentials.

Run the [history checks](../../tests/test_library_hosting.py), [verdict fixtures](../../tests/test_library_action.py), [isolation tests](../../tests/test_usage_hosting.py) and [browser suite](../../qa/usage.cjs) before publication. Verify both package layouts. Never move the measurement script into the main document or exempt analytics from the policy page.

## One good thing

Review the [bot verdict](../../.github/workflows/good-things.yml) with its [offline guard tests](../../tests/test_good_things_action.py). Authenticate only that bot in this repository. Fail on missing, stale, conflicting or non-200 replies. Keep the judge independent of Hosting, without checkout, GitHub writes or a second service call.

Run the [file checks](../../scripts/good_things.py) in every site build. Test the 12-candidate PR and seven-item publishing limits under the correct GitHub events. Keep [Hosting checks](../../scripts/verify_hosting.py) tied to the exact committed bytes, JSON content type and no-store cache directive. Keep the legacy Pages artifact free of JSON. The static build cannot establish factual accuracy. Source checking and editorial decisions belong to the private Firebase functions. Follow the [Hosting instructions](../../docs/firebase-hosting.md#one-good-thing) for emergency updates.

## Contracts

| Component | Responsibility |
| --- | --- |
| `scripts/check_foundation.py` | Validate project and service metadata, template provenance and the registered skill change on a pull request. Use `--ready` for the discovery check. |
| `scripts/schema_validation.py`, `scripts/contracts.py`, `scripts/skill_catalog.py` | Keep [schema definitions](../../schemas/README.md), paths, dependency graphs, skill descriptions and diagnostics consistent. Catalog commands are metadata. |
| `scripts/check_links.py`, `scripts/check_docs_impact.py` | Check local Markdown links and the PR’s documentation decision. |
| `scripts/build_public_docs.py` | Build the public site from the guide manifest, selected HTML fragments, styles, scripts and media. Validate local links and anchors before copying to an empty output directory. Keep public email actions in the reviewed privacy and learning fragments. Keep the HTML title and metadata aligned with the two edition times. Test both sample controls, the Android releases link, history retention, each deletion subject and Android support alias in tests/test_public_docs.py. Retain HTTPS validation on manifest links. |
| `scripts/add_service_skill.py` | Register planned services with a catalog entry, service skill and continuation. Activate only after checking ownership, paths and test commands. |
| `scripts/repository_ruleset.py` | Preview repository protections locally. Apply only with authority and verify the result on GitHub. |
| `.github/workflows/project-*.yml` | Reconcile issue types, milestones and project sprint metadata. Check actual board state before claiming completion. |

Use UTF-8 and LF output. Keep POSIX and Windows path validation aligned. If service registration stops, inspect processes and changes before recovering a stale `.catalog.lock` or `.catalog.next` file. Keep the catalog’s last reviewed revision tied to an inspected commit. Missing history can generate a warning. Follow [template versioning](../../docs/versioning.md) for upgrades.

## Checks and delivery

- With Git, Python 3.12 and a POSIX shell, run `PYTHON=python3.12 sh scripts/check.sh`. Run `python3.12 scripts/check_foundation.py --ready` when changing project decisions. The [foundation fixture](../../tests/test_foundation.py) copies the website entrypoints for active service validation and skips large media. Public package tests copy the media separately.
- [Foundation](../../.github/workflows/foundation.yml) lints Python and workflows, then checks the supported Python floor and latest Python 3 on Linux and Windows with strict encoding warnings. Confirm the aggregate result on the actual PR.
- The [Pages workflow](../../.github/workflows/product-pages.yml) uses Python 3.12 and `python3 scripts/build_public_docs.py --output dist/public-docs --publish-for "$GITHUB_REPOSITORY"`. Keep the repository identity `theharithsa/statify` and mount `/statify/` aligned in [public site metadata](../../docs/public-guides.json). Check the Pages artifact for unintended files.
- Packaging reads source with the built-in token. Default-branch deployment needs Pages enabled and grants `pages: write` and `id-token: write` to the deployment job. Inspect the Actions run and the deployed source revision separately. After a bad deployment, revert the change through review, republish and verify the restored behavior.
- These scripts have no application database or runtime monitoring integration. Use check logs and publication records under the [evidence policy](../../.agents/skills/app-launchpad/references/evidence.md). Keep synthetic examples and public-safe evidence only.

## Confirm a Hosting release

A successful upload can still fail during finalisation. Compare the Cloud Run service named in the error with the explicit route list. Grant only the documented service lookup on that destination. Run the [verification script](../../scripts/verify_hosting.py) against the certificate-validated origin. Check every guide’s revision and the unknown-route response. The workflow verifies all 14 unsigned denials after publishing. Before adding or restoring the `pausePresence` rewrite, verify the deployed callable, both expiry policies and service lookup permission. Keep the allowlist and regression tests aligned, including `readArticle` and `recordEvent` for older clients. Check both hosts before releasing Android build 11. Never join a live edition during Hosting checks.

## Service ownership in pull requests

Check the committed pull request against its base with `python3 scripts/check_foundation.py --pr-base origin/main`. Every matching service in either inventory needs a substantive change to both its skill and its continuation. A rename touches both sides. Unmapped work still requires a registered skill. Reject spacing or line ending changes alone. Run `python3 -m unittest discover -s tests -p test_service_gate.py` in a Git checkout for regression coverage.

## Motion Studio packaging

Build [Motion Studio](../../site/motion-studio.html) from the dedicated template and explicit asset list. The Firebase alias `/motion-studio` serves the standalone HTML. Redirect its trailing slash to the alias. Keep the 14 API rewrites exact and reject unknown paths. On Pages, package `motion-studio/index.html` under the repository mount. The legacy redirect must keep only the hash. Verify the deployed alias with the same SHA as the home page using [the Hosting checker](../../scripts/verify_hosting.py). Test both builds and the missing-page failure before approval.

## Landing page assets

Keep `journey.css` and `journey.js` in the [static allowlist](../../scripts/build_public_docs.py). Load them only for the homepage. The primary navigation uses the clean Studio path on Hosting and the directory index on Pages. Check both builds, the guide and recovery shells, all six section IDs and the three matching print sizes in [public site tests](../../tests/test_public_docs.py). Never ship browser recordings or the source study through the site package.
