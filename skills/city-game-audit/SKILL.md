---
name: city-game-audit
skill_type: skill
description: >-
  Professional audit of arbora-city against the 308-term game-dev vocabulary in 19 disciplines
  (game feel, motivation, responsiveness, interface, multiplayer, systems correctness, testing,
  performance, lighting, shadows, materials, reflections, sky/water, camera, anti-aliasing,
  geometry, nature, audio, production). Grades every term HAVE / HAVE (off) / PARTIAL / MISSING /
  N/A with file:line or CITY- row evidence, then turns every gap into a work item that lands in a
  spec row, a constitution amendment, a research note or the standards docs. Also runs a focused
  audit from one complaint ("driving feels floaty", "the city looks fake", "it stutters"). Use
  when auditing the game, asking what it is missing, planning a game-improvement roadmap, or
  before planning any feel, look or quality work. Do NOT use for implementing a single spec row
  (that is the row workflow in AGENTS.md), renderer code from scratch (city-engine-threejs), or
  budget regressions (city-performance).
license: MIT
tags: [arbora-city, game-audit, game-feel, vocabulary, roadmap]
metadata:
  version: '0.1.0'
---

# City game audit

Grade the game against the whole craft, with evidence, then plan the work that closes the gaps —
and land every gap where this repository's spec-driven development puts it.

Adapted from [z-stack](https://github.com/duolahypercho/z-stack) (MIT, Copyright (c) 2026 duola);
see `skills/zstack-LICENSE`. The vocabulary is [references/vocabulary.md](references/vocabulary.md);
the auditor brief is [references/auditor-brief.md](references/auditor-brief.md); the plan layout is
[references/plan-template.md](references/plan-template.md).

Deliverables, written under `docs/` and committed only when asked:

| file | what it holds |
|---|---|
| `docs/GAME-AUDIT.md` | Every term graded with evidence, the opportunity for this game, totals and headline findings. |
| `docs/GAME-IMPROVEMENT-PLAN.md` | Rules, exclusions with reasons, Phase 0, parallel lanes, item tables with landing targets, owner decisions. |

## 1. Understand the game and its rules (do this yourself)

1. Read `AGENTS.md`, `.specify/memory/constitution.md`, `docs/concepts.md`, `specs/README.md`
   (the domain index), `specs/VISION.md` and any existing roadmap docs.
2. Note the **house rules** every item must obey: budgets are gates (constitution R-V), every
   lifecycle is an explicit state machine (R-VI), the engine holds no network code (R-I), live
   and demo never mix unlabelled (R-III), generated assets are built never committed (R-IV), no
   inhabitant harms another (R-VIII), determinism through `detmath` and seeded generators
   (`CITY-ARCH-R015`), and the row workflow in AGENTS.md: spec first, test at the exact
   `path::name`, one row per commit.
3. Map the code with the brief in [references/auditor-brief.md](references/auditor-brief.md):
   `src/engine/` (engine, render, control, physics adapters), `src/game/` (one `GameSystem` per
   domain), `src/source/` (the data seam), `src/server/` + `src/net/` (session server and wire
   codec), `kit/` (headless Blender asset build), `tests/` + `e2e/` (gates), `.github/workflows/`
   (CI lanes). List the play modes: on foot, vehicles, boats, planes and helicopters, ship
   piloting, city governance, atlas and planet survey.
4. Note uncommitted work in the checkout and who may own it. The plan must not build over it unasked.

## 2. Audit, in parallel

Split the 19 vocabulary sections into about five read-only tracks so each fits one agent, and send
one read-only agent per track **in a single message**, each with the brief filled in with what
step 1 found. Skip a track whose sections do not apply (say so). A focused run audits only the
tracks the complaint touches.

| track | sections | owning spec domains |
|---|---|---|
| Feel | Game feel, Responsiveness | avatar, control, driving, hud |
| Play and interface | Fun and motivation, Interface, Audio | discovery, progression, world, hud, accessibility, audio |
| Systems | Multiplayer, Systems correctness, Testing, Production and quality | online, arch, runtime, source, package |
| Performance and nature | Performance, Geometry and detail, Nature | performance, render, kit, world, planet |
| Image | Light, Shadows, Materials, Reflections, Sky/water, Camera, Anti-aliasing | render, kit, planet, water |

## 3. Write the audit

Merge the reports into `docs/GAME-AUDIT.md`:

- Header: date, commit, "read-only, code reading only, no visual claims", status legend.
- One table per section: `| term | status | evidence | lands in | opportunity |`.
- Statuses exactly: `HAVE`, `HAVE (off)` (exists behind a switch that is off), `PARTIAL`,
  `MISSING`, `N/A`. A bug found while auditing is `MISSING + bug` or `PARTIAL + bug`.
- Evidence is a `file:line`, a test `path::name` or a `CITY-` row id — never a guess. A spec row
  with no implementation is PARTIAL, not MISSING; `src/engine/core/feel.ts`-style un-wired
  primitives are PARTIAL.
- One line above Fun and motivation stating the **core loop as the code actually implements it**.
- Totals from the script, never estimated: `python3 skills/city-game-audit/scripts/tally.py docs/GAME-AUDIT.md --write`.

Check the agents' claims before they become headline findings: open the cited lines for every bug
and every "the main mode does not do X". An agent's guess is not evidence.

## 4. Triage, then land every gap

For every PARTIAL and MISSING term decide one of:

- **Build**: fits the game and its rules → becomes a plan item.
- **Leave out**: say why in one line (style, platform cannot do it, conflicts with a house rule,
  no feature it applies to). Never drop silently.
- **Reframe**: the idea applies in another form (no combat among inhabitants per R-VIII, so
  hitstop becomes an impact freeze on the player's own actions; aim assist becomes interaction
  magnetism).

Suggestions that conflict with a house rule are left out even when an agent recommends them (for
example dynamic resolution under a no-quality-cuts decision).

Every built gap gets a **landing target** — this repository formalizes work, it does not just do it:

| landing | when | artifact |
|---|---|---|
| `spec:<domain>` | the gap is a behaviour or feature | rows in `specs/<domain>/requirements.md` (plus plan.md, test-spec.md, tasks.md), spec-first per AGENTS.md |
| `constitution` | the gap is a cross-cutting principle | an amendment to `.specify/memory/constitution.md` (version bump, amendment date) |
| `research` | a decision needs a measurement first | a note in `specs/<domain>/research.md` following the claim/method/informs table pattern |
| `standards` | the gap is a rule, a concept name or a workflow | `AGENTS.md`, `docs/concepts.md`, or this `skills/` tree |
| `none` | already fully covered, or left out / reframed away | — |

## 5. Write the plan

Follow [references/plan-template.md](references/plan-template.md): five-line summary; the rules
every item follows; left-out list with reasons; Phase 0 (real bugs, dead settings, missing CI,
the measurements later items depend on); lanes split by code ownership so parallel work touches
different files; item tables `id | terms | work | lands in | switch | check | size`; order and
timing labelled as an estimate with its confidence; and the decisions only the owner can answer,
numbered. Every runtime item names its kill switch (a quality profile, a feature flag, or "opt-in
until reviewed") and its cost measurement; every look item closes with matched before/after
captures (use `city-evidence`); every feel item with a frame-step capture or numbers. Order
inside a phase by value per cost. Put performance headroom before anything that adds density.

## 6. Report

Reply with: the totals table, the headline findings (each with its evidence), the phase list in
one line each, the exclusions in one line, and the owner decisions. Link both files. Offer to
start Phase 0. Do not commit unless asked.

## Focused audit (one complaint)

When the argument is a symptom, not a whole-game request:

1. Quote the complaint. Pick 3 to 8 candidate terms from the index below and open their glossary
   entries in `references/vocabulary.md`.
2. Check each in the code yourself (no agents needed): grep the usual spellings, read the hits,
   grade it.
3. Rank the likely causes, cheapest fix second. One line each: why it fits, where it lives, the
   check that proves the fix.
4. Return a precise, ready-to-run prompt naming the terms, the owning spec domain, starting
   values, the kill switch and the check. No files unless asked.

| complaint | reach for |
|---|---|
| Jumping feels unfair | coyote time, jump buffering, input buffering, ledge forgiveness, corner correction |
| Floaty | apex hang / gravity modulation, fast fall, variable jump height, acceleration curves |
| Sluggish | acceleration/deceleration curves, turn rate, animation cancelling, input-to-photon latency, dead zones |
| Slippery | friction curves, root motion, foot planting / IK, momentum preservation |
| Impacts feel weak | hitstop (reframed per R-VIII), impact frame, screen shake / trauma, feedback layering |
| Robotic animation | animation principles, motion matching, procedural animation, IK, easing |
| Camera sick or lost | camera damping, camera lead, motion comfort, motion blur |
| Boring | core loop, meta loop, POI density, emergence, systemic design, variable reward, ambient life |
| Lost | weenies / landmarks, golden path, breadcrumbing, wayfinding, waypoints |
| Doesn't learn mechanics | FTUE, teach by doing, affordance, signifiers, contextual prompts |
| Too hard / too easy | difficulty curve, mastery curve, risk vs reward, telegraphing |
| UI cluttered | visual hierarchy, Gestalt, Hick's law, legibility, safe area |
| Laggy online | client-side prediction, reconciliation, interpolation, jitter buffer, tick rate |
| Desync | determinism, fixed timestep, float determinism, race conditions, idempotency |
| Jitter far from origin | large-world coordinates / origin rebasing (the spherical planet) |
| Stutter | frame pacing, p99, shader precompilation, streaming, alloc-free frames, time slicing |
| Low FPS | CPU- vs GPU-bound, draw calls, overdraw, LOD/HLOD, culling, instancing |
| Looks fake or plastic | PBR, GI, specular occlusion, multi-scatter, weathering, reference matching |
| Flat | multi-bounce GI, AO, contact shadows, aerial perspective, exposure |
| Objects float | contact shadows, AO, terrain blending, shadow bias / peter-panning |
| Shimmer | TAA, specular aliasing, mip mapping, temporal stability, blue noise |
| Smearing | ghosting, disocclusion, motion vectors |
| Washed out | tone mapping, exposure, white balance, physical sun/sky |
| Tiling | anti-tiling (the trim-sheet atlas), detail maps, decals, texel density |
| Fake trees and grass | foliage translucency, wind, alpha to coverage, growth models, scattering |
| Dead or silent world | ambience beds, ambient life, spatial audio, reverb, occlusion |
| "Is it actually better?" | A/B captures, blind review, reference matching, visual regression, bisecting |

## Rules

- **Evidence or it did not happen.** Every grade cites a file:line, a test, a CITY- row or "none
  found". Prefer PARTIAL over a guessed HAVE.
- **Code reading is not a visual verdict.** The audit grades what exists. Whether it looks or
  feels good is proven later with captures, playtests and numbers.
- **The house rules outrank the vocabulary.** A textbook technique that breaks a budget, a
  constitution article or the row workflow is left out, with the reason.
- **Prefer tuning over adding.** If a mechanism exists, the item is its numbers or wiring, not a
  rewrite.
- **Every gap lands somewhere.** A built item without a landing target is not finished: spec row,
  constitution amendment, research note or standards doc.
- **Stay neutral.** Describe techniques; never "make it like <commercial title>".
- **Read-only until asked.** The audit and plan change no product code and commit nothing.
