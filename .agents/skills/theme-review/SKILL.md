---
name: theme-review
description: Review or change the portfolio's light and dark color modes, palette tokens, and theme controls.
---

# Review portfolio themes

Use this skill for color mode, contrast, or theme toggle work in `web/`.

## Scope

- Start with `web/src/terminal-theme.ts`, `web/src/theme.tsx`, and the theme provider in `web/pages/_app.tsx`.
- Trace the affected component's actual foreground, background, border, focus, hover, and disabled colors. Inline colors can bypass the shared palette.
- Keep the terminal visual language and SSR-safe initial rendering behavior.

## Review

1. Identify the affected pages and states, then inspect each in both light and dark modes. Include hover, focus-visible, disabled, overlays, and selected states where present.
2. Measure rendered text contrast against its effective background: WCAG AA is 4.5:1 for normal text and 3:1 for large text. Meaningful controls, boundaries, and focus indicators need 3:1 against adjacent colors. Account for opacity and overlays before reporting a token-pair result.
3. Check that state is not communicated by color alone, theme controls have a clear accessible name and state, and focus remains visible in both modes.
4. Check for SSR/client mismatches or a flash caused by theme initialization when changing provider behavior.

Report each finding with route/component, mode, state, foreground and background colors, measured ratio when applicable, and a concise fix. Separate measured failures from visual concerns. Do not claim a rendered contrast pass from token values alone.

## Done means

- Both modes and affected interaction states have been reviewed.
- Contrast evidence identifies the actual rendered colors and applicable threshold.
- Theme toggle and keyboard focus behavior are accounted for.
- Only the requested source and documentation are changed; do not edit root HTML or `_next/` by hand.
