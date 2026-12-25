# Statify website security

## Report a vulnerability

[Send a private report to the Statify maintainer](https://github.com/theharithsa/statify/security/advisories/new). Include the affected URL or source revision, the impact and the smallest steps that reproduce the issue with fictional data. Omit personal details, credentials, access tokens and private logs. Please keep vulnerability details out of public issues and pull requests.

## Scope

The current website deployment and the default branch of this repository receive security fixes. Reports can cover the preview, published documents and media, the static build or the GitHub Actions workflows. For an Android issue, follow the [Android repository’s security policy](https://github.com/theharithsa/statify-mobile-android/security/policy).

Anyone can read the public pages. Reading choices and feedback stay in page memory. The tab holds theme and motion settings in session storage. It does not request your location, register for notifications, connect to a user account or send feedback to a model. The static preview makes no service calls. Firebase Hosting forwards Android requests to named functions that verify authentication and App Check. GitHub hosts older links and describes [what Pages records](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

## Publishing access

Treat every file included in either site artifact as public. The [Firebase workflow](.github/workflows/firebase-hosting.yml) deploys the checked site from main with a short-lived identity and verifies all 14 unsigned denials. Keep keys, real user records, private logs and unpublished material out of source files and build output. The [publication workflow](.github/workflows/product-pages.yml) packages pull requests with read access to source. Only its default-branch deployment job receives permission to publish through the `github-pages` environment.
