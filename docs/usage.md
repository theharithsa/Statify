# Website analytics review

[Issue 36](https://github.com/theharithsa/statify/issues/36) adds a visible switch to the footer. The choice applies to this browser and origin. Android has its own switch on the welcome screen and under Privacy & history. Turning either off leaves history, reminders and personalisation alone.

## Data boundaries

On the canonical site the [local controller](../site/usage.js) checks Do Not Track, Global Privacy Control, storage access and the saved preference before creating anything. The browser keeps only an on or off setting for this feature. A missing choice defaults to on. Storage failure prevents startup. Changing to off removes the frame across open tabs. Earlier events are unaffected.

The [sandboxed document](../site/measure.html) loads from the separate Firebase Hosting origin. Only that document permits measurement scripts. The browser prevents it from reading the editor, cards and main document. The frame has no referrer. Exact origin and source checks run on both ends. Direct visits, arbitrary URLs, error pages, GitHub Pages and local previews do not start SDKs.

The [receiver](../site/measure.js) accepts a fixed page label and one of seven action names. These cover an opening, edition preview, theme or motion change, introduction replay, navigation and a card preview. It uses a fixed public path without parameters. In the synthetic browser check Google reported the path under statify-meet.web.app, the isolated frame host. Use the Statify website stream and path when reading reports. It cannot receive drafts, category choices, reactions, presence, account identity or arbitrary action names. Session replay stays off. Service providers receive normal network metadata and may issue pseudonymous session identifiers. Browser timing from the frame measures that frame, not the main document.

Google Analytics uses the Statify website stream in the same Firebase-linked property as the Play app. Enhanced measurement is off. The tag uses cookieless measurement with advertising storage and personalisation denied. See [Google's page view guide](https://developers.google.com/analytics/devguides/collection/ga4/views) and [consent mode](https://developers.google.com/tag-platform/security/concepts/consent-mode). Site opt-out stops the entire frame.

## Verification and release

Build the [Hosting target](firebase-hosting.md) and start the Hosting emulator for a demo project. Run the browser suite with Playwright Core and Chromium installed. Point HOSTING_EMULATOR at its local port. The suite intercepts both production hostnames locally and stubs outbound scripts.

```sh
HOSTING_EMULATOR=http://127.0.0.1:5002 node qa/usage.cjs
```

Check the footer at narrow widths, confirm the parent cannot load remote scripts, and confirm the frame cannot read the parent. Check the canary and cross-tab switch before testing a clean synthetic visit with the real tags. Separate accepted network responses from dashboard reports. Never use a real reader's session for verification.

Publication requires review of the privacy text, defaults and regional consent requirements. Merge to main publishes the site automatically. Verify the exact revision and both origins after rollout. To recover, restore the last checked Hosting release and revert the change through a reviewed PR. Do not broaden CSP, add secrets, or move tracking into the editor to bypass a blocked browser.
