# AGENTS.md — arbora-city

Guidance for coding agents and contributors working in this repository.

## What this repository owns

The Arbora City game, embeddable engine and asset kit. The local campaign uses its world seed and save. An embedding host injects the source for the optional live Arbora projection. The canonical routing table is [ecosystem boundaries](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ecosystem-boundaries.md). Spec prefix: `CITY-`.

| Owns | Never owns (route it to) |
|---|---|
| The simulation core, layout, roads, world generation, renderers, the encoding table | Served operations and event streams (arbora, `ARBORA-`) |
| The `CitySource` contract, its schemas and the demo source | Facts, decisions, query and the city-state store (medulla, `MEDULLA-`) |
| The ecosystem mapping catalog: ontology class to city form | One external system's classes and tools (that connector, `CONN-<REPO>-`) |
| The asset kit: Blender build scripts, palette, budgets, validation | The page shell, navigation and WebMCP tools of a host (overstory, axil) |
| The npm package and the kit release artifact | Shared release lanes and gates (pipelines, `PIPE-`) |

## Layout

| Path | Content |
|---|---|
| `src/engine/` | Pure TypeScript engine. No network code, no React. `three` is a peer dependency. |
| `src/game/` | Headless game rules by domain (combat, vehicles, npc, crafting, progression...). Each domain exports one `GameSystem` from `system.ts` and runs in the simulation worker (`CITY-ARCH-R014`). No `three`, no DOM, except `ui/`, `hud/` and `renderer/`. |
| `src/server/`, `src/net/` | The Node session server and the binary wire codec shared with the client (`CITY-ONLINE`, `CITY-ARCH-R019`). |
| `planet-engine/` | First-party Rust surface generation for native hosts and WebAssembly. |
| `src/source/` | `CitySource`, zod schemas, `operations.json`, the Arbora source over an injected transport, the demo source. No network code. |
| `src/embed/` | The embed entry and `index.html`. |
| `scripts/next-rows.mjs` | Lists the spec rows ready to build, in milestone order (`CITY-PACKAGE-R008`). |
| `kit/` | Headless Blender build scripts and the style data (`kit/style/palette.json`). |
| `tests/` | Vitest suites, mirrored on `src/`. |
| `e2e/` | Browser suites over the embed page. |
| `specs/` | Requirements, plans, tasks and test specs. |

## Rules

1. Read the spec before code. Find the owning row with `git grep -n "<term>" -- specs`. Extend the owning spec first.
2. The engine never branches on a connector, product or tenant name. It maps ontology classes, business roles and event streams.
3. `src/engine/` and `src/source/` never call `fetch`, `WebSocket`, `EventSource` or `XMLHttpRequest`. The host injects the transport.
4. Generated artifacts are never committed. GLB files, golden renders and `dist/` are built in CI.
5. Every lifecycle is an explicit state machine: named states, events, one transition function and a test for every edge.
6. Budgets are gates. A change that breaks a draw-call, triangle, memory or frame-time budget fails CI.
7. Breaking changes are hard cutovers. No aliases, shims or fallbacks.
8. Upstream engines and tools sit behind our seams. Only the adapter folder named below imports an upstream package, and no upstream type reaches `src/game/`, `SimState` or a save (constitution R-XIII).
9. The checkout is always a working repository, never bare. `git rev-parse --is-bare-repository` must print `false` (`core.bare` unset or `false`). If it prints `true`, run `git config core.bare false` before any work: a bare checkout has no working tree, and no row can be built in it.

## Upstream engines and tools

Each project has one tier in `.config/upstream.json` (`CITY-PACKAGE-R013`). Reach for the project in the first column only for the job in the third.

| Project | Tier | Reach for it when | Where it lives | Rows |
|---|---|---|---|---|
| Jolt Physics (`jolt-physics`) | Runtime, WebAssembly | Bodies, the character controller, vehicles, ragdolls, sensors, moving-frame interiors | `src/engine/physics/jolt/` only | `CITY-AVATAR-R009`, `CITY-ARCH-R003`, `CITY-ARCH-R020` |
| Recast/Detour (`recast-navigation`) | Runtime, WebAssembly | Navmesh tiles per chunk, walking paths, crowd avoidance | `src/engine/nav/recast/` only; `buildNavmesh`, `hierRoute.find` and `stepCrowd` stay the public functions | `CITY-TRAFFIC-R008`, `CITY-NPC-R015` |
| meshoptimizer (`meshoptimizer`) | Pipeline | Compression, LOD chains, meshlets in the kit build | `kit/compress.mjs`, `kit/lod.mjs`, `kit/meshlets.mjs` | `CITY-KIT-R010`, `CITY-KIT-R022` |
| Material Maker | Authoring tool | A procedural PBR material baked to maps | `kit/materials/*.ptex` | `CITY-KIT-R023` |
| FastNoise2 node editor | Authoring tool | A terrain noise graph; `planet-engine` evaluates it in scalar Rust | `planet-engine/graphs/*.fn2` | `CITY-PLANET-R015` |
| ozz-animation | Deferred | Never, until the trigger of `CITY-PERF-R015` fires; use the three.js mixer | none | `CITY-PERF-R015` |
| Terrain3D, godot_voxel, The Forge | Reference | Never as code; read the lessons in `specs/arch/research.md` | none | none |

The step-by-step recipes for the authoring tools are in [the kit skill](skills/arbora-city-kit/references/recipes.md).

## Develop and validate

A lane follows [the step-by-step guide](docs/develop.md): install, run, every test level, visual checks, frame rate and the common failures. Start a lane from [the brief template](docs/lane-brief-template.md). The guide comes first; the section below states the row flow in short.

## Implementing a row

Every decision a row needs is already in the specs: the language, the thread, the module boundaries and the budgets are in the [foundation](specs/arch/spec.md#foundation), and the numbers, names, files and test are in the row. Follow these steps exactly, one row at a time.

1. **Pick.** Run `pipelines-hook spec-status --write`, then `node scripts/next-rows.mjs` (filters: `--owner <dir>`, `--milestone <n>`). Take the first row listed. Its dependencies have landed.
   - Install `pipelines-hook` from git, never from PyPI: `uv tool install git+https://github.com/Knuckles-Team/pipelines`.
   - `spec-status` needs the full Git history. In a shallow clone, run `git fetch --unshallow` first.
   - The `specs/*/status.json` files are computed and ignored by Git. Never commit them.
   - The live sandbox (`pnpm dev:sandbox`) needs the `arbora-sandbox` command, which arbora 0.1.11 does not ship; it arrives with the next arbora release. Until then the launcher refuses with `SANDBOX_CLI_MISSING` (exit 3), which is the intended behavior. Build the rows that need no live sandbox; their tests use a stub `arbora-sandbox` on `PATH`.
2. **Read.** Read the row in `specs/<owner>/requirements.md`, its line in `test-spec.md`, and the section of `plan.md` it belongs to. Read each row named in its `Depends:` clause and the files those rows name.
3. **Write the test first.** Create the test at the exact `path::name` in the Acceptance cell. The `it(...)` name is the part after `::`. Put `// spec: <ROW-ID>` at the top of the test file. Assert every number the row states.
4. **Write the code.** Create or edit exactly the files the row names, with the exported names the row gives. Put `// spec: <ROW-ID>` above the code that implements it. Use the values the row states; never pick your own. A game rule under `src/game/` joins the tick through its domain's `system.ts` and `GAME_SYSTEMS` (the `systems` field of `StepHost`), and its commands through `applyPlayerCommand` and a `command` input (`CITY-ARCH-R014`).
5. **Respect the foundation.** No allocation in per-tick or per-frame code (`CITY-ARCH-R017`). In simulation code use the seeded generator and `detmath`, never `Math.random`, `Date` or `Math.sin` (`CITY-ARCH-R015`). No network code in `src/engine/` or `src/source/`. No import from `third_party/`; copy what you need and say where it came from.
6. **Check.** `pnpm run typecheck`, `pnpm run lint`, `pnpm exec vitest run <your test files>`, then `pnpm test`. A browser row also runs `pnpm exec playwright test --project=chromium <suite file>`. All must pass.
7. **Commit.** One row (or one row and its children) per commit, Conventional Commits, with `Spec: <ROW-ID>` directly above `Co-Authored-By:`. Stage the named files only.
8. **Stop and report** instead of guessing when: the row contradicts another row or the foundation, a file or name it depends on does not exist and no `Depends:` row creates it, or a number needed to write the test is missing. Fix the spec first (a spec-only commit), then implement.

## Commands

| Command | Purpose |
|---|---|
| `pnpm run typecheck` | TypeScript type check |
| `pnpm run lint` | ESLint, including the no-network and no-connector-name rules |
| `pnpm test` | Vitest unit and integration suites |
| `pnpm run test:e2e` | Browser suites against the embed page |
| `pnpm run doctor` | Checks Node, pnpm and the software-rendering browser; prints the host record |
| `pnpm run test:golden` | The eight golden captures against the approved grids |
| `pnpm run golden:regenerate` | Rewrites `e2e/goldens/approved.json` after an intended visual change |
| `pnpm run perf:frame` | Whole-frame measure on a fixed camera; `--software` for a host with no GPU |
| `pnpm run build` | Builds `dist/engine`, `dist/source` and `dist/embed` |
| `pnpm run planet:build` | Builds the Rust terrain WebAssembly module for the planet sandbox |
| `pnpm run kit:build` | Builds the kit headless with the pinned Blender |
| `pnpm run kit:validate` | glTF validation, budgets, LOD and meshlet, material, effect and noise-graph verifiers (planned, `CITY-KIT-R025`), golden renders |
| `pnpm run planet:graphs:verify` | Compares each committed noise graph with the reference library (planned, `CITY-PLANET-R015.6`) |

## Commits

Use Conventional Commits. Put `Spec: <row IDs>` directly above the `Co-Authored-By:` line, with no blank line between them. Never stage with `git add -A` or `git add .`. Never use `--no-verify`.

## Public text

This repository is public. Files, commits and pull requests name no internal host, private domain, private repository or local path.

## Game

Start with [the game vision](specs/VISION.md) and the [active domain index](specs/README.md). Gameplay, the embed and the world preview share the engine. Every requirement lives in an owner domain listed there. Extend the owner rather than adding a new spec. Keep local gameplay commands independent of Arbora operations.
