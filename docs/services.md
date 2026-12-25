# Statify website services

The [catalog](../skills/catalog.json) identifies two maintained services. The [website](../skills/service-website/SKILL.md) owns the fictional preview, artwork, guide copy, public support paths, the [daily file](firebase-hosting.md#one-good-thing), [shared library](firebase-hosting.md#reading-library) and [optional website measurement](usage.md). [Foundation tooling](../skills/service-foundation-tooling/SKILL.md) validates the repository and packages the reviewed HTML, assets and links for [Firebase Hosting](firebase-hosting.md) and existing Pages addresses. The tooling also verifies the explicit Android API routes.

The website runs without a Statify account or backend connection. The [Android app](https://github.com/theharithsa/statify-mobile-android) and its backend are delivered separately. Match public guidance to the intended Android and backend versions and identify any release still being tested. Only reviewed public content may enter the shared catalog. Keep private drafts, account data and service credentials out of the website.

Review the [service ownership contract](../.agents/skills/app-launchpad/references/services.md) and [catalog schema](../schemas/catalog.schema.json) before changing service boundaries. A passing site build validates package structure and local links. It cannot establish deployment status, app availability or policy accuracy.

## Service ownership in pull requests

The foundation check compares each source path with the base and proposed service inventories. Changes under a registered path require substantive edits to that service’s registered skill and continuation. A move between services affects both. Retain an owner’s records when retiring source. Unmapped changes still require a registered repository skill. Check the committed candidate with `python3 scripts/check_foundation.py --pr-base origin/main`.
