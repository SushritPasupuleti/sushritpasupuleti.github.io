---
name: portfolio-maintenance
description: Update Sushrit Pasupuleti’s Next.js portfolio, shared LaTeX résumé content, or checked-in GitHub Pages export. Use for accomplishments, talks, projects, experience, and portfolio publishing preparation in this repository.
---

# Maintain the portfolio and résumé

Resolve paths from the repository root.

## Update content and media

- For accomplishments shared by the homepage and résumé, edit the `extra` array in `web/src/components/Sections/Extra/index.tsx`. Featured talk slides, photo alt text, and external links live in `SpeakingCarousel.tsx` in the same directory. The homepage’s `#tedx` link targets the Featured Talks section, which renders an independent carousel for each event.
- Keep résumé-bound constants evaluable on their own. `resume/generate.js` extracts source literals from section files and evaluates each without module imports or local helpers. See the table in [README.md](../../../README.md) for the other shared constants. The résumé’s contact details, summary, and education live in the generator.
- Add source photos under `web/public/assets/` and reference them with `/assets/...` URLs. Keep the talk’s source link with its media. When changing the carousel, verify manual navigation, pause and playback, and reduced motion.

## Regenerate the résumé

Run `node resume/generate.js` and review the `resume/resume.tex` diff. For the PDF served by the site, run `make -C resume default` with pdfLaTeX installed. The explicit `default` target compiles the PDF. Bare `make` selects the earlier `generate` target. Verify the PDF contains the changed text and that pagination still works. If compiling in place, keep LaTeX build logs and incidental changes to `resume.fls` out of the change.

## Refresh the GitHub Pages export

- From `web/`, `yarn build` exports to `out/` and its prebuild script refreshes the reading-list cache. For an unrelated edit, `yarn exec next build` uses the existing cache without refreshing book metadata.
- `make -C web prepare` replaces top-level `assets/` and `_next/` and copies the export to the root. If those directories contain local work, merge the relevant export files instead. Keep the generated HTML and its matching Next.js build manifest, route data, scripts, and styles together so client-side navigation uses the new build.
- Check the requested content in the exported HTML and verify its local assets. Review generated changes to confirm they belong to the build and preserve unrelated work.
