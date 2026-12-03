---
name: arbora-city-development
skill_type: skill
description: >-
  Entry point for work in the arbora-city repository: what the repository owns, where the foundation
  decisions live, how to pick the next spec row, the exact steps to implement one row, the commit
  rules, and which other repository skill to load for each kind of row. Use when you start any task
  in this repository, pick a row to build, or do not know which skill fits. Do NOT use for the
  details of one part (rendering, game rules, Rust, networking, performance, the asset kit or
  playtesting): load the matching city skill named in the routing table instead.
license: MIT
tags: [arbora-city, spec-driven, game, onboarding]
metadata:
  version: '0.1.0'
---

# Arbora City development

Arbora City is a browser game and an embeddable city engine written in TypeScript. A host page
can show it on its own with a demo world, or feed it live data from Arbora through one
interface. Every change starts from a row in `specs/`; you never invent a number, a name or a file.

## When to use

- You open this repository for the first time, or start any new task in it.
- You need the next row to build, or the steps to build one row.
- You do not know which of the other city skills to load.

## When NOT to use

- You already know the part you work on: load its skill from the routing table below.
- The work belongs to another repository (served operations, facts, connectors). The
  [repository guide](../../AGENTS.md) says where it goes.

## What this repository owns

Read these three files first, in this order:

1. [AGENTS.md](../../AGENTS.md): what the repository owns and never owns, the folder layout,
   the seven rules and the commands.
2. [specs/README.md](../../specs/README.md): the domain index, the milestones and the
   milestone owner table that orders the row picker.
3. [The foundation](../../specs/arch/spec.md#foundation): which language, which thread, which
   budget and which owner row applies to each kind of work. A row that disagrees with the
   foundation is a defect in that row.

The game vision is in [specs/VISION.md](../../specs/VISION.md). Read it once for the big picture.

## Files

| Path | What lives there |
|---|---|
| `src/engine/` | The engine: rendering, world generation, runtime. No network code. |
| `src/game/` | Headless game rules, one domain per folder. |
| `src/source/` | The `CitySource` interface and the demo source. No network code. |
| `src/server/`, `src/net/` | The session server and the wire codec (planned). |
| `planet-engine/` | Rust code compiled to WebAssembly. |
| `kit/` | Blender build scripts for the 3D assets. |
| `specs/<owner>/` | `requirements.md` (the rows), `test-spec.md`, `plan.md`, `tasks.md`. |
| `scripts/next-rows.mjs` | The row picker of [CITY-PACKAGE-R008](../../specs/package/requirements.md). |
| `tests/`, `e2e/` | Vitest suites and browser suites. |

## Usage

The loop below is the only way work enters this repository.

### 1. Pick a row

```bash
pipelines-hook spec-status --write
node scripts/next-rows.mjs
node scripts/next-rows.mjs --owner kit --limit 5
node scripts/next-rows.mjs --milestone 0 --json
```

The first command computes each row's state into `specs/*/status.json`. The picker then lists
the rows whose dependencies have landed, in milestone order. Take the first row it lists. If the
picker exits 2, you skipped the first command. `node scripts/next-rows.mjs --check` reports
dangling dependencies, rows without a test and cycles.

### 2. Implement the row

Follow the "Implementing a row" steps of [AGENTS.md](../../AGENTS.md) exactly. In short:

1. **Read** the row in `specs/<owner>/requirements.md`, its line in `test-spec.md`, its section
   of `plan.md`, and every row named in its `Depends:` clause.
2. **Write the test first** at the exact `path::name` of the Acceptance cell. The `it(...)` name
   is the part after `::`. Put `// spec: <ROW-ID>` at the top of the file.
3. **Write the code** in exactly the files the row names, with the names the row gives. Put
   `// spec: <ROW-ID>` above the code that implements it.
4. **Respect the foundation** (see the rules below).
5. **Check**, in this order:

```bash
pnpm run typecheck
pnpm run lint
pnpm exec vitest run tests/path/to/your.test.ts
pnpm test
```

A browser row also runs `pnpm run test:e2e -- <suite>`. All must pass.

### 3. Commit

```bash
git status --short
git add -- path/to/file1.ts path/to/file2.test.ts
git diff --cached --name-status
git commit
```

The message uses Conventional Commits. The last paragraph holds `Spec: <ROW-ID>` directly above
the `Co-Authored-By:` line, with no blank line between them. One row (or one row and its
children) per commit.

### 4. Load the skill for the part you touch

| The row touches | Load |
|---|---|
| The renderer, materials, scene, LOD, chunks (`specs/render`, `specs/performance`) | `city-engine-threejs` |
| A rule under `src/game/`, a player command, the tick | `city-game-systems` |
| `planet-engine/`, a WebAssembly kernel | `city-planet-rust` |
| The session server, the wire, `CitySource`, the host | `city-client-server` |
| A budget, a frame-time or memory regression, the perf HUD | `city-performance` |
| `kit/`, a 3D asset family, Blender review, generated meshes | `arbora-city-kit` |
| Running, observing or debugging the game, replays | `city-playtest-debug` |

The skills live next to this one: `skills/<name>/SKILL.md`.

## Rules that must not be broken

- Read the spec before code. Find the owning row with `git grep -n "<term>" -- specs`. If no row
  covers the change, extend the owning spec first (AGENTS.md rule 1).
- Use the values the row states. Never pick your own number, name or file.
- No network call (`fetch`, `WebSocket`, `EventSource`, `XMLHttpRequest`) in `src/engine/` or
  `src/source/` ([CITY-PACKAGE-R001.3](../../specs/package/requirements.md)).
- No allocation per tick or per frame ([CITY-ARCH-R017](../../specs/arch/requirements.md)).
- Simulation code uses the seeded generator and `detmath`, never `Math.random`, `Date` or
  `Math.sin` ([CITY-ARCH-R015](../../specs/arch/requirements.md),
  [CITY-RUNTIME-R002.1](../../specs/runtime/requirements.md)).
- Every lifecycle is an explicit state machine with a test for every edge
  ([constitution](../../.specify/memory/constitution.md), R-VI).
- Generated files (GLB, golden renders, `dist/`) are never committed (constitution R-IV).
- Never import from `third_party/`; copy what you need and say where it came from
  ([CITY-PACKAGE-R005](../../specs/package/requirements.md)).
- Never stage with `git add -A` or `git add .`. Never use `--no-verify`.
- Public text names no internal host, private domain or local path.

## Examples

A worked pick-and-build of one row:

```bash
pipelines-hook spec-status --write
node scripts/next-rows.mjs --owner arch --limit 1
# -> CITY-ARCH-R017  Hot paths allocate nothing per tick or per frame.
git grep -n "CITY-ARCH-R017" -- specs
```

1. Read the row in [specs/arch/requirements.md](../../specs/arch/requirements.md). It names
   `src/engine/arch/pool.ts`, the function `createPool(size, make, reset)` and the test
   `tests/engine/arch/hotpath.test.ts::step_and_frame_allocate_nothing`.
2. Load `city-game-systems` and `city-performance`, because the row is about hot paths.
3. Create the test file with `// spec: CITY-ARCH-R017` at the top and the `it(...)` name
   `step_and_frame_allocate_nothing`. Assert every number the row states. Run it: it fails.
4. Create `src/engine/arch/pool.ts` with the exported names of the row. Run the test: it passes.
5. Run typecheck, lint and `pnpm test`. Stage the two files by name and commit with
   `Spec: CITY-ARCH-R017` above `Co-Authored-By:`.

## Common mistakes

- Starting from the code instead of the row. The row already holds every decision.
- Naming the test differently from the Acceptance cell. The status tool binds the row to that
  exact `path::name`, so a renamed test leaves the row unlanded.
- Copying a number from a row into a comment or another file. Link the row instead; numbers
  change in one place only.
- Building a row whose dependency has not landed. Use the picker; it already filters these.
- Staging everything in the tree. Shared work trees hold notes and logs that are not product files.

## Stop and ask when

- The row contradicts another row or the foundation.
- A file or name the row depends on does not exist, and no `Depends:` row creates it.
- A number needed to write the test is missing from the row.
- The change needs a new runtime dependency ([CITY-ARCH-R011](../../specs/arch/requirements.md)
  requires its own row).

In each case, fix the spec first in a spec-only commit, then implement.
