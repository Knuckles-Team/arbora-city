# Specifications

Each directory follows the [spec standard](https://github.com/Knuckles-Team/pipelines/blob/main/reference/spec-standard.md). Status is computed from the rows and the landed commits; no file records it.

## Vision

[VISION.md](VISION.md) captures the complete vision: a procedurally generated universe of planets, solar systems, and the cities built upon them. Every element is seeded, deterministic, and explorable. From the orbital scale down to the street, it is all one continuous, consistent world.

## Specs by Vision Layer

### Vision
| Directory | Spec ID | Owns |
|---|---|---|
| [VISION](VISION.md) | — | The complete vision: procedural universe, planetary scale, city-building, governance, colonization |

### Cosm — The Universe Layer
| Directory | Spec ID | Owns |
|---|---|---|
| [multiscale](multiscale/spec.md) | `CITY-MULTISCALE` | 7-scale universe (galaxy to interior), spaceship assembly, interplanetary travel, warp speed, continuous scale transitions |
| [planet](planet/spec.md) | `CITY-PLANET` | Planetary generation (dwarf to gas giant), 1:1 scale surface maps, solar system generation, space view, terraforming, colony identity |
| [cosmos](cosmos/spec.md) | `CITY-COSMOS` | Galactic rendering (9 galaxy types, supermassive black hole), stellar population (IMF spectral types), star system generation (0–30 planets), habitable zone, dynamic ocean rendering (GPU wave sim, caustics, Fresnel), terrain generation (continents, islands, biomes), 5-stage cinematic (galaxy→surface), planet exploration |

### Empire — The Governance Layer
| Directory | Spec ID | Owns |
|---|---|---|
| [empire](empire/spec.md) | `CITY-EMPIRE` | Governance models, citizen satisfaction, policy actions, inter-colony diplomacy, colony evolution, colony identity |

### City — The Colony Layer
| Directory | Spec ID | Owns |
|---|---|---|
| [city](city/spec.md) | `CITY-WORLD` | The living city: platform visualization, fleet-to-city mapping, agent lifecycle, activity feed, visual encoding, 2D/3D views, procedural city generation, economy, interiors |
| [traffic](traffic/spec.md) | `CITY-TRAFFIC` | Road classes, junctions, control, vehicle flow, interplanetary routes, citizen commuting |
| [interiors](interiors/spec.md) | `CITY-INTERIORS` | Building interiors, templates, look rules, entry — works on any planetary surface type |
| [kit](kit/spec.md) | `CITY-KIT` | The asset style, headless build, asset gates, family catalog — includes planetary landscape modules |

### Agent Platform — The Administrative Layer
| Directory | Spec ID | Owns |
|---|---|---|
| [source](source/spec.md) | `CITY-SOURCE` | The `CitySource` contract: Arbora events drive the city; inter-colony communication via space network |
| [mapping](mapping/spec.md) | `CITY-MAPPING` | Classes, capabilities and streams to city forms; a role for every connector |

### Player — The Colonist Layer
| Directory | Spec ID | Owns |
|---|---|---|
| [avatar](avatar/spec.md) | `CITY-AVATAR` | Colonist controls: walking, vehicles, spacecraft, camera modes, input, bindings |
| [control](control/spec.md) | `CITY-CONTROL` | Action interface: preview, confirm, run through Arbora; missions, governance actions, alert level |
| [hud](hud/spec.md) | `CITY-HUD` | The HUD: inspector, activity feed, stat bar, tour, legend, mode badge, satisfaction report, diplomacy panel |
| [audio](audio/spec.md) | `CITY-AUDIO` | Spatial, synthesized city sound: beds, engines, sirens, interface cues, space silence, alien world atmospheres |
| [capture](capture/spec.md) | `CITY-CAPTURE` | Photo mode: planet photography, golden-capture pipeline for CI visual regression |
| [character-creation](character-creation/spec.md) | `CITY-CHARACTER` | Character creation and customization: appearance, body type, face, clothing, name generation, personality traits |
| [combat](combat/spec.md) | `CITY-COMBAT` | First-person combat system: weapons, health/shields, enemy AI, cover system, scoring |
| [driving](driving/spec.md) | `CITY-DRIVING` | Vehicle physics and driving: acceleration, braking, steering, drift, traffic AI, racing mode |
| [ship-building](ship-building/spec.md) | `CITY-SHIPBUILD` | Modular spaceship assembly: component catalog, ship customization, ship physics, interior generation |

### Cross-Cutting
| Directory | Spec ID | Owns |
|---|---|---|
| [arch](arch/spec.md) | `CITY-ARCH` | Architectural constraints, performance budgets, coordinate system architecture, known unsolved problems, rendering/simulation architecture — reference for ALL specs |
| [render](render/spec.md) | `CITY-RENDER` | The renderer: backends, materials, sky, weather, water, night lights, space view, atmospheric effects |
| [performance](performance/spec.md) | `CITY-PERF` | Budgets: frame time, draw calls, memory, soak tests, tier budgets, CI enforcement, planetary scale limits |
| [accessibility](accessibility/spec.md) | `CITY-ACCESS` | Reduced motion, color-encoding, captions, screen-reader text, keyboard reach, planetary scale UI |
| [runtime](runtime/spec.md) | `CITY-RUNTIME` | Engine infrastructure: simulation worker, tick, snapshots, clock, saves, replay, multi-colony state |
| [package](package/spec.md) | `CITY-PACKAGE` | The npm package shape, extraction from overstory, release flow |
| [water](water/spec.md) | `CITY-WATER` | GPU water rendering: wave simulation, caustics, reflections, refraction, rivers, shore effects, tides |
| [warp](warp/spec.md) | `CITY-WARP` | Warp visual effects: star field distortion, streaks, tunnel effect, Doppler shift visuals, smooth transitions |
