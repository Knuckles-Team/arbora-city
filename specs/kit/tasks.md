# CITY-KIT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-KIT-R001 Implement and bind the test for One style file feeds the kit build and the engine.
- [ ] T002 [US1] CITY-KIT-R002 Implement and bind the test for A module grid and named sockets.
- [ ] T003 [US1] CITY-KIT-R003 Implement and bind the test for Bevel width and segments follow the material class.
- [ ] T004 [US1] CITY-KIT-R005 Implement and bind the test for Every family ships LOD1 and LOD2.
- [ ] T005 [US2] CITY-KIT-R008 Implement and bind the test for The kit builds headless with a pinned Blender.
- [ ] T006 [US1] CITY-KIT-R016 Implement and bind the test for The build writes the catalog the engine reads.
- [ ] T007 [US1] CITY-KIT-R004 Implement and bind the test for Triangle budgets per category and level of detail.
- [ ] T008 [US1] CITY-KIT-R006 Implement and bind the test for Ambient occlusion is baked into vertex colours.
- [ ] T009 [US1] CITY-KIT-R007 Implement and bind the test for Every GLB carries its provenance.
- [ ] T010 [US2] CITY-KIT-R009 Implement and bind the test for Generated kit files are never committed.
- [ ] T011 [US2] CITY-KIT-R010 Implement and bind the test for A meshopt pass compresses every GLB.
- [ ] T012 [US2] CITY-KIT-R011 Implement and bind the test for The glTF validator runs on every GLB.
- [ ] T013 [US2] CITY-KIT-R012 Implement and bind the test for Golden renders guard the look.
- [ ] T014 [US3] CITY-KIT-R013 Implement and bind the test for The interactive session is for review only.
- [ ] T015 [US1] CITY-KIT-R014.1 Implement and bind the test for Infrastructure and civic families.
- [ ] T016 [US1] CITY-KIT-R014.2 Implement and bind the test for Wilderness families.
- [ ] T017 [US1] CITY-KIT-R014.3 Implement and bind the test for Commercial and leisure families.
- [ ] T018 [US1] CITY-KIT-R014.4 Implement and bind the test for Industry and office families.
- [ ] T019 [US1] CITY-KIT-R014.5 Implement and bind the test for Skyscraper families.
- [ ] T020 [US1] CITY-KIT-R014.6 Implement and bind the test for Vehicle and boat families.
- [ ] T021 [US1] CITY-KIT-R014.7 Implement and bind the test for Road families.
- [ ] T022 [US1] CITY-KIT-R014.8 Implement and bind the test for Traffic control families.
- [ ] T023 [US1] CITY-KIT-R014.9 Implement and bind the test for Shoreline families.
- [ ] T024 [US1] CITY-KIT-R014 Prove the rollup through its child rows: The family catalogue covers the whole city (rollup).
- [ ] T025 [US3] CITY-KIT-R015 Implement and bind the test for The kit skill routes review through Arbora.
- [ ] T026 [US1] CITY-KIT-R017 Implement and bind the test for Buildings stand on dry ground, seated at the lowest corner on a plinth.
- [ ] T027 [US1] CITY-KIT-R018 Implement and bind the test for Imported source files are pinned by digest and fetched at build, never committed.
- [ ] T028 [US2] CITY-KIT-R019 Implement and bind the test for The scene generators' manifest is tracked, and one runner verifies it.
- [ ] T029 [US2] CITY-KIT-R020 Implement and bind the test for A kit suite never skips where the kit is required, and data cases need no kit.
- [ ] T030 [US2] CITY-KIT-R021 Implement and bind the test for CI builds the kit and runs every kit suite against it.
- [ ] T031 [US2] CITY-KIT-R022.1 Implement and bind the test for Model: the style file holds the LOD and meshlet knobs.
- [ ] T032 [US2] CITY-KIT-R022.2 Implement and bind the test for Behavior: the simplifier makes LOD1 and LOD2 within budget.
- [ ] T033 [US2] CITY-KIT-R022.3 Implement and bind the test for Behavior: large families get meshlet clusters with culling bounds.
- [ ] T034 [US2] CITY-KIT-R022.4 Implement and bind the test for Wiring: the kit build runs export, LOD, meshlets, then compression.
- [ ] T035 [US2] CITY-KIT-R022.5 Implement and bind the test for Refusal: a family that cannot meet its budget fails the build.
- [ ] T036 [US2] CITY-KIT-R022.6 Implement and bind the test for Evidence: the validation report records each LOD error and meshlet count.
- [ ] T037 [US2] CITY-KIT-R022.7 Implement and bind the test for Hot-path proof: the engine draws the LOD chain and reads the meshlets.
- [ ] T038 [US2] CITY-KIT-R023.1 Implement and bind the test for Model: a material catalog lists each graph, its class, size and maps.
- [ ] T039 [US2] CITY-KIT-R023.2 Implement and bind the test for Behavior: the pinned tool bakes each graph to maps in software rendering.
- [ ] T040 [US2] CITY-KIT-R023.3 Implement and bind the test for Behavior: maps are encoded to KTX2 and bound to their families.
- [ ] T041 [US2] CITY-KIT-R023.4 Implement and bind the test for Refusal: a bad tool, a missing map or a wrong size fails the build.
- [ ] T042 [US2] CITY-KIT-R023.5 Implement and bind the test for Evidence: map digests and material-ball renders guard each material.
- [ ] T043 [US2] CITY-KIT-R023.6 Implement and bind the test for Hot-path proof: a textured family renders on both backends.
- [ ] T044 [US2] CITY-KIT-R024.1 Implement and bind the test for Model: an effect catalog lists each effect, its textures and its budget.
- [ ] T045 [US2] CITY-KIT-R024.2 Implement and bind the test for Behavior: the build packs each effect with its textures.
- [ ] T046 [US2] CITY-KIT-R024.3 Implement and bind the test for Refusal: a missing texture or an effect over budget fails.
- [ ] T047 [US2] CITY-KIT-R024.4 Implement and bind the test for Evidence: each effect loads and matches three golden frames.
- [ ] T048 [US2] CITY-KIT-R024.5 Implement and bind the test for Wiring: the kit build packs effects after families and before the catalog.
- [ ] T049 [US2] CITY-KIT-R025 Implement and bind the test for `kit:validate` runs one verifier per authoring recipe.
- [ ] T050 [US2] CITY-KIT-R022 Prove the rollup through its child rows: meshoptimizer builds the LOD chains and meshlets (rollup).
- [ ] T051 [US2] CITY-KIT-R023 Prove the rollup through its child rows: Baked PBR materials come from committed material-tool graphs (rollup).
- [ ] T052 [US2] CITY-KIT-R024 Prove the rollup through its child rows: Visual effects come from committed effect-editor files (rollup).
