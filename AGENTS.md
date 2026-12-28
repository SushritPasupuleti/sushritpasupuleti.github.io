# Portfolio and résumé

This is Sushrit Pasupuleti’s personal portfolio. `web/` contains the Next.js source. GitHub Pages serves the checked-in static export at the repository root, and the site links to `resume/resume.pdf` directly.

- Edit the site in `web/pages/`, `web/src/`, or `web/public/`. Treat the root HTML, `_next/`, and copies of public assets as build output.
- Keep portfolio content consistent with the existing terminal interface. Reuse the theme in `web/src/terminal-theme.ts` and existing components such as `TuiBox` and `TuiSectionHeader`.
- Change shared career content in the section constants that `resume/generate.js` reads. Run the generator when updating the LaTeX résumé.
- Use the [portfolio maintenance skill](.agents/skills/portfolio-maintenance/SKILL.md) for the build, résumé, and GitHub Pages workflows.
- Always use the [portfolio Pages publish skill](.agents/skills/portfolio-pages-publish/SKILL.md) whenever an agent creates a commit. It builds the app, refreshes the checked-in GitHub Pages export, and pushes the commit to `master`.
