# CITY-EARTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-EARTH-001 | `CITY-EARTH-R001.1` | L1 | An arbora-kind stub and the demo source against `EarthSource`. | Both satisfy the interface; a refused read carries code and reason unchanged. | `tests/source/earthSource.test.ts::arbora_and_demo_envelopes_satisfy_one_contract` |
| T-EARTH-002 | `CITY-EARTH-R001.2` | L1 | The six served envelope fixtures from `ARBORA-WORLD-R002`..`R008`, plus version 2, a missing echo key and a numeric `estimateKind`. | Every served shape parses; each malformed input refuses with a named path. | `tests/source/earthSource.test.ts::the_schemas_accept_the_served_shapes_and_refuse_drift` |
| T-EARTH-003 | `CITY-EARTH-R001.3` | L1 | Two `createDemoEarthSource()` calls. | Byte-equal envelopes; every item labeled `demo-synthetic`; census of twenty classes. | `tests/source/earthSource.test.ts::the_demo_source_is_deterministic_and_labeled` |
| T-EARTH-004 | `CITY-EARTH-R002` | L1 | A valid box, an inverted box, hand-computed projections, mixed timed/untimed items. | The antimeridian refusal names its limitation; projections match; freshness order and untimed-last hold; coordinate-less items drop. | `tests/engine/earth.test.ts::the_globe_math_guards_projects_and_orders` |
| T-EARTH-005 | `CITY-EARTH-R003` | L1 | One served envelope per kind, plus an empty envelope. | Each kind yields its render data; empty yields empty; legend counts match the census. | `tests/engine/earth.test.ts::every_envelope_renders_as_globe_data` |
| T-EARTH-006 | `CITY-EARTH-R004` | L1 | A refused read and a served read with an injected `now`. | The refusal text reaches the render data unchanged; aging comes only from the injected clock. | `tests/engine/earth.test.ts::a_refusal_renders_its_reason_and_stale_ages` |
| T-EARTH-007 | `CITY-EARTH-R005` | L1 | A served rollup envelope and the module sources. | The legend names twenty classes, none a person class; no `Person` token in the earth module graph. | `tests/engine/earth.test.ts::the_globe_holds_no_person_concept` |
