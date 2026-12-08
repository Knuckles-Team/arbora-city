# Contract — the served world envelopes

Provider: arbora ARBORA-WORLD-R001, ARBORA-WORLD-R002, ARBORA-WORLD-R003, ARBORA-WORLD-R004, ARBORA-WORLD-R005, ARBORA-WORLD-R006, ARBORA-WORLD-R007, ARBORA-WORLD-R008
Consumer: arbora-city CITY-EARTH-R001, CITY-EARTH-R002, CITY-EARTH-R003, CITY-EARTH-R004, CITY-EARTH-R005

## Wire shape

Six served operations answer one envelope each, every one echoing `version: 1` and its own key: `world.bbox` `{ bbox: { west, south, east, north }, labels, items, total, truncated }`; `world.nearby` `{ center: { latitude, longitude }, radius_km, items, total, truncated }`; `world.track` `{ asset, fixes, count, first_seen, last_seen }`; `world.timeline` `{ window, items, total, truncated }`; `world.layers.rollup` `{ layers: [{ class, count, estimate_kinds, latest_observed_at? }], classes_total, generated_at }`; `world.entity.resolve` `{ entity, found, node: { id, class, properties, provenance: { tenant, node, source } } }`. Items carry `id`, `class`, `estimateKind` (always a string), `geoLatitude?`, `geoLongitude?`, `observedAt?` (ISO string or absent), `name?`, `source?`, `distance_km?`, `fixSequence?`.

## Refusal codes

- `NOT_FOUND`: an unknown entity refuses with `reason: 'unknown entity'`; the globe shows the reason, never a placeholder.
- `INVALID_ARGUMENT`: a box whose west exceeds its east refuses with the antimeridian limitation named. A refusal carries the served reason unchanged; this package never rewrites one.

## Authoritative types

The envelope shapes of `arbora/api/ops/world.py`; mirrored field for field by `earthEnvelopeSchema` and its six members in `src/source/earthSource.ts`, validated at the seam.

## Test vectors

`tests/source/earthSource.test.ts::the_schemas_accept_the_served_shapes_and_refuse_drift`; `tests/engine/earth.test.ts::every_envelope_renders_as_globe_data`.
