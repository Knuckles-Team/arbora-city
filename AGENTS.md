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
| `planet-engine/` | First-party Rust surface generation for native hosts and WebAssembly. |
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
| `pnpm run planet:build` | Builds the Rust terrain WebAssembly module for the planet sandbox |
| `pnpm run kit:build` | Builds the kit headless with the pinned Blender |
| `pnpm run kit:validate` | glTF validation, budgets and golden-render comparison |

## Commits

Use Conventional Commits. Put `Spec: <row IDs>` directly above the `Co-Authored-By:` line, with no blank line between them. Never stage with `git add -A` or `git add .`. Never use `--no-verify`.

## Public text

This repository is public. Files, commits and pull requests name no internal host, private domain, private repository or local path.

## Game

Start with [the game vision](specs/VISION.md) and the [active domain index](specs/README.md). Gameplay, the embed and the world preview share the engine. Existing `GAME-` rows under `specs/game-*/` preserve the feature backlog. Extend the active owner for verified work. Keep local gameplay commands independent of Arbora operations.
