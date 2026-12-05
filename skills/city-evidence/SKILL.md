---
name: city-evidence
skill_type: skill
description: >-
  Prove a change with before and after screenshots. Captures the same screen of the embed page
  from the base ref (before) and the working tree (after) with Playwright Chromium, measures how
  many pixels changed, and builds one report.html with side-by-side, slider and diff views plus a
  manifest.json naming the commit each capture came from. Use when showing proof of a visible
  change, before asking for review on anything a person will look at, and as the capture step of
  city-pr-evidence. Do NOT use for changes no one can see (those are charts, city-pr-evidence), or
  for deciding whether a change is correct (that is the row's acceptance test).
license: MIT
tags: [arbora-city, evidence, screenshots, review]
metadata:
  version: '0.1.0'
---

# City evidence

Show the change. Do not describe it.

Adapted from [z-stack](https://github.com/duolahypercho/z-stack) (MIT); see `skills/zstack-LICENSE`.
The report builder is `scripts/evidence.py`. The deliverable is a folder under `.evidence/`
(gitignored) holding `before/`, `after/`, `diff/`, a `report.html` and a `manifest.json` that
names the commit each capture came from. The reply leads with the report path, then a table of
pairs.

## 1. Scope the change

1. Pick the base. Uncommitted work: `HEAD`. A branch: `git merge-base HEAD origin/main`.
   The person can name another ref.
2. `git diff --stat <base>` plus untracked files. Name the surfaces a person would see change:
   embed screens, HUD panels, the city view, boot, error states, light and dark.
3. Pick 1 to 6 pairs. Each pair is one surface in one state. Prefer the state that shows the
   change most directly over the widest state. Skip pairs the diff cannot show (a pure refactor
   with zero visual change needs no evidence folder; say so).

## 2. Capture both sides

The page is the embed (`src/embed/index.html`, served by `pnpm dev`). It is a canvas app with a
boot sequence: wait for a stable state before every capture, never at a fixed short delay.

1. Check out the base into a second worktree so both sides run at once:
   `git worktree add /tmp/opencode/city-evidence-base <base>`.
2. In each worktree, install once (`pnpm install`) and serve on its own port:
   `pnpm dev --port 5191` (base) and `pnpm dev --port 5192` (after). Wait for the boot overlay
   to clear — a stable anchor is the `mode-badge` testid plus a settle of a few animation frames
   (`waitForFunction` on the canvas having painted, or two `requestAnimationFrame` ticks).
3. Capture with Playwright Chromium at one fixed viewport for the whole run (1280x800 is fine),
   same URL, same wait, same viewport on both sides. A tiny script is fine:

   ```js
   const { chromium } = require('@playwright/test');
   // launch, goto http://127.0.0.1:<port>, wait for the anchor, page.screenshot({ path })
   ```

   For states behind interaction (a panel open, a dialog, a mode switch), drive the same steps on
   both sides. Read `e2e/fixtures/arboraStub.ts` and the suites in `e2e/` for how the page is
   mounted and driven; reuse their selectors, do not invent new ones.
4. Save captures as `.evidence/<change-slug>/raw/before-<pair>.png` and
   `raw/after-<pair>.png`. Never rename between sides: a pair is the same surface, same state,
   same viewport, same seed or stub setup on both sides.

## 3. Build the report

```bash
python3 skills/city-evidence/scripts/evidence.py \
  --out .evidence/<change-slug> \
  --title "<one line: what changed>" \
  --base <base sha> --after "working tree" \
  --pair "<pair name>" .evidence/<change-slug>/raw/before-<pair>.png .evidence/<change-slug>/raw/after-<pair>.png "<why this pair>"
```

One `--pair` per surface. The script copies the files, diffs each pair (changed pixels in red,
Pillow optional — without it the report still builds, only without diffs), writes `report.html`
and `manifest.json` (SHA-256 of every capture, base ref, after label, timestamps). Identical
files are flagged `IDENTICAL`: that is a red flag, re-check the capture before showing it.

## 4. Report

Reply with the report path first, then a table: pair | changed % | one-line note. State plainly
what the captures prove and what they do not (functional correctness stays with the row's
acceptance test). Clean up the base worktree (`git worktree remove`) when done.

## Rules

- **Same conditions both sides.** Same viewport, same URL, same seed, same stub, same wait.
  A capture difference caused by setup is not evidence.
- **The manifest is the record.** It names the base ref and the after state; never hand the
  report to a reviewer without it.
- **Nothing is committed.** `.evidence/` is gitignored; the folder is a deliverable, not source.
  When the evidence must travel to a PR, `city-pr-evidence` hosts it on the evidence branch.
- **No local paths in public text.** If the reply or a PR body quotes a path, quote the repo
  path, never a machine path.