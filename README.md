# Arbora City

<p align="center">
  <img src="docs/assets/brands/arbora-city-logo-v1.png" alt="Arbora City." width="176">
</p>

<p align="center">
  <strong>Found a city, live in it as mayor, and build a path to the next world.</strong><br>
  <sub>A procedural space and city game with an optional living view of the Arbora ecosystem.</sub>
</p>

<p align="center">

[![npm version](https://img.shields.io/npm/v/%40knuckles-team%2Farbora-city)](https://www.npmjs.com/package/@knuckles-team/arbora-city)
[![Specifications](https://img.shields.io/badge/docs-specifications-526cff)](specs/README.md)
[![GitHub license](https://img.shields.io/github/license/Knuckles-Team/arbora-city)](LICENSE)
[![Build](https://github.com/Knuckles-Team/arbora-city/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Knuckles-Team/arbora-city/actions/workflows/ci.yml)
[![GitHub Repo stars](https://img.shields.io/github/stars/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city/forks)
[![GitHub contributors](https://img.shields.io/github/contributors/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city/graphs/contributors)
[![GitHub last commit](https://img.shields.io/github/last-commit/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city/commits/main)
[![GitHub pull requests](https://img.shields.io/github/issues-pr/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city/pulls)
[![GitHub closed pull requests](https://img.shields.io/github/issues-pr-closed/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city/pulls?q=is%3Apr+is%3Aclosed)
[![GitHub issues](https://img.shields.io/github/issues/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city/issues)
[![GitHub top language](https://img.shields.io/github/languages/top/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city)
[![GitHub language count](https://img.shields.io/github/languages/count/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city)
[![GitHub repo size](https://img.shields.io/github/repo-size/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city)
[![GitHub repo file count](https://img.shields.io/github/directory-file-count/Knuckles-Team/arbora-city)](https://github.com/Knuckles-Team/arbora-city)
[![npm downloads](https://img.shields.io/npm/dm/%40knuckles-team%2Farbora-city)](https://www.npmjs.com/package/@knuckles-team/arbora-city)
[![npm license](https://img.shields.io/npm/l/%40knuckles-team%2Farbora-city)](LICENSE)

</p>

<!-- video:start -->
<!-- video:end -->

## First Settlement

Run `pnpm install --frozen-lockfile` with Node 22+ and pnpm 10.29.3.
For the detailed district, run `pnpm run kit:build` before starting Vite.
The preview loads four generated Blender families from `build/kit`.
Without a kit the preview uses procedural geometry.

With Rustup installed, run `pnpm run playtest:planet`.
For the TypeScript terrain, run `pnpm exec vite --host 127.0.0.1` and open `/universe-preview/?seed=42`.

1. Choose a seed and select **Survey planet**. Compare coast and inland or click a dry area.
2. Enter your mayor's name and choose **Found settlement**. The camera descends to the new district.
3. Fund the road, water tower and a farm. Keep 60 credits in reserve.
4. Choose **Walk settlement**. Move straight ahead into city hall with W or the up button. Drag to look.
5. Return to the atlas. Fund housing and a workshop manually or let the governor expand the district.
6. Reach 24 residents with food in storage to earn the charter. The charter persists as the city grows.

**Advance one day** runs one governor decision. **Run governor** repeats every 1.6 seconds.
Pause the governor to place manual orders. There are 12 expansion slots.
The browser saves each colony by terrain recipe, seed, system, home planet and optional `instance`.
Use a separate instance for another playthrough. Switching systems pauses the outgoing governor.
Daylight controls are visual. Street pedestrians illustrate activity and do not hold individual job records.

See the [campaign machines](specs/world/plan.md#city-world-r122--first-settlement) and [orbit rules](specs/cosmos/plan.md#city-cosmos-r014).
To check both terrain recipes after building the planet module, run
`ARBORA_NATIVE_PLANET=1 pnpm exec playwright test -c e2e/universe-preview.config.ts universe-preview.browser.ts`.

## Game design and world preview

Read the [game vision](specs/VISION.md) and [implementation decisions](docs/vision-reconciliation.md). To try the starter-world prototype, run `pnpm install` and `pnpm exec vite --host 127.0.0.1`, then open `/universe-preview/?seed=42` on the local server. Scroll or pinch from the system down to the survey site in one view. Drag to orbit, or Shift-drag to pan across the surface. The zoom slider spans the galactic center to the ground. Click a star in the galaxy or use Inspect star in the system view. On the globe, click terrain or use a survey recommendation and choose Found settlement. Night lighting shows the settlement’s lamps and orbital glow. The claim and its growing economy are saved in this browser. Use **Advance one day** or **Run governor** to let the local neural model prioritize farms, homes and workshops. Set `?instance=playtest-name` alongside the seed to keep a separate save for the same starting world. The existing city embed is described below.

With Rustup installed, run `pnpm run playtest:planet` to build the first-party Rust terrain module and open the Three.js preview using `?seed=42&terrain=rust-v1`. The native Rust crate is in [planet-engine](planet-engine). The browser and headless sandbox load the same WebAssembly build. With a running Vite server, run `pnpm run planet:build` and add `terrain=rust-v1` to the preview URL. The two recipes have distinct save IDs, so existing saves keep their original terrain. The Rust recipe adds depth-colored water, an orbital glint, and animated shallow-water shading to the same spherical surface.

Run `pnpm run playtest:headless --settlement --terrain rust-v1 --seed 42 --ticks 30` after building the module to exercise the same terrain recipe and settlement economy without rendering. The [planet plan](specs/planet/plan.md#native-planet-generation-and-shared-delivery) covers the next terrain, hydrology, and multiplayer delivery stages.


<p align="center">
  <a href="#overview">Overview</a>.
  <a href="#key-capabilities">Capabilities</a>.
  <a href="#quick-start">Quick start</a>.
  <a href="specs/README.md">Specifications</a>.
  <a href="#development">Development</a>
</p>

## Overview

Arbora City presents an agent platform as a city. Connectors become buildings,
agents and operators appear as characters, and events can drive visible activity.
The engine supports a seeded island, roads, buildings and a shared city model
shown through 3D and 2D views. A host mounts the city and uses a
[`CitySource`](src/source/citySource.ts); the engine does not open its own
platform connection.

The bundled source offers a labelled simulation for exploration. It is not a
live platform feed. The host-facing contract is in place. The Arbora-backed
source is not yet available.
See [Current status](#current-status) before integrating it.

## Key capabilities

| Capability | What it provides |
|---|---|
| Seeded city | Island and road generation, placements, landmarks and a modular asset catalog |
| Living simulation | Connector districts, simulated characters, tasks and a provenance-labelled activity feed |
| City views | A 3D scene and 2D schematic, selection, camera controls and a WebGL fallback |
| Movement and traffic | Road and water routes, ambient vehicles and character movement |
| Embeddable runtime | `mountCity`, an action and event handle, performance diagnostics and explicit disposal |
| Host data boundary | A typed `CitySource`, payload schemas and an injected transport contract |

The [world tasks](specs/world/tasks.md) and individual [specifications](specs/README.md)
track remaining implementation and validation. A specification is a requirement,
not evidence that a feature has shipped.

## Packages

The npm package is [`@knuckles-team/arbora-city`](https://www.npmjs.com/package/@knuckles-team/arbora-city).
`three` is a peer dependency. Node.js 22 or later is required for development.

| Entry point | Contents |
|---|---|
| `@knuckles-team/arbora-city/engine` | City mount API, simulation, generation and renderers |
| `@knuckles-team/arbora-city/engine/city.css` | Styles for the mounted city shell |
| `@knuckles-team/arbora-city/source` | Source contract, schemas and demo source |
| `@knuckles-team/arbora-city/embed` | Prebuilt embed module and page |

## Architecture

```mermaid
flowchart LR
  A[Host application] -->|source and kit URL| C[Arbora City engine]
  S[CitySource] -->|fleet and layout| C
  C --> V[3D scene and 2D schematic]
  C --> H[Actions, events and diagnostics]
  D[Labelled demo source] --> S
  P[Arbora-backed source: planned] -.-> S
```

Arbora City owns its simulation, visual mapping, source contract and asset-kit
recipes. [Arbora](https://github.com/Knuckles-Team/arbora) owns the platform
boundary; [Medulla](https://github.com/Knuckles-Team/medulla) owns durable
knowledge and city-state storage. Hosts such as
[Overstory](https://github.com/Knuckles-Team/overstory) own their page shell,
navigation and WebMCP integration. See [AGENTS.md](AGENTS.md) for the full
repository boundary.

## Quick start

Install the package and its Three.js peer:

```bash
npm install @knuckles-team/arbora-city three
```

A host with a served, compatible asset kit can mount the demo source:

```ts
import { mountCity } from '@knuckles-team/arbora-city/engine'
import '@knuckles-team/arbora-city/engine/city.css'
import { createDemoSource } from '@knuckles-team/arbora-city/source'

const container = document.getElementById('city')
if (!container) throw new Error('Missing #city container')

const city = mountCity(container, {
  source: createDemoSource(),
  kitBaseUrl: '/city-kit',
  seed: 42,
})

// When the host removes the city:
// city.dispose()
```

Give the container an explicit height. The kit URL must serve the catalog,
lockfile and assets expected by the runtime. From 0.1.3, run
`arbora-city-kit --out <directory>` in the host's build to fetch them: it checks
every file and adds the physics and navigation engines as `upstream/`. Asset
verification failures are surfaced by the city.

Build the host with ES module workers (in Vite, `worker: { format: 'es' }`), and
allow `'wasm-unsafe-eval'` in its `script-src` policy.

See the [kit recipes](kit/README.md) and [package requirements](specs/package/requirements.md).

## Current status

- The embed page runs the labelled demo when no host transport is present or
  when `?source=demo` is selected. This revision reports an error if a host
  transport is present because the Arbora-backed source is not yet included.
- The demo source does not persist edits or accept writes. A source failure is
  shown as an error rather than silently replaced with demo data.
- `src/engine/` also holds a second, flat set of modules (simulation, economy,
  traffic, world generation, 3D rendering helpers, scenarios) added in one large
  change. They are not yet wired into the package entry point, do not yet pass
  `pnpm run typecheck` or `pnpm run lint`, and the build does not yet succeed
  with them present. Treat them as unverified drafts until the gates are green.
  The embed page's own inline script reads `?speed=` and `?live=`; those
  parameters are not part of the packaged embed contract.
- The asset kit has Blender authoring recipes; the automated kit fetch and
  release path are not yet complete. Generated GLBs are not stored in this repo.
- Road, water, visual-quality and performance work is ongoing. The frame-rate
  targets in the specifications are goals, not a verified guarantee on every
  device. Browser and kit validation jobs are not yet part of the shared CI lane.

## Development

```bash
git clone https://github.com/Knuckles-Team/arbora-city.git
cd arbora-city
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run lint
pnpm test
pnpm run build
```

The build produces engine, source and embed outputs in `dist/`. Asset authoring
and its conventions are described in [kit/README.md](kit/README.md).
The current package scripts do not yet include automated `kit:build`,
`kit:validate` or `test:e2e` commands.

## Documentation

- [Specifications](specs/README.md) — requirements, plans, tests and tasks by domain.
- [World generation and entry](specs/world/generation-and-entry.md) — island, placement and view requirements.
- [Asset kit](kit/README.md) — Blender scripts, catalog and authoring conventions.
- [Repository guidance](AGENTS.md) — ownership, boundaries and development rules.

## Contributing

Issues and pull requests are welcome. Review [AGENTS.md](AGENTS.md) and the
relevant [specification](specs/README.md) before making changes.

## License

Licensed under the [MIT License](LICENSE).

## Game

The city is an open-ended game built on the one engine in `src/engine/core/`: its specs are the owner domains in `specs/README.md`. The original game-rule tree (`src/game/` with `tests/game/`) is archived — see [`docs/system-inventory.md`](docs/system-inventory.md); the playable spine is the engine plus the world preview in `universe-preview/`.
