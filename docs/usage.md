# Optional website analytics

The [local switch](../site/usage.js) appears in the footer on statify.today. Only a trusted click or keyboard activation enables this browser. The previous default-on key is ignored. Global Privacy Control, Do Not Track and blocked storage prevent startup. Clearing storage returns to off. A withdrawal tears down the isolated frame, including in other open tabs. At quota the switch can revoke by removing the saved choice. If the browser refuses all changes, it warns the visitor and retries in the session.

Only the home page and Motion Studio can start measurement. Guides, support pages, the GitHub Pages copy and unknown routes never create a frame. The Firebase alias hosts [the sandbox](../site/measure.html). It has no referrer and no access to the parent document. Both ends check origin and window. A fixed page label and action name are the entire payload. Actions cover a visit, preview change, theme or motion toggle, introduction replay and tour navigation. On the home page, four additional actions count deliberate link activations only. `test_steps` opens the instructions, `group_link` opens Google Groups, `opt_in_link` opens the Play invitation and `store_link` opens the listing. Neither a click nor an app-store visit establishes membership, enrolment, installation or sign-in. Do not measure feedback email, support or policy links. Never pass writing, form input, names, account details, URLs, reactions, sharing, support, reports or category choices. The frame can receive network and session metadata. Keep replay, advertising and Google Analytics off.

## Verification

Build the [Hosting package](firebase-hosting.md#check-a-change). Start a demo Hosting emulator, then run the [isolated browser suite](../qa/usage.cjs) with Playwright Core and Chromium. Set CHROMIUM to the browser path when using a non-default binary.

```sh
HOSTING_EMULATOR=http://127.0.0.1:5002 node qa/usage.cjs
```

The browser suite routes production addresses to loopback and replaces the measurement script with a stub. It tests the consent boundary for test links, the private-writing canary, cross-origin isolation, off by default, keyboard activation, cross-tab withdrawal while offline, quota, browser privacy settings and restore after blocked storage. A passing stub proves the boundary. Check the configured receiver independently after release with an authorized synthetic session and bounded time window. Review only the listed action names. Frame timings cannot establish page or backend performance.

If an action carries an unexpected value, remove the frame loader through a reviewed release, keep the same preference key and recheck the live site before enabling it again.
