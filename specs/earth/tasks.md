# CITY-EARTH — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-EARTH-R001.1 The WorldReads methods on CitySource, the Arbora world reads through the transport, the six ids in operations.json and the demo refusals (waits on arbora #1239).
- [ ] T002 [P] [US1] CITY-EARTH-R001.2 The zod envelope schemas for the six served kinds.
- [ ] T004 [P] [US1] CITY-EARTH-R001 Re-export the contract from src/source/index.ts.
- [ ] T005 [P] [US1] CITY-EARTH-R002 The pure globe math: guardBox, projections, grouping, freshness order, normalization.
- [ ] T006 [US2] CITY-EARTH-R003 globeView: markers, polyline, time order, legend, focused marker.
- [ ] T007 [US2] CITY-EARTH-R004 degrade: refusal passthrough and injected-clock aging.
- [ ] T008 [US3] CITY-EARTH-R005 The ethics proof: legend is the twenty classes, no Person token in the module graph.
- [ ] T009 [P] [US1] CITY-EARTH-R001 Bound tests: tests/source/earthSource.test.ts and tests/engine/earth.test.ts.
- [ ] T010 [US4] CITY-EARTH-R006 The tileset layer: injected source, attribution row, honest degradation, no vendor branch.
- [ ] T011 [US4] CITY-EARTH-R007 The geodetic bridge: WGS84 round trip within 1 mm, hand-computed constants, pure math.
