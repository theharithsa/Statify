---
name: service-foundation-tooling
description: Maintain Statify repository checks, service registration, public site builder and GitHub Actions. Use for changes to the tooling or delivery pipeline.
---

# Statify foundation tooling

## Website usage controls

For [issue 36](https://github.com/theharithsa/statify/issues/36) keep [measurement](../../docs/usage.md) isolated from all writing and sample choices. Build both targets. Keep the measurement document exclusive to Hosting and its narrow CSP separate from the parent. Verify both origins against the local Hosting emulator and preserve the 13 production rewrites.

Keep the switch and its linked status message together in the shared footer and standalone Studio. Run [both package assertions](../../tests/test_usage_hosting.py) and the [browser suite](../../qa/usage.cjs) using the [local prerequisites](../../docs/testing.md). Check the recovery page can change the site preference without starting a frame. Verify www, Pages and previews never start the providers.


The repository owner `theharithsa` maintains the Python standard-library scripts and GitHub Actions workflows. Read the [catalog](../catalog.json), [continuation](continuation.md) and [service contract](../../.agents/skills/app-launchpad/references/services.md). For preview content and visual acceptance, use the [website skill](../service-website/SKILL.md).

## Hosting deployment

Review [the deployment guide](../../docs/firebase-hosting.md), `firebase.json`, the Hosting workflow and `scripts/verify_hosting.py` together. Keep root recovery links and a canonical link on each guide. Verify matching routes in the Android client. The build job has no cloud identity. Reject stale deployment heads. Verify both the default origin and statify.today with the exact source SHA. Keep deployments limited to Hosting.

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

A successful upload can still fail during finalisation. Compare the Cloud Run service named in the error with the explicit route list. Grant only the documented service lookup on that destination. Run the [verification script](../../scripts/verify_hosting.py) against the certificate-validated origin. Check every guide’s revision and the unknown-route response. Exercise all 13 unsigned denials during a domain migration. Keep pausePresence out of the website release. Before adding its rewrite in a later change, verify the deployed function, both expiry policies and service lookup permission. Update the allowlist and regression test together. Keep readArticle and recordEvent for older clients. Verify the demo never calls the presence route. The ordinary workflow probes one endpoint.

## Service ownership in pull requests

Check the committed pull request against its base with `python3 scripts/check_foundation.py --pr-base origin/main`. Every matching service in either inventory needs a substantive change to both its skill and its continuation. A rename touches both sides. Unmapped work still requires a registered skill. Reject spacing or line ending changes alone. Run `python3 -m unittest discover -s tests -p test_service_gate.py` in a Git checkout for regression coverage.

## Motion Studio packaging

Build [Motion Studio](../../site/motion-studio.html) from the dedicated template and explicit asset list. The Firebase alias `/motion-studio` serves the standalone HTML. Redirect its trailing slash to the alias. Keep the 13 API rewrites exact and reject unknown paths. On Pages, package `motion-studio/index.html` under the repository mount. The legacy redirect must keep only the hash. Verify the deployed alias with the same SHA as the home page using [the Hosting checker](../../scripts/verify_hosting.py). Test both builds and the missing-page failure before approval.

## Landing page assets

Keep `journey.css` and `journey.js` in the [static allowlist](../../scripts/build_public_docs.py). Load them only for the homepage. The primary navigation uses the clean Studio path on Hosting and the directory index on Pages. Check both builds, the guide and recovery shells, all six section IDs and the three matching print sizes in [public site tests](../../tests/test_public_docs.py). Never ship browser recordings or the source study through the site package.
