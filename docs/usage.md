# Optional website analytics

Website usage analytics starts on for an eligible browser on statify.today. Readers can turn it off with the [footer switch](../site/usage.js) on any page. This is a browser preference. It never changes Android. There is no regional consent gate. Keep the [policy](public-guides.json) aligned with this behaviour.

Global Privacy Control, Do Not Track, blocked storage and a previous withdrawal prevent startup. A new browser writes only an `auto` marker to check that it can save a later opt-out. Never record that default as explicit consent. Only a trusted activation can write an explicit choice. Preserve both the old off value and a missing preference with the earlier configured marker. Clearing all site data returns the browser to its default.

Turning the switch off immediately removes the frame from open tabs. At quota the switch can shorten the marker and remove the preference. If all changes fail, it warns the visitor, alerts other open tabs and retries within the session. Events already sent cannot be recalled.

Only the home page and Motion Studio can start measurement. Guides, support pages, the GitHub Pages copy and unknown routes never create a frame. The Firebase alias hosts [the sandbox](../site/measure.html). It has no referrer and no access to the parent document. Both ends check origin and window. A fixed page label and action name are the entire payload. Actions cover a visit, preview change, theme or motion toggle, introduction replay and tour navigation. On the home page, four additional actions count deliberate link activations only. `test_steps` opens the instructions, `group_link` opens Google Groups, `opt_in_link` opens the Play invitation and `store_link` opens the listing. Neither a click nor an app-store visit establishes membership, enrolment, installation or sign-in. Do not measure feedback email, support or policy links. Never pass writing, form input, names, account details, URLs, reactions, sharing, support, reports or category choices. The frame can receive network and session metadata. Keep replay, advertising and Google Analytics off.

## Preview controls and startup

While enabled, both edition selectors, Next edition and the sample history arrows share `edition_preview`. Earlier editions and Back to today use `navigation`. Motion Studio’s Breathing, Drift, Grain and Light buttons use `motion_changed`. Counts contain no effect, edition, sample direction or chosen value.

While the isolated frame loads, the page keeps at most the first 11 permitted action names in memory. The [receiver](../site/measure.js) has space for 12 actions while its script loads. The page sends `page_view` first, checks the browser preference again and forwards the waiting names in order. Further early taps can be dropped. Opting out, losing permission or leaving the page discards the queue. Nothing is saved for a later visit. Disabled controls and scripted clicks never count.

## Verification

Build the [Hosting package](firebase-hosting.md#check-a-change). Start a demo Hosting emulator, then run the [isolated browser suite](../qa/usage.cjs) with Playwright Core and Chromium. Set CHROMIUM to the browser path when using a non-default binary.

```sh
HOSTING_EMULATOR=http://127.0.0.1:5002 node qa/usage.cjs
```

The browser suite routes production addresses to loopback and replaces the measurement script with a stub. It delays the frame script to verify ordering, overflow and withdrawal before readiness. It also tests both edition selectors, sample navigation, the four Studio effects, test link restrictions, the private-writing canary, cross-origin isolation, initial startup on both pages, previous opt-outs, keyboard activation, cross-tab withdrawal while offline, quota, browser privacy settings and restore after blocked storage. A passing stub proves the boundary. Check the configured receiver independently after release with an authorized synthetic session and bounded time window. Review only the listed action names. Frame timings cannot establish page or backend performance.

If an action carries an unexpected value, remove the frame loader through a reviewed release, keep the same preference key and recheck the live site before enabling it again.
