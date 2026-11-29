# Contract — Arbora data behind the universe

Provider: arbora ARBORA-OPS-R961
Provider: arbora ARBORA-OPS-R024.5
Provider: arbora ARBORA-FLEET-R088
Provider: arbora ARBORA-FLEET-R090
Provider: arbora ARBORA-OPS-R020.6.7
Provider: arbora ARBORA-OPS-R020.4
Provider: arbora ARBORA-OPS-R960
Consumer: arbora-city CITY-UNIVERSE-R001.2
Consumer: arbora-city CITY-UNIVERSE-R002
Consumer: arbora-city CITY-UNIVERSE-R003
Consumer: arbora-city CITY-UNIVERSE-R004
Provider: arbora ARBORA-DEPLOY-R001
Provider: arbora ARBORA-OPS-R020.6.8
Provider: arbora ARBORA-OPS-R963
Provider: arbora ARBORA-OPS-R964
Provider: arbora ARBORA-OPS-R965
Consumer: arbora-city CITY-UNIVERSE-R002.1
Consumer: arbora-city CITY-UNIVERSE-R002.2
Consumer: arbora-city CITY-UNIVERSE-R002.3
Consumer: arbora-city CITY-UNIVERSE-R002.4
Consumer: arbora-city CITY-UNIVERSE-R003.1
Consumer: arbora-city CITY-UNIVERSE-R003.4
Consumer: arbora-city CITY-UNIVERSE-R003.5
Consumer: arbora-city CITY-UNIVERSE-R004.1
Consumer: arbora-city CITY-UNIVERSE-R004.2
Consumer: arbora-city CITY-UNIVERSE-R004.3
Consumer: arbora-city CITY-UNIVERSE-R004.4
Consumer: arbora-city CITY-UNIVERSE-R002.5
Consumer: arbora-city CITY-UNIVERSE-R003.2
Consumer: arbora-city CITY-UNIVERSE-R003.3
Consumer: arbora-city CITY-UNIVERSE-R003.6

## Wire shape

The universe consumes the shapes of [the source contract](../../source/contracts/arbora-operations.md) through `CitySource.universe()`; it never calls Arbora itself. Added reads:

| Operation | Shape the universe reads | Provider row |
|---|---|---|
| `ops.tenants` | one entry per tenant graph, with its graph IRI | `ARBORA-OPS-R024.5` |
| `inventory.machines.list` | `parts[].kind` (`accelerator` counted), `lifecycle`, `observations.load_1m`, `temperature_c`, `observed_at` | `ARBORA-OPS-R961` |
| `ingest.packs.list` | one pack per declaring connector, `pack_id` the server, state `active` or `error` | `ARBORA-OPS-R020.6.7` |

Added reads are served by `ARBORA-OPS-R963` (machine capacity and site), `ARBORA-OPS-R964` (tenant graphs, commons flag, lifecycle, provisioning, objective state and host machines) and `ARBORA-OPS-R965` (node counts by owning module). Accelerator utilisation, hosted models and merge-train position are not drawn.

## Refusal codes

`SCOPE_REQUIRED` removes only the forms that depend on the refused read. `ILLEGAL_DESCENT` is local to the engine.

## Authoritative types

`src/source/schemas.ts` `UniverseFacts` (planned); the provider models named by each row.

## Test vectors

`tests/fixtures/arbora/ops.tenants.json` (planned) and the recorded machine and pack responses.
