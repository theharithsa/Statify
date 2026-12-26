# Statify website changelog

## 0.9.6 · 26 December 2026

- [Issue #82](https://github.com/theharithsa/statify/issues/82) removes the clipped Android clock and battery strip from the website gallery, enlarged screenshots and Saved previews. The app headers and the original files are unchanged.

## 0.9.5 · 26 December 2026

- [Issue #80](https://github.com/theharithsa/statify/issues/80) reorganises the [app guide](https://statify.today/docs/product.html) around everyday tasks. Follow ten shortcuts to get started, revisit writing, link a phone or find help. The six-page PDF uses the same language.
- The homepage invitation and Play badge take up less space. The shared footer groups help and policies and links to GitHub and the [MIT license](LICENSE).
- [Website usage analytics](docs/usage.md) starts on for the homepage and Motion Studio. The footer switch preserves earlier opt-outs. Browser privacy signals still take priority. The Android setting is unchanged.

## 0.9.4 · 26 December 2026

- [Issue #78](https://github.com/theharithsa/statify/issues/78) gives the [Timeline and Calendar switch](https://statify.today/#history) the same motion as Morning and Evening. A slow image download keeps the previous screen in place.
- The two editions hold their height when a thought wraps. The gallery, share formats, day marker, reflections and questions now ease between states. Pause motion and reduced motion apply to the new transitions.

## 0.9.3 · 26 December 2026

- [Issue #76](https://github.com/theharithsa/statify/issues/76) adds [nine Android screenshots](https://statify.today/#screens) with a keyboard-accessible viewer. The interactive samples now show the golden butterfly, the explanation behind each thought, Saved and the current share artwork.
- Replaced the prototype in the [app guide](site/guides/product.html#walkthrough) with the build 25 PDF, video, poster and written tour.

## 0.9.2 · 26 December 2026

- [Issue #74](https://github.com/theharithsa/statify/issues/74) adds the [build 25 walkthrough](site/guides/product.html#link-device). It shows which phone displays the code, which one scans it and when to sign in. The previous recovery steps remain available for builds 23 and 24.
- The [privacy guide](site/guides/privacy.html#devices) explains the encrypted transfer, three-minute expiry, replay protection and device removal under agreement 6.

## 0.9.1 · 26 December 2026

- [Issue #72](https://github.com/theharithsa/statify/issues/72) covers the lower edition controls, sample history navigation and four Motion Studio effects with existing [optional analytics](docs/usage.md) labels. No effect setting, sample choice or writing is sent.
- After opt-in, up to 11 early actions can wait in memory while the receiver loads. Opting out or leaving the page clears them. The [browser checks](qa/usage.cjs) exercise a slow connection, withdrawal and a fresh start.

## 0.9.0 · 26 December 2026

- [Issue #70](https://github.com/theharithsa/statify/issues/70) adds a [closed test walkthrough](site/index.html#closed-test) with the Google Group, Play opt-in and official store badge. It explains the limit of 100 unique accounts and how to share private feedback.
- [Agreement 6](site/guides/privacy.html#policy-notes) and the Android 0.12.0 (23) guides explain the preselected sync choice, earlier opt-outs, encrypted writing, key transfer, four linked phones, device removal and the updated share and settings controls. Earlier instructions stay labelled by build.
- Optional website analytics can count clicks on the test steps and three outbound links. The [isolated tests](qa/usage.cjs) exclude feedback and private actions. The library and API routes remain unchanged.

## 0.8.1 · 26 December 2026

- [Issue #68](https://github.com/theharithsa/statify/issues/68) makes [encrypted writing backup](site/guides/product.html#backup) available in Android builds 20–22. It stays off until a reader sets it up or restores an existing copy with a recovery key. Cloud history and bookmark sync remain separate choices.
- The [guides](site/guides/privacy.html#writing-backup) cover key confirmation, restore, rotation, offline changes and deletion. Words a reader lets go remain recoverable only on the phone for 24 hours.
- [Hosting checks](docs/firebase-hosting.md#closed-test-backup-availability) cover fresh and conditional library requests. The contents of library 6, API routes and agreement versions are unchanged.

## 0.8.0 · 26 December 2026

- [Issue #66](https://github.com/theharithsa/statify/issues/66) updates the website for [Android 0.11.0 (22)](https://github.com/theharithsa/statify-mobile-android/issues/60). Settings offers one **Check for updates** button. Readers can still open a matching reflection from Today or Saved.
- [Agreement 5](site/guides/privacy.html#saved-sync) explains optional bookmark sync, including existing saves, belief-related information, the separate choice on each phone and account-wide removal. The guides cover troubleshooting and distinguish bookmarks from private writing, Cloud history and analytics. New writing backup setup remains paused.
- Library 6 adds 111 reviewed book reflections to the previous 49. The thought text, IDs, retired entries, morning stories and wisdom remain unchanged.

## 0.7.3 · 26 December 2026

- [Issue #64](https://github.com/theharithsa/statify/issues/64) updates the guides for [Android 0.10.2 (21)](https://github.com/theharithsa/statify-mobile-android/pull/59). Readers can find book reflections offline, reopen the explanation for a saved thought and check nearby city suggestions.
- New backup setup remains paused in both build 21 tests. The guides retain earlier instructions for existing backups and 24-hour local recovery. Agreement 4, library 5 and Hosting settings are unchanged.

## 0.7.2 · 26 December 2026

- [Issue #62](https://github.com/theharithsa/statify/issues/62) updates 49 explanations in reading library 5. Each pairs the same thought with a passage, its source, a plain-language explanation and a question. The 111 other explanations keep their previous wording.
- No changes to the 160 thoughts, morning stories, wisdom readings, sharing, privacy choices or backup availability.

## 0.7.1 · 25 December 2026

- [Issue #60](https://github.com/theharithsa/statify/issues/60) distinguishes the Android 0.10.1 (20) closed test from the 0.10.0 (19) internal test. New encrypted backup setup is paused in build 20 pending a signed-in restore check.
- The guides explain 24-hour local recovery, how to manage an existing cloud copy on a new phone and what restoring turns on. Agreement 4, the reading library and Hosting settings are unchanged.

## 0.7.0 · 25 December 2026

- [Issue #58](https://github.com/theharithsa/statify/issues/58) updates the signed-out guides for Android 0.10.0 (19) and agreement 4. It explains local encryption, optional end-to-end encrypted backup, key rotation, cloud removal and the separate 24-hour recovery period for writing you let go.
- The app guide covers all four home screen widgets, tapping a thought after its edition changes, and fixing a failed city lookup. The technical guide describes reviewed Firestore updates alongside the public library.
- The website preview remains temporary. The public library, Firebase routes and analytics settings are unchanged.

## 0.6.6 · 25 December 2026

- [Issue #56](https://github.com/theharithsa/statify/issues/56) updates the product, technical and privacy guides for Android build 17. It covers the reader transition, Google account picture, city lookup, Saved and private writing. Agreement version 3 remains in effect.
- Library version 4 pairs each of the 160 active thoughts with its own reviewed explanation. All 59 earlier pairs are unchanged. The 101 additions passed a separate editorial review. Sensitive editions and withdrawn reflections still omit the explanation.

## 0.6.5 · 25 December 2026

- [Issue #54](https://github.com/theharithsa/statify/issues/54) introduces policy version 3 and a guide to the upcoming Android build 14 home. It explains automatic edition counts after agreement, the earlier manual control, local visits and optional analytics. The website preview no longer simulates joining.

## 0.6.4 · 25 December 2026

- [Issue #52](https://github.com/theharithsa/statify/issues/52) adds 53 reviewed reflections in library version 3. The 59 available texts include the six already published. Readers keep the previous copy until the new download passes validation.

## 0.6.3 · 25 December 2026

- [Issue #50](https://github.com/theharithsa/statify/issues/50) adds five separately reviewed reflections to existing Love, Emotions and Life thoughts in library version 2. Build 13 can read the six reflections after a successful refresh.

## 0.6.2 · 25 December 2026

- [Issue #48](https://github.com/theharithsa/statify/issues/48) prevents a reading correction from leaving phones and the report service on different versions. It also protects independently verified passages and extends the history check to manual releases. Library version 1 is unchanged.

## 0.6.1 · 25 December 2026

- [Issue #46](https://github.com/theharithsa/statify/issues/46) adds the public reading library, checks for stable IDs and increasing versions, separate bot verdicts and optional website analytics. Policy version 2 explains the Android 0.6.1 (13) preview, local visits and reporting.

- The reader guides and policy notes distinguish the Android 0.6.0 (12) test for adults from build 11. They explain the seven January stories, evening readings, optional analytics and the controls that still apply outside the test week.

## 0.5.0 · 25 December 2026

- [Issue #38](https://github.com/theharithsa/statify/issues/38) connects the optional Android shared count through `/api/pausePresence` and keeps all earlier service paths. The Hosting workflow verifies all 14 unsigned denials after publishing.
- The guides now cover Android build 11, including the 50-account limit, category choices, draft loss, local writing, past activity removal and optional cloud history. The website preview remains independent of the signed-in app.

## 25 December 2026 · statify.today

- Added a moving C3 butterfly, 6 am and 6 pm links, a light and dark Android preview and reduced motion support.
- Added site and guide delivery through a [Firebase Hosting workflow](.github/workflows/firebase-hosting.yml). See [routing and recovery](docs/firebase-hosting.md) for the 13 app paths and how to check a release.

## [Unreleased]

### Added

- [Issue #40](https://github.com/theharithsa/statify/issues/40) adds a synchronous bot verdict and an optional One good thing download, disabled by default. Firebase Hosting checks the exact daily file and its no-store policy. The initial public file remains empty. Android 0.5.0 is unchanged.

### Changed

- [Issue #42](https://github.com/theharithsa/statify/issues/42) adds version 1 of the policy notes, dated 25 December 2026, for the proposed January test. The guides distinguish the default closed daily card from optional usage counts, preserve the existing deletion paths and explain how to report a content mistake.

- [Issue 10](https://github.com/theharithsa/statify/issues/10) updates the Android 0.4.0 beta guides for two daily thoughts, optional nearby reporting, shared briefs and publisher links. The preview now uses morning and evening artwork and includes an edition without a story.
- Added directions for private lines, device saves and optional cloud history, including what gets deleted by each control. Updated the privacy policy and kept the support, account deletion and learning removal links.
- The Android releases link replaces the original design review in the footer. The prototype walkthrough remains available as historical material. Website packages identify their source commit.

### Initial preview

- A public preview of Statify’s six-hour editions, with the Android butterfly mark, typography, animated linework and light and dark themes.
- The Android design PDF and walkthrough alongside guides to the product, proposed backend and approach to learning from reader feedback.
- A GitHub Pages build for the website at `/statify/`. The preview uses fictional content and keeps feedback in browser memory.

[Website issue](https://github.com/theharithsa/statify/issues/1) · [Android repository](https://github.com/theharithsa/statify-mobile-android) · [Template history](docs/template-changelog.md)
