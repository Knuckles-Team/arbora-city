# Vendored upstream source

Full source of the reference projects whose licenses permit redistribution. Each directory is a byte-for-byte copy of the upstream's tracked text source at the revision named in its `UPSTREAM.md`, with the upstream license files kept beside it (`CITY-PACKAGE-R005`).

## Rules

- **Copy out, never import.** Game code takes what it needs by copying or porting into `src/` or `planet-engine/`, then adds an entry to [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md). Nothing in the build, tests or Rust crates imports from `third_party/`, and `tests/package/thirdParty.test.ts` enforces it.
- **Edit in place, then record it.** Changing a vendored file is allowed. Each change goes under *Local changes* in that directory's `UPSTREAM.md`. MPL-2.0 files stay MPL-2.0 when changed.
- **No GPL in the game.** `3d-city` is GPL-3.0 and stays reference-only. None of its code is copied into the game.
- **Assets stay out.** Binary assets, models, LUTs, bundled libraries, lockfiles and build output are not copied. Each `UPSTREAM.md` lists what was left out. Original or cleared assets come from the kit (`CITY-KIT`).
- **Refreshing.** Re-copy from a new upstream revision, update the revision in `UPSTREAM.md`, and re-apply the recorded local changes.

## Vendored

| Directory | Upstream | License | Use |
| --- | --- | --- | --- |
| [threejs-water](threejs-water/UPSTREAM.md) | [martinRenou/threejs-water](https://github.com/martinRenou/threejs-water) | BSD-3-Clause | Reflection, refraction and the local ripple height field for near water (CITY-WATER, CITY-RENDER). |
| [threejs-caustics](threejs-caustics/UPSTREAM.md) | [martinRenou/threejs-caustics](https://github.com/martinRenou/threejs-caustics) | BSD-3-Clause | Close-range caustics on submerged surfaces (CITY-WATER). |
| [three-fire](three-fire/UPSTREAM.md) | [mattatz/THREE.Fire](https://github.com/mattatz/THREE.Fire) | MIT | Volumetric fire for hazards, engines and volcanoes (CITY-RENDER). |
| [3d-solar-system](3d-solar-system/UPSTREAM.md) | [SoumyaEXE/3d-Solar-System-ThreeJS](https://github.com/SoumyaEXE/3d-Solar-System-ThreeJS) | MIT | Visual north star for the system view: rings, orbits, body materials and framing (CITY-COSMOS). |
| [3d-city](3d-city/UPSTREAM.md) | [lo-th/3d.city](https://github.com/lo-th/3d.city) | GPL-3.0 with Micropolis additional terms (see COPYING) | Reference only: worker bridge and civic feedback. GPL code must never be imported into src/ or planet-engine/ (CITY-WORLD). |
| [threejs-city-simulation](threejs-city-simulation/UPSTREAM.md) | [AlanFnz/threejs-city-simulation](https://github.com/AlanFnz/threejs-city-simulation) | ISC (declared in package.json) | Zoning, road frontage, utility relay and resident lifecycle (CITY-WORLD). |
| [procedural-city-generation](procedural-city-generation/UPSTREAM.md) | [josauder/procedural_city_generation](https://github.com/josauder/procedural_city_generation) | MPL-2.0 (file-level copyleft: changed files stay MPL-2.0) | Rule-grown road graphs, polygon extraction and lot subdivision (CITY-WORLD, CITY-TRAFFIC). |
| [city-tour](city-tour/UPSTREAM.md) | [jstrait/city-tour](https://github.com/jstrait/city-tour) | MIT | Terrain, river, circle-growth roads, graph simplification and neighborhoods; first road-generation spike (CITY-WORLD). |
| [cg-city-generator](cg-city-generator/UPSTREAM.md) | [MHillier98/IntroToComputerGraphics-CityGenerator](https://github.com/MHillier98/IntroToComputerGraphics-CityGenerator) | MIT | Tower footprint, facade and height variance for skyline silhouettes (CITY-WORLD, CITY-KIT). |
| [fraction-city-generator](fraction-city-generator/UPSTREAM.md) | [FractionBusiness/procedural-city-generator](https://github.com/FractionBusiness/procedural-city-generator) | MIT | Offline Blender batch recipes and repeatable export (CITY-KIT). |
| [photonlines-city-generator](photonlines-city-generator/UPSTREAM.md) | [photonlines/Procedural-City-Generator](https://github.com/photonlines/Procedural-City-Generator) | MIT (declared in README) | Noise-driven block density as a silhouette baseline (CITY-WORLD). |
| [threejs-city-driving](threejs-city-driving/UPSTREAM.md) | [mauriciopoppe/Three.js-City](https://github.com/mauriciopoppe/Three.js-City) | Apache-2.0 | Chase camera, steering and a short test circuit (CITY-DRIVING, CITY-AVATAR). |
| [songs-of-foss](songs-of-foss/UPSTREAM.md) | [Calandiel/SongsOfFOSS](https://github.com/Calandiel/SongsOfFOSS) | MIT for every path except sote/emblems, sote/engine, sote/icons, sote/music and sote/data | Hydrology, runoff, lakes, rivers, climate, glaciers and soils to port into planet-engine (CITY-PLANET). |
| [nerthus](nerthus/UPSTREAM.md) | [danemadsen/nerthus](https://github.com/danemadsen/nerthus) | MIT | Terrain noise (already adapted in planet-engine) and the terrain editor. Two crates are left out: nerthus-erosion, whose sources state they were transcribed from the disassembly of a proprietary binary, and nerthus-hevc, a port of the LGPL libde265 decoder relabelled MIT. The Assimp port in nerthus-assimp carries the Assimp BSD-3-Clause terms (CITY-PLANET). |

## Not vendored

These references stay links in [`docs/engine-references.md`](../docs/engine-references.md). Without a license grant, the code cannot be redistributed in a public repository. Each one can be vendored once its author publishes a license.

| Reference | Reason |
| --- | --- |
| [Nouuu/Go_to_space-THREEJS](https://github.com/Nouuu/Go_to_space-THREEJS) | No license. The ship is also styled after a film property. |
| [nicksierocki-oss/citybuilder](https://github.com/nicksierocki-oss/citybuilder) | No project license. Only its vendored Three.js copy carries one. |
| [Davecodingking/PCG-city-generator](https://github.com/Davecodingking/PCG-city-generator) | No license. Houdini digital assets, offline reference only. |
| [MattLoftus/threejs-space-simulations](https://github.com/MattLoftus/threejs-space-simulations) | No license. |
| [lekaren-web/Space-Exploration-Three.js](https://github.com/lekaren-web/Space-Exploration-Three.js) | No license. |
| [Red Stapler space warp](https://redstapler.co/space-warp-background-effect-three-js/) | Tutorial article, not a repository. |
