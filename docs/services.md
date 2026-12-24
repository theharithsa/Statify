# Statify website services

The [catalog](../skills/catalog.json) identifies two maintained services. The [website](../skills/service-website/SKILL.md) owns the fictional preview, artwork, guide copy and public support paths. [Foundation tooling](../skills/service-foundation-tooling/SKILL.md) validates the repository and packages the reviewed HTML, assets and links for [Firebase Hosting](firebase-hosting.md) and existing Pages addresses. The tooling also verifies the explicit Android API routes.

The website runs without a Statify account or backend connection. The [Android app](https://github.com/theharithsa/statify-mobile-android) and its backend are delivered separately. Match public guidance to the intended Android and backend versions and identify any release still being tested. Keep the private thought catalog, account data and service credentials out of the website.

Review the [service ownership contract](../.agents/skills/app-launchpad/references/services.md) and [catalog schema](../schemas/catalog.schema.json) before changing service boundaries. A passing site build validates package structure and local links. It cannot establish deployment status, app availability or policy accuracy.
