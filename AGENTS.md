# AGENTS.md — arbora-city

Guidance for coding agents and contributors working in this repository.

## What this repository owns

The Arbora City engine and its asset kit. Frontends embed it; data comes only through Arbora, by a source the host injects. The canonical routing table is [ecosystem boundaries](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ecosystem-boundaries.md). Spec prefix: `CITY-`.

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
| `src/source/` | `CitySource`, zod schemas, `operations.json`, the Arbora source over an injected transport, the demo source. No network code. |
| `src/embed/` | The embed entry and `index.html`. |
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

## Commands

| Command | Purpose |
|---|---|
| `pnpm run typecheck` | TypeScript type check |
| `pnpm run lint` | ESLint, including the no-network and no-connector-name rules |
| `pnpm test` | Vitest unit and integration suites |
| `pnpm run test:e2e` | Browser suites against the embed page |
| `pnpm run build` | Builds `dist/engine`, `dist/source` and `dist/embed` |
| `pnpm run kit:build` | Builds the kit headless with the pinned Blender |
| `pnpm run kit:validate` | glTF validation, budgets and golden-render comparison |

## Commits

Use Conventional Commits. Put `Spec: <row IDs>` directly above the `Co-Authored-By:` line, with no blank line between them. Never stage with `git add -A` or `git add .`. Never use `--no-verify`.

## Public text

This repository is public. Files, commits and pull requests name no internal host, private domain, private repository or local path.


## Game integration

This repository also contains game specifications merged from the game
repository — a planetary-scale procedural universe game with modular building,
1024-player server mesh, and LLM-driven NPCs. Game specs use the `GAME-` prefix
and live under `specs/game-*/`. Game source code lives under `src/game/` and
tests under `tests/game-*/`.

Game specs cover: modular building (No Man's Sky style), planet generation,
star systems, space travel, space mining, space combat, multi-system universe,
FPS gameplay, weapons, vehicles, HUD, NPCs, economy, server infrastructure,
and more — 502+ spec directories, 1,642 source files, 860 test files.

Game specs are organized into 39+ top-level categories under `specs/game-*/`.
Game source files are organized into 53 directories under `src/game/`.

The game extends arbora-city's engine, source contract, and embed API.

