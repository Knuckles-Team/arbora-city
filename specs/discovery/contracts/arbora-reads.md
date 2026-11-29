# Contract — Arbora data behind discovery

Provider: arbora ARBORA-OPS-R020.6.2
Provider: arbora ARBORA-OPS-R020.6.7
Provider: arbora ARBORA-OPS-R020.6.8
Provider: arbora ARBORA-OPS-R020.4
Provider: arbora ARBORA-OPS-R042.4
Provider: arbora ARBORA-FLEET-R082.1
Provider: arbora ARBORA-OPS-R960
Consumer: arbora-city CITY-DISCOVERY-R002.1
Consumer: arbora-city CITY-DISCOVERY-R003.1
Consumer: arbora-city CITY-DISCOVERY-R004.1
Consumer: arbora-city CITY-DISCOVERY-R004.3
Provider: arbora ARBORA-FLEET-R013
Provider: arbora ARBORA-FLEET-R031
Provider: arbora ARBORA-HOST-R005.2.3.2
Provider: arbora ARBORA-OPS-R020.3.1.2
Provider: arbora ARBORA-OPS-R954
Provider: medulla MEDULLA-INGEST-WORKER-R003.10
Provider: medulla MEDULLA-INGEST-WORKER-R003.11
Provider: medulla MEDULLA-TYPED-PACKS-R710
Provider: medulla MEDULLA-TYPED-PACKS-R806
Provider: arbora ARBORA-OPS-R970
Provider: arbora ARBORA-OPS-R971
Provider: arbora ARBORA-OPS-R972
Provider: arbora ARBORA-OPS-R973
Consumer: arbora-city CITY-DISCOVERY-R001.1
Consumer: arbora-city CITY-DISCOVERY-R001.2
Consumer: arbora-city CITY-DISCOVERY-R002.2
Consumer: arbora-city CITY-DISCOVERY-R002.4
Consumer: arbora-city CITY-DISCOVERY-R003.3
Consumer: arbora-city CITY-DISCOVERY-R003.4
Consumer: arbora-city CITY-DISCOVERY-R004.2
Consumer: arbora-city CITY-DISCOVERY-R004.4
Consumer: arbora-city CITY-DISCOVERY-R004.5
Consumer: arbora-city CITY-DISCOVERY-R001.3
Consumer: arbora-city CITY-DISCOVERY-R003.2
Consumer: arbora-city CITY-DISCOVERY-R002.3

## Wire shape

The forms consume the shapes listed in [the source contract](../../source/contracts/arbora-operations.md) through `CitySource`. The reads this spec adds to `src/source/operations.json` are `graph.schema.read`, `graph.stats.read`, `graph.nodes.list`, `graph.impact.read`, `ingest.sources.status`, `ingest.jobs.status` and `ingest.drift.get`. The state values a form reads: pack status `active` or `error`; `query` event states `ok`, `refused`, `error`; connector desired status `disabled`, `enabled`, `quarantined`; document quarantine reasons `DOCUMENT_NORMALIZATION_FAILED`, `ATOM_PROVENANCE_MISSING`, `MAPPING_REVISION_MISMATCH`.

## Refusal codes

A refused read keeps the last valid snapshot and names the code. `CONTENT_QUARANTINED` and `UNSCREENED_MEMORY_WRITE` are shown verbatim. An unknown job state, drift class or code adds one feed line and the label `unmapped` or `unranked`.

## Authoritative types

`src/source/schemas.ts` (the owning change adds `ingestSourceSchema`, `ingestJobSchema` and `driftRecordSchema`).

## Test vectors

`tests/fixtures/arbora/ingest.sources.list.json`, `ingest.jobs.list.json` and `ingest.drift.list.json` (planned).

## Quality and release proof

`pnpm test -- tests/engine/discovery` runs every row.
