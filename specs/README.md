# Specifications

Each directory follows the [spec standard](https://github.com/Knuckles-Team/pipelines/blob/main/reference/spec-standard.md). Status is computed from the rows and the landed commits; no file records it.

## Vision

[Game vision](VISION.md) defines the player experience from the galaxy atlas to first person. [Implementation decisions](../docs/vision-reconciliation.md) resolve competing draft requirements and define milestone gates. [Reference projects](../docs/engine-references.md) records candidate code and ideas. The ownership below applies to all work.

## Execution plan

The [game vision](VISION.md) owns the player experience. The sequence below delivers it through one game runtime, a live development sandbox and a shared player action interface. The linked domain plans own implementation and acceptance details.

| Milestone | Build | Specs to extend | Acceptance |
| --- | --- | --- | --- |
| 0. Shared runtime and playtest entry | Wire the host-backed embed to the live source. Launch real Arbora, Medulla and the complete declared core connector roster with isolated state. Run the game in a headed browser and expose the simulation tick loop to a Node runner. | [CITY-PACKAGE](package/plan.md#live-game-development-sandbox), [CITY-SOURCE](source/plan.md), [CITY-RUNTIME](runtime/plan.md), [CITY-PERF](performance/plan.md), [CITY-CONTROL](control/plan.md#player-and-agent-control). Coordinate the launcher with Arbora deploy/fleet, gateway and tool registration with Overstory, and connector startup with the core connector owners. | Open a visible browser from the launcher. Execute a real connector operation against isolated records and observe the live event in the game. Replay a seeded economic run in Node and compare ledger, inventories and save/load results with the browser run. |
| 1. Fly the atlas camera | Add navigation to the existing system preview, generate a selectable galaxy, then connect system and globe detail. Add agent observation and focus through the same command handler used by the UI. | [CITY-COSMOS](cosmos/plan.md), [CITY-MULTISCALE](multiscale/spec.md), [CITY-ARCH](arch/spec.md), [CITY-RENDER](render/plan.md), [CITY-CONTROL](control/plan.md#player-and-agent-control), [CITY-HUD](hud/plan.md), [CITY-EARTH](earth/plan.md). | A human and an LLM each find a star and inspect a planet. Headed and browser automation runs reverse a zoom, change focus under load and verify continuous camera motion. |
| 2. Found and walk | Select a site on a procedural globe. Generate roads and parcels, place a civic building, enter it, save and reload. Ship claim, build and walking verbs as these gameplay paths land. | [CITY-PLANET](planet/plan.md), [CITY-WORLD](world/plan.md#playable-settlement-pipeline), [CITY-KIT](kit/plan.md), [CITY-AVATAR](avatar/plan.md), [CITY-INTERIORS](interiors/plan.md), [CITY-TRAFFIC](traffic/plan.md), [CITY-RUNTIME](runtime/plan.md). | Found at a recommended delta and at a viable inland site. Zoom continuously between the globe and the same streets, walk to the named entrance, and reload with matching body, claim and building IDs. An agent can complete the same route with ordinary permissions. |
| 3. Live and govern | Add driving, municipal budgets, services, crafting and the first authored encounter as gameplay capabilities. Expand agent verbs and economic replay coverage with each feature. | [CITY-WORLD](world/plan.md), [CITY-EMPIRE](empire/plan.md), [CITY-DRIVING](driving/spec.md), [CITY-COMBAT](combat/spec.md), [CITY-AVATAR](avatar/plan.md), [CITY-AUDIO](audio/plan.md), [CITY-ACCESS](accessibility/plan.md). | Drive a route, change a budget, observe a service outcome and replay the ledger headlessly. Profile input response, animation and streaming on the target phones. |
| 4. Reach orbit and settle again | Unlock a spaceport, assemble and traverse a ship, fly and land, then found or supply a second settlement. Measure nearby simulation, remote aggregation and server capacity. | [CITY-SHIPBUILD](ship-building/spec.md), [CITY-MULTISCALE](multiscale/spec.md), [CITY-WARP](warp/spec.md), [CITY-EMPIRE](empire/plan.md), [CITY-RUNTIME](runtime/plan.md), [CITY-PERF](performance/plan.md). | Take cargo from the first settlement to the second. Verify identity and inventory through flight, landing and reload. Compare detailed and aggregated economic state over the same ticks. |

| 5. Play together | Run the session server with 4 human and 4 AI players in one settlement, then join, leave, respawn and resume across a dropped link. Add modes, anti-cheat checks and cloud saves through the host. | [CITY-ONLINE](online/plan.md), [CITY-ARCH](arch/spec.md#foundation), [CITY-PACKAGE](package/plan.md). | Four browsers and four AI players share one settlement for 10 minutes on a 4 GiB machine within the declared memory and tick budgets. |
Milestones 0 and 1 can proceed together. Every gameplay slice should carry the UI path, headless simulation coverage where applicable, and a player action contract. Browser tests prove camera and animation behavior. Node runs prove tick, ledger and persistence behavior. A small live-stack integration suite proves the real service path.

## Milestone owners

`node scripts/next-rows.mjs` (`CITY-PACKAGE-R008`) orders the ready rows by this table: an owner's rows belong to the first milestone that needs them. Rows inside one milestone follow their `Depends:` order. The [foundation](arch/spec.md#foundation) of `CITY-ARCH` fixes the language, the thread, the module boundaries, the system registry and the device budgets for every row.

| Milestone | Owner directories |
| --- | --- |
| 0 | package, arch, source, runtime, performance, control, render, kit, capture, sim |
| 1 | cosmos, multiscale, hud, universe, earth |
| 2 | planet, ecology, world, avatar, interiors, traffic, water, mapping, accessibility, audio |
| 3 | driving, empire, combat, craft, npc, character-creation, progression, agents, discovery |
| 4 | ship-building, warp, voyage, explore |
| 5 | online |

## Specs by Vision Layer

### Vision
| Directory | Spec ID | Owns |
|---|---|---|
| [VISION](VISION.md) | — | The complete vision: procedural universe, planetary scale, city-building, governance, colonization |

### Cosm — The Universe Layer
| Directory | Spec ID | Owns |
|---|---|---|
| [multiscale](multiscale/spec.md) | `CITY-MULTISCALE` | Coordinate frames, transitions, flight and interplanetary travel |
| [planet](planet/spec.md) | `CITY-PLANET` | Body surfaces, climate, resources, settlement suitability and claimed sites |
| [explore](explore/spec.md) | `CITY-EXPLORE` | Exploration, surveys, scanning, anomalies and mining across bodies and belts |
| [cosmos](cosmos/spec.md) | `CITY-COSMOS` | Galaxy and system catalogs, stellar populations, orbits, planetary descriptors and atlas presentation |

### Empire — The Governance Layer
| Directory | Spec ID | Owns |
|---|---|---|
| [empire](empire/spec.md) | `CITY-EMPIRE` | Governance models, citizen satisfaction, policy actions, inter-colony diplomacy, colony evolution, colony identity |

### City — The Colony Layer
| Directory | Spec ID | Owns |
|---|---|---|
| [world](world/spec.md) | `CITY-WORLD` | Settlement planning, road graph and parcels, zoning, services and municipal economy |
| [traffic](traffic/spec.md) | `CITY-TRAFFIC` | Road classes, junctions, control, vehicle flow, interplanetary routes, citizen commuting |
| [interiors](interiors/spec.md) | `CITY-INTERIORS` | Building interiors, templates, look rules, entry — works on any planetary surface type |
| [craft](craft/spec.md) | `CITY-CRAFT` | Crafting, items, inventory, equipment and freeform construction pieces |
| [npc](npc/spec.md) | `CITY-NPC` | Citizens and NPCs: the settlement governor network, schedules, behaviour, dialogue and pathfinding |
| [kit](kit/spec.md) | `CITY-KIT` | The asset style, headless build, asset gates, family catalog — includes planetary landscape modules |

### Agent Platform — The Administrative Layer
| Directory | Spec ID | Owns |
|---|---|---|
| [source](source/spec.md) | `CITY-SOURCE` | The optional Arbora data and event boundary through the host-provided CitySource |
| [earth](earth/spec.md) | `CITY-EARTH` | Earth mode: a renderer of the served world model — the world reads on the city source, the seam schemas and the globe math |
| [mapping](mapping/spec.md) | `CITY-MAPPING` | Arbora projection by capability and provenance, including landmark and actor catalog links |
| [universe](universe/spec.md) | `CITY-UNIVERSE` | Live host topology and tenant geography in the Arbora projection |
| [voyage](voyage/spec.md) | `CITY-VOYAGE` | Live runs shown as traffic and budget use |
| [agents](agents/spec.md) | `CITY-AGENTS` | Registered agents and live run activity in the Arbora district |
| [discovery](discovery/spec.md) | `CITY-DISCOVERY` | Live search, ingestion and quarantine as readable city forms |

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
| [progression](progression/spec.md) | `CITY-PROGRESSION` | Missions, experience and levels, achievements, milestones, seasons, ranks and the tutorial |
| [ship-building](ship-building/spec.md) | `CITY-SHIPBUILD` | Modular spaceship assembly: component catalog, ship customization, ship physics, interior generation |

### Cross-Cutting
| Directory | Spec ID | Owns |
|---|---|---|
| [arch](arch/spec.md) | `CITY-ARCH` | Architectural constraints, performance budgets, coordinate system architecture, known unsolved problems, rendering/simulation architecture — reference for ALL specs |
| [render](render/spec.md) | `CITY-RENDER` | The renderer: backends, materials, sky, weather, water, night lights, space view, atmospheric effects |
| [performance](performance/spec.md) | `CITY-PERF` | Mobile and desktop profile gates, frame and memory budgets, streaming and soak tests |
| [accessibility](accessibility/spec.md) | `CITY-ACCESS` | Reduced motion, color-encoding, captions, screen-reader text, keyboard reach, planetary scale UI |
| [online](online/spec.md) | `CITY-ONLINE` | Multiplayer sessions on a light server: protocol, latency hiding, joining, voice, anti-cheat, modes and cloud saves |
| [runtime](runtime/spec.md) | `CITY-RUNTIME` | Engine infrastructure: simulation worker, tick, snapshots, clock, saves, replay, multi-colony state |
| [package](package/spec.md) | `CITY-PACKAGE` | The npm package shape, extraction from overstory, release flow |
| [water](water/spec.md) | `CITY-WATER` | GPU water rendering: wave simulation, caustics, reflections, refraction, rivers, shore effects, tides |
| [warp](warp/spec.md) | `CITY-WARP` | Warp visual effects: star field distortion, streaks, tunnel effect, Doppler shift visuals, smooth transitions |
| [video](repo-onboarding-video/spec.md) | `CITY-VIDEO` | The narrated repository onboarding video: committed scene sources, the digest record and the release-asset hosting seam |
| [ecology](ecology/spec.md) | `CITY-ECOLOGY` | Plant placement, species and growth, forest detail, plant wind, felling and planting, wildfire with regrowth, and animal populations |
| [sim](sim/spec.md) | `CITY-SIMULATION` | The scene-scale world simulation: sand piles and footprints, water fills pits, rock fracture and sparks, fire consumes wood, and a seed-plus-delta persistence with an instant start |

## Backlog

The 501 generated `game-*` backlog folders were folded into the owners above on 2026-12-03. Their 2,720 rows were reconciled: 2,330 now live in an owner row and 390 were pruned as boilerplate, duplicates or ownership conflicts. Every row whose code exists under `src/game/` keeps its test binding under the new ID.
