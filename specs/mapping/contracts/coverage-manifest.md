# Contract — the coverage manifest

Provider: arbora-city CITY-MAPPING-R004.1
Consumer: arbora ARBORA-FLEET-R085.2
Consumer: scion-sdk SCION-CONNECTOR-CONTROL-R932
Consumer: arbora-city CITY-MAPPING-R004.2

## Wire shape

`dist/mapping/coverage.json` (package export `./mapping/coverage.json`):

`{ version: 1, catalogVersion, roles, capabilities, streamKinds }`

- `roles`: one `{ key, capabilityAnchors: [iri], classAnchors: [iri] }` per role, sorted by `key`.
- `capabilities`: one `{ key, ops: [op], streams: [kind] }` per capability, sorted by `key`.
- `streamKinds`: the sorted union of every `driver.streams` value of the catalog.

The manifest holds IRIs and keys only and names no connector. Equal catalogs give byte-equal JSON. A consumer that serves a fixture fleet must cover every role key, every capability key and every stream kind; a missing entry is a coverage failure of the consumer, not of the city.

## Refusal codes

- `COVERAGE_GAP`: a fleet profile set leaves a role, capability or stream kind of the manifest unserved; the check names each missing key.
- `COVERAGE_VERSION`: the consumer reads a `version` it does not know.

## Authoritative types

`buildCoverage` in `src/engine/mapping/coverage.ts` of this repository.

## Test vectors

`tests/engine/mapping/coverage.test.ts` holds the determinism and content vectors.
