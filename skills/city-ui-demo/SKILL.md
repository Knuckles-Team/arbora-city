---
name: city-ui-demo
skill_type: skill
description: >-
  Mock up 2 to 4 design options for a UI change as one demo site with every design side by side,
  before any product code is touched, then let the person pick the one to build. Draws every
  option as a working prototype with the embed page's tokens, copy and window size, next to the
  screen today: toggles, panels, tabs, dialogs and loading states work, each design flips into
  empty and error states, and an audit catches any control that does nothing. Shows the options
  in a table, two at a time with a slider, or one at a time; adds trade-offs and build cost per
  option; iterates in rounds and writes the pick down as a spec brief in the owning domain. Use when
  starting any UI change whose layout or interaction is still open (HUD panels, embed
  shell, control dialogs, capture flows). Do NOT use for recording a video of a UI that already
  exists, or for a change whose design is already settled in a spec row.
license: MIT
tags: [arbora-city, ui, design, prototype]
metadata:
  version: '0.1.0'
---

# City UI demo

Show every option at once, before building one.

Adapted from [z-stack](https://github.com/duolahypercho/z-stack) (MIT); see `skills/zstack-LICENSE`.
Scripts: `scripts/scaffold.py` writes the demo page, `scripts/serve.py` serves the folder. The
deliverable is one HTML file under `docs/demos/` (gitignored), opened live by the person, plus a
comparison and a build brief. Product code is untouched until a design is picked.

## 1. Scope the question

1. Name the open question in one line ("Which layout for the city econ panel?", "How should the
   approve/reject dialog read?"). If the answer is already a spec row, do not demo it — build the
   row (AGENTS.md).
2. Find the screen today: the embed page (`src/embed/index.html` served by `pnpm dev`), the
   styles in `src/engine/city.css` (`.city-scope`) and the inline styles of the embed page, the
   panels in `src/engine/core/ui.ts` / `shell.ts` and `src/game/ui|hud/`. Read the owning spec
   domain (`specs/hud/`, `specs/control/`, `specs/accessibility/`, ...) so the options respect
   its rows and budgets.
3. Capture the screen today at the size the person works at (one screenshot per theme when the
   page has both): this is the "Today" baseline the options stand next to. Use Playwright
   Chromium as in city-evidence; the boot anchor is the `mode-badge` testid.
4. Pick 2 to 4 options that really differ — one axis each (layout, information density, flow).
   Two options that differ by colour are one option.

## 2. Scaffold the demo

```bash
python3 skills/city-ui-demo/scripts/scaffold.py \
  --out docs/demos/<slug>.html \
  --title "<the open question>" \
  --option "a|<name>|<one-line idea>" --option "b|<name>|<one-line idea>" \
  --recommend a --size 1280x800 --font Geist \
  --baseline .evidence/ui-today.png
```

Then fill in the options: each one is a working prototype of the screen with the repo's own
tokens, copy and window size — real labels from `specs/` and the code, not lorem ipsum. Every
control works: toggles toggle, tabs switch, dialogs open and close, loading and error states flip
through a scenario switch. The scaffold's audit lists any control that does nothing; fix the list
to empty before showing the demo.

## 3. Serve, show, iterate

```bash
python3 skills/city-ui-demo/scripts/serve.py docs/demos --port 5193
```

Give the person the URL (or the file path — it is one self-contained HTML file). The page shows
every option side by side, a two-at-a-time slider view, a one-at-a-time view, light and dark,
the trade-off table and the build cost per option. When they react, iterate in a round: bump
`--round`, add or drop options, keep the file name stable so the link never changes.

## 4. Write the pick down

When a design is chosen, the demo's job ends and the repository's begins:

1. Write the pick as a brief into the owning spec domain: the rows it needs in
   `specs/<domain>/requirements.md` (extend the owner, per AGENTS.md), its numbers, files and
   acceptance test at the exact `path::name`. Spec first, then code, one row per commit.
2. Note what was left out and why, so a later round does not relitigate it.
3. The demo folder stays gitignored; the brief is the artifact that ships.

## Rules

- **No product code before the pick.** The demo is a question, not an implementation.
- **The repo's own tokens and copy.** A demo that looks nothing like the embed page decides the
  wrong question.
- **Every control does something.** The audit list empty, or the demo lies.
- **The brief lands in a spec.** A pick that never becomes rows was a chat, not a decision.