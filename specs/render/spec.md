# CITY-RENDER — Rendering: two GPU backends, node materials, sky, weather, water, night lights and photo mode

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City rendering
Depends-on: CITY-RUNTIME-R001.5, CITY-KIT-R001

## Outcome

The city renders through one renderer on the WebGPU backend, or on the WebGL2 backend where WebGPU is absent, and both are tested. Every material is one node description that compiles for either backend. The sky, the sun and the street lights follow the clock. Rain and fog come and go by seed. One water surface carries waves and shoreline foam. A viewer can stop the city and save a photo.

## User Scenarios & Testing

### User Story 1 - The city renders on any capable device (Priority: P1)

A viewer opens the city on a device with WebGPU, and another on a device with only WebGL2. Both see the same city.

**Acceptance Scenarios**:

1. **Given** a WebGPU device, **When** the city mounts, **Then** `getPerf().backend` is `webgpu`.
2. **Given** a device without WebGPU, **When** the city mounts, **Then** the backend is `webgl2` and each reference camera differs by under 2% of pixels.

### User Story 2 - The city has a day, weather and a sea (Priority: P2)

A viewer watches the city through dawn, a rain shower and nightfall, with waves breaking on the coast.

**Acceptance Scenarios**:

1. **Given** the clock at 21:00, **When** the viewer looks at a street, **Then** the lamps are lit.
2. **Given** a seed, **When** two cities run with it, **Then** both show the same weather sequence.

### User Story 3 - A viewer takes a photo (Priority: P3)

A viewer pauses the city, frames a view and saves it.

**Acceptance Scenarios**:

1. **Given** photo mode, **When** the viewer captures at scale 2, **Then** one PNG downloads with its long side at most 4096 px.

### Edge Cases

- A forced backend that the device lacks refuses `BACKEND_UNAVAILABLE` and mounts the schematic.
- A device with no GPU context mounts the 2D schematic through `RenderHostMachine`.
- A demo photo always carries the `DEMO` badge.
- Weather never reacts to platform data.

## Requirements

- **FR-001**: One renderer chooses its backend once at startup, and every material is a node material. Rows: `CITY-RENDER-R001.1`, `CITY-RENDER-R001.2`, `CITY-RENDER-R001.3`.
- **FR-002**: Sky, light cycle, weather, water and night lights follow the clock and the seed. Rows: `CITY-RENDER-R002.1`, `CITY-RENDER-R002.2`, `CITY-RENDER-R002.3`, `CITY-RENDER-R002.4`, `CITY-RENDER-R002.5`, `CITY-RENDER-R002.6`.
- **FR-003**: Photo mode is an explicit machine that saves a PNG. Rows: `CITY-RENDER-R003.1`, `CITY-RENDER-R003.2`, `CITY-RENDER-R003.3`. Golden-capture pipeline is owned by `CITY-CAPTURE`.
- **FR-004**: Each rollup has a served browser proof on both backends. Rows: `CITY-RENDER-R001.4`, `CITY-RENDER-R002.7`, `CITY-RENDER-R003.4`.

## Success Criteria

- **SC-001**: Under 2% differing pixels between backends at each reference camera. Rows: `CITY-RENDER-R001.4`.
- **SC-002**: Zero raw shader materials in `src/engine/`. Rows: `CITY-RENDER-R001.2`.
- **SC-003**: CPU and GPU wave heights agree within 0.02 m. Rows: `CITY-RENDER-R002.4`.

## Assumptions

- The pinned `three` release ships `three/webgpu`, the node material classes, the sky mesh and the tiled lighting node.
- The CI browser runs WebGPU on a software adapter; frame time is measured only on the GPU runner (`CITY-PERF-R010.6`).
- GPU procedural texture generation uses the fallback chain: BC7 → ASTC → ETC → DXT1 → RGBA8 (uncompressed). Tested via `tests/arch-proto-browser/arch-proto.test.ts` (4 tests). ASTC and ETC are supported in headless Chrome; BC7 requires dedicated GPU. Procedural generation from seed is deterministic on CPU (validated: 2K texture in 135ms).
- Shadow rendering uses depth textures (1 byte/pixel) with 4 cascades: 1024², 1024², 512², 256² = 2.3MB total (validated: 3 tests).
- Instanced rendering via `ANGLE_instanced_arrays` reduces draw calls by 90%+ (validated: 500 identical buildings → 1 draw call).
- Integrated graphics (WebGL1/OpenGL ES 2.0): 10K triangle draws in < 5s, 600 frames in < 10s, 500 instance draws supported via ANGLE extension. Texture upload: 32² to 1024² measured per-size. Validated via `tests/arch-proto-browser/gpu-integrated.test.ts` (25 tests).

## Why a new spec

The search `git grep -n "renderer\|WebGPU\|sky\|weather\|water\|photo" -- specs` found `CITY-PERF-R006` (baked lighting and shadow tiers) and `CITY-PACKAGE-R001.4` (the 2D fallback on a failed context). Neither owns backend selection, materials, sky, the light cycle, weather, water, night lights or photo mode. In overstory, `OVERSTORY-CITY-R009` (day and night) and `OVERSTORY-CITY-R041` (the WebGPU renderer among generated assets) state these goals; the supersede table in the `CITY-PACKAGE` plan maps them here.

## Scope and interfaces

Owned: the backend choice, the renderer construction, node materials, sky, light cycle, weather, water, night lights and photo mode. Not owned: frame-time budgets, shadows and tiers (`CITY-PERF`), the render thread (`CITY-RUNTIME`), asset meshes (`CITY-KIT`).
