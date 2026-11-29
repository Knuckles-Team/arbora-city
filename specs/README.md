# Specifications

Each directory follows the [spec standard](https://github.com/Knuckles-Team/pipelines/blob/main/reference/spec-standard.md). Status is computed from the rows and the landed commits; no file records it.

| Directory | Spec ID | Owns |
|---|---|---|
| [package](package/spec.md) | `CITY-PACKAGE` | The npm package shape, the extraction from overstory and the release |
| [source](source/spec.md) | `CITY-SOURCE` | The `CitySource` contract; Arbora events drive the city |
| [mapping](mapping/spec.md) | `CITY-MAPPING` | Classes, capabilities and streams to city forms; a role for every connector |
| [kit](kit/spec.md) | `CITY-KIT` | The asset style, the headless build, the asset gates and the family catalogue |
| [traffic](traffic/spec.md) | `CITY-TRAFFIC` | Road classes, junctions, control, vehicle flow and trip planning |
| [performance](performance/spec.md) | `CITY-PERF` | The 120 frames per second budget and its techniques |
| [avatar](avatar/spec.md) | `CITY-AVATAR` | Avatar modes, walking, vehicles and input |
| [interiors](interiors/spec.md) | `CITY-INTERIORS` | The interior kit, templates, look rules and entry |
| [runtime](runtime/spec.md) | `CITY-RUNTIME` | The fixed-tick simulation worker, snapshot transport, interpolation, replay, clock and saves |
| [render](render/spec.md) | `CITY-RENDER` | The renderer backends, node materials, sky, light cycle, weather, water, night lights and photo mode |
| [control](control/spec.md) | `CITY-CONTROL` | The city as a control surface: preview, confirm and run through Arbora; missions and the alert level |
| [audio](audio/spec.md) | `CITY-AUDIO` | Spatial, synthesized city sound: beds, engines, sirens and interface cues |
| [accessibility](accessibility/spec.md) | `CITY-ACCESS` | Reduced motion, non-colour encodings, captions, screen-reader text and keyboard reach |
| [world](world/spec.md) | `CITY-WORLD` | The living city: the simulation, layout, districts, characters, economy and the 3D and 2D views |
| [universe](universe/spec.md) | `CITY-UNIVERSE` | The universe around the city: star systems, planets, megastructures, each drawn from the machines, tenants and capabilities of the ecosystem |
| [voyage](voyage/spec.md) | `CITY-VOYAGE` | Ships, gates, docking and fuel: work in flight, routes between places, admission at the door and the run budget |
| [agents](agents/spec.md) | `CITY-AGENTS` | The inhabitants are the registered agents: routines, current task, memory and speech from their real runs |
| [discovery](discovery/spec.md) | `CITY-DISCOVERY` | Exploration, mining, refining and anomalies: search, ingestion, assimilation and quarantined records |
