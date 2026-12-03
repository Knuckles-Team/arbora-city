# CITY-PACKAGE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-PACKAGE-R001.1 Implement and bind the test for Package manifest and subpath exports.
- [ ] T002 [US1] CITY-PACKAGE-R001.2 Implement and bind the test for One build produces the engine, the source and the embed.
- [ ] T003 [US1] CITY-PACKAGE-R001.3 Implement and bind the test for The engine and the source hold no network code.
- [ ] T004 [US2] CITY-PACKAGE-R002.1 Implement and bind the test for A history-preserving import of the city paths.
- [ ] T005 [US2] CITY-PACKAGE-R002.2 Implement and bind the test for Moved imports resolve inside the package.
- [ ] T006 [US1] CITY-PACKAGE-R001.4 Implement and bind the test for The engine mounts with one call and returns a handle.
- [ ] T007 [US4] CITY-PACKAGE-R001.5 Implement and bind the test for The embed page boots from an injected host or the demo.
- [ ] T008 [US1] CITY-PACKAGE-R001.6 Implement and bind the test for One CI workflow runs every repository gate.
- [ ] T009 [US1] CITY-PACKAGE-R001 Prove the rollup through its child rows: One npm package with three entry points (rollup).
- [ ] T010 [US2] CITY-PACKAGE-R002.3 Implement and bind the test for The city specs move and keep resolving old trailers.
- [ ] T011 [US2] CITY-PACKAGE-R002.4 Implement and bind the test for Extraction scaffolding leaves no trace.
- [ ] T012 [US2] CITY-PACKAGE-R002 Prove the rollup through its child rows: The city moves out of overstory with its history (rollup).
- [ ] T013 [US3] CITY-PACKAGE-R003.1 Implement and bind the test for The release workflow calls the shared npm lane on a tag.
- [ ] T014 [US3] CITY-PACKAGE-R003.2 Implement and bind the test for The release builds and attaches a reproducible kit artifact.
- [ ] T015 [US3] CITY-PACKAGE-R003.3 Implement and bind the test for Hosts fetch and verify the kit at build time.
- [ ] T016 [US3] CITY-PACKAGE-R003 Prove the rollup through its child rows: A tag publishes the package and the kit (rollup).
- [ ] T017 [US5] CITY-PACKAGE-R004 Prove the rollup through its child rows: A local development path runs the city on the demo source with every scenario and a debug view (rollup).
- [ ] T018 [US5] CITY-PACKAGE-R004.1 Implement and bind the test for `pnpm dev` serves the embed page on loopback with hot reload.
- [ ] T019 [US5] CITY-PACKAGE-R004.2 Implement and bind the test for URL parameters select the seed, scenario, speed, time, quality and source.
- [ ] T020 [US5] CITY-PACKAGE-R004.3 Implement and bind the test for Wiring: the embed page applies the parsed query to the mount.
- [ ] T021 [US5] CITY-PACKAGE-R004.4 Implement and bind the test for The browser suite loads any scenario through one helper.
- [ ] T022 [US5] CITY-PACKAGE-R004.5 Implement and bind the test for Hot-path proof: the dev server serves a scenario and the debug view shows it.
- [ ] T023 CITY-PACKAGE-R005 Vendor every redistributable upstream reference under `third_party/` and bind the test for upstream references are vendored whole.
