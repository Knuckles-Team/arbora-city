# docs/GAME-IMPROVEMENT-PLAN.md template

Replace every `<…>`. Keep the section order. Write plainly: short sentences, numbers over
adjectives, no marketing. Every built item names where it lands (a spec row, a constitution
amendment, a research note or the standards docs) — this repository formalizes work, it does not
just do it.

```markdown
# Arbora City improvement plan

Draft, <date>. Built from [GAME-AUDIT.md](GAME-AUDIT.md), which grades all
<N> terms of the game-dev vocabulary against the code at commit <sha>: <h> HAVE,
<p> PARTIAL, <m> MISSING, <n> N/A. Every PARTIAL and MISSING term that fits the
game is a work item below; the rest are listed under "Left out on purpose".
<One line on how it relates to existing plans (specs/*/plan.md, docs/concepts.md,
specs/VISION.md), and who decides conflicts.>

## What the audit says, in five lines

1. <strongest area vs weakest area>
2. <the most surprising finding, with file:line>
3. <real bugs found>
4. <largest quality gaps>
5. <safety-net gaps>

## Rules every item follows

- Frame budget <x> ms on <profile>; <quality rules from the audit step 1>.
- Kill switch per feature; off equals the previous output.
- Cost per bench path for every runtime item (perf.yml lanes, build/bench/*.json).
- No visual claim from functional checks: look items close with matched before/after
  captures (city-evidence), feel items with frame-step captures or numbers.
- Spec-first: every behaviour item opens as rows in its owning specs/<domain>/
  (requirements.md, plan.md, test-spec.md, tasks.md) before code, per AGENTS.md.
- One row per commit; Conventional Commits; Spec: trailer; acceptance test at the
  exact path::name; a row is VERIFIED only when its acceptance test ran.

## Left out on purpose

| term | why |
|---|---|
| <term> | <one line> |

## Lanes

- **Lane <A>** (<specs domains / src folders>): <scope>.
- **Lane <B>** (<specs domains / src folders>): <scope>.

The lanes touch different files and can run in parallel. Phase 0 runs first in both.

## Phase 0 — fix and measure (<duration>)

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| P0.1 | <terms> | <work, with file:line> | <spec:<domain> / constitution / research / standards / bug fix> | <switch or "bug fix"> | <measurable check: test path::name, number with threshold, matched capture> | S |

## Phase 1 — <name> (Lane <A>, <duration>)

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|

<…more phases, one table each…>

## Order and timing (<my estimate, confidence>)

| weeks | Lane <A> | Lane <B> |
|---|---|---|

## Decisions for the owner

1. <question only the owner can answer>
```

## Item rules

- **id**: phase letter + number (P0.1, F3, W12). Stable once published.
- **terms**: the vocabulary terms it closes, so the audit and plan cross-reference.
- **work**: what changes and where (file:line when known). One subsystem per item.
- **lands in**: `spec:<domain>` (the owning specs/ domain whose rows the item opens),
  `constitution` (a cross-cutting principle amending `.specify/memory/constitution.md`),
  `research` (a measurement note in `specs/<domain>/research.md` first), `standards`
  (AGENTS.md / docs/concepts.md / skills/), or `bug fix` (no new behaviour).
- **switch**: the kill switch name (a quality profile, a feature flag, a mod), "opt-in until
  reviewed", "debug only", or "bug fix".
- **check**: something a reviewer can run or look at: an acceptance test `path::name`, a number
  with a threshold, a matched before/after capture, a playtest measure.
- **size**: S (≤2 days), M (≤1-2 weeks), L (more). Split anything bigger than L.
