# CITY-ECOLOGY — Research

## Grounding

- The island plants and their sway: `CITY-WORLD-R052`; the birds and fish of the waterfront: `CITY-WORLD-R054`.
- The biome map, the catalog and the species seed: `CITY-PLANET-R011.1` to `CITY-PLANET-R011.3`.
- The prop fire in play: `src/game/hazards/fire/fire.ts` and `CITY-COMBAT-R026.1` to `CITY-COMBAT-R026.7`.
- The tick that game systems join: `step` in `src/engine/runtime/step.ts:223` and `CITY-ARCH-R014`.
- The edit log that holds plant changes: `CITY-PLANET-R019.5`.

## Assumptions

- A-1: Densities, spacing factors and stage ages are design values for a temperate reference forest. Status: decided D-1. Decision: the biome catalog scales them and the reference scenes judge the look.
- A-2: The treeline lies at a mean of 6.4 C over the growing season. Status: decided D-2. Decision: it is a design value that one biome table holds, and the test checks the height that follows from it. The cited treeline papers support the use of a season mean and were not read for the number.
- A-3: The published surface fire model fits a game cell of 8 m. Status: decided D-3. Decision: its rates are inputs of the cell automaton, and crown fire and embers are design rules.
- A-4: One million visible plants fit in 3 ms on the reference GPU class. Status: decided D-4. Decision: the bench judges it, and the governor thins far plants before a frame is late.

## Gap sweep

- crud: `CITY-ECOLOGY-R005.1`, `CITY-ECOLOGY-R005.2` and `CITY-ECOLOGY-R005.3` (fell, plant and store).
- consumers: `CITY-ECOLOGY-R001.7` (view, physics, fire and animals read one list).
- config: `CITY-ECOLOGY-R002.5` (the species catalog is data with a schema).
- docs: n/a: the quickstart of this directory names the commands.
- observability: `CITY-ECOLOGY-R008` (fire cells, bodies, entries and step time).
- security-privacy: `CITY-ECOLOGY-R005.1` (admission judges a felling); entries hold an opaque actor id only.
- performance: `CITY-ECOLOGY-R003.4` and `CITY-ECOLOGY-R008` (caps and shares).
- deploy: n/a: the code ships inside the one package.
- non-goals: n/a: breeding of single animals, plant disease and food chains below fish are not part of this spec.

## Contradictions

- same-repo: C-1: `CITY-WORLD-R052` and `CITY-WORLD-R054` own island trees and shore birds. Decided D-5.
- same-repo: C-2: `CITY-COMBAT-R026.2` spreads fire between props by a fixed chance. Decided D-6.
- cross-repo-index: none found; no row of another repository owns plants or animals.
- constitution: none found.
- ecosystem-boundaries: none found; the city engine is in this repository.

## Decisions

- D-1: Placement is a pure function with priorities by hash. Each cell can generate alone and in any order.
- D-2: Succession and treeline follow warmth and age and no hand-drawn map.
- D-3: Wildfire is a cell automaton with published spread rates. A fluid model of flames would cost more than the frame allows.
- D-4: Detail has four forms and one dither fade. Far crowns join the ground splats, so a forest costs no instances beyond the impostor range.
- D-5: The island keeps its rows. On a planet those plants and birds come from this spec, and both share species and motion.
- D-6: Prop fire keeps its rules between props. Land fire has its own rules between cells. They hand heat to each other within 3 m.
- D-7: Plant changes are entries of the planet log. A second store would need its own order, undo and rights.

## Alternatives

- Dart throwing with a global order. Rejected: a cell would depend on the order of its neighbours.
- Stored forests. Rejected: a planet has more than 10^12 trees.
- Alpha blending of two forms. Rejected: it needs an order and draws both forms in full.
- Animals as bodies everywhere. Rejected: numbers for each cell give the same counts at a small part of the cost.

## External sources

Each source was looked up on 2026-12-21 by its registry record. The text of the surface fire model was read, and its slope equation is in the row. The others support the choice of a technique, and the numbers beside them are design values.

| Subject | Source | Used for |
|---|---|---|
| Plant ecosystems by competition | [doi 10.1145/280814.280898](https://doi.org/10.1145/280814.280898) | `CITY-ECOLOGY-R001.2` |
| Ecosystems with erosion | [doi 10.1145/3072959.3073667](https://doi.org/10.1145/3072959.3073667) | `CITY-ECOLOGY-R001.1` |
| Forests with light and climate feedback | [doi 10.1145/3306346.3323039](https://doi.org/10.1145/3306346.3323039) | `CITY-ECOLOGY-R001.3`, `CITY-ECOLOGY-R001.4` |
| Poisson-disk sampling | [doi 10.1145/1278780.1278807](https://doi.org/10.1145/1278780.1278807) | `CITY-ECOLOGY-R001.2` |
| Treeline temperatures, field study | [doi 10.1111/j.1365-2699.2003.01043.x](https://doi.org/10.1111/j.1365-2699.2003.01043.x) | `CITY-ECOLOGY-R001.4` |
| Treeline position from climate | [doi 10.1007/s00035-014-0124-0](https://doi.org/10.1007/s00035-014-0124-0) | `CITY-ECOLOGY-R001.4` |
| Self-organizing tree models | [doi 10.1145/1576246.1531364](https://doi.org/10.1145/1576246.1531364) | `CITY-ECOLOGY-R001.5`, `CITY-ECOLOGY-R002.1` |
| Tree creation by parameters, wind bending | [doi 10.1145/218380.218427](https://doi.org/10.1145/218380.218427) | `CITY-ECOLOGY-R002.1`, `CITY-ECOLOGY-R004.1` |
| Billboard clouds for trees | [doi 10.1111/j.1467-8659.2005.00876.x](https://doi.org/10.1111/j.1467-8659.2005.00876.x) | `CITY-ECOLOGY-R003.1` |
| Surface fire spread model and fuel tables | [doi 10.2737/INT-RP-115](https://doi.org/10.2737/INT-RP-115) | `CITY-ECOLOGY-R006.3` |
| Burning wood in plants | [doi 10.1145/3130800.3130814](https://doi.org/10.1145/3130800.3130814) | `CITY-ECOLOGY-R006.4` |
| Flocks, herds and schools | [doi 10.1145/37401.37406](https://doi.org/10.1145/37401.37406) | `CITY-ECOLOGY-R007.2` |

The flame height rule `0.0775 x I^0.46` is the usual metric form of a published fireline relation. Its first source was not read for this work, so the test fixes the formula as a design rule.

## Review

- Author: city spec author.
- Reviewer: independent review lane (spec-red-team), review before merge.
- R-1: Author self-check: fire of props and fire of the land had no hand-over. Closed by: CITY-ECOLOGY-R006.2.
- R-2: Author self-check: a removed species pack had no rule. Closed by: CITY-ECOLOGY-R009.
