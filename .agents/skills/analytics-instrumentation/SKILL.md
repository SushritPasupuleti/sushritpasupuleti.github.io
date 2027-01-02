---
name: analytics-instrumentation
description: Add, update, or review Google Analytics 4 tracking for pages, routes, CTAs, and user interactions in the portfolio. Use whenever portfolio UI or page behavior changes.
---

# Instrument portfolio analytics

Use this skill whenever a page, route, section, CTA, or interactive behavior is added or changed. Keep tracking centralized and privacy-safe.

## Sources and existing coverage

- `web/src/analytics.ts` owns the GA4 measurement ID, page location/referrer sanitization, and event helpers.
- `web/pages/_app.tsx` owns shared route page views, click tracking, copy tracking, section visibility, and scroll-depth listeners. Check this before adding component-local listeners so one action does not emit duplicate events.
- The public measurement ID is configuration, not a secret. Never add a Measurement Protocol API secret, credentials, or private user data to the repository.

Current events:

| Event | Meaning |
|---|---|
| `page_view` | Initial page and client-side route views |
| `cta_click` | Link clicks, with a safe label and a path or hostname destination |
| `ui_click` | Button and role-button clicks |
| `file_download` | Clicks on PDF links, including the resume |
| `rss_feed_click` | A visitor clicking `/feed.xml`; this is not a count of RSS reader fetches |
| `contact_copy` | Browser copy action when selected text matches an email or phone pattern; only the contact type is sent |
| `section_view` | A tracked section becomes visible |
| `scroll_depth` | 25, 50, 75, 90, and 100 percent scroll milestones |

## When changing UI

1. Keep routes under the shared `page_view` listener. Do not add a second page-view tag in a page component.
2. Links and buttons are captured globally. Give new interactive elements a useful static accessible name. For dynamic controls, add a stable `data-analytics-event` value instead of relying on text that could contain user or record data.
3. For a meaningful outcome that a generic click does not represent (such as a completed search, filter applied, media started, or share action), use the shared custom-event helper from `web/src/analytics.ts`. Use a stable event name and a small set of static, low-cardinality parameters. Do not report form contents, search text, clipboard contents, or identifiers.
4. Add a section ID or `data-analytics-section` to a meaningful new page section when its visibility should be measured. Avoid adding IDs solely to track decorative layout wrappers.
5. If adding a new event parameter that needs to appear in reports or Explorations, register its event-scoped custom dimension or metric in the GA4 property and record its name and purpose in the change notes.
6. Preserve source attribution. `page_location` retains only the approved UTM campaign fields and Google click IDs; other query parameters and URL fragments are omitted. Do not broaden this allowlist without checking the value for personal data. Use consistent `utm_source`, `utm_medium`, and `utm_campaign` values on links you control.
7. Do not enable Enhanced Measurement as a shortcut for click or form tracking; its automatic link/form collection can send unintended data. Keep Google Signals and ad personalization disabled unless the owner explicitly changes that policy.

## Privacy and platform limits

- Do not send email addresses, phone numbers, names, search/filter text, raw clipboard text, form values, full external URLs, or arbitrary query strings to Analytics.
- The current static GitHub Pages site can track a visitor clicking the RSS URL, but cannot count direct RSS client HTTP fetches. That requires server-side or proxy logging.
- The current setup has no consent gate. If a task adds consent handling, make Analytics loading follow the site's approved consent choice and keep the denied state as the default where required.
- Referrer data can be absent or reduced by browsers, apps, privacy tools, redirects, and ad blockers. Do not promise a source for every visit.

## Verify and finish

- For source changes, run `make -C web prepare` and review the generated Pages diff with the source diff.
- Run `make check-repo` and `git diff --check`.
- Report event names and parameters added, whether GA property dimensions were registered, and any source-attribution or static-hosting limits. Do not claim traffic has arrived until deployment and Analytics data confirm it.
