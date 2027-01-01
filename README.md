# Sushrit's Portfolio and Résumé

Personal portfolio and résumé built from website-owned content. The Next.js application is in `web/`; GitHub Pages serves the checked-in static export from the repository root.

## Repository map

| Path | Role | Edit policy |
|---|---|---|
| `web/pages/` | Next.js routes | Source |
| `web/src/` | Components, themes, shared website content | Source |
| `web/public/` | Public images, blog markdown, feeds and other site files | Source (some files are generated; see their scripts) |
| `resume/generate.js` | LaTeX formatting from website-owned data | Source/tooling |
| `resume/resume.tex`, `resume/resume.pdf` | Generated résumé artifacts | Regenerate; do not hand-edit content |
| `web/out/` | Next.js static export staging directory | Temporary, ignored build output |
| Root HTML, `_next/`, `assets/` | GitHub Pages deployment payload copied from `web/out/` | Generated but tracked; refresh with `make -C web prepare` |
| `.agents/skills/` | Task-specific agent workflows | Source instructions |

The source map for section content lives in [AGENTS.md](AGENTS.md). That file also explains which paths agents should avoid loading as context during ordinary source work.

## Website development and Pages export

From the repository root:

```sh
cd web
yarn dev
```

To build and refresh the checked-in Pages deployment payload:

```sh
make -C web prepare
```

This runs the app build (RSS generation, reading-list cache preparation from local data, and Next.js static export) and copies `web/out/` into the repository root. It does not fetch external book metadata. To intentionally refresh that metadata when network access is available, run `yarn refresh-books` from `web/` first. Review the generated diff with the corresponding source changes. GitHub Pages needs both the changed source and the matching root export committed together.

## Website and résumé content source

Website section data and résumé-specific profile copy live in [portfolio-content.json](web/src/data/portfolio-content.json). Website section components import that file; the Node generator reads the same JSON and formats it as LaTeX. This avoids separate website and résumé copies.

| Content | JSON key |
|---|---|
| Contact, résumé summary, education | `profile.contact`, `profile.resume`, `profile.education` |
| Skills and résumé skill row mapping | `skills.*`, `skills.resumeSections` |
| Tools and project management tools | `tools.tools`, `tools.toolsPM` |
| Work experience | `workExperience` |
| Projects | `projects` |
| Certificates and résumé introduction | `certificates`, `certificatesSection` |
| Accomplishments and section heading/introduction | `extra`, `extraSection` |
| Résumé section labels | `resumeLabels` |

`resume/resume.tex` and `resume/resume.pdf` are generated outputs. The generator validates required content and `--check` detects stale LaTeX without writing it.

```sh
node resume/generate.js       # regenerate LaTeX
node resume/generate.js --check # fail if generated LaTeX is stale
make -C resume default        # regenerate LaTeX and compile the PDF
```

The PDF is linked directly by the website, so include the refreshed PDF when résumé-bound content changes. `pdflatex` is required for PDF compilation.

## Checks

```sh
make check-repo
make check-theme
```

`check-repo` validates expected checked-in Pages entry points and the linked résumé PDF, resolves local file references in the small set of root entry pages, checks generated résumé output, and checks palette text contrast. `check-theme` runs only the palette contrast calculation. The theme script checks six text/status foreground tokens against the `bg` and `surface` tokens in both modes; it does not inspect every rendered combination. These checks do not replace a full website build or manual browser review.

For visual and interaction review, check both light and dark modes, keyboard navigation, reduced motion, and narrow viewport behavior. The focused workflows in `.agents/skills/` document the evidence to collect for theme/color, accessibility, content, and export reviews.

## Maintenance and publishing

- Use [portfolio-maintenance](.agents/skills/portfolio-maintenance/SKILL.md) for content, résumé, and export workflows.
- Use [portfolio-pages-publish](.agents/skills/portfolio-pages-publish/SKILL.md) whenever creating a commit. It requires building and refreshing the export, reviewing/staging matching output, and checking branch/remote state before pushing to `master`.
- Preserve existing worktree changes. Stage only the files that belong to the requested change and its generated artifacts.

## Other repository tools

Root `Makefile` targets also generate blog summaries and audio. Those pipelines have separate model/dependency requirements; see `make help` or the target definitions before running them.
