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
Run `pnpm run kit:build` and, with Rustup installed, `pnpm run planet:build`.
Then run `pnpm dev` and open the printed address. The page needs the built kit for its models.
The seed comes from `?seed=`, else from the last world of this browser, else it is random.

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
`ARBORA_NATIVE_PLANET=1 pnpm exec playwright test -c e2e/world.config.ts world.browser.ts`.

## Game design

Read the [game vision](specs/VISION.md) and [implementation decisions](docs/vision-reconciliation.md). Scroll or pinch from the system down to the survey site in one view. Drag to orbit, or Shift-drag to pan across the surface. The zoom slider spans the galactic center to the ground. Click a star in the galaxy or use Inspect star in the system view. On the globe, click terrain or use a survey recommendation and choose Found settlement. Night lighting shows the settlement’s lamps and orbital glow. The claim and its growing economy are saved in this browser. Use **Advance one day** or **Run governor** to let the local neural model prioritize farms, homes and workshops. Set `?instance=playtest-name` alongside the seed to keep a separate save for the same starting world.

With Rustup installed, run `pnpm run playtest:planet` to build the first-party Rust terrain module and open the game with `?seed=42&terrain=rust-v1`. The native Rust crate is in [planet-engine](planet-engine). The browser and headless sandbox load the same WebAssembly build. With a running Vite server, run `pnpm run planet:build` and add `terrain=rust-v1` to the page URL. The two recipes have distinct save IDs, so existing saves keep their original terrain. The Rust recipe adds depth-colored water, an orbital glint, and animated shallow-water shading to the same spherical surface.

Run `pnpm run playtest:headless --terrain rust-v1 --seed 42 --ticks 30` after building the module to exercise the same terrain recipe and settlement economy without rendering. The [planet plan](specs/planet/plan.md#native-planet-generation-and-shared-delivery) covers the next terrain, hydrology, and multiplayer delivery stages.


<p align="center">
  <a href="#overview">Overview</a>.
  <a href="#key-capabilities">Capabilities</a>.
  <a href="#quick-start">Quick start</a>.
  <a href="specs/README.md">Specifications</a>.
  <a href="#development">Development</a>
</p>

## Overview

Arbora City is one page: a procedural galaxy, its planets, and a settlement you
found and walk. The page plays alone. A host application may embed it and hand
over a transport, the address of the built models and its appearance.

The package also ships the engine functions and the
[`CitySource`](src/source/citySource.ts) contract with its Arbora-backed source.
The page accepts a host's transport and does not read platform data yet.
See [Current status](#current-status) before integrating it.

## Key capabilities

| Capability | What it provides |
|---|---|
| Seeded worlds | Galaxies, star systems and planets from a seed and a terrain recipe |
| Settlement | A claimed site, funded buildings, a governor and a charter |
| One continuous view | Galaxy, globe, settlement and street in one page, on desktop and touch |
| Embeddable page | A prebuilt page that reads one host object, and runs without cross-origin isolation |
| Host data boundary | A typed `CitySource`, payload schemas and an injected transport contract |

The [world tasks](specs/world/tasks.md) and individual [specifications](specs/README.md)
track remaining implementation and validation. A specification is a requirement,
not evidence that a feature has shipped.

## Packages

The npm package is [`@knuckles-team/arbora-city`](https://www.npmjs.com/package/@knuckles-team/arbora-city).
`three` is a peer dependency. Node.js 22 or later is required for development.

| Entry point | Contents |
|---|---|
| `@knuckles-team/arbora-city/engine` | Galaxy, planet and settlement functions |
| `@knuckles-team/arbora-city/source` | Source contract, schemas and the Arbora-backed source |
| `@knuckles-team/arbora-city/embed` | The prebuilt page and its module |

## Architecture

```mermaid
flowchart LR
  A[Host application] -->|transport, models, appearance| P[Arbora City page]
  K[Built asset kit] --> P
  P --> E[Engine functions]
  S[CitySource contract] -.->|planned| P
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

Serve `dist/embed/` of the package under any path and show `index.html` in a
frame or a web view. Set the host object before the page loads, or dispatch the
event `arbora-city:host` on its window:

```ts
window.arboraCityHost = {
  transport,
  kitBaseUrl: '/city-kit',
  appearance: 'night', // or 'light'
  showsTitle: true, // the host shows the title, so the page hides its own
  insets: { top: 24, right: 0, bottom: 16, left: 0 },
}
```

To change the appearance later, dispatch `arbora-city:host` again. The kit
address must serve the catalog and the models; `arbora-city-kit --out <directory>`
fetches and checks them in the host's build. Without them the page says that the
models could not be loaded. The page needs `'wasm-unsafe-eval'` in `script-src`.

See the [kit recipes](kit/README.md) and [package requirements](specs/package/requirements.md).

## Current status

- The page is the planet world. It keeps each world in the browser.
- A host's transport is accepted and not used yet: the page shows no platform data.
- Parts of `src/engine/` have no caller in the page yet. Their specifications
  name the work that connects them.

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

The city is an open-ended game. Its specs are the owner domains in `specs/README.md`. The page is `src/embed/`; the engine is `src/engine/`.
