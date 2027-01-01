---
name: portfolio-pages-publish
description: Build the portfolio static export and publish a committed change to the master branch. Use whenever an agent creates a commit in this repository.
---

# Build and publish the portfolio

Run commands from the repository root.

1. Review `git status --short --branch` and confirm the intended source changes are present. Keep generated output from unrelated work out of the commit.
2. Run `make check-repo` to catch stale résumé output and missing checked-in Pages routes/references before refreshing.
3. Build and refresh the checked-in GitHub Pages files with:

   ```sh
   make -C web prepare
   ```

   This runs the web app build and copies `web/out/` into the repository root, including the generated HTML, `_next/` assets, and public files used by GitHub Pages. Use `prepare` directly; the `do` target invokes its build prerequisite twice.
4. Review `git status --short` and the generated diff. Stage source changes together with the matching generated export. Do not stage unrelated local changes.
5. Create a descriptive commit for the reviewed changes.
6. Push the commit to `origin/master` with `git push origin master`. Before pushing, confirm the current branch is `master` and the local commit is based on the latest `origin/master`. If the remote has advanced, fetch and integrate its changes, rebuild with `make -C web prepare`, review the result, and then push. Do not force push.
