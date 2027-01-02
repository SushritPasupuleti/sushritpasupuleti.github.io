# Portfolio repository instructions

This repository contains Sushrit Pasupuleti's portfolio, résumé, and GitHub Pages deployment export. Read this file before editing.

## Find the source

| Task | Source to edit |
|---|---|
| Page structure and routes | `web/pages/` |
| Shared UI, sections, styles, themes | `web/src/` |
| Analytics events and privacy-safe tracking helpers | `web/src/analytics.ts` (global route and interaction listeners in `web/pages/_app.tsx`) |
| Images, blog markdown, public files | `web/public/` |
| Experience, projects, skills, tools, certificates, accomplishments | `web/src/data/portfolio-content.json` (components under `web/src/components/Sections/` render this data) |
| Résumé profile, contact, education, and résumé-specific copy | `profile` and section metadata in `web/src/data/portfolio-content.json` |
| Résumé layout/generation | `resume/generate.js`, `resume/Makefile` |
| Build and maintenance guidance | `README.md`, `web/Makefile`, `.agents/skills/` |

Keep portfolio content in the existing terminal interface. Reuse `web/src/terminal-theme.ts`, `TuiBox`, and `TuiSectionHeader` where they fit.

When adding or changing a page, route, CTA, or interaction, maintain analytics coverage with `.agents/skills/analytics-instrumentation/SKILL.md`. Preserve the shared route, click, section, scroll, download, RSS-click, and contact-copy hooks; add a named event for new user outcomes when the generic click event does not describe them.

## Source and generated output

- Edit website source in `web/pages/`, `web/src/`, and `web/public/`.
- Edit résumé facts in website-owned content. `resume/resume.tex` and `resume/resume.pdf` are generated outputs; do not hand-edit them to change résumé content.
- `web/out/` is temporary build output and is ignored.
- Root HTML, root `_next/`, and copied root assets are generated but tracked. They are the deployment payload served by GitHub Pages. When changing the site, refresh them with `make -C web prepare` and review their diff together with the source change.
- Avoid reading root HTML or `_next/` during ordinary source work. Inspect only relevant generated routes/assets when verifying output or diagnosing a deployment mismatch.

## Working rules

1. Start with `git status --short --branch`. Preserve existing user changes.
2. Follow source links in the table above; do not crawl generated output to discover application logic.
3. Run the smallest relevant checks. `make check-repo` checks repository parity. `make -C web prepare` builds and refreshes the Pages export. `make -C resume default` regenerates and compiles the résumé.
4. Before finishing, state which source changed, which outputs were refreshed, and which checks ran. Say explicitly if PDF compilation or export generation could not run.
5. Do not stage unrelated files or use broad staging such as `git add -A` for publishing.
6. If creating a commit, follow `.agents/skills/portfolio-pages-publish/SKILL.md`, including its generated export review and remote/branch checks.

## Skills

Use `.agents/skills/portfolio-maintenance/SKILL.md` for content, résumé, and export maintenance. Use `.agents/skills/analytics-instrumentation/SKILL.md` when adding or changing page behavior or analytics events. Use the focused review skills in `.agents/skills/` when the task calls for color-mode, accessibility, portfolio-content, or static-export review.
