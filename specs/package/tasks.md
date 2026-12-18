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
- [ ] T024 [US3] CITY-PACKAGE-R006.1 Implement and bind the test for The server image builds on a tag and declares its memory limit.
- [ ] T025 [US3] CITY-PACKAGE-R006.2 Implement and bind the test for A self-host bundle starts, stops, updates and backs up the server.
- [ ] T026 [US3] CITY-PACKAGE-R006.3 Implement and bind the test for Versions are exchanged at join and updates are new image tags.
- [ ] T027 [US3] CITY-PACKAGE-R006.4 Implement and bind the test for The server logs structured lines at a settable level and reports health.
- [ ] T028 [US3] CITY-PACKAGE-R006.5 Implement and bind the test for Wiring: the release builds the server and the server serves both endpoints.
- [ ] T029 [US3] CITY-PACKAGE-R006.6 Implement and bind the test for Hot-path proof: the released image starts and reports health.
- [ ] T030 [US3] CITY-PACKAGE-R006 Prove the rollup through its child rows: The session server ships as one container image and one self-host bundle (rollup).
- [ ] T031 [US6] CITY-PACKAGE-R007.1 Implement and bind the test for A mod manifest is validated for format, safety and version.
- [ ] T032 [US6] CITY-PACKAGE-R007.2 Implement and bind the test for Mods are discovered, ordered by dependency and tracked by status.
- [ ] T033 [US6] CITY-PACKAGE-R007.3 Implement and bind the test for The mod interface is data tables, read access and events.
- [ ] T034 [US6] CITY-PACKAGE-R007.4 Implement and bind the test for Wiring: the mount loads mods before the first frame.
- [ ] T035 [US6] CITY-PACKAGE-R007.5 Implement and bind the test for Hot-path proof: two mods load in order and a bad one is refused.
- [ ] T036 [US6] CITY-PACKAGE-R007 Prove the rollup through its child rows: Mods are data packs that the engine validates and loads in order (rollup).
- [ ] T037 [US1] CITY-PACKAGE-R008 Implement and bind the test for A row picker lists the rows ready to build, in milestone order, and the row graph stays closed.
- [ ] T038 [US7] CITY-PACKAGE-R009 Prove the rollup through its child rows: One command launches the game against a local micro Arbora or the live Arbora (rollup).
- [ ] T039 [US7] CITY-PACKAGE-R009.1 Implement and bind the test for The dev host forwards allowlisted operations and never exposes a credential.
- [ ] T040 [US7] CITY-PACKAGE-R009.2 Implement and bind the test for `pnpm dev:sandbox` starts the micro Arbora, the dev host and the page, and stops all three.
- [ ] T041 [US7] CITY-PACKAGE-R009.3 Implement and bind the test for `pnpm dev:live` signs in with PKCE and keeps the token on the developer's machine.
- [ ] T042 [US7] CITY-PACKAGE-R009.4 Implement and bind the test for Agents drive a running game through one play command.
- [ ] T043 [US7] CITY-PACKAGE-R009.5 Implement and bind the test for The dev page offers the play verbs as browser model-context tools.
- [ ] T044 [US7] CITY-PACKAGE-R010 Implement and bind the test for Repository skills teach each part of the game, and a test keeps them gradeable.
- [ ] T045 [US1] CITY-PACKAGE-R011 Implement and bind the test for The handle snapshot carries the read context a host tool needs.
- [ ] T046 [US1] CITY-PACKAGE-R012 Implement and bind the test for The handle answers queries that return values.
- [ ] T047 [US1] CITY-PACKAGE-R013 Implement and bind the test for One registry names every upstream project with its tier, licence, pin and notice.
- [x] T048 [US4] CITY-PACKAGE-R001.7 Implement and bind the test for The embed page fills any window.
- [ ] T049 [US1] CITY-PACKAGE-R014.1 Implement and bind the test for Every browser run renders in software from one flag set.
- [ ] T050 [US1] CITY-PACKAGE-R014.2 Implement and bind the test for Every browser suite runs in one pinned context and a failed test is never retried.
- [ ] T051 [US1] CITY-PACKAGE-R014.3 Implement and bind the test for `pnpm run doctor` checks the tools a suite needs and prints the host.
- [ ] T052 [US1] CITY-PACKAGE-R014.4 Implement and bind the test for The frame measure starts from one fixed camera and records its host.
- [ ] T053 [US1] CITY-PACKAGE-R014.5 Implement and bind the test for One guide and one brief template keep a lane on the rails.
- [ ] T054 [US1] CITY-PACKAGE-R014.6 Implement and bind the test for One command refreshes the approved golden grids after an intended visual change.
