# CITY-TRAFFIC — Research

## Grounding

- The current road-class set the row replaces: `src/engine/core/roadClass.ts:8`.
- The network builder the classes ride: `src/engine/core/network.ts:149`.
- The tile build and its refusal: `src/engine/core/navmesh.ts:51`.
- The hierarchical route query: `src/engine/core/hierRoute.ts:443`.
- The crowd step: `src/engine/core/crowd.ts:179`.
- The schedule machine: `src/engine/core/citizenSchedule.ts:45`.
- The schedule refusal code: `src/engine/core/citizenSchedule.ts:27`.
- The trip planner: `src/engine/core/transit.ts:109`.
- The frozen navigation config: `src/engine/nav/types.ts:174`.
- The planet navigation rows: `CITY-TRAFFIC-R011.1` to `CITY-TRAFFIC-R011.4`.
- The game traffic generator: `src/game/city/city/traffic/generate.ts:35`.
- The congestion reroute: `src/game/city/city/traffic/reroute.ts:10`.

## Assumptions

- A-1: The road, junction and flow rows are planned; the nav, schedule, transit and game rows are landed. Status: resolved-by-fact `src/engine/core/navmesh.ts:51`. Decision: the planned rows keep their specified behaviour and their clauses describe it until the owning change lands.
- A-2: The schedule refusal is the error class `IllegalScheduleTransition`, whose code field is camelCase. Status: resolved-by-fact `src/engine/core/citizenSchedule.ts:27`. Decision: the Refuses clause names it in the standard's upper-snake form.

## Gap sweep

- crud: n/a: the family reads the city and stores tiles only in the nav world.
- consumers: `CITY-TRAFFIC-R008.5` (the wiring steps the consumers each tick).
- config: `CITY-TRAFFIC-R008.7` (one frozen config holds every Recast and Detour knob).
- docs: n/a: the row text and the contracts name the numbers.
- observability: `CITY-TRAFFIC-R008.8` (the performance HUD counts failed tiles).
- security-privacy: n/a: the family holds no private data and ships no secrets.
- performance: `CITY-TRAFFIC-R008.3` (the crowd caps agents by tier).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: served operations belong to arbora and the family reads only the city.

## Contradictions

- same-repo: none found; the planned rows state their current file state and agree with the rollup `CITY-TRAFFIC-R008`.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the thin-adapter rule over Recast and Detour holds as the rollup states.
- ecosystem-boundaries: none found; the family owns the engine and the game rules only.

## Decisions

- D-1: The nav family keeps thin adapters over Recast and Detour behind the public functions.
- D-2: The planned rows keep their specified clauses until the owning change lands.
- D-3: The schedule refusal clause names the error class in the standard's upper-snake form.
- D-4: Planet tiles have height layers by the input of the tile builder. A second navigation library for caves would split the crowd.

## Alternatives

- A watershed partition for the tile builder. Rejected: it took half of a 256 m build and the monotone polygons hold the checks.
- A single flat routing graph. Rejected: the top level keeps chunk portals and transit stops cheap to search.
- Per-agent avoidance outside the crowd. Rejected: Detour owns one crowd per nav world and the caps bound its cost.
- A staleness flag on tiles instead of a recipe version. Rejected: the recipe version rebuilds every cached tile on a config change.
- Paths on the voxel cells of the field. Rejected: the crowd and the route search already use polygon tiles.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The road, junction and flow rows are planned; their files and tests have not landed. Closed by: decided D-2.
- R-2: The schedule refusal code is camelCase in code and upper-snake in the clause. Closed by: decided D-3.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 19 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-3: Independent review marked 1 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-TRAFFIC-R008. Closed by: CITY-TRAFFIC-R008
