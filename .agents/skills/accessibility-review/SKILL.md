---
name: accessibility-review
description: Audit or improve keyboard, screen reader, motion, and responsive accessibility in the portfolio.
---

# Review portfolio accessibility

Use for accessibility audits or changes to interactive components, navigation, content structure, or media in `web/`.

## Review

1. Limit inspection to affected routes and shared components. Check landmarks, heading order, link purpose, image alternatives, and document language/title.
2. Operate each affected interaction with keyboard only. Record tab order, visible focus, activation keys, escape/close behavior, focus return, and whether focus is trapped only where appropriate.
3. Verify accessible names, roles, values, and expanded/selected/pressed states for controls. Inspect dialogs, menus, carousels, accordions, and search results for announcement and focus behavior.
4. Check reduced-motion behavior for animation or auto-rotation, and reflow at narrow widths and browser zoom without loss of content or controls.
5. Use an automated scanner when available as a way to find candidates, then manually verify findings. A scanner pass is not proof of accessibility.

For every finding record route, mode, viewport, steps to reproduce, expected behavior, observed behavior, and impact. Avoid changing content or interaction behavior outside the affected scope.

## Done means

- The affected path has a keyboard walkthrough and semantic review.
- Motion and responsive behavior are checked where relevant.
- Automated results, if used, are separated from manual findings.
- Changes are made in `web/` source; root export files are refreshed only through the documented build workflow when requested.
