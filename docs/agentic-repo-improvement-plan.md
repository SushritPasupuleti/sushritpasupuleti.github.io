# Portfolio repository improvement plan

## Purpose

Make the portfolio easier for people and coding agents to maintain while keeping three artifacts in agreement: the website, the generated LaTeX/PDF résumé, and the static GitHub Pages site committed at the repository root.

This plan was based on the repository as inspected on 2026-12-29. Implementation is underway; status is tracked here.

## Progress tracker

| Phase | Status | Evidence |
|---|---|---|
| 1. Source map and guardrails | Complete | `AGENTS.md`, `README.md`, and four focused review skills now route agents to source and away from generated output. |
| 2. Complete résumé source ownership | Complete | Website sections and `resume/generate.js` use `web/src/data/portfolio-content.json`; generator validation and read-only `--check` are in place; `.tex` and PDF were regenerated. |
| 3. Parity and quality checks | Complete | `make check-repo` checks required Pages files/references, résumé parity, and base-token contrast; static export completed. |
| 4. Maintenance and publishing | Complete | The maintenance/publish skills use the new checks; source and matching generated artifacts were committed and pushed to `origin/master`. |

## Current state

### Application and content

- `web/` is the Next.js source and uses static export (`web/next.config.js`). The checked-in root HTML, `_next/`, and copied assets are the GitHub Pages deployment payload.
- The site is a TUI-style portfolio. Theme colors are centralized in `web/src/terminal-theme.ts`; components generally consume `useTerminalTheme`, with NextUI theme configuration in `web/src/theme.tsx`.
- Website content is distributed across section files in `web/src/components/Sections/`. Career data is declared beside its rendering component, often as `const` values typed `any` or `Array<String>`.
- Blog material and generated derivatives also live in `web/public/`; this makes it important for agents to tell source content from generated site output.

### Résumé data flow

`resume/generate.js` extracts literals from Skills, Tools, WorkExperience, Projects, Certificates, and Extra section files, then writes `resume/resume.tex`. This does provide shared content for those sections.

The résumé is not fully sourced from the website today. `CONTACT`, `SUMMARY`, and `EDUCATION` are hardcoded in `resume/generate.js`, and there is no corresponding website content section for those fields. The generator uses a custom source-text scanner and `new Function` to evaluate literals. Its missing-variable behavior warns and returns `null`, so an incomplete résumé can be generated without a hard failure. `resume/resume.pdf` and `.tex` are tracked artifacts. The résumé Makefile's default target compiles the PDF, while the repository README says bare `make` generates and compiles; the actual Makefile's first/default target is `generate`.

### Pages output and workflow

The root export is tracked in Git (including `_next/` artifacts). `make -C web prepare` builds and copies `web/out/` into the root. The maintenance skill documents preserving unrelated generated-file work, and the publish skill requires staging matching source and output together, committing, and pushing `master`.

There is no `.github/` workflow or repository-level automated parity check in the inspected tree. `web/.gitignore` ignores `web/out/`, which is appropriate because the deploy payload is copied to the root. The root `.gitignore` does not ignore the deploy payload.

### Agent guidance

The repo has two useful skills: portfolio maintenance and Pages publishing. The root `AGENTS.md` adds a short source/output rule. Guidance can be made more discoverable and safer by documenting the canonical source map, explicitly naming build-output paths, and adding focused review skills with repeatable checks. Current skill advice to agents is useful, but there is no single documented end-to-end content-to-résumé-to-Pages verification command or checklist.

## Target design

### 1. Make website content the complete résumé source

Keep the website's section content as the single source of truth, including résumé-only information:

- Add a website-owned profile section for contact details, résumé headline/summary, and education. It can be visible on the site where appropriate, or be a clearly named content module consumed by the site and generator.
- Keep résumé-only adaptations explicit in data (for example `resumeSummary` or a concise `resumeBullets` field), rather than embedding résumé copy in the generator.
- Define a documented mapping from every résumé section to a website-owned export. Keep the résumé generator responsible for formatting and LaTeX escaping only.
- Replace text scanning and runtime evaluation with imports from a shared, typed data module, or another structured format that both React and Node can consume. A practical approach is a plain JavaScript/JSON-compatible data module with a TypeScript declaration, or a dedicated JSON/YAML file. Pick one canonical representation and avoid duplicating content.
- Validate required fields and types before writing output. Missing required data, invalid dates, or an empty expected collection should fail with an actionable message instead of silently generating partial output.
- Preserve special cases intentionally: the same employer can have overlapping roles, and UI-only fields such as images should not accidentally become résumé text.

The desired dependency is:

```text
website-owned content and section data
        ├──> portfolio rendering
        └──> résumé formatter -> resume.tex -> resume.pdf
```

The generated `.tex` and `.pdf` remain outputs. They should never be treated as independent sources for content edits.

### 2. Make Pages output parity explicit

- Keep root HTML, `_next/`, and copied public assets in Git because GitHub Pages serves this export.
- Give contributors and agents one documented command that rebuilds the site and refreshes the root payload: `make -C web prepare`.
- Add a verification command that checks expected root files exist and that key source content appears in the corresponding exported pages. It should also catch missing local asset references and stale build identifiers where practical.
- Treat source changes and matching generated export changes as one review unit. A source-only website commit is incomplete for GitHub Pages; generated output without its source is also incomplete.
- Avoid indiscriminate cleanup or staging of `_next/` and root assets. They are generated but tracked deployment files; preserve unrelated working tree changes and stage the matching output set deliberately.
- Keep the résumé PDF in sync when résumé data changes. Document whether PDF compilation is required for every data edit and make the command unambiguous (`make -C resume default`).

### 3. Give agents an efficient source boundary

Expand `AGENTS.md` with a compact repository map and explicit routing rules:

- Source to edit: `web/pages/`, `web/src/`, `web/public/`, shared content modules, résumé generator/formatting, documentation, and skill files.
- Generated outputs: root HTML, root `_next/`, copied root assets, `web/out/`, and generated résumé `.tex`/`.pdf` (outputs can be regenerated; never hand-edit them to change content).
- Build instructions: use the documented scripts; do not inspect large output trees unless the task is specifically about deployment output or a parity failure.
- Start each task with `git status --short --branch`, then inspect only the relevant source and instructions. Before finishing, report source files changed, outputs refreshed, and checks run.
- Preserve existing user changes. Do not use broad staging such as `git add -A` for publication.
- Never create a commit without following the Pages publish skill; when the task is not a publish request, leave changes reviewable and uncommitted.

Add a source map table for common tasks, including experience, projects, skills, tools, certificates, extra/accomplishments, blogs, theme, résumé profile/education, and build output. This lets agents route directly to source files without crawling `_next/` or root HTML.

### 4. Add narrow, checkable agent skills

Keep skills task-oriented and concise. Each should identify its source boundary, commands, expected evidence, and what it must not modify outside its scope.

1. **Theme and color-mode review**
   - Inspect both light and dark palettes in `web/src/terminal-theme.ts`, every use of hardcoded colors, and any separate component-library theme tokens.
   - Check text and UI contrast against WCAG thresholds, keyboard-visible focus, color-only meaning, theme toggle naming/state, SSR hydration behavior, and representative pages in both modes.
   - Report exact elements and measured foreground/background pairs. A future automated check can test token pairs, but rendered components still need visual review.

2. **Accessibility review**
   - Check semantic landmarks/headings, keyboard operation, focus order and visibility, accessible names/states, dialogs and menus, images/alt text, link purpose, reduced motion, and responsive zoom/reflow.
   - Use an automated accessibility scanner as a signal, then manually verify interactive flows and keyboard use. Capture page, mode, viewport, and steps for each finding.

3. **Portfolio content and résumé consistency review**
   - Review factual consistency, date formatting, duplicate claims, dead/invalid links, spelling, image alt text, and résumé suitability without inventing facts.
   - Compare generated résumé content to the canonical website data and report omissions or mismatches. Verify `resume.tex` and extracted PDF text when compilation is available.

4. **Static export and Pages parity review**
   - Confirm static build completion, required route output, local assets, root deployment payload, and source/output correspondence.
   - Keep its checks read-only until a requested build/refresh is explicitly part of the task. When refreshing output, use the documented prepare command and inspect the resulting diff.

5. **Source-only implementation workflow** (optional)
   - Route changes to editable source, run only relevant checks, and avoid opening generated trees by default. Delegate to the publish skill for commits.

Each skill should include a short invocation description so an agent can select it from the task request, plus a “done means” list. Do not add generic skills that merely restate `AGENTS.md`.

## Delivery phases

### Phase 1: Source map and guardrails

- Update `README.md` and `AGENTS.md` to correct the current résumé and Makefile descriptions and explain source/output boundaries.
- Add a source map and documented check commands.
- Add narrowly scoped skills for theme/color, accessibility, content/résumé consistency, and Pages output parity.

**Acceptance:** A new agent can identify the editable source for common changes without traversing build output; docs accurately describe current commands and tracked outputs.

### Phase 2: Complete résumé source ownership

- Move contact, summary, and education into website-owned data.
- Replace generator source scanning/evaluation with typed/structured imports and explicit schema validation.
- Preserve generated LaTeX layout and content behavior while making failures actionable.
- Update generated `resume.tex` and `resume.pdf` from the canonical data.

**Acceptance:** Every content-bearing résumé field traces to website-owned data; the generator has no duplicated hardcoded résumé content; intentionally removing a required field causes a clear nonzero failure; PDF text reflects the generated source.

### Phase 3: Parity and quality checks

- Add a repository command for source-to-export and résumé consistency checks.
- Add targeted automated checks where they can be stable: required route/file existence, asset-reference resolution, data schema validity, and token contrast calculations.
- Document manual browser checks for both themes, keyboard accessibility, reduced motion, and responsive layouts.
- Consider GitHub Actions only after the checks are deterministic and dependency setup is clear. CI should validate the source build and can compare regenerated output; it should not silently commit or deploy changes.

**Acceptance:** Contributors can distinguish a successful app build from a refreshed, committed Pages export; failures identify the missing or stale artifact. Theme and accessibility review instructions yield reproducible evidence.

### Phase 4: Maintenance and publishing

- Update the existing maintenance and Pages publish skills to point to the source map and parity checks.
- Confirm the publish process builds exactly once, refreshes the root output, reviews the diff, stages only intended source and generated artifacts, and follows the repository's commit/push rules.
- Keep this plan current as implementation lands; mark phases complete with links to the relevant changes rather than maintaining a second conflicting process description.

**Acceptance:** A content change can be carried from website data through résumé generation and Pages export with a clear review checklist and no hand-edited generated output.

## Verification matrix

| Change | Required evidence |
|---|---|
| Website content | Relevant route builds and rendered/exported content is present |
| Résumé-bound data | Generator succeeds; expected content appears in `.tex` and extracted PDF text; pagination remains valid |
| Theme | Light and dark render review; contrast results for palette pairs; keyboard focus is visible |
| Accessibility | Scanner results plus manual keyboard and reduced-motion checks for affected interactions |
| Pages export | `make -C web prepare` succeeds; expected root route/assets exist; matching generated diff is reviewed |
| Commit/publish | Source and matching outputs are committed together; publish skill's branch and remote checks are followed |

## Risks and decisions to resolve during implementation

- **Shared data location:** keeping constants adjacent to UI is convenient, but it couples the résumé generator to TSX parsing. A dedicated typed content module is the clearest seam. Decide whether résumé-only fields are rendered on the portfolio or simply co-located in website-owned profile data.
- **Content quality:** the existing website copy contains lengthy and unevenly formatted project bullets. The migration should preserve facts first; editorial changes need evidence and should be reviewed separately.
- **Accessible color thresholds:** measure actual rendered text and UI states, not just palette token pairs. Transparency, font size, and overlays can change the effective contrast.
- **Build output size and churn:** static Next.js output can cause broad hash-based diffs. Build validation should establish correctness, while reviewers should confirm that changed artifacts correspond to the source change.
- **Résumé compilation availability:** Node generation is distinct from pdfLaTeX compilation. The workflow should report which step ran and avoid claiming PDF verification if the compiler is unavailable.

## Implementation closeout

- The selected shared data shape is `web/src/data/portfolio-content.json`. Portfolio section components and the résumé generator consume it. The generator owns formatting/escaping and validation, while content-bearing profile, section prose, and résumé labels stay in the shared data.
- `node resume/generate.js --check` verifies LaTeX parity without writing. `make -C resume default` regenerates LaTeX and compiles the checked-in PDF.
- `make check-repo` includes `tools/check-theme-contrast.js` and `tools/check-repo-parity.js`. The contrast calculation covers six defined foreground tokens on the `bg` and `surface` base tokens; rendered states, title bars, opacity, and component-specific combinations still require visual review.
- `make -C web prepare` completed and refreshed the tracked root Pages export. Next.js emitted existing `<img>` lint warnings and book metadata fetch failures due to unavailable network access; the build completed using the checked-in book cache.
- Local checks passed: shared-data validation/generation, résumé stale check, PDF compilation and text extraction, palette contrast, Pages parity, static export, and `git diff --check`.
