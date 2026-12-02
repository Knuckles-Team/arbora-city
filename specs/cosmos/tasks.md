# Galaxy & Cosmos Tasks

## Task 1: Ocean Engine (ABSORBED) ✅ COMPLETE

| ID | Task | Status |
|---|---|---|
| T001 | Absorb `jeantimex/threejs-water` wave simulation into `waveSimulation.ts` | ✅ Done |
| T002 | Absorb `martinRenou/threejs-caustics` caustics into `oceanCaustics.ts` | ✅ Done |
| T003 | Absorb jeantimex water surface shaders into `oceanSurface.ts` | ✅ Done |
| T004 | Create ocean engine integration `oceanEngine.ts` | ✅ Done |
| T005 | Create planetary ocean sphere shader `oceanSphere.ts` | ✅ Done |
| T006 | Export barrel `index.ts` | ✅ Done |
| T007 | Integrate ocean sphere with `sphere-scene.ts` | ✅ Done |
| T008 | Add ocean update to animation loop in `render3d.ts` | ✅ Done |
| T009 | Fix GLSL shader error (fresnelSchlick return type) | ✅ Done |
| T010 | TypeScript typecheck passes (0 errors) | ✅ Done |
| T011 | Browser test: 2 canvases rendered, 0 JS errors | ✅ Done |
| T012 | Visual proof: screenshot shows ocean sphere | ✅ Done |

## Task 2: Galaxy Types

| ID | Task | Depends | Priority |
|---|---|---|---|
| T020 | Implement spiral arm density function | — | P0 |
| T021 | Implement barred spiral (arm generation from bar) | T020 | P0 |
| T022 | Implement elliptical (Plummer sphere + ellipticity) | — | P0 |
| T023 | Implement lenticular (disk + bulge, no arms) | T020 | P1 |
| T024 | Implement double-spiral (two dominant arms) | T020 | P1 |
| T025 | Implement four-arm (primary + secondary arms) | T020 | P1 |
| T026 | Implement six-arm (multi-arm density) | T020 | P1 |
| T027 | Implement eight-arm (fragmented arms) | T026 | P2 |
| T028 | Implement irregular (random density clumps) | — | P1 |
| T029 | Galaxy type selector (seed → type mapping) | T020–T028 | P0 |
| T030 | Galaxy type metadata (exposed via inspector) | T029 | P1 |

## Task 3: Supermassive Black Hole

| ID | Task | Depends | Priority |
|---|---|---|---|
| T031 | Create black hole event horizon sphere | — | P0 |
| T032 | Create accretion disk (temperature gradient shader) | T031 | P0 |
| T033 | Create relativistic jets (bipolar particle beams) | T032 | P1 |
| T034 | Implement gravitational lensing (post-process shader) | T031 | P0 |
| T035 | Implement Doppler beaming (asymmetric disk brightness) | T032 | P2 |
| T036 | Black hole mass scales with galaxy type | T031 | P1 |

## Task 4: Stellar Population

| ID | Task | Depends | Priority |
|---|---|---|---|
| T040 | Implement IMF probability table (Salpeter/Kroupa) | — | P0 |
| T041 | Spectral type star rendering (OBAFGKM colors) | T040 | P0 |
| T042 | Star density function (galaxy profile per type) | T040 | P0 |
| T043 | Binary star generation (paired sprites) | T040 | P1 |
| T044 | Star luminosity from mass (L ∝ M^3.5) | T041 | P1 |
| T045 | Star size from mass (R ∝ M^0.8) | T041 | P2 |
| T046 | Star sprite batching (single draw call per cluster) | T042 | P0 |

## Task 5: Star System Generation

| ID | Task | Depends | Priority |
|---|---|---|---|
| T050 | System selection (G, K, F, M-type stars) | T040 | P0 |
| T051 | Planet count 0–30 per system | — | P0 |
| T052 | Titus-Bode orbital spacing | T051 | P0 |
| T053 | Orbital eccentricity 0–0.6 | T052 | P0 |
| T054 | Orbital inclination ±5–15° | T053 | P1 |
| T055 | Planet type by distance (rocky, ice, gas, ice-giant) | T052 | P0 |
| T056 | Moon system 0–4 (rocky), 5–95 (gas giant) | T055 | P1 |

## Task 6: Habitable Zone

| ID | Task | Depends | Priority |
|---|---|---|---|
| T060 | HZ inner edge (Venus runaway greenhouse) | T044 | P0 |
| T061 | HZ outer edge (Mars minimum greenhouse) | T060 | P0 |
| T062 | Goldilocks classification (HZ + year 100–900 days) | T060, T054 | P0 |
| T063 | Habitability score 0–100 | T062 | P1 |
| T064 | Tidally locked detection (< 0.3× HZ inner) | T060 | P1 |

## Task 7: Terrain Enhancements

| ID | Task | Depends | Priority |
|---|---|---|---|
| T070 | Continent generation (fractal noise) | — | P0 |
| T071 | Island generation (secondary landmasses) | T070 | P1 |
| T072 | Polar ice caps (lat > 60°) | T070 | P1 |
| T073 | Biome zone classification | T070 | P1 |
| T074 | Mountain range generation | T070 | P2 |
| T075 | Coastline smoothing | T070 | P2 |

## Task 8: Orbital Mechanics

| ID | Task | Depends | Priority |
|---|---|---|---|
| T080 | Keplerian elliptical orbits | — | P0 |
| T081 | Axial tilt 0–45° per planet | — | P1 |
| T082 | Day/night rotation (2–1000 hours) | T081 | P1 |
| T083 | Moon orbit perturbation | T056 | P2 |
| T084 | Retrograde moon detection (5% chance) | T083 | P2 |
| T085 | Season calculation from tilt + orbit | T081 | P2 |

## Task 9: Tidal Effects

| ID | Task | Depends | Priority |
|---|---|---|---|
| T090 | Moon gravity tidal calculation | T083, T064 | P1 |
| T091 | Tidal wave propagation on ocean | T090, T001 | P1 |
| T092 | Dual tidal bulge (facing/opposite) | T090 | P1 |
| T093 | Tidal amplitude based on moon mass | T090 | P2 |

## Task 10: Galaxy Rendering

| ID | Task | Depends | Priority |
|---|---|---|---|
| T100 | Star field renderer (50K–200K sprites) | T046 | P0 |
| T101 | Nebula cloud generator | T100 | P1 |
| T102 | Central bulge glow | T031 | P0 |
| T103 | Disk glow for spirals | T102 | P1 |
| T104 | Dust lane shader | T103 | P2 |
| T105 | Background star parallax layer | — | P1 |
| T106 | Camera orbit controls for galaxy | — | P0 |
| T107 | Star formation region effects | T101 | P2 |

## Task 11: Cinematic Integration

| ID | Task | Depends | Priority |
|---|---|---|---|
| T110 | 5-stage cinematic timeline | — | P0 |
| T111 | Galaxy → solar system transition | T110 | P0 |
| T112 | Solar system → planet transition | T111 | P0 |
| T113 | Planet → atmospheric entry transition | T112 | P0 |
| T114 | Atmospheric entry → surface transition | T113 | P0 |
| T115 | Camera path pre-computation | T110 | P0 |
| T116 | Skip cinematic support | T110 | P0 |
| T117 | Deterministic cinematic (same seed → same path) | T110, T115 | P0 |

## Task 12: Planet Exploration

| ID | Task | Depends | Priority |
|---|---|---|---|
| T120 | Atmospheric entry visual effects | T115 | P1 |
| T121 | Day/night sun movement | T082 | P1 |
| T122 | Shadow rotation with sun | T121 | P1 |
| T123 | Night city lights | T122 | P2 |
| T124 | Cloud layer rendering | T073 | P2 |
| T125 | Rain/storm weather effects | T124 | P2 |
| T126 | Celestial sky (stars, planets, moons) | T081 | P1 |

## Task 13: Tests

| ID | Task | Depends | Priority |
|---|---|---|---|
| T130 | Seed determinism tests (galaxy, system, planet) | All | P0 |
| T131 | Galaxy rendering browser test (60 fps) | T100, T106 | P0 |
| T132 | Ocean frame rate test (wave sim at 60 fps) | T001, T010 | ✅ Done |
| T133 | Golden render comparison (each galaxy type) | T020–T028 | P0 |
| T134 | Performance budget tests (draw calls, frame time) | All | P0 |
| T135 | Cinematic smoothness test (no frame drops) | T110–T117 | P1 |

## Task 14: Documentation

| ID | Task | Depends | Priority |
|---|---|---|---|
| T140 | Update AGENTS.md with new paths | — | P1 |
| T141 | Update specs/README.md with cosmos section | T140 | P1 |
| T142 | Update VISION.md with cosmos description | T141 | P2 |
| T143 | License attribution for absorbed repos | — | P1 |
| T144 | Developer documentation for ocean engine | T001–T012 | P1 |

## Critical Path

```
T001 → T005 → T007 → T008 (Ocean Engine, DONE ✅)
T040 → T041 → T046 → T100 (Star field pipeline)
T020 → T029 → T106 (Galaxy types + camera)
T031 → T032 → T034 (Black hole)
T110 → T115 → T116 (Cinematic)
T051 → T055 → T062 (Habitable zone)
```

## Parallelization Opportunities

- Ocean engine (T001–T012) runs independently → parallelized ✅
- Galaxy types (T020–T028) can be developed in parallel (each type is a standalone algorithm)
- Black hole (T031–T036) parallel with star field (T040–T046)
- Star system (T050–T056) parallel with terrain (T070–T075)
- Tests (T130–T135) parallel with implementation (run concurrently)
