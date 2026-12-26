# Private pause preview checks

## Phone preview framing

[Issue #82](https://github.com/theharithsa/statify/issues/82) covers the top of the phone frame. In Chromium the original clock touched the rounded edge. Checked all nine gallery screens and opened every enlarged view at 320 × 640, 390 × 844, 844 × 390 and 1366 × 860. The revised frame starts below the system strip, with the app toolbar and bottom navigation visible.

Run [the browser test](../qa/preview-motion.cjs) against both generated packages. It measures the crop using each image’s source dimensions and rendered content box, including both Saved views. Recheck the top edge and the first row of app controls when replacing screenshots.

## Reader guide and website controls

[Issue #80](https://github.com/theharithsa/statify/issues/80) was checked in Chromium with the Hosting emulator, production addresses routed to loopback and the external analytics script stubbed. Use 320, 390, 768, 900, 1024 and 1366 pixel widths with light and dark colour preferences.

- The hero actions shared a row. The invitation was 44 pixels high. The Play link kept at least 44 pixels of tap height with a 114 or 120 pixel wide badge. The larger installation badge remained in the instructions.
- The homepage, App guide, Settings, Thought categories and Motion Studio fit without horizontal scrolling or overlapping controls. All ten shortcuts and Back to top worked from the keyboard. Check the two-column index on phones and the aligned heading and sidebar on desktop.
- Reviewed all six rendered PDF pages and verified their twelve link annotations. Check that the guide uses app labels and that recovery, deletion and reporting still have direct instructions.
- The [isolated checks](usage.md#verification) covered both first visits, prior refusals, quota and browser privacy signals. Guide and error routes created no frame. Test writing stayed out of the receiver. Verify live receipt separately from this browser test.

Tested the root-mounted local Firebase package for issue #16 using synthetic text in headless Chromium. These observations refer to the review build. They do not establish live service availability.

## Preview transitions

[Issue #78](https://github.com/theharithsa/statify/issues/78) was checked in isolated Chromium against the root and subdirectory builds. The original Saved selector changed in a single frame. Both selectors now move for 380 ms with the same easing. The [repeatable browser check](../qa/preview-motion.cjs) seeks an intermediate frame and checks the resting selection.

- At 390 and 1366 px, follow both directions and reverse mid-slide. Exercise the 320 px paused state and 844 px landscape with reduced motion. Press Enter and Space, open the selected screenshot and close it with Escape. Check that the link, screen, focus and accessible name agree. Interrupt a running slide using each motion setting.
- Hold the Calendar response, switch back and release it. The Timeline stays visible and the late response leaves it selected. A failed response restores the working link and selection. A separate sweep across 179 widths per package found no change in thought height between the two editions.
- Check opening and closing frames on the reflection, FAQ and feedback disclosure. Sample the day marker along its curve. Check the viewer after fast arrow keys and the three share formats after inversion. The 24 PNG comparisons at 390 and 1280 px matched their preview canvases.

These checks used sample content and browser viewports. They cover the website only.

## Android build 25 screenshots

[Issue #76](https://github.com/theharithsa/statify/issues/76) uses [Android 0.13.0 (25)](https://github.com/theharithsa/statify-mobile-android/tree/2e91f5146535a121772792932f1cb6f9ea2ea127) with the app’s offline test runner on an Android 17 emulator at 1080 × 2400, 420 dpi and default font scale. Production Java and resources were unchanged. The clock, city, 47 days, saved readings and editions are examples. The morning and evening reflections use `emotions-002` and `emotions-028`. One good thing and the wise line use the app’s sample cards. No real accounts, private writing or pairing codes appear.

- Compared nine full-screen captures with the WebP images in [the gallery](../site/index.html#screens). Checked the main and subdirectory packages in isolated Chromium at 320, 390, 844 landscape and 1366 pixels. The checks included image decoding, keyboard navigation, a narrow screen without JavaScript, reduced motion, dark mode, both explanations and switching Saved views.
- Verified that synthetic writing stayed out of the share preview. Checked all three export sizes in both colours and both editions at 390 and 1280 pixels. The 24 PNGs matched their preview canvases.
- Reviewed the six rendered PDF pages and the linked destinations. Decoded 810 frames of silent video at 1080 × 1920 and 30 fps. The [guide](../site/guides/product.html#walkthrough) includes native playback controls, a poster, a download and a written tour.

These checks cover the public preview. They do not exercise a signed-in device, cloud backup or Play distribution.

## First visit

At 320, 390, 768 and 1366 pixels the first screen led to Today. Activating the 6 pm clock from the keyboard selected Evening. The Morning button switched the sample and the artwork together. Twenty rapid reversals settled on the expected edition. The motion toggle stopped drawing and a browser with reduced motion stayed still. Light and dark themes kept the controls legible.

The bookmark toggled. Repeated taps on I’m here added no fake total. Write privately accepted two paragraphs. Closing an unsaved edit retained the last kept version. Evening had a separate writing space. The removal prompt supported cancelling and confirming. Clearing removed the words. Story, Portrait and Square each produced a downloadable PNG. Returning from the support guide erased the temporary writing. No request went to a service or an external site during these interactions.

The guide linked from Talk to someone was available with JavaScript disabled. We checked the [India number against the Ministry’s publication](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2321522&lang=1&reg=1) and opened [Find A Helpline](https://findahelpline.com/) separately. No call was placed.

## Developer path

Follow the [local build](firebase-hosting.md#check-a-change). All nine guides fit the tested viewports. Checked the links to support, privacy, earlier activity removal and the service route explanation. Automated package tests cover deletion links and the allowlist. Before release, confirm the new route and expiry policies in the service project, then check the published origin as described in [delivery](firebase-hosting.md#verify-separately).

## Motion Studio

From **Inside Statify**, open **Motion Studio** and check the sky against the local time. At 6 am it should open on Morning and at 6 pm on Evening. Switch with the keyboard or a tap. Try Breathing, Drift, Grain and Light, then replay the entrance. Pause and resume. With reduced motion, the finished scene stays still and both skies remain available.

Select **Try letting go** and type two lines of test text, including an emoji. Choose **Let it go**. Confirm the input clears immediately, the letters rise and the status appears. Try the same in reduced motion. Leave with an unfinished draft and return. The field should be empty. Check the network and browser storage for any sign of the test text.

For a release check, verify both the exact Hosting alias and the Pages subdirectory with their own local asset paths. Visit Privacy and return to Statify. Verify the homepage still confirms release of a previously kept entry. Check phone widths and the static page without scripts. Test the actual hardware separately.

The local Hosting run for #32 passed at 320, 390 and 1280 px. The two wider layouts exercised the appearance controls and both skies. The narrow layout used reduced motion. A no-script run showed a still butterfly with the editor hidden. The test used only local reads and found no sample writing in browser storage after release. The original label interfered with the moving letters during inspection and now fades away.

## Homepage tour

For [issue 34](https://github.com/theharithsa/statify/issues/34), use fixture text and a fresh tab for each clock boundary.

1. Check 06:00 and 18:00 with the browser clock. The first edition and sky follow the clock. Select the opposite time on the arc, then reverse it quickly. The marker, artwork and edition should agree. The separate theme control changes appearance only. The heading must remain visible after keyboard focus, pause and reduced motion.
2. Move a mouse over the sky and leave it. Verify the light fades, the outline still moves and touch scrolling stays native. Pause the animation, then check the hero, lower waves and category contours. Check offscreen canvases with two bitmap samples 200 ms apart.
3. Try all six themes at 320, 390, 768 and 1366 px. Each choice has a distinct sample and exactly one pressed button. Confirm the text fits inside the new outline and the two daily examples stay unchanged.
4. From the writing scene, type a synthetic phrase and keep it. Check focus returns to the invoking button. Confirm the same draft opens from Today, the background letters are unchanged and the draft never appears in storage, requests or exported images. Test both cancellation and confirmed removal.
5. Open Portrait, Story and Square in rapid succession, using Escape and Enter. Check the PNGs decode to 1080 × 1350, 1080 × 1920 and 1080 × 1080 respectively. A delayed close event from the previous dialog must not invalidate the next format. Repeat after switching editions.
6. Open each question from the keyboard. Follow the guide and Studio paths from both builds. Disable scripts and verify that the first thought, explanations, questions and links remain usable. Recheck the standalone Studio after changing the shared butterfly.

## January policy notes

Use the [local build instructions](firebase-hosting.md#check-a-change). Open the root without signing in and follow **Policy notes and privacy**. Confirm version 3, dated 25 December 2026, includes the 18+ test dates. Check that the website sample has no join control or simulated number. Use the shared count link to compare manual joining in builds 11 and 13 with automatic joining after agreement and sign-in in the upcoming Android 0.7.0 (14) test. Verify the three-account display threshold, cross-city scope, joint 48-hour expiry and account deletion explanation. Keep local visits distinct from optional analytics and cloud history. Follow the report, analytics, shared count, account removal and support links without submitting anything. Check the no-script path, keyboard focus, phone widths and enlarged text.

From **App guide**, follow the January section to the policy and back. Compare **Daily card** with **Analytics** in Settings. The card starts on and closed. Analytics starts off, separately from the agreement. Check the exact warning under the switch. The Android source, Play listing and data safety form need a separate comparison before release. No web test can establish the behaviour of the mobile SDK.

On 25 December 2026, the [issue 42](https://github.com/theharithsa/statify/issues/42) working tree on `c0fd16d` passed the local walkthrough in Chromium 160. Both Hosting and Pages packages supported keyboard entry from the homepage, the January guide, policy sections, report email target, Settings and return links. The 320 px run disabled JavaScript, the 390 px run used dark mode and the 1280 px run used light mode. Enlarging policy headings and paragraphs to 200% caused no horizontal overflow. No remote request, app service call or daily file fetch was observed. The first browser harness stalled injecting a stylesheet with scripts disabled. The repeat changed text size directly in the local test session. Live-origin, native accessibility, policy acceptance and analytics verification remain separate.

On 25 December 2026, the build 12 guide update based on [website #43](https://github.com/theharithsa/statify/pull/43) at `67a7216` passed the same local walkthrough in Chromium 160. The Hosting and Pages packages both passed at 320 px without scripts, 390 px in dark mode and 1280 px in light mode with reduced motion. Keyboard entry, policy links, the report email destination, return to the daily card and Settings worked. The policy fit at 200% text size. Neither preview requested the daily file, an app service or a remote site.

## Android build 14 policy and home

The [issue #54](https://github.com/theharithsa/statify/issues/54) working tree based on [website 0.6.4](https://github.com/theharithsa/statify/commit/103bec8ee933c95922f7b329c50d7049ffa37a34) passed six signed-out Chromium 160 sessions on 25 December 2026. Both local packages were checked at 320 px without scripts, 390 px with dark mode and 1280 px with reduced motion. Keyboard navigation reached the shared count explanation and the analytics, reporting, deletion, support, on-device and cloud history sections. Enlarged policy text fit. The new home guide linked back to the count. No page requested a remote site, an app service or a reading file.

The scripted checks kept a synthetic note in the morning sample across a visit to the evening sample. The preview had no join button or simulated number. The [isolated analytics checks](../qa/usage.cjs) passed using a loopback server with the local Hosting package, response headers and a stub receiver. These checks cover the web pages only. Verify Play, the app and the published pages separately.

## Reading library and website privacy

On 25 December 2026, the [issue #46](https://github.com/theharithsa/statify/issues/46) working tree based on [the preceding policy revision](https://github.com/theharithsa/statify/commit/e497dde72360c6c06dd85909752c733b909a2a13) passed six signed-out Chromium 160 sessions against both local packages. At 320 px with JavaScript off, 390 px in dark mode and 1280 px at desktop size, keyboard navigation from the landing page reached policy version 2, reporting, account deletion, support, the daily card guide and Settings. Enlarged policy text stayed within the viewport. No remote, API or content-file requests occurred.

For the developer path, [build both packages](firebase-hosting.md#check-a-change) and follow the [browser checks](usage.md#verification). The local Firebase Hosting emulator served the exact reviewed library with JSON type, an ETag and both revalidation directives. Its conditional request returned the full file with HTTP 200. Test production revalidation separately. The isolated stub suite passed default-off, legacy preference rejection, keyboard opt-in, no writing exposure, omitted guide measurement, cross-tab offline withdrawal, quota, restricted storage, recovery and browser privacy checks. No live analytics or judge was contacted in the local checks.

## Android build 17 guides

For [issue #56](https://github.com/theharithsa/statify/issues/56), build the [two website packages](firebase-hosting.md#check-a-change). Open the product guide without signing in. Follow **Choose your city**, **What your phone shares** and the link back to the city instructions. Confirm that location is optional, approximate and foreground only. Automatic selection uses the city ID while manual search sends a name. Check how to confirm a nearby place, stop automatic checks and recover from no fix. The guide itself must request neither location nor a Google photo.

Open **Find your writing**. Check the path through Profile, Saved, Writing and Read writing. Verify the after-midnight example, older edition date fallback, first save time, offline local storage, removal and cloud history limits. Follow the policy links in both directions. Check version 3 and the unchanged date, Google image request, in-memory thumbnail and fallback, and the separate usage choice. Confirm the reading guide locates Share on Today, explains the motion switch and describes the dark status bar. Repeat with scripts disabled, keyboard navigation, enlarged text and a narrow viewport. Record native and live verification separately.

## Android build 19 guides

For [issue #58](https://github.com/theharithsa/statify/issues/58), build both [website packages](firebase-hosting.md#check-a-change). From the homepage follow **Policy notes and privacy** with the keyboard. Check agreement 4 dated 25 December 2026, the separate backup choice, local 24-hour recovery and what remains after sign-out or deletion. Follow the links to the matching steps and back for backup, widgets, city and the daily card. Check the email links without sending a message.

Read the four widget controls, the delayed tap and withdrawal behaviour, day counting, writing privacy and the Android settings recovery path. Check that the website stays signed out and requests no location, writing, keys or app data. At 320 px disable scripts. At 390 px use the dark scheme. At desktop width check the layout and navigation. Enlarge policy text to 200% and verify no horizontal scroll. Check Android and the live site separately.

## Android build 25 linking

For [Issue #74](https://github.com/theharithsa/statify/issues/74), open the [Android guide](../site/guides/product.html#link-device) in both generated packages. Use the keyboard to follow Link a phone → How Statify protects the transfer → How to link a phone. Follow the support link. Verify that the new phone shows the QR code, a linked phone scans it and the same Google sign-in follows approval. Read the [retention details](../site/guides/privacy.html#devices), check Recovery key in the backup guide and confirm the older code flow is labelled builds 23 and 24. Keep links to settings, technical notes and the Play test working.

Local Chromium 160 passed both packages at 320 px with scripts disabled, 390 px in dark mode and 1280 px. Enlarging article text to 32 px and policy text to 200% kept content within the viewport. The checks saw no external or service requests. This covers the website only. Verify the actual two-phone flow and expiry separately.

## Android build 23 guides

For [Issue #70](https://github.com/theharithsa/statify/issues/70), build the [Hosting and legacy packages](firebase-hosting.md#check-a-change). Check the launch screen and **Join the Android test** by keyboard and touch at 320 px without scripts, 390 px in dark mode and 1280 px in light mode. Check the whole invitation at 200% text. Confirm that the group precedes Play opt-in, both badges lead to the correct app listing and all steps work without scripts. Preserve the badge aspect ratio and clear space. Confirm the 100-account limit, the same-account instruction, age guidance and a private feedback path. Do not submit a real membership or feedback while testing.

Read the preselected **Sync my saves** choice under [agreement 6](../site/guides/privacy.html#policy-notes). Check that a reader can find device limits and removal, bookmark disclosure, QR and key privacy, opt-outs and offline recovery. Verify **Saved & sync**, **Manage devices**, **About Statify**, sharing and the earlier version labels. Check [analytics isolation](usage.md) in the demo emulator, including consent withdrawal, fake actions and unmeasured writing and feedback.

## Android build 22 guides

For [issue #66](https://github.com/theharithsa/statify/issues/66), build both [public packages](firebase-hosting.md#check-a-change). Compare with [the Android change](https://github.com/theharithsa/statify-mobile-android/issues/60). At 320 px with scripts off, 390 px in dark mode and 1280 px on desktop, start at the homepage. Open **How to sync saved readings**. Use the keyboard to reach the privacy details and return. Check agreement 5 dated 26 December 2026, off by default on each phone, possible disclosure of beliefs, account-wide deletion, offline retry and retained phone bookmarks. Navigate to Settings, technical details and the Android guide. Enlarge text to 200% and check for horizontal overflow. The pages must make no outside requests or Android calls.

Follow **Check for updated readings** and **Find a saved thought or your writing**. Confirm that **Check for updates** leaves the edition in place and no step lists every available thought. Keep **Read reflection** separate from **Read writing** and retain [backup recovery instructions](../site/guides/product.html#backup). Confirm that the cloud history, writing and analytics choices stay separate. Check actual account deletion, signed-in sync, both live domains, the app notice and Play disclosures independently.

For [issue #68](https://github.com/theharithsa/statify/issues/68), follow **Writing & backup** from the homepage and the policy on both packages. Check new setup for builds 20–22, the build 22 refresh step, off-by-default behaviour, saving and confirming the key, and the separate choice to restore. Find the pending, rotation, conflict and cloud deletion steps. Check the fallback for an existing key and the 24-hour local recovery instructions. The site must never request a key. Verify [setup availability](firebase-hosting.md#closed-test-backup-availability) independently. Signed-out guide checks cannot prove a signed-in restore.

## Android build 21 guides

These checks describe the original release. For current backup availability on builds 20–22, see the [build 22 checks](#android-build-22-guides).

For [issue #64](https://github.com/theharithsa/statify/issues/64), compare both public packages with [Android PR #59](https://github.com/theharithsa/statify-mobile-android/pull/59). At 320, 390 and 1280 px follow the guide links for city suggestions, **Reading library** and **Saved**. Check that offline reading leaves Today in place, updated explanations can keep the same first line, and a sensitive or withdrawn explanation can leave a saved line alone. Verify that the signed-out guides make no outside requests.

Repeat the [recovery checks](#android-build-20-guides). Build 21 pauses setup on both test tracks. Only the historical build 19 instructions offer new setup. Preserve policy version 4, its date, the public library and the existing Hosting configuration. Signed-in restore still needs a separate device check.

## Android build 20 guides

These checks describe the original release. For current backup availability on builds 20–22, see the [build 22 checks](#android-build-22-guides).

For [issue #60](https://github.com/theharithsa/statify/issues/60), repeat the [build 19 guide checks](#android-build-19-guides) on both packages. Verify that the closed-test instructions lead to **Restore to Saved** or **Delete now** within 24 hours. Confirm **Already have a recovery key?** leads to **Restore** or **Delete copy** for an existing backup. Explain that restoring turns backup on for kept writing. Only the internal build 19 instructions offer new setup. Check agreement 4 and its original date, the absence of the [rollout header](firebase-hosting.md#closed-test-backup-availability) in Hosting configuration and an unchanged public library. A guide check cannot prove a signed-in restore.
