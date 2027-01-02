---
name: portfolio-maintenance
description: Update Sushrit Pasupuleti’s Next.js portfolio, shared LaTeX résumé content, analytics coverage, or checked-in GitHub Pages export. Use for content, routes, interactions, tracking, and publishing preparation in this repository.
---

# Maintain the portfolio and résumé

Resolve paths from the repository root.

Use the source map and generated-output boundaries in the repository `AGENTS.md`. Do not inspect the root HTML or `_next/` to understand application logic; they are tracked Pages output. For a consistency check, run `make check-repo` from the root.

When a change adds or alters a route, section, CTA, or user interaction, also follow [analytics-instrumentation](../analytics-instrumentation/SKILL.md). New visible UI should retain or add an analytics event; avoid sending user-entered values or raw URLs.

## Update content and media

- For accomplishments shared by the homepage and résumé, edit `extra` in `web/src/data/portfolio-content.json`. Experience, projects, skills, tools, and certificates are stored in the same module; the relevant section components render those arrays. Featured talk slides, photo alt text, and external links live in `web/src/components/Sections/Extra/SpeakingCarousel.tsx`; the homepage’s `#tedx` link targets the Featured Talks section, which renders an independent carousel for each event.
- Keep résumé-bound content in the website-owned shared data described in [README.md](../../../README.md). `resume/generate.js` formats and validates that data; do not add résumé facts to the generator or edit generated `.tex`/`.pdf` files by hand.
- Add source photos under `web/public/assets/` and reference them with `/assets/...` URLs. Keep the talk’s source link with its media. When changing the carousel, verify manual navigation, pause and playback, and reduced motion.

## Regenerate the résumé

Run `node resume/generate.js` and review the `resume/resume.tex` diff. Use `node resume/generate.js --check` to verify the checked-in LaTeX is current without writing it. For the PDF served by the site, run `make -C resume default` with pdfLaTeX installed. Verify the PDF contains the changed text and that pagination still works. Keep LaTeX build logs and incidental changes to `resume.fls` out of the change.

## Refresh the GitHub Pages export

- From `web/`, `yarn build` regenerates the RSS feed and prepares the reading-list cache from checked-in local data without network calls. Run `yarn refresh-books` when you intentionally want to refresh Open Library metadata; that command needs network access. For a build without regenerating the RSS feed, `yarn exec next build` uses the existing cache.
- `make -C web prepare` replaces top-level `assets/` and `_next/` and copies the export to the root. If those directories contain local work, merge the relevant export files instead. Keep the generated HTML and its matching Next.js build manifest, route data, scripts, and styles together so client-side navigation uses the new build.
- Check the requested content in the exported HTML and verify its local assets. Review generated changes to confirm they belong to the build and preserve unrelated work.
