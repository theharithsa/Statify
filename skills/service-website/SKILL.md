---
name: service-website
description: Maintain the Statify preview, guides and approved Android design assets. Use for changes to site content, browser behavior and Firebase Hosting verification.
---

# Statify website

The repository owner `theharithsa` maintains the public site at statify.today. Read the [catalog](../catalog.json), [continuation](continuation.md) and [service contract](../../.agents/skills/app-launchpad/references/services.md). The [Android app](https://github.com/theharithsa/statify-mobile-android) has its own release process.

## Reader guide and website controls

Write help using the labels on the current Android phone. Keep version history in policy and technical records. Preserve incoming anchors and the ten shortcuts in the [guide data](../../docs/public-guides.json). Keep device linking before sign-in, recovery separate from backup and a direct path to support. Inspect the PDF and test its targets when changing the tour. Refresh its cache key when bytes change.

Use the shared footer from the site builder for all visible pages. Keep the copyright consistent with [LICENSE](../../LICENSE). Test [compact hero actions](../../docs/preview-checks.md#reader-guide-and-website-controls) at phone and desktop sizes without shrinking their tap targets. Analytics starts on only for eligible website previews. Preserve withdrawals. The Android switch is independent.

## Consistent preview transitions

Use the shared `.segments` component for mutually exclusive edition, Saved and share format buttons. Keep the same 380 ms slide and easing. Use native buttons and one pressed option. Keep the edition ID specific to the edition control so changing Saved never becomes an analytics event.

Keep both Saved images aligned, update the link on selection, and wait for the incoming image to decode. Reject stale results after a reversal and preserve the working screen on failure. Reserve space for both public thoughts with identical typography. Never measure private writing with this technique. Keep native disclosure behaviour when animated sizing is unavailable. Run the [motion checks](../../docs/testing.md#preview-motion) when editing these controls.

## Android gallery and tour

For the framed gallery, Saved views and enlarged viewer, use the same bottom-aligned crop in `site/journey.css`. These 1080 × 2400 captures include a 60-pixel system strip. Keep the app header clear of the corners. Exclude the frame border from the image aspect ratio. When captures change, repeat the [phone preview checks](../../docs/preview-checks.md#phone-preview-framing) before adjusting the crop.

Use [Android 0.13.0 (25)](https://github.com/theharithsa/statify-mobile-android/tree/2e91f5146535a121772792932f1cb6f9ea2ea127) as the current visual reference. Follow the [capture notes](../../docs/preview-checks.md). Capture full-size Android screens with the offline runner and sample content. Review the status bar and every screen for personal data, pairing codes and private notes. Use lossless WebP, explicit dimensions and descriptive alt text. Keep ordinary image links usable without JavaScript.

When the app changes, check the gallery, Today, Saved, share canvas, README and guide together. Match the two sample readings to the reviewed library. Keep the PDF and video paths stable, refresh the poster and written tour, and update the version on both download links. Test keyboard focus, Escape, touch scrolling, dark mode, reduced motion and narrow landscape in both packages.

## Linking a phone

Use the [build 25 guide](../../site/guides/product.html#link-device) and [privacy notes](../../site/guides/privacy.html#devices) together. The new phone shows a three-minute QR code before Google sign-in. A linked phone scans it and approves the new phone. Keep the recovery-key QR instructions labelled builds 23 and 24. Explain the four-phone limit, retention and device loss without collecting keys or codes on the website. Check the [reader walkthrough](../../docs/preview-checks.md#android-build-25-linking) in both packages.

## Optional preview counts

Use the [approved controls](../../docs/usage.md#preview-controls-and-startup). Both sample selectors and the history arrows report a generic preview action. Group all four Studio effects under motion. Keep category selections, writing, reactions, saved content, sharing, feedback, help and policy links outside the list. Verify keyboard and pointer input, first visits, earlier opt-outs and withdrawal during startup. Never queue event objects, URLs, values or element text.

## Public policy notes

Use one signed-out `/docs/privacy.html` page. [The guide data](../../docs/public-guides.json) supplies its version, date and privacy details. [The policy fragment](../../site/guides/privacy.html) holds the agreement, source disclosures and public anchors. Keep the Android link, report address, deletion and contact anchors stable. Change the agreement version only for a change in meaning. Coordinate that version and visible date with the app, age guidance, store listing and Play data safety answers before release.

### Android 23 and public testing

Keep the [public invitation](../../site/index.html#closed-test) in the order required by [Google Play](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en). The reader joins the Statify Google Group, opts into the closed test, then installs using the same account. The 100 unique account limit applies at Statify registration. Group membership alone reserves no place. Avoid claiming production availability or publishing member lists. Give private feedback routes and warn against sending keys, QR codes or writing.

Keep the [official Google Play badge](../../site/media/google-play-badge.png) unmodified. Use [Google’s partner badge guidance](https://partnermarketinghub.withgoogle.com/brands/google-play/google-play/lockups-icons-badges/). Link to the app listing, use the local image with its original aspect ratio and clear space, and check the badge height is at least 28 px. Preserve the [two-package checks](../../docs/preview-checks.md#android-build-23-guides), including script-free navigation.

For 0.12.0 (23), [agreement 6](../../site/guides/privacy.html#policy-notes) shows **Sync my saves** checked by default. Preserve prior opt-outs. Explain bookmark visibility separately from end-to-end encrypted kept writing, the first phone’s automatic key, local QR transfer, manual recovery, the four-phone limit and removal without remote erasure. Keep analytics and cloud history opt-in. Check labels against the actual app and verify signed-in behaviour independently. The instructions below describe earlier builds.

### Encrypted writing backup

For builds 20–22, follow the [availability checks](../../docs/firebase-hosting.md#closed-test-backup-availability) on both Hosting domains. Keep the [setup steps](../../site/guides/product.html#backup) and [policy](../../site/guides/privacy.html#writing-backup) consistent. Explain off-by-default backup, key confirmation, restore with the same account, offline changes, rotation, conflicts and account-wide copy removal. A restored backup enables future backups on that phone. Distinguish the 24-hour local recovery window and separate bookmark and history settings. Keep recovery keys and writing out of the website.

Check the [two public packages](../../docs/preview-checks.md#android-build-22-guides) and report device results separately. The control affects new setup only. A successful Hosting check provides no evidence of a signed-in restore.

### Android build 22 guides

Use the [build 22 checks](../../docs/preview-checks.md#android-build-22-guides) for Android 0.11.0 (22) and agreement 5 dated 26 December 2026. Match **Settings → Check for updates** and **Profile → Saved** to the app. Keep the old catalogue and any complete list of thoughts out of the current user journey. A refresh can change the explanation without changing the edition.

Keep the signed-out [bookmark disclosure](../../site/guides/privacy.html#saved-sync) linked to the [two-phone instructions](../../site/guides/product.html#saved-sync). New phones start off. Explain the separate per-phone confirmation, the upload of existing and future references, possible disclosure of beliefs, the account limit, offline retries, account-wide deletion and surviving local copies. Never suggest that account bookmarks have the encryption protection of private writing. Keep Cloud history, usage analytics, writing backup and its [enrolment control](../../docs/firebase-hosting.md#closed-test-backup-availability) independent. Check agreement, Play disclosures and signed-in operations separately. The website remains a signed-out preview.

### Android build 21 guides (historical)

Use the [build 21 guide checks](../../docs/preview-checks.md#android-build-21-guides) on Hosting and Pages. Distinguish Today from **Reading library → From books** and **Read reflection** from private **Read writing**. Explain how to review an uncertain city match. Build 21 initially paused setup on both test tracks. Preserve agreement 4. Follow the [current setup rules](#encrypted-writing-backup) for readers still on this build.

### Android build 20 closed test (historical)

The original [build 20 checks](../../docs/preview-checks.md#android-build-20-guides) covered a pause in new setup. Keep the fallback actions **Already have a recovery key?**, **Restore** and **Delete copy** available in the guides. Use the [current availability checks](#encrypted-writing-backup) for ongoing tests.

### Android build 19 guide checks

Follow the [signed-out walkthrough](../../docs/preview-checks.md#android-build-19-guides) in both packages. Match agreement 4 to 25 December 2026. Keep the distinction between a locally encrypted kept note, the 24-hour on-device recovery area, optional encrypted backup and optional cloud history. Document recovery keys, connection failures, deletion and the account, size, revision and time visible to the service. Never collect a key or writing in the preview. Verify the Android notice, backup behaviour and Play disclosures independently.

Preserve the four widget names, exact thought tap and withdrawal fallback. A refresh never counts. Explain foreground city access, manual lock and the Android settings recovery path. Name sources on book-based readings. Keep factual AI disclosure in the policy. Maintain the existing [Hosting paths](../../docs/firebase-hosting.md#android-build-19-and-the-website) for public readings, signed checks and encrypted backup.

### Earlier policy versions

Policy version 3 covers automatic edition counting in Android 0.7.0 (14) after acceptance, sign-in and online opening. Preserve the manual control explanation for builds 11 and 13. Confirm the [signed-out checks](../../docs/preview-checks.md#january-policy-notes), the three-account threshold, cross-city scope, shared 48-hour expiry from the first join and removal of the private marker on deletion. Keep optional usage counts separate. Explain the December preview, January 1–7 schedule and separate daily download. A local visit starts at 6 am in the chosen city, even with analytics off. A 30-day report marker is separate from usage, private writing and the shared count. Keep the queued-action notice. Check both packages using the [reader walkthrough](../../docs/preview-checks.md#reading-library-and-website-privacy).

### Android build 17 guide checks

Use the [guide walkthrough](../../docs/preview-checks.md#android-build-17-guides) and compare with the actual Android controls. Keep the [city and photo disclosure](../../site/guides/privacy.html#city-and-photo) clear about foreground permission, offline city lookup, ID registration, manual name search, the Google image request and the account-scoped thumbnail in memory. Version 3 applied to builds 14–18. Never request an account photo or location from the public guides.

Keep [Writing](../../site/guides/product.html#saved) separate from a saved thought. Group notes by the original city-local save time when present and by the edition date for older notes. Distinguish private reading from editing, bookmarks and optional cloud flags. Check that the public guide describes the current Profile, Today actions, transition, motion control and dark background without changing the website preview.

## Public reading library and website controls

Protect the live catalog using the [reader comparison](../../qa/compare_readers.py) and the [publishing sequence](../../docs/firebase-hosting.md#reading-library). Preserve the seven morning identities and Gentle entries. Use a hidden key for withdrawals. A verse correction or addition requires an independently verified service pin before publication. Keep the signed release’s limits on thoughts, reflection text, wisdom, and minimum rotation coverage. Check history on manual releases too.

Library 6 retains the 160 active thought IDs and wording. Preserve the 49 book readings from library 5. The other 111 explanations now have reviewed book passages too. Compare every text and source link with the approved publication record. For each new passage, compare the words with the cited edition, check the speaker and context and credit the author, work and any translator. Keep the editorial decisions and source evidence outside the app. Match every Android book link to the same approved words before publishing the Firestore revision. Sensitive editions and withdrawn reflections still omit the explanation. Check the exact active thought ID, wording, slots and editorial decision before adding a new pair. A reviewed reflection on a Gentle thought must never relax the separate restrictions on sensitive editions. Verify that each approved text still opens only with its matching thought, survives an offline restart and disappears on withdrawal. The 11 retired thoughts stay retired. Keep any unreviewed or held draft out of this file.

Check Android field limits and reflection structure before a correction. A reflection uses at least two paragraphs, one blank line between them, up to 200 words and one closing question. A malformed row can invalidate the whole update.

Use [the reading release procedure](../../docs/firebase-hosting.md#reading-library) when changing the [shared library](../../site/library.json). Keep prior IDs and retired lines. Every change advances the top-level version and both Library batch receipts. Distinguish a withdrawal in the shared catalog from the independent morning feed switch.

Follow [the website analytics boundary](../../docs/usage.md). Only the canonical home and studio can load a measurement frame while enabled in an eligible browser. Keep guides and support unmeasured. Test the isolated frame and withdrawal with [the local browser suite](../../qa/usage.cjs). No third-party script can run in the editor. Never expose free text, action targets, identifiers or URLs in messages.

## One good thing

Follow the [verdict and recovery steps](../../docs/firebase-hosting.md#required-verdict-for-weekly-bot-updates). A runtime bot PR changes only the JSON and one batch line in each website skill file. Keep the switch independent of item updates. Check Firebase origin bytes, JSON type and no-store policy on publication.

Good things batch: empty

Library batch: 6 / 171 / 11

Keep the [daily file](../../site/good-things.json) independent of the website preview. Include no account data, interests selected by readers, private writing or tracking parameters. Check the [publishing and emergency instructions](../../docs/firebase-hosting.md#one-good-thing) before changing the switch. Only a human may change `enabled`. The bot replaces items and the single batch line here and in [continuation](continuation.md). Leave both lines identical. Review the app guide and privacy section when the Android release changes.

## Change the preview

- Keep the landing page’s C3 flight in `site/flight.js`. Link the two clock controls to the corresponding Android sample. At 06:00 and 18:00 local time the first sample switches. Follow that sky on arrival unless the visitor explicitly chose a theme. Edition controls now change the sky, phone sample and export together. The theme button can still change the page independently. Crossfade visible surfaces for 2.4 seconds. Never snapshot private text. Pause motion on request, in background tabs, outside the viewport and under reduced motion. Check both clock shortcuts, rapid reversals, keyboard focus, the guide and a no-script sample before release.

- Edit `site/index.html`, `site/landing.css` and `site/statify.js` together when changing the preview. Use one thought at 6 am and 6 pm. Use reviewed copy for each edition and archive sample. Keep the website sample outside the shared count. Show its preview notice without a join button or simulated total. Keep and discard writing separately for each window, confirm erasing earlier text and clear drafts on dialog exit. A page exit clears saved examples and writing, including during back/forward navigation. Preserve the static morning sample when JavaScript is unavailable.
- Keep the C3 butterfly and Plus Jakarta Sans with the [font license](../../site/media/OFL-PlusJakartaSans.txt). Review every new file before placing it in the public media directory.
- Keep `site/orbit.js` in charge of animation timing and the History ribbon. In `site/statify.js`, match the 47-day butterfly in Today and the 24 lines in the Android share image. Respect reduced motion and the motion switch. Stop offscreen drawing.
- Use only sample data. Keep reading choices and feedback in page memory. Keep the session settings limited to theme, motion, one arrival marker and a pending analytics withdrawal flag. Keep the headline visible in the HTML. Once per tab, start with partially traced wings and reveal the headline in parallel, with 130 ms between words. Preserve the full trace followed by the headline for Studio replay. On interruption, show the finished art and words. Keep all sign-in, geolocation, account and model calls out of the website. Load analytics only in the isolated frame while enabled. Keep reader instructions free of release labels. Ship only the reviewed public library on Firebase Hosting. Exclude all drafts.

## Change the guides

Edit [the manifest](../../docs/public-guides.json) for navigation, metadata, sections and links. The product, technical, learning and privacy guides also use trusted HTML fragments in `site/guides/`. Review these as public HTML. Use `site/guides.css` for guide styles. Keep links relative to their pages so they work under `/statify/`. Check changes to packaging against the [tooling skill](../service-foundation-tooling/SKILL.md).

For each app rollout, compare the product steps, history switches, private writing and reminder wording with the Android labels. Check marker retention, the three-person display threshold, the 100-account beta limit and category opt-in against the matching backend. Keep cloud history off by default, explain that history holds only the writing flag, and distinguish clearing the account history, device saves, short-lived editions and learned preferences. Preserve `privacy.html#cloud-history` and `privacy.html#on-device`. Keep the public closed test separate from internal-only links, invitations or private tester data.

## Verify and publish

1. Use Python 3.12 and a POSIX shell. Run `PYTHON=python3.12 sh scripts/check.sh` and `python3.12 scripts/build_public_docs.py --publish-for theharithsa/statify`. The [public site tests](../../tests/test_public_docs.py) exercise package contents and broken links. Use the [README](../../README.md) to serve a fresh build locally.
2. At desktop and phone widths, change editions, write two paragraphs, discard the draft, confirm removal of an earlier save, try the opt-in count, test bookmarks and verify exports contain the thought alone, switch themes and pause motion. Check keyboard focus and reduced motion. Open the guides, PDF, video and recovery page. Confirm the network panel shows no request to a learning service.
3. Review the package on the issue-linked PR. The [Hosting workflow](../../.github/workflows/firebase-hosting.yml) deploys the root build using an identity scoped to main. Check the [delivery guide](../../docs/firebase-hosting.md) and old Pages addresses separately.
4. Verify the deployed revision in the `source-revision` metadata on the [homepage](https://statify.today/) and [a nested guide](https://statify.today/docs/technical.html). Repeat the affected browser checks. If a published change breaks the site, revert it through review, rebuild and recheck the deployed revision. Use the workflow run and browser observations for evidence.

Keep the privacy guide reachable directly without sign-in. Preserve `privacy.html#delete-account` for full removal and both `#support` and Android’s `#contact` for support. Keep `learning.html#control` available for people who want to erase learned preferences and keep their account. Check the Android settings path, retry button, retained data and cleanup timing against the current app and service. Verify both visible addresses and email links against the authorized Play contact. Keep separate subjects for the two deletion requests. Check these pages without an app or website login. Separate fictional website behaviour from the Google-authenticated Android client. Check active collection, retention, sharing, prior learning removal, GeoNames credit and support links against the deployed version at each rollout.

## Landing page motion

- Keep the two 19 and 23 second drifting layers under one stationary 180 px grain tile at 17% opacity. The masthead shares the sky. Use the original C3 paths, a 2× pixel ratio ceiling and the slower resting phase. Check the finished still on interruption.

- In the private editor, clear the value before showing the letter release. Use visible grapheme clusters only, up to 220. Complete the release immediately on close, pause, reduced motion, loss of visibility or missing browser support. Never persist or transmit the text. Keep the removal confirmation for previously kept writing.

- Keep native scroll input. Translate the mist by at most 36 px, wings by 13 px and ripples by 5 px. Reveal each spread once at 4% visibility. Complete entrances on focus, pause, hidden tabs and exit. Avoid observing scroll-driven style mutations in the orbit painter.

- Use the slowly setting sun, reflected lines, grain and a single Android releases link at the end. A signed-out sample cannot supply a real public daily total. Omit numbers and simulated lights until there is a separately reviewed public count. Keep the aggregate separate from edition-level participation in the Android app.

## Motion Studio

[The studio](../../site/motion-studio.html) is a separate page reached from Inside Statify. Keep study controls off the home page. Use the shared [flight](../../site/flight.js) and [letter release](../../site/letter-release.js), local fonts and one texture. Do not publish authoring instructions, external font requests, generated example writing or the study file. Keep the clock local, replay deliberate and state ephemeral. A visit to the studio never consumes the homepage entrance.

The studio editor has no Keep action. Clear text on release, exit and restoration. Cancel transient glyphs on motion changes, hide and scroll away. Test the [browser paths](../../docs/preview-checks.md#motion-studio) with synthetic text, then check the homepage confirmation flow after a change to either shared script.

## Website and Android release boundaries

Check the [privacy guide](../../site/guides/privacy.html) and [guide copy](../../docs/public-guides.json) against the beta that people can install. For Android 0.5.0 (11), describe reviewed thoughts, explicit categories and support without new reporting or activity learning. Retain provider and deletion disclosures for older records. Explain that unsaved drafts can disappear and label the tap to join as a feature of builds 11 and 13. Do not imply Google Play availability before verifying it. Exercise the homepage and studio without credentials and verify no requests to app services.


## Homepage tour

Keep [the tour](../../site/journey.js) and [its responsive layout](../../site/journey.css) separate from Studio controls. The day arc follows the selected edition. The light responds to the pointer and the moving contours pause outside the viewport. Verify both clocks, motion interruption and the completed still. Keep the six reviewed theme examples in control order and independent of the current edition. Test the longest thought at 320 px.

Both writing buttons open the same dialog. The ambient letters come from the fixed words “let it go”. Keep the editor value out of the scenery, exported art and browser storage. Draw the fan with the same renderer as the export dialog. Check rapid changes between the three formats, including closing and immediately reopening the dialog, as described in the [tour checks](../../docs/preview-checks.md#homepage-tour).
