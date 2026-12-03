# CITY-EXPLORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-EXPLORE-R001` | Browser | The fixture named by the test. | `e2e/explore.browser.ts::discover_survey_mine_and_haul`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-EXPLORE-R001.1` | Unit | A seeded fixture for discovery is an explicit machine per object. | `tests/engine/explore/discovery.test.ts::every_edge_and_illegal_pairs`: the 3 legal edges hold and every other state and event pair raises. |  |
| T-003 | `CITY-EXPLORE-R001.2` | Unit | A seeded fixture for detection by sensor range. | `tests/engine/explore/discovery.test.ts::detection_range`: a planet at 40 km is detected by a 50 km sensor and a station at 4 km is not detected by the same sensor. |  |
| T-004 | `CITY-EXPLORE-R001.3` | Unit | A seeded fixture for the catalogue entry. | `tests/engine/explore/catalogue.test.ts::entry_fields_and_save`: an entry round-trips through the save and keeps its object ID. |  |
| T-005 | `CITY-EXPLORE-R001.4` | Unit | A seeded fixture for new systems reveal what they hold. | `tests/engine/explore/discovery.test.ts::new_system_reveals_star_only`: after arrival the star is catalogued, no planet is detected and station count is within 0 to 2. |  |
| T-006 | `CITY-EXPLORE-R002` | Browser | The fixture named by the test. | `e2e/explore.browser.ts::discover_survey_mine_and_haul`: the rollup holds when every child row holds. |  |
| T-007 | `CITY-EXPLORE-R002.1` | Unit | A seeded fixture for scan strength and time. | `tests/engine/explore/survey.test.ts::scan_time_and_cancel`: strength 3 completes in 10 s; strength 1 in 30 s; leaving range at 5 s cancels. |  |
| T-008 | `CITY-EXPLORE-R002.2` | Unit | A seeded fixture for the survey result. | `tests/engine/explore/survey.test.ts::survey_record_and_confidence`: strength 1 values lie within 50% of truth, strength 3 equal the truth; the record has every field. |  |
| T-009 | `CITY-EXPLORE-R002.3` | Unit | A seeded fixture for surveys feed settling. | `tests/engine/explore/survey.test.ts::ranking_and_unsurveyed`: surveyed planets sort by score; an unsurveyed one shows no values. |  |
| T-010 | `CITY-EXPLORE-R003` | Browser | The fixture named by the test. | `e2e/explore.browser.ts::discover_survey_mine_and_haul`: the rollup holds when every child row holds. |  |
| T-011 | `CITY-EXPLORE-R003.1` | Unit | A seeded fixture for route charts. | `tests/engine/explore/charts.test.ts::charted_vs_unknown`: a travelled link is charted and an unvisited neighbour is unknown. |  |
| T-012 | `CITY-EXPLORE-R003.2` | Unit | A seeded fixture for hazard markers. | `tests/engine/explore/charts.test.ts::hazard_zones`: an O star shows a radiation zone, a 3000-density belt shows a field, and an undetected anomaly shows nothing. |  |
| T-013 | `CITY-EXPLORE-R003.3` | Unit | A seeded fixture for resource nodes. | `tests/engine/explore/charts.test.ts::resource_nodes`: a surveyed planet with 3 deposits shows 3 nodes; an empty one is removed. |  |
| T-014 | `CITY-EXPLORE-R004` | Browser | The fixture named by the test. | `e2e/explore.browser.ts::discover_survey_mine_and_haul`: the rollup holds when every child row holds. |  |
| T-015 | `CITY-EXPLORE-R004.1` | Unit | A seeded fixture for anomaly kinds and placement. | `tests/engine/explore/anomalies.test.ts::kinds_and_density`: over 3000 systems the density is 1 in 15 within 20% and each kind appears. |  |
| T-016 | `CITY-EXPLORE-R004.2` | Unit | A seeded fixture for investigation is an explicit machine. | `tests/engine/explore/anomalies.test.ts::machine_and_requirements`: strength 1 refuses `Investigate`; strength 2 at 10 km completes in 60 s. |  |
| T-017 | `CITY-EXPLORE-R004.3` | Unit | A seeded fixture for outcomes. | `tests/engine/explore/anomalies.test.ts::outcome_kinds`: each outcome kind produces its effect; the same seed gives the same outcome. |  |
| T-018 | `CITY-EXPLORE-R005` | Browser | The fixture named by the test. | `e2e/explore.browser.ts::discover_survey_mine_and_haul`: the rollup holds when every child row holds. |  |
| T-019 | `CITY-EXPLORE-R005.1` | Unit | A seeded fixture for asteroid types. | `tests/engine/explore/mining.test.ts::type_by_composition`: a carbon belt gives mostly C-type; a metal belt mostly M-type; the same ID gives the same type. |  |
| T-020 | `CITY-EXPLORE-R005.2` | Unit | A seeded fixture for yield and extraction. | `tests/engine/explore/mining.test.ts::tool_rates_and_depletion`: a laser at richness 0.5 yields 45 kg per minute and stops when remaining is zero. |  |
| T-021 | `CITY-EXPLORE-R005.3` | Unit | A seeded fixture for planetary shafts and tunnels. | `tests/engine/explore/shaft.test.ts::span_collapse_and_trap`: a 5 m span never collapses in 1000 minutes; an 8 m span collapses within the seeded rate. |  |
| T-022 | `CITY-EXPLORE-R005.4` | Unit | A seeded fixture for mining risks. | `tests/engine/explore/miningRisks.test.ts::risk_rates`: over 10000 seeded hours the four rates are within 25% of their values. |  |
| T-023 | `CITY-EXPLORE-R005.5` | Unit | A seeded fixture for mining is an explicit machine. | `tests/engine/explore/mining.test.ts::every_edge_and_illegal_pairs`: the legal edges hold and every other pair raises. |  |
| T-024 | `CITY-EXPLORE-R006` | Browser | The fixture named by the test. | `e2e/explore.browser.ts::discover_survey_mine_and_haul`: the rollup holds when every child row holds. |  |
| T-025 | `CITY-EXPLORE-R006.1` | Unit | A seeded fixture for ore to ingot recipes. | `tests/engine/explore/refining.test.ts::ore_to_ingot_ratios`: each recipe returns its ratio exactly. |  |
| T-026 | `CITY-EXPLORE-R006.2` | Unit | A seeded fixture for refinery throughput. | `tests/engine/explore/refining.test.ts::throughput_and_edges`: 60 kg takes 2 minutes; the legal edges hold and others raise. |  |
| T-027 | `CITY-EXPLORE-R006.3` | Unit | A seeded fixture for ingots to components. | `tests/engine/explore/refining.test.ts::part_recipes`: each recipe gives its output and time. |  |
| T-028 | `CITY-EXPLORE-R007` | Browser | The fixture named by the test. | `e2e/explore.browser.ts::discover_survey_mine_and_haul`: the rollup holds when every child row holds. |  |
| T-029 | `CITY-EXPLORE-R007.1` | Unit | A seeded fixture for haul routes. | `tests/engine/explore/transport.test.ts::trip_time`: a 1.5e8 km route at 15 km/s takes 20,000,000 s round trip plus 120 s. |  |
| T-030 | `CITY-EXPLORE-R007.2` | Unit | A seeded fixture for haul is an explicit machine. | `tests/engine/explore/transport.test.ts::haul_cycle`: the 4 edges hold and others raise; the cycle repeats. |  |
| T-031 | `CITY-EXPLORE-R007.3` | Unit | A seeded fixture for income at market. | `tests/engine/explore/transport.test.ts::income_and_fee`: 100 kg at price 10 and 5% fee pays 950 credits. |  |
| T-032 | `CITY-EXPLORE-R008` | Browser | The fixture named by the test. | `e2e/explore.browser.ts::discover_survey_mine_and_haul`: the rollup holds when every child row holds. |  |
| T-033 | `CITY-EXPLORE-R008.1` | Unit | A seeded fixture for wiring: the step runs discovery, scans, mining and hauls. | `tests/engine/explore/wiring.test.ts::step_runs_explore_loops`: one step advances a detection, a scan, an extraction, a refinery and a haul. |  |
| T-034 | `CITY-EXPLORE-R008.2` | Browser | A seeded fixture for hot-path proof: discover, survey, mine and haul. | `e2e/explore.browser.ts::discover_survey_mine_and_haul`: the planet is surveyed, ore is mined and refined, a haul pays at the market and the frame time stays under 33 ms. |  |

## Negative and boundary cases

- An event not on a discovery, anomaly, mining, refinery or haul edge raises that machine's illegal-transition error.
- Investigating at scan strength 1 is refused.
- A scan that leaves 5,000 km cancels.
- Extraction at zero remaining stops and removes the resource node.
- A span over 6 m underground without support collapses at the stated rate.

## Quality and release proof

`pnpm test -- tests/engine/explore` covers every row and `pnpm run test:e2e -- explore` runs the served proof on a mobile profile.
