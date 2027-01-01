---
name: pages-parity-review
description: Verify that the checked-in GitHub Pages export matches the portfolio source and contains required routes and local assets.
---

# Review GitHub Pages parity

Use for Pages deployment checks, export refreshes, or a source/export mismatch. The root HTML, `_next/`, and copied root assets are generated but tracked deployment files.

## Check

1. Read `git status --short --branch` and preserve all existing changes.
2. Run the repository's parity check (`make check-repo` when available) to validate expected route output and local asset references.
3. When the task requires refreshing the deploy payload, run `make -C web prepare` once. It rebuilds the static export and copies `web/out/` to the repository root.
4. Review the output diff and confirm changed source routes have matching generated HTML/assets. Do not hand-edit root output or broadly stage all generated files.
5. If committing is requested or authorized, follow `.agents/skills/portfolio-pages-publish/SKILL.md` for build, staging, branch, and push requirements.

## Done means

- Build success and parity-check success are reported separately.
- Required route files and referenced local assets are present.
- Any refreshed generated files correspond to the source changes, with unrelated user changes preserved.
- No claim of hosted deployment is made from local build evidence alone.
