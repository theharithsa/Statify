# Statify website changelog

## 25 December 2026 · statify.today

- Added a moving C3 butterfly, 6 am and 6 pm links, a light and dark Android preview and reduced motion support.
- Added site and guide delivery through a [Firebase Hosting workflow](.github/workflows/firebase-hosting.yml). See [routing and recovery](docs/firebase-hosting.md) for the 13 app paths and how to check a release.

## [Unreleased]

- Kept website analytics off after offline withdrawal, including when the browser runs out of storage. The footer now explains the default, browser privacy controls and any unsaved change.
- Added a browser-wide analytics switch, an isolated frame for performance monitoring and Google Analytics, and an updated privacy guide. Private writing, category choices and reactions stay outside measurement.
- Kept the deployed site at [the approved tour](https://github.com/theharithsa/statify/pull/35). See the [review notes](docs/usage.md) for validation and recovery.

### Changed

- [Issue 10](https://github.com/theharithsa/statify/issues/10) updates the Android 0.4.0 beta guides for two daily thoughts, optional nearby reporting, shared briefs and publisher links. The preview now uses morning and evening artwork and includes an edition without a story.
- Added directions for private lines, device saves and optional cloud history, including what gets deleted by each control. Updated the privacy policy and kept the support, account deletion and learning removal links.
- The Android releases link replaces the original design review in the footer. The prototype walkthrough remains available as historical material. Website packages identify their source commit.

### Initial preview

- A public preview of Statify’s six-hour editions, with the Android butterfly mark, typography, animated linework and light and dark themes.
- The Android design PDF and walkthrough alongside guides to the product, proposed backend and approach to learning from reader feedback.
- A GitHub Pages build for the website at `/statify/`. The preview uses fictional content and keeps feedback in browser memory.

[Website issue](https://github.com/theharithsa/statify/issues/1) · [Android repository](https://github.com/theharithsa/statify-mobile-android) · [Template history](docs/template-changelog.md)
