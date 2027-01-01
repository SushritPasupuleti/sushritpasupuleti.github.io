---
name: content-review
description: Review portfolio facts, links, media text, and consistency between website-owned content and the generated résumé.
---

# Review portfolio content

Use for portfolio copy audits, résumé consistency reviews, or content edits spanning website and résumé output.

## Source and evidence

- Use the source map in the repository `AGENTS.md` to locate editable data. Treat generated `resume/resume.tex`, `resume/resume.pdf`, and root Pages files as outputs.
- Do not invent career dates, outcomes, credentials, or metrics. If source content conflicts or lacks evidence, report the ambiguity for the owner to resolve.
- Preserve the user's wording and factual scope unless asked to edit it.

## Review

1. Check the requested content for factual consistency across the site and résumé, clear dates and role names, duplicate claims, spelling, and link validity.
2. Check image alt text for useful descriptions and decorative images for appropriate empty alternatives. Ensure link text identifies its destination or action.
3. For résumé-bound edits, run `node resume/generate.js` (or the documented root target), inspect the `.tex` diff, and compile with `make -C resume default` when pdfLaTeX is available. Extract PDF text when possible to confirm the intended content survived formatting.
4. Report content issues separately from visual formatting or generated-output issues. State when PDF compilation or external link reachability could not be checked.

## Done means

- Every factual change has an identified source and no unsupported facts were added.
- Relevant website and résumé outputs agree after generation.
- Generated output was not edited by hand.
- Checks and unavailable checks are stated clearly.
