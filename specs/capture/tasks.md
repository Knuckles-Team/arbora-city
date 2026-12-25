# CITY-CAPTURE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US2] CITY-CAPTURE-R002.1 Implement and bind the test for Four reference cameras live in one file.
- [ ] T002 [US2] CITY-CAPTURE-R002.2 Implement and bind the test for The harness captures every camera at noon and midnight.
- [ ] T003 [US2] CITY-CAPTURE-R002.3 Implement and bind the test for A luminance grid summarises each capture.
- [ ] T004 [US2] CITY-CAPTURE-R002.4 Implement and bind the test for Capture is deterministic under one seed.
- [ ] T005 [US2] CITY-CAPTURE-R003.1 Implement and bind the test for Approved goldens are grids in one tracked JSON file.
- [ ] T006 [US2] CITY-CAPTURE-R003.2 Implement and bind the test for The compare fails on a mean or a single-cell difference.
- [ ] T007 [US2] CITY-CAPTURE-R003.3 Implement and bind the test for The report shows both figures for every golden.
- [ ] T008 [US2] CITY-CAPTURE-R003.4 Implement and bind the test for The regenerate flag rewrites the approved file only.
- [ ] T009 [US2] CITY-CAPTURE-R003.6 Implement and bind the test for Hot-path proof: a changed city fails the compare.
- [ ] T010 [US2] CITY-CAPTURE-R004.1 Implement and bind the test for The badge has a fixed look and place.
- [ ] T011 [US2] CITY-CAPTURE-R004.2 Implement and bind the test for Only simulated captures carry the badge.
- [ ] T012 [US2] CITY-CAPTURE-R004.3 Implement and bind the test for Wiring: both capture paths call the badge burner.
- [ ] T013 [US2] CITY-CAPTURE-R004.4 Implement and bind the test for Hot-path proof: the saved PNG shows the badge.
- [ ] T014 [US2] CITY-CAPTURE-R002.5 Implement and bind the test for Wiring: one script runs capture then compare.
- [ ] T015 [US2] CITY-CAPTURE-R003.5 Implement and bind the test for Wiring: CI uploads the capture PNGs as artifacts.
- [ ] T016 [US2] CITY-CAPTURE-R004 Prove the rollup through its child rows: Demo badge burning (rollup).
- [ ] T017 [US2] CITY-CAPTURE-R002.6 Implement and bind the test for Hot-path proof: CI captures and compares all eight views.
- [ ] T018 [US2] CITY-CAPTURE-R003 Prove the rollup through its child rows: Golden compare (rollup).
- [ ] T019 [US2] CITY-CAPTURE-R002 Prove the rollup through its child rows: Golden capture (rollup).
- [ ] T020 [US1] CITY-CAPTURE-R005 The waterfront at midnight settles with the built kit in software.
  - Files: the water and night passes; test `e2e/capture/golden.browser.ts`.
  - Outcome: The capture is written within the existing settle limit.
  - Refusal triggers: n/a: the row states no refusal.
  - Accept: `e2e/capture/golden.browser.ts::waterfront_midnight_settles_with_the_kit` passes.
