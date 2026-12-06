# CITY-EARTH — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [P] [US1] CITY-EARTH-R001.1 The EarthSource interface and the EarthRead union in src/source/earthSource.ts.
- [ ] T002 [P] [US1] CITY-EARTH-R001.2 The zod envelope schemas for the six served kinds.
- [ ] T003 [P] [US2] CITY-EARTH-R001.3 The demo earth source: deterministic, labeled, twenty-class census at zero.
- [ ] T004 [P] [US1] CITY-EARTH-R001 Re-export the contract from src/source/index.ts.
- [ ] T005 [P] [US1] CITY-EARTH-R002 The pure globe math: guardBox, projections, grouping, freshness order, normalization.
- [ ] T006 [US2] CITY-EARTH-R003 globeView: markers, polyline, time order, legend, focused marker.
- [ ] T007 [US2] CITY-EARTH-R004 degrade: refusal passthrough and injected-clock aging.
- [ ] T008 [US3] CITY-EARTH-R005 The ethics proof: legend is the twenty classes, no Person token in the module graph.
- [ ] T009 [P] [US1] CITY-EARTH-R001 Bound tests: tests/source/earthSource.test.ts and tests/engine/earth.test.ts.
