# CITY-PLANET — Test Specification

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Row proofs

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-PLANET-R001` | Unit | The fixture named by the test. | | `tests/engine/planet/generation.test.ts::seeded_system`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-PLANET-R001.1` | Unit | The fixture named by the test. | `tests/engine/planet/starter-world.test.ts::reproduces the same ordered bodies and dry site for the same seed`: seed 42 returns the same body IDs, orbit order and dry candidate site twice. |  |
| T-003 | `CITY-PLANET-R001.2` | Unit | The fixture named by the test. | `tests/engine/planet/classification.test.ts::classification`: all planet types classified correctly; multi-tag planets handled; rogue planets (no star) identified. |  |
| T-004 | `CITY-PLANET-R001.3` | Unit | The fixture named by the test. | `tests/engine/planet/terrain.test.ts::terrain_types`: solid planets generate continents/oceans/mountains; gas giants generate atmospheric layers; same seed produces identical terrain. |  |
| T-005 | `CITY-PLANET-R001.4` | Unit | The fixture named by the test. | `tests/engine/planet/resources.test.ts::distribution`: water concentrated in habitable zones; metals in rocky planets; organics in Terrestrial planets; resource maps are 1:1 scale grids matching planet circumference. |  |
| T-006 | `CITY-PLANET-R001.5` | Unit | The fixture named by the test. | `tests/engine/planet/atmosphere.test.ts::atmosphere_record`: all planets have atmosphere records; gas giants have thick H2/He atmospheres; dwarf worlds have thin N2 atmospheres; atmospheres affect movement and rendering; terminal velocity with surface density 65 kg/m3 (Venus) is 5.6 m/s against 42.8 m/s at 1.2 kg/m3 (Earth), a ratio of 7.6 within 5%. |  |
| T-007 | `CITY-PLANET-R001.6` | Unit | The fixture named by the test. | `tests/engine/planet/grav.test.ts::gravity_effects`: gravity correctly calculated from radius/mass; high gravity slows avatar by 50%; low gravity increases jump height by 200%; Pluto gravity ≈ 0.62 m/s²; Earth gravity = 9.81 m/s². |  |
| T-008 | `CITY-PLANET-R001.7` | Unit | The fixture named by the test. | `tests/engine/planet/climate.test.ts::climate_zones`: climate zones correctly calculated from star distance and rotation; tidal-locked planets have day/night/terminator zones; weather patterns generated from temperature differences. |  |
| T-009 | `CITY-PLANET-R001.8` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::deterministic_generation`: 10 systems generated; each unique; regeneration produces identical results; all complete < 500 ms. |  |
| T-010 | `CITY-PLANET-R001.9` | Unit | The fixture named by the test. | `tests/engine/planet/moons.test.ts::moon_count_orbit_and_determinism`: a 0.005 Earth-mass dwarf has 0 moons; a 12 Earth-mass giant has 1 to 4; two runs at seed 42 return identical moon IDs, radii and orbits; a moon under 20 planet radii is tidal-locked. |  |
| T-011 | `CITY-PLANET-R002` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::continuous_1to1_render`: the rollup holds when all 6 child rows hold. |  |
| T-012 | `CITY-PLANET-R002.1` | Unit | The fixture named by the test. | `tests/engine/planet/starter-world.test.ts::round-trips centimetre offsets at planetary radii and at a pole`: offsets round-trip to 1 cm at the planet radius and at a pole. |  |
| T-013 | `CITY-PLANET-R002.2` | Unit | The fixture named by the test. | `tests/engine/planet/starter-world.test.ts::uses the spherical elevation field for globe and close-range tile vertices`: globe and close-range tiles share edge heights and the coastline stays aligned. |  |
| T-014 | `CITY-PLANET-R002.3` | Unit | The fixture named by the test. | `tests/engine/planet/coordinates.test.ts::wrap_poles_and_face_edges`: a path across the antimeridian keeps its length; both poles are reachable; a shared cube-face edge returns equal samples from both faces. |  |
| T-015 | `CITY-PLANET-R002.5` | Unit | The fixture named by the test. | `tests/engine/planet/nativeTerrain.test.ts::border_samples_match_from_both_faces`: sampling a border from either face returns one height and one water class; a saved recipe reproduces its heights. |  |
| T-016 | `CITY-PLANET-R002.6` | Browser | A patch of sea of one depth seen from 120 m, on each backend and profile tier. | `e2e/water.browser.ts::depth_tint_glint_and_profile_limits`: depth tint grows with depth; glint follows the star direction; refraction and caustics are off on the low profile and beyond 6 km. `e2e/water.browser.ts::refraction_ripples_and_caustics_on_supported_profiles`: the floor shows through shallow water, a ripple ring runs out at 3 m/s, caustic lines move. `e2e/water.browser.ts::ripple_amplitude_follows_the_row_numbers`: the shader's amplitude equals `0.2 * e^(-0.3 t) / (1 + 0.15 r)` within 0.5%. `tests/engine/planet/surfaceWater.test.ts::profile_tiers_set_the_nearby_water_effects`: the tier table. |  |
| T-017 | `CITY-PLANET-R002.4` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::continuous_1to1_render`: the body, claim and building IDs and the camera focus stay equal through the zoom and pan route. |  |
| T-018 | `CITY-PLANET-R003` | Unit | The fixture named by the test. | | `tests/engine/planet/colonization.test.ts::claim_build`: the rollup holds when every child row holds. |  |
| T-019 | `CITY-PLANET-R003.1` | Unit | The fixture named by the test. | | `tests/engine/planet/claim.test.ts::recommendations_and_claim_validation` and `e2e/planet.browser.ts::choose_and_found` |  |
| T-020 | `CITY-PLANET-R003.2` | Unit | The fixture named by the test. | `tests/engine/planet/colonization.test.ts::surface_city`: city generates on solid planet terrain; infrastructure built; citizens placed; city adapts to planet type. |  |
| T-021 | `CITY-PLANET-R003.3` | Unit | The fixture named by the test. | `tests/engine/planet/colonization.test.ts::platform_colony`: platforms placed at correct pressure altitudes; tethers connect platforms; infrastructure built on each platform; colony visible from orbital view. |  |
| T-022 | `CITY-PLANET-R003.4` | Unit | The fixture named by the test. | `tests/engine/planet/colonization.test.ts::dome_colony`: domes placed with life support; ice mines operational; solar arrays deployed; colony grows with population; dome network visible from surface and orbital views. |  |
| T-023 | `CITY-PLANET-R003.5` | Unit | The fixture named by the test. | `tests/engine/planet/colonization.test.ts::growth_stages`: colony progresses through stages as population grows; visual changes at each stage; stages recorded in colony history. |  |
| T-024 | `CITY-PLANET-R003.6` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::colonization_framerate`: surface city on Earth-sized planet renders ≥ 30 fps; platform colony on gas giant renders ≥ 30 fps; sector claim UI updates within one frame. |  |
| T-025 | `CITY-PLANET-R004` | Unit | The fixture named by the test. | | `tests/engine/planet/terraforming.test.ts::terraforming`: the rollup holds when every child row holds. |  |
| T-026 | `CITY-PLANET-R004.1` | Unit | The fixture named by the test. | `tests/engine/planet/terraforming.test.ts::habitat_score`: atmosphere processor increases score by 0.05/tick; vegetation by 0.03/tick; ice drilling by 0.08/tick; geothermal by 0.04/tick; Gas Giant refuses terraforming. |  |
| T-027 | `CITY-PLANET-R004.2` | Unit | The fixture named by the test. | `tests/engine/planet/terraforming.test.ts::actions`: each planet type has appropriate terraforming actions; costs and effects are defined; actions only available on colonizable planets. |  |
| T-028 | `CITY-PLANET-R004.3` | Unit | The fixture named by the test. | `tests/engine/planet/terraforming.test.ts::classification_change`: Barren→Fringe at 0.2; Fringe→Goldilocks at 0.5; Goldilocks→Paradise at 0.8; notification shows; Goldilocks allows surface cities without domes. |  |
| T-029 | `CITY-PLANET-R004.4` | Unit | The fixture named by the test. | `tests/engine/planet/terraforming.test.ts::visual_changes`: atmosphere color shifts with habitatScore; green zones expand from outpost markers; sky color lightens; changes visible from surface and orbital views. |  |
| T-030 | `CITY-PLANET-R005` | Unit | The fixture named by the test. | | `tests/engine/planet/multicolony.test.ts::multi`: the rollup holds when every child row holds. |  |
| T-031 | `CITY-PLANET-R005.1` | Unit | The fixture named by the test. | `tests/engine/planet/multicolony.test.ts::shared_world`: two colonies on same planet share terrain; resource extraction by one affects both; planetary events affect both; shared body-fixed surface and matching terrain samples. Pool vectors: demands 300, 300 and 400 against a supply of 600 allocate 180, 180 and 240; owner-first allocation of a supply of 600 gives the owner 500 and the next colony 100; a pool of 10000 units with a demand of 1200 per tick and no regeneration is depleted at tick 9; with regeneration 10 the level settles at 10; 10 runs give identical results. |  |
| T-032 | `CITY-PLANET-R005.2` | Unit | The fixture named by the test. | `tests/engine/planet/multicolony.test.ts::visibility`: orbital view shows all colonies on planet; neighboring colony infrastructure visible from surface; colony borders marked on map. |  |
| T-033 | `CITY-PLANET-R006` | Unit | The fixture named by the test. | | `tests/engine/planet/solarSystem.test.ts::solar_system`: the rollup holds when every child row holds. |  |
| T-034 | `CITY-PLANET-R006.1` | Unit | The fixture named by the test. | `tests/engine/planet/star.test.ts::star_generation`: stars have correct types and properties; binary systems generated; star position at center of orbital map; star renders with glow in space view. |  |
| T-035 | `CITY-PLANET-R006.2` | Unit | The fixture named by the test. | `tests/engine/planet/orbits.test.ts::orbital_layout`: orbits are closed ellipses; Kepler's laws used; orbital arrows show direction; planet positions update with simulation time. |  |
| T-036 | `CITY-PLANET-R006.3` | Unit | The fixture named by the test. | `tests/engine/planet/orbits.test.ts::space_env`: 2D top-down orbital map renders star field; planet distances proportional; asteroid belts and nebulae generated; space view uses different projection than surface view. |  |
| T-037 | `CITY-PLANET-R007` | Unit | The fixture named by the test. | | `tests/engine/planet/spaceView.test.ts::space_view`: the rollup holds when every child row holds. |  |
| T-038 | `CITY-PLANET-R007.1` | Unit | The fixture named by the test. | `tests/engine/planet/spaceView.test.ts::rendering`: star renders with glow; planets colored by type; orbit lines rendered as ellipses with arrows; planet sizes scale correctly; labels show name and type. |  |
| T-039 | `CITY-PLANET-R007.2` | Unit | The fixture named by the test. | `tests/engine/planet/spaceView.test.ts::tooltip`: hover shows ring highlight; tooltip shows name, type, radius, atmosphere, habitability, home planet flag, and actions. |  |
| T-040 | `CITY-PLANET-R007.3` | Unit | The fixture named by the test. | `tests/engine/planet/spaceView.test.ts::interaction`: zoom changes orbital map scale; panning moves viewport; zoom/pan work smoothly at 60+ fps. |  |
| T-041 | `CITY-PLANET-R007.4` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::responsive_space_view`: space view pans, zooms, hovers, and selects at ≥ 60 fps with 50 planets; tooltips update without frame drops; visual artifacts absent. |  |
| T-042 | `CITY-PLANET-R008` | Unit | The fixture named by the test. | | `e2e/planet.browser.ts::continuous_1to1_render` |  |
| T-043 | `CITY-PLANET-R008.1` | Unit | The fixture named by the test. | | `tests/engine/planet/camera.test.ts::retains_anchor_on_rebase` |  |
| T-044 | `CITY-PLANET-R008.2` | Unit | The fixture named by the test. | `tests/engine/planet/transition.test.ts::planet_surface_rendering`: Terrestrial renders standard terrain; Barren renders dry terrain; Lava World renders volcanic; Ice World renders icy; Gas Giant shows platform network. |  |
| T-045 | `CITY-PLANET-R009` | Unit | The fixture named by the test. | | `tests/engine/planet/identity.test.ts::identity`: the rollup holds when every child row holds. |  |
| T-046 | `CITY-PLANET-R009.1` | Unit | The fixture named by the test. | `tests/engine/planet/planet.test.ts::record`: all fields present; serialization round-trips correctly; home planet flag persists across save/load; terraforming progress persists. |  |
| T-047 | `CITY-PLANET-R009.2` | Unit | The fixture named by the test. | `tests/engine/planet/planet.test.ts::identity`: space view highlights home planet; colony markers shown; growth stage displayed; default landing destination is home planet. |  |
| T-048 | `CITY-PLANET-R010` | Unit | The fixture named by the test. | `tests/engine/planet/weather.test.ts::seams_revisions_and_shared_clients`: the rollup holds when all 5 child rows hold. |  |
| T-049 | `CITY-PLANET-R010.1` | Unit | The fixture named by the test. | `tests/engine/planet/atmosphereProfile.test.ts::profile_by_altitude_vacuum_and_stellar_angle`: Exercise an Earth-like world, a dry world, and an airless body, with day, sunset, and night samples at multiple altitudes. |  |
| T-050 | `CITY-PLANET-R010.2` | Unit | The fixture named by the test. | `tests/engine/planet/weather.test.ts::seams_revisions_and_shared_clients`: Sample neighboring regions and altitudes across a face seam, and compare a restored instance with its saved weather revision. Exercise divergent instance histories and two subscribed clients. |  |
| T-051 | `CITY-PLANET-R010.3` | Unit | The fixture named by the test. | `tests/engine/planet/storms.test.ts::lifecycle_edges_and_stable_lightning_ids`: Drive every lifecycle edge and inspect the same cell from above its anvil, at cloud base, and below it at a settlement. |  |
| T-052 | `CITY-PLANET-R010.4` | Unit | The fixture named by the test. | `tests/engine/planet/cyclones.test.ts::formation_landfall_and_controls`: Follow a cyclone from formation over warm ocean to a hurricane and landfall, with controls for cool water, excessive shear, or insufficient moisture. Compare opposite-hemisphere circulation. |  |
| T-053 | `CITY-PLANET-R010.5` | Unit | The fixture named by the test. | `tests/engine/planet/weatherScenarios.test.ts::headed_and_headless_runs_agree`: Advance a coastal thunderstorm and a hurricane landfall from the sandbox. Verify matching timestamps, hazard regions and exposed conditions in headed and headless runs. |  |
| T-054 | `CITY-PLANET-R011` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::walk_across_biomes`: the rollup holds when every child row holds. |  |
| T-055 | `CITY-PLANET-R011.1` | Unit | The fixture named by the test. | `tests/engine/planet/biomes.test.ts::biome_map_rules_and_seams`: a cell at 3000 m is alpine; a cell at 70 degrees latitude is polar; a 12 m deep warm cell is coral reef; both faces return one biome at a shared edge; seed 42 twice gives identical maps. |  |
| T-056 | `CITY-PLANET-R011.2` | Unit | The fixture named by the test. | `tests/engine/planet/biomeCatalog.test.ts::fifteen_records_with_valid_ranges`: the catalog holds 15 records; every temperature range has min below max; every fertility lies in 0 to 1; each biome except orbital is reachable from the map rules. |  |
| T-057 | `CITY-PLANET-R011.3` | Unit | The fixture named by the test. | `tests/engine/planet/life.test.ts::deterministic_layers_per_biome`: seed 42 at one desert cell returns the same species twice; a rainforest cell returns canopy, shrub and ground flora; a coral reef cell returns aquatic fauna only; counts stay within the biome density. |  |
| T-058 | `CITY-PLANET-R011.4` | Unit | The fixture named by the test. | `tests/engine/planet/biomeResources.test.ts::bias_moves_resources_without_adding`: a desert cell holds twice the unbiased metals; a rainforest cell holds 2.0 times the organics; the planet total of each kind changes by under 5 percent. |  |
| T-059 | `CITY-PLANET-R011.5` | Unit | The fixture named by the test. | `tests/engine/planet/biomeSurface.test.ts::class_per_biome_and_200m_blend`: each of the 15 biomes returns one material class; a border sample 100 m from the edge blends 50 percent of both tints; no biome returns a raw shader material. |  |
| T-060 | `CITY-PLANET-R011.6` | Unit | The fixture named by the test. | `tests/engine/planet/biomes.test.ts::claim_and_tile_share_one_lookup`: a claim over a desert delta stores `dominantBiome` as desert; a source scan finds one `sampleBiome` implementation. |  |
| T-061 | `CITY-PLANET-R011.7` | Browser | The universe preview at seed 42 with the biome walk route. | `e2e/planet.browser.ts::walk_across_biomes`: the ground class changes at least 3 times on the route; no frame shows a seam wider than 2 percent of pixels; the final cell is alpine at or above 2500 m. |  |
| T-062 | `CITY-PLANET-R012` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::archetypes_across_systems`: the rollup holds when every child row holds. |  |
| T-063 | `CITY-PLANET-R012.1` | Unit | The fixture named by the test. | `tests/engine/planet/archetypes.test.ts::ten_archetypes_from_descriptors`: a 95 percent water body is Ocean; a 750 C body is Lava; a body with no atmosphere and craters is Rocky; a gas giant never receives a solid-surface archetype; the same body returns one archetype twice. |  |
| T-064 | `CITY-PLANET-R012.2` | Unit | The fixture named by the test. | `tests/engine/planet/archetypes.test.ts::gravity_and_pressure_inside_bands`: 200 generated bodies per archetype keep gravity and pressure inside their bands; a Lava body holds 5 bar or more; an Ice body holds 0.1 bar or less. |  |
| T-065 | `CITY-PLANET-R012.3` | Unit | The fixture named by the test. | `tests/engine/planet/archetypes.test.ts::relief_and_craters_follow_profile`: a Volcanic body reaches 9000 m of relief; a Terrestrial body's lowest and highest samples lie within -10994 m and 8849 m; a Rocky body shows at least 30 craters in a 1000 km square; a Tidally Locked body has its coldest cell on the night side. |  |
| T-066 | `CITY-PLANET-R012.4` | Unit | The fixture named by the test. | `tests/engine/planet/archetypes.test.ts::bias_and_base_habitability`: a Jungle record starts at habitability 0.8; a Lava record starts at 0.0 with energy at 3.0 times the unbiased grid; every value stays in 0 to 1. |  |
| T-067 | `CITY-PLANET-R012.5` | Unit | The fixture named by the test. | `tests/engine/planet/archetypes.test.ts::record_stores_archetype`: every generated record has an archetype; the record round-trips through save and load; a source scan finds one `archetypeFor` caller in generation. |  |
| T-068 | `CITY-PLANET-R012.6` | Browser | 50 seeds of the universe preview. | `e2e/planet.browser.ts::archetypes_across_systems`: all 10 archetypes appear in 50 systems; each tooltip shows its archetype; each solid archetype renders its palette without a console error. |  |
| T-069 | `CITY-PLANET-R013` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::one_year_four_seasons`: the rollup holds when every child row holds. |  |
| T-070 | `CITY-PLANET-R013.1` | Unit | The fixture named by the test. | `tests/engine/planet/seasons.test.ts::four_states_four_edges_and_hemispheres`: 4 edges hold and the other 12 pairs raise; a 365-day year gives 91.25-day seasons; the opposite hemisphere is two states ahead; a 1 degree tilt never changes state. |  |
| T-071 | `CITY-PLANET-R013.2` | Unit | The fixture named by the test. | `tests/engine/planet/seasons.test.ts::blend_is_linear_and_restores_from_save`: the blend is 0.0 at the season start, 0.5 at 4.5 days and 1.0 at 9.1 days; a reload at day 4.5 returns 0.5. |  |
| T-072 | `CITY-PLANET-R013.3` | Unit | The fixture named by the test. | `tests/engine/planet/seasons.test.ts::offsets_day_length_and_rain`: a 23 degree tilt gives a 15 C amplitude; mid-latitude winter day length is 25 percent shorter than summer; a 0 degree tilt gives zero offsets. |  |
| T-073 | `CITY-PLANET-R013.4` | Unit | The fixture named by the test. | `tests/engine/planet/seasons.test.ts::one_step_per_tick_and_saved`: one tick calls `step` once; the season state survives save and load; a source scan finds no season name in a branch outside `seasons.ts`. |  |
| T-074 | `CITY-PLANET-R013.5` | Browser | The sandbox with a mid-latitude temperate seed. | `e2e/planet.browser.ts::one_year_four_seasons`: the suite observes all 4 seasons in order; the winter frame shows snow on at least 20 percent of ground pixels; the clock returns to the starting season after 365 days. |  |
| T-075 | `CITY-PLANET-R014` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::dusk_storm_over_settlement`: the rollup holds when every child row holds. |  |
| T-076 | `CITY-PLANET-R014.1` | Unit | The fixture named by the test. | `tests/game/weather/weather.test.ts::Clear weather should set clear weather`: clear sets type clear with visibility 1000 and traction 1.0; fog uses the same path and holds visibility 100.; `tests/game/weather/weather.test.ts::Cloudy weather should set cloudy weather`: cloudy sets type cloudy with visibility 800.; `tests/game/weather/weather.test.ts::Rain weather should set rain weather`: rain sets type rain with traction 0.7 and wetness 1.0.; `tests/game/weather/weather.test.ts::Snow weather should set snow weather`: snow sets type snow with traction 0.5.; `tests/game/weather/weather.test.ts::Storm weather should set storm weather`: storm sets type storm with traction 0.4 and wind 0.8. |  |
| T-077 | `CITY-PLANET-R014.2` | Unit | The fixture named by the test. | `tests/game/weather/weather.test.ts::Weather transition should transition between weather types`: a transition raises progress by 0.05 per tick and completes in 20 ticks; retargeting keeps progress. |  |
| T-078 | `CITY-PLANET-R014.3` | Unit | The fixture named by the test. | `tests/game/weather/weather.test.ts::Random weather should select random weather`: a draw returns one of the six types by the odds; 10000 draws land within 2 percent of the odds; one seed returns one sequence. |  |
| T-079 | `CITY-PLANET-R014.4` | Unit | The fixture named by the test. | `tests/game/weather/precipitation.test.ts::Rain particles should generate rain particles`: rain generates particles at 50 per tick.; `tests/game/weather/precipitation.test.ts::Snow particles should generate snow particles`: snow generates snow particles.; `tests/game/weather/precipitation.test.ts::Particle physics should apply gravity to particles`: gravity moves each particle down 0.5 units per tick squared.; `tests/game/weather/precipitation.test.ts::Particle collision should detect collisions`: a particle at terrain height reports one collision and is removed. |  |
| T-080 | `CITY-PLANET-R014.5` | Unit | The fixture named by the test. | `tests/game/weather/precipitation.test.ts::Wet surface effect should apply wet surface effects`: rain raises wetness by 0.05 per tick.; `tests/game/weather/precipitation.test.ts::Puddle formation should form puddles on low surfaces`: a low surface forms a puddle.; `tests/game/weather/precipitation.test.ts::Snow particles should generate snow particles`: snow cover accumulates at depth 0.5 per step. |  |
| T-081 | `CITY-PLANET-R014.6` | Unit | The fixture named by the test. | `tests/game/weather/lightning.test.ts::Lightning strike should generate a lightning strike`: a storm tick creates one strike with an ID and position.; `tests/game/weather/lightning.test.ts::Thunder sound should play thunder after lightning`: thunder plays after the strike with a distance delay.; `tests/game/weather/lightning.test.ts::Sky flash should flash the sky`: the sky flashes for the strike. |  |
| T-082 | `CITY-PLANET-R014.7` | Unit | The fixture named by the test. | `tests/game/weather/lightning.test.ts::Fire ignition should ignite fire at strike location`: a strike at a location ignites fire there.; `tests/game/weather/lightning.test.ts::Lightning damage should deal damage to entities`: entities in the radius take damage.; `tests/game/weather/lightning.test.ts::Lightning chain should chain lightning to nearby objects`: a strike chains to nearby objects for one frame. |  |
| T-083 | `CITY-PLANET-R014.8` | Unit | The fixture named by the test. | `tests/game/weather/time.test.ts::Day-night cycle should progress time`: time of day advances and wraps at 1.0.; `tests/game/weather/time.test.ts::Sunrise should provide sunrise color`: sunrise returns a warm colour at 0.25.; `tests/game/weather/time.test.ts::Sunset should provide sunset color`: sunset returns a warm colour at 0.75.; `tests/game/weather/time.test.ts::Ambient light should adjust ambient light`: ambient light is 0 at night and rises by day. |  |
| T-084 | `CITY-PLANET-R014.9` | Unit | The fixture named by the test. | `tests/game/weather/time.test.ts::Night vision should enable night vision at night`: night vision turns on at night and off by day.; `tests/game/weather/time.test.ts::Moon phase should track moon phases`: moon phases follow the eight-step illumination table. |  |
| T-085 | `CITY-PLANET-R014.10` | Unit | The fixture named by the test. | `tests/game/weather/time.test.ts::Day-night cycle should progress time`: the pair changes with the time of day: 1.0 and 0.0 at midday, 0.2 and 0.9 late at night. |  |
| T-086 | `CITY-PLANET-R014.11` | Unit | The fixture named by the test. | `tests/engine/planet/wind.test.ts::strength_maps_to_speed_and_howl_threshold`: strength 0.5 gives 15 m/s; the howl level is 0 at strength 0.3 and 1 at 0.8; a 25 m/s wind moves a light body and a vehicle; a body without atmosphere returns zero. |  |
| T-087 | `CITY-PLANET-R014.12` | Unit | The fixture named by the test. | `tests/engine/planet/weatherEffects.test.ts::traction_visibility_speed_sound_and_range`: rain gives traction 0.7; fog limits visibility to 100 m; snow slows walking to 0.85; rain lowers audible range by 30 percent; a storm lowers weapon range to 0.7. |  |
| T-088 | `CITY-PLANET-R014.13` | Unit | The fixture named by the test. | `tests/engine/planet/localWeather.test.ts::one_tick_runs_four_systems_in_order`: one tick calls the four systems once each in order; render and audio spies see read calls and no `tick` call. |  |
| T-089 | `CITY-PLANET-R014.14` | Browser | The sandbox at a coastal seed with the clock at 17:30. | `e2e/planet.browser.ts::dusk_storm_over_settlement`: rain particles appear within 20 ticks; traction reads 0.4 in the storm; thunder follows each strike by distance over 343 m/s; the sky ambient falls below 0.2 by night. |  |
| T-090 | `CITY-PLANET-R015` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::graph_terrain_borders_and_bits`: the rollup holds when every child row holds. |  |
| T-091 | `CITY-PLANET-R015.1` | Unit | The fixture named by the test. | `tests/engine/planet/noiseGraph.test.ts::registry_roles_and_digests` (planned, unit): each role names one graph; each `sha256` equals the digest of its file; a changed graph changes the recipe version. |  |
| T-092 | `CITY-PLANET-R015.2` | Unit | The fixture named by the test. | `planet-engine/src/graph/decode.rs::decodes_every_committed_graph_and_refuses_bad_input` (planned, Rust unit): each committed graph decodes; a truncated string refuses `NOISE_GRAPH_MALFORMED`; a tree of 300 nodes refuses `NOISE_GRAPH_LIMIT`. |  |
| T-093 | `CITY-PLANET-R015.3` | Unit | The fixture named by the test. | `planet-engine/src/graph/eval.rs::scalar_eval_is_stable_and_seamless` (planned, Rust unit): two runs give equal bits for 4096 directions; samples at longitude -180 and +180 are equal; a `Constant` graph returns its value times the amplitude. |  |
| T-094 | `CITY-PLANET-R015.4` | Unit | The fixture named by the test. | `tests/engine/planet/nativeTerrain.test.ts::border_samples_match_from_both_faces`: sampling a border from either face returns one height and one water class; a saved recipe reproduces its heights; `terrain_version` equals the registry recipe version. |  |
| T-095 | `CITY-PLANET-R015.5` | Integration | The fixture named by the test. | `tests/engine/planet/noiseGraph.test.ts::build_refuses_bad_graphs` (planned, integration): a graph with a `Checkerboard` node fails with `NOISE_GRAPH_UNSUPPORTED Checkerboard`; an edited file fails with `NOISE_GRAPH_DIGEST`. |  |
| T-096 | `CITY-PLANET-R015.6` | Integration | The fixture named by the test. | `tests/engine/planet/noiseGraph.test.ts::reference_and_evaluator_agree` (planned, integration): each committed graph passes within 1e-4 of its range; a fixture whose reference vector was generated from a graph with one changed `Simplex` constant fails with `NOISE_GRAPH_MISMATCH`. |  |
| T-097 | `CITY-PLANET-R015.7` | Browser | The fixture named by the test. | `e2e/planet.browser.ts::graph_terrain_borders_and_bits` (planned, browser): the 1000 browser heights equal the Node heights in bits; both faces of a border return one height. |  |

## Starter-world verification

| Rows | Proof |
| --- | --- |
| CITY-PLANET-R001.1, R002.1 | `tests/engine/planet/starter-world.test.ts` exercises body ordering and identity, dry ground, shared elevations and centimetre offsets across the local frame. |
| CITY-PLANET-R002.1–R002.2 | `e2e/universe-preview.browser.ts` enters the actual preview and checks that atlas, globe and ground show the same body. Full streamed surface acceptance still includes the tests below. |
| CITY-PLANET-R002.5 | `cargo test --locked` in `planet-engine` verifies repeat and alternate seeds and shared face and LOD samples. `pnpm run planet:build` followed by `pnpm run playtest:headless --settlement --terrain rust-v1 --seed 42 --ticks 30` exercises the packaged kernel and economy. |
| CITY-PLANET-R002.5, R002.6 | After building the module, run `ARBORA_NATIVE_PLANET=1 pnpm exec playwright test -c e2e/universe-preview.config.ts --grep @native-planet`. The desktop and touch cases survey a coast, found and walk a colony, return to orbit, reload its save, and check for shader errors. Full water acceptance adds image and frame-time checks for a river mouth, shallow and deep water, submerged caustics, and matched shoreline coordinates across neighboring tiles. |

## Unit Tests

### `tests/engine/planet/generation.test.ts`
- General catalogs support systems with zero or more bodies. Starter catalogs place an eligible home world and valid adjacent orbits.
- Same seed produces identical solar system (deterministic)
- System has at least 1 dwarf (1188–2376 km), at least 1 Earth-sized (5000–8000 km), at least 1 gas giant (≥ 50000 km)
- Planets have correct intermediate types: Moon (1737 km), Mars (3390 km), Super-Earth (8000–12000 km), Neptune (24622 km), Saturn (58232 km)
- Generation completes within 500 ms

### `tests/engine/planet/classification.test.ts`
- Dwarf: radius 1188–2376 km → classified `Dwarf`
- Rocky: radius 2376–3390 km, no atmosphere → classified `Rocky`
- Terrestrial: radius 3390–5000 km, thin/moderate atmosphere → classified `Terrestrial`
- Super-Earth: radius 5000–12000 km, N2/O2 atmosphere → classified `Super-Earth`
- Ice Giant: radius 24000–60000 km, no solid surface → classified `Ice Giant`
- Gas Giant: radius ≥ 50000 km, thick H2/He → classified `Gas Giant`
- Rogue: no star proximity → classified `Rogue`
- Tidal-Locked: very close to star → classified `Tidal-Locked`
- Ringed: has ring system → classified `Ringed`

### `tests/engine/planet/orbits.test.ts`
- `generateOrbits(count)` returns closed elliptical orbits
- Orbits use Kepler's laws for period and distance
- Orbital arrows show direction of motion
- Planet positions computed from orbit parameters + simulation time
- Positions are deterministic

### `tests/engine/planet/star.test.ts`
- `generateStar(seed)` creates StarRecord with spectrum (O, B, A, F, G, K, M)
- Binary star system generated (two stars, mutual orbit)
- Star position at (0, 0) in orbital map
- Star renders with glow in space view

### `tests/engine/planet/coordinates.test.ts`
- `surfaceDistance(lat1, lon1, lat2, lon2, radius)` returns correct geodesic distance
- Earth: distance between (0, 0) and (0, 90) = 10,019 km (quarter circumference)
- Pluto: circumference 7461 km, small planet distances match
- Coordinate wrapping: longitude 361° wraps to 1°
- Full sphere coverage: any lat/lon combination valid

### `tests/engine/planet/terrain.test.ts`
- Solid planets (Dwarf, Rocky, Terrestrial, Super-Earth) generate terrain: continents, oceans (if habitable), mountains, plains, ice caps (if cold)
- Gas/ice giants generate atmospheric layers: pressure profile, cloud bands, storms
- Same seed produces identical terrain
- Terrain grid matches planet circumference (1:1 scale)

### `tests/engine/planet/resources.test.ts`
- `generateResources(planet)` returns ResourceGrid (water, metals, organics, energy, rare minerals)
- Water concentrated in habitable zones
- Metals in rocky planets
- Organics in Terrestrial planets
- Resource grids are 1:1 scale matching planet circumference

### `tests/engine/planet/atmosphere.test.ts`
- Every planet has AtmosphereRecord
- Gas giants: thick H2/He atmosphere
- Dwarf worlds: thin N2 atmosphere
- Terrestrial: N2/O2 atmosphere
- Atmosphere affects movement, rendering, and terrain

### `tests/engine/planet/grav.test.ts`
- `getGravity(radius, mass)` returns correct surface gravity
- Earth: 9.81 m/s²
- Pluto: ~0.62 m/s²
- High gravity (> 2g) slows avatar by 50%
- Low gravity (< 0.5g) increases jump height by 200%

### `tests/engine/planet/climate.test.ts`
- `calculateClimate(planet)` returns ClimateRecord
- Climate zones: tropical, temperate, polar, terminator (tidal-locked)
- Day/night cycle from rotation period and star distance
- Weather patterns from temperature differences
- Same seed produces identical climate

### `tests/engine/planet/scale.test.ts`
- Continuous surface rendering from orbital view to surface (no pop-in, no LOD seams)
- Dwarf world surface fits on screen at low zoom
- Earth-sized world shows zoomed window of 40,075 km circumference
- Gas giant shows zoomed window of 439,264 km atmospheric circumference
- Geodesic distance matches expected values
- Full circumference pan completes with ≤ 16.7 ms avg frame time

### `tests/engine/planet/claim.test.ts`
- `claimSector(lat, lon, area)` accepts valid sectors
- Overlapping claims are refused
- Sector too small is refused
- Ocean sectors refused for surface cities
- Sector size validated against planet circumference

### `tests/engine/planet/colonization.test.ts`
- Surface city generates on solid planet: zoning, infrastructure (roads, power, water, transit), citizens placed
- City adapts to planet type: dome on dwarf, standard on Earth-sized
- Platform colony on gas giant: platforms at correct pressure altitudes, tethers connect, infrastructure on each platform
- Dome colony on dwarf: domes with life support, ice mines, solar arrays
- Growth stages: Initial → Growing (100+) → Established (1000+) → Thriving (10000+)
- Colony renders at ≥ 30 fps with full surface detail

### `tests/engine/planet/terraforming.test.ts`
- `applyTerraforming(planetId, action)` updates habitatScore
- Atmosphere processor: +0.05/tick
- Vegetation planting: +0.03/tick
- Ice drilling: +0.08/tick
- Geothermal plant: +0.04/tick
- Gas Giant refuses terraforming
- Classification: Barren (0–0.2) → Fringe (0.2–0.5) → Goldilocks (0.5–0.8) → Paradise (0.8–1.0)
- Goldilocks (0.5) allows surface cities without domes
- Visual changes: atmosphere color shifts (pink→blue), green zones expand from outpost markers, sky lightens, water appears
- Changes visible from both surface and orbital views

### `tests/engine/planet/spaceView.test.ts`
- `renderOrbitalMap()` renders star with glow, planets at orbital positions, orbit lines as ellipses with arrows
- Planets colored by type (blue=habitable, red=lava, gray=ice, orange=fringe, brown=gas giant)
- Planet sizes scale with radius (clamped to fit viewport)
- Planet labels show name and type
- Hover highlights with ring and shows tooltip (name, type, radius, atmosphere, habitability, home planet, actions)
- Zoom changes orbital map scale
- Pan moves viewport
- Space view renders at ≥ 60 fps with 50 planets

### `tests/engine/planet/camera.test.ts`

- Rebase while zooming over a known site near the antimeridian and verify the same body-fixed camera target and heading.
- Reverse wheel or pinch direction at intermediate zoom and verify distance responds without switching view or losing focus.

### `e2e/planet.browser.ts`

- `choose_and_found` surveys a fixed delta seed with elevated buildable land, reads the recommendation breakdown and claims a valid inland alternative using the same validation path. A second seed has no viable delta and still offers buildable choices. Changing weights reorders candidates without changing land or claim coordinates.
- `continuous_1to1_render` generates the selected settlement and places city hall. Starting at the streets, zoom to a fully framed globe, reverse while panning across a tile boundary, and return to city hall. Repeat with a throttled terrain or building detail request. Check for continuous input, persistent frame targets, no blank frames, and road/terrain registration. Reload and verify body, claim, parcel and building IDs and positions.
- Run the same route with mouse and touch. Record frames and frame intervals on target devices as specified by CITY-PERF.

### `tests/engine/planet/identity.test.ts`
- `PlanetRecord` has all fields: id, name, type, radius, atmosphere, habitatScore, isHomePlanet, terraformingProgress, colonies
- Serialization round-trips correctly
- Home planet flag persists across save/load
- Terraforming progress persists
- Space view highlights home planet with city icon
- Colony markers shown on planets with colonies
- Growth stage displayed on markers
- Default landing destination is home planet

### `tests/engine/planet/multicolony.test.ts`
- Two colonies on same planet share terrain
- Resource extraction by one colony affects resource levels visible to both
- Planetary events (volcanic eruption, meteor strike, climate shift) affect both colonies
- Both colonies sample the same body-fixed surface with matching tile-edge elevations
- Orbital view shows all colonies on planet
- Neighboring colony infrastructure visible from surface
- Colony borders marked on map

## Browser Tests

### `e2e/planet.browser.ts`
- Mount the city on a procedurally generated Goldilocks planet
- Open space view → star, all planets, orbit lines, colony markers visible
- Hover a planet → ring highlight, tooltip with name/type/radius/atmosphere/habitability
- Click a planet → select as destination
- Launch spacecraft → stages display in HUD
- Complete journey → surface shows new planet environment
- Claim a sector on an Earth-sized world → sector highlighted on map
- Generate city on claimed sector → city renders with zoning, infrastructure, citizens
- Observe city at 1:1 scale → zoom from orbital to surface seamless, no LOD seams
- Pan around full circumference → continuous surface, no pop-in
- Open terraforming panel → habitatScore increases with actions
- Observe visual changes: atmosphere color shifts, green zones expand
- habitatScore reaches 0.5 → planet reclassified as Goldilocks
- Save city → planet records persist across reload
- Space view remains responsive (≥ 60 fps) during journey
- Surface city renders at ≥ 30 fps on Earth-sized planet
- Platform colony renders at ≥ 30 fps on gas giant
- Colony growth stages visible: Initial → Growing → Established → Thriving
- Multi-colony: claim second sector on same world → both colonies visible, shared resources, planetary events affect both

## Atmosphere and weather acceptance

- **R010.1** Compare pressure, density and scattering at a common altitude across different directions. Verify continuous altitude sampling, thin air and vacuum, and compare day and night stellar angles against the world clock.
- **R010.2** Request the same direction from neighboring faces and confirm matching wind and cloud boundaries. Save mid-storm, advance another instance with the same world seed independently, and reload both. Two clients in one shared world must agree on weather revision and storm IDs after a reconnect.
- **R010.3** Step a storm cell through every legal lifecycle edge. Verify its moving precipitation footprint and stable lightning event ID, including an event crossing a tile seam.
- **R010.4** Exercise formation, intensification, eye development, landfall, weakening and dissipation. Compare eyewall and eye winds, both hemispheres, and dry, cool and high-shear controls. Check a forecast revision against the observed path as the storm progresses.
- **R010.5** Start matching headed and headless sandbox scenarios. Step to first coastal alert and landfall. Compare weather revision, forecast area, visibility, rainfall and wind at the same point and time. Pausing the game clock pauses authoritative progression.
