# Website analytics review

[Issue 36](https://github.com/theharithsa/statify/issues/36) adds a visible switch to the footer. The choice applies to this browser and origin. Android has its own switch on the welcome screen and under Privacy & history. Turning either off leaves history, reminders and personalisation alone.

## Data boundaries

On the canonical site the [local controller](../site/usage.js) checks Do Not Track, Global Privacy Control, storage access and the saved preference before creating anything. A new browser starts with analytics on only when storage is writable. The footer shows the current setting, its default and a keyboard-accessible switch. Error pages allow changing the site preference without loading a frame. Unsupported origins including www keep both the frame and switch hidden.

Turning analytics off removes the frame immediately and updates other tabs through browser storage events, even offline. Earlier events are unaffected. The controller keeps the preference in `statify.usage` and a setup flag in `statify.usage.configured`. When quota prevents writing “off”, removing “on” with the flag still present means off. This survives a reload, reconnect or a return through browser history. Clearing both entries resets the default.

If the browser also refuses removal, the current tab stays off. A same-origin broadcast asks other open tabs to stop. The switch explains that the change could not be saved. A temporary session flag, where available, lets the tab retry when it comes back online or reopens. A browser blocking every form of storage cannot guarantee persistence after a tab closes. No identifier or page content goes into these settings.

The [sandboxed document](../site/measure.html) loads from the separate Firebase Hosting origin. Only that document permits measurement scripts. The browser prevents it from reading the editor, cards and main document. The frame has no referrer. Exact origin and source checks run on both ends. Direct visits, arbitrary URLs, error pages, GitHub Pages and local previews do not start SDKs.

The [receiver](../site/measure.js) accepts a fixed page label and one of seven action names. These cover an opening, edition preview, theme or motion change, introduction replay, navigation and a card preview. It uses a fixed public path without parameters. In the synthetic browser check Google reported the path under statify-meet.web.app, the isolated frame host. Use the Statify website stream and path when reading reports. It cannot receive drafts, category choices, reactions, presence, account identity or arbitrary action names. Session replay stays off. Service providers receive normal network metadata and may issue pseudonymous session identifiers. Browser timing from the frame measures that frame, not the main document.

Google Analytics uses the Statify website stream in the same Firebase-linked property as the Play app. Enhanced measurement is off. The tag uses cookieless measurement with advertising storage and personalisation denied. See [Google's page view guide](https://developers.google.com/analytics/devguides/collection/ga4/views) and [consent mode](https://developers.google.com/tag-platform/security/concepts/consent-mode). Site opt-out stops the entire frame.

## Verification and release

Build the [Hosting target](firebase-hosting.md) and start the Hosting emulator for a demo project. Run the browser suite with Playwright Core and Chromium installed. Point HOSTING_EMULATOR at its local port. The suite intercepts both production hostnames locally and stubs outbound scripts.

```sh
HOSTING_EMULATOR=http://127.0.0.1:5002 node qa/usage.cjs
```

The suite fills a disposable browser context to its real storage limit. It also simulates denied writes and removals, a restored page and offline withdrawal in two tabs. It uses keyboard activation and checks the unsupported www host.

Check the footer at narrow widths, confirm the parent cannot load remote scripts, and confirm the frame cannot read the parent. Check the canary and cross-tab switch before testing a clean synthetic visit with the real tags. Separate accepted network responses from dashboard reports. Never use a real reader's session for verification.

Publication requires review of the privacy text, defaults and regional consent requirements. Merge to main publishes the site automatically. Verify the exact revision and both origins after rollout. To recover, restore the last checked Hosting release and revert the change through a reviewed PR. Do not broaden CSP, add secrets, or move tracking into the editor to bypass a blocked browser.
