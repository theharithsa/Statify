# Statify

Statify offers a thought each morning and evening. The Android beta includes private writing, saved thoughts and a shared edition count. Explore the [interactive preview](https://statify.today/) or [start with the app guide](https://statify.today/docs/product.html). This repository owns the public website and documentation. The [Android app](https://github.com/theharithsa/statify-mobile-android) has its own releases.

[See all nine Android screens](https://statify.today/#screens) or [watch the 27-second tour](https://statify.today/docs/product.html#walkthrough). These screenshots use sample content.

<p>
  <img src="site/media/android-25-morning.webp" width="205" alt="Morning thought with a golden butterfly">
  <img src="site/media/android-25-evening.webp" width="205" alt="Evening thought in the dark theme">
  <img src="site/media/android-25-timeline.webp" width="205" alt="Saved readings on a timeline">
</p>

## Public reading library

Library 6 pairs all 160 active thoughts with a passage from a named source. It preserves the first 49 book readings and adds the other 111 without changing any thought or its ID. In build 22, [Check for updates](site/guides/product.html#library) refreshes the readings without changing today’s edition. A saved thought can reopen its latest matching explanation.

Android builds 13 and later check the [shared library](site/library.json) for corrections and withdrawals. The [hosting guide](docs/firebase-hosting.md#reading-library) explains release checks and recovery. In Android build 19, the hidden-item check also delivers reviewed explanations from Firestore. Updating these readings does not require uploading an app bundle. [Website analytics](docs/usage.md) starts on for the homepage and Motion Studio. Use the footer switch to turn it off. We honour earlier opt-outs and browser privacy signals. Guides, support, writing, reactions, category choices and feedback stay out of those counts. The Android setting is separate.

## Join the Android closed test

Use the same Google account throughout. The closed test has room for 100 unique Statify accounts for readers aged 18 and over. Joining the group alone does not reserve a place.

1. [Join the Google Group](https://groups.google.com/g/statify-android-closed-test) and confirm membership.
2. [Become a tester](https://play.google.com/apps/testing/com.theharithsa.statify) on Google Play.
3. [Install Statify](https://play.google.com/store/apps/details?id=com.theharithsa.statify) on your Android phone after Play confirms enrolment.

[View the testing steps](https://statify.today/#closed-test). Send private feedback in the Play Store or [email Statify](mailto:harithsaofficial@gmail.com?subject=Statify%20Android%20test%20feedback). Include what you tried and the app version. Leave out private notes, passwords, recovery keys and QR codes.

## Android beta

The [Android guide](site/guides/product.html#home) covers 0.13.0 (25), 0.12.1 (24), 0.12.0 (23), 0.11.0 (22) and earlier versions. Features depend on the build installed from your track. Check your version in Settings. The guide covers [home screen widgets](site/guides/product.html#widgets), [city matching](site/guides/product.html#city), [saved reflections and writing](site/guides/product.html#saved) and [encrypted backup](site/guides/privacy.html#writing-backup).

In Android build 25, [link another phone](site/guides/product.html#link-device) before signing in there. The new phone shows the code. A linked phone scans and approves it. The [privacy guide](site/guides/privacy.html#devices) covers the temporary encrypted transfer and what happens if a phone is lost.

Builds 23–25 use [version 6 of the agreement](site/guides/privacy.html#policy-notes). **Sync my saves** starts checked. Clear it before agreeing to keep new saves local. Earlier opt-outs stay in effect. The [Saved & sync guide](site/guides/product.html#saved-sync) explains bookmark visibility, how to link up to four phones and which local copies remain after removal. Kept writing is encrypted on the phone before upload. Save your recovery key offline. Cloud history and usage analytics still start off.

Build 22 uses [policy version 5](site/guides/privacy.html#policy-notes). [Sync saved readings](site/guides/product.html#saved-sync) starts off on each phone. A reader can sync existing and future public bookmarks, including wisdom, with the same signed-in account. This can reveal interests or beliefs. Deleting the cloud list leaves phone bookmarks intact. Writing, Cloud history and usage analytics have separate controls.

In Android builds 20–22, open [Settings → Writing & backup](site/guides/product.html#backup) while connected. Encrypted backup starts off. Save your recovery key outside Statify and enter it again to turn on backup. To restore, use the same account and key. The [24-hour recovery window](site/guides/privacy.html#writing-backup) for words you let go stays on this phone. The [Hosting control](docs/firebase-hosting.md#closed-test-backup-availability) affects setup only.

Builds 19–21 use agreement 4. In builds 11 and 13 you join the shared count by tapping. In build 14 and later, opening the app online after agreement and sign-in counts your account once per edition. A widget refresh does not count. Usage analytics and days visited on this phone are separate.

| Guide | What you can explore |
| --- | --- |
| [Product](https://statify.today/docs/product.html) | Choose a city and categories, save a thought or write privately |
| [Backend design](https://statify.today/docs/technical.html) | Follow the 6 am and 6 pm schedule, category selection and the shared count |
| [Learning and data](https://statify.today/docs/learning.html) | Choose categories and remove earlier learned preferences |
| [Settings](https://statify.today/docs/settings.html) | Change notifications, saved readings, the on-device archive and cloud history independently |
| [Privacy and policy notes](https://statify.today/docs/privacy.html) | Review the January test, check retention periods, [erase cloud history](https://statify.today/docs/privacy.html#cloud-history) or [delete an account](https://statify.today/docs/privacy.html#delete-account) |

The homepage lets you switch editions, try six thought categories, write privately and preview Story, Portrait and Square exports. The [Motion Studio](https://statify.today/motion-studio) has separate controls for the light, wings, sky and grain.

The preview uses reviewed sample thoughts. Writing and reactions last only until you leave or reload the page. Theme and motion preferences last for the browser tab’s session. You can try it without an account, location access or an API key. Publishing these pages creates no Firebase resources and collects no training examples.

The [six-page guide](site/media/Statify.pdf) and [silent walkthrough](site/media/Statify.mp4) use screenshots captured from [Android 0.13.0 (25)](https://github.com/theharithsa/statify-mobile-android/tree/2e91f5146535a121772792932f1cb6f9ea2ea127). See the [capture and review notes](docs/preview-checks.md) when refreshing these assets.

## Preview locally

Use Python 3.12, Git and a POSIX shell. Git Bash or WSL works on Windows. The local build uses the Python standard library.

```sh
git clone https://github.com/theharithsa/statify.git
cd statify
PYTHON=python3.12 sh scripts/check.sh
preview=$(mktemp -d)
python3.12 scripts/build_public_docs.py --hosting --publish-for theharithsa/statify --output "$preview/public"
python3.12 -m http.server 8000 --bind 127.0.0.1 --directory "$preview/public"
```

Open [the local preview](http://127.0.0.1:8000/). Visit each guide from the landing page and try both themes at a phone width. Switch Morning to Evening, try both writing actions and verify that leaving clears the preview. The site is published by source revision. Inspect the source-revision metadata on the deployed home and privacy pages before recording a rollout. Stop the server with Ctrl+C. For another build, start with a fresh preview directory. The builder refuses to overwrite an existing site.

## Make a change

- Edit the landing page and its browser interactions in [site](site/). Guide content lives in [the guide manifest](docs/public-guides.json) and [HTML fragments](site/guides/).
- Link your pull request to an issue on the [Statify Project](https://github.com/users/theharithsa/projects/10). Follow the [contribution guide](CONTRIBUTING.md) and update the relevant [service skill](skills/catalog.json) and continuation with checks you ran.
- The [Firebase Hosting workflow](.github/workflows/firebase-hosting.yml) publishes the checked root build on main. See [deployment and rollback](docs/firebase-hosting.md) for the short-lived GitHub identity, compatibility links and the 14 app API routes. Check the [published site](https://statify.today/) after delivery.

[Changelog](CHANGELOG.md) · [Report a vulnerability privately](SECURITY.md) · [MIT license](LICENSE) · [Font license](site/media/OFL-PlusJakartaSans.txt)

Template version: **1.20.0** · [App Launchpad source](https://github.com/theharithsa/app-launchpad-template/tree/ca35d3a7728cf3b42d1317639dc1c9efc7b8f6d7) · [Template history](docs/template-changelog.md)
