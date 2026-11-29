# Contract — Arbora data behind the voyage forms

Provider: arbora ARBORA-OPS-R960
Provider: arbora ARBORA-OPS-R916.1
Provider: arbora ARBORA-OPS-R021.4.1
Provider: arbora ARBORA-OPS-R021.4.5
Provider: arbora ARBORA-OPS-R033
Provider: arbora ARBORA-A2A-R002
Provider: arbora ARBORA-OPS-R018.2.2
Provider: arbora ARBORA-OPS-R020.4
Provider: arbora ARBORA-OPS-R007.2
Consumer: arbora-city CITY-VOYAGE-R002
Consumer: arbora-city CITY-VOYAGE-R003
Consumer: arbora-city CITY-VOYAGE-R004
Consumer: arbora-city CITY-VOYAGE-R005
Provider: arbora ARBORA-FLEET-R090
Provider: arbora ARBORA-OPS-R019.1
Provider: arbora ARBORA-OPS-R020.6.8
Provider: arbora ARBORA-OPS-R021.4.4
Provider: arbora ARBORA-OPS-R022.2.2
Provider: arbora ARBORA-OPS-R035
Provider: arbora ARBORA-OPS-R042.4
Provider: arbora ARBORA-RELEASE-R003.4.1
Provider: arbora ARBORA-OPS-R964
Provider: arbora ARBORA-OPS-R974
Provider: arbora ARBORA-OPS-R975
Provider: arbora ARBORA-OPS-R976
Consumer: arbora-city CITY-VOYAGE-R001.1
Consumer: arbora-city CITY-VOYAGE-R002.1
Consumer: arbora-city CITY-VOYAGE-R002.2
Consumer: arbora-city CITY-VOYAGE-R002.3
Consumer: arbora-city CITY-VOYAGE-R003.1
Consumer: arbora-city CITY-VOYAGE-R003.2
Consumer: arbora-city CITY-VOYAGE-R004.1
Consumer: arbora-city CITY-VOYAGE-R004.2
Consumer: arbora-city CITY-VOYAGE-R004.3
Consumer: arbora-city CITY-VOYAGE-R005.1
Consumer: arbora-city CITY-VOYAGE-R005.2
Consumer: arbora-city CITY-VOYAGE-R005.3
Consumer: arbora-city CITY-VOYAGE-R006.1
Consumer: arbora-city CITY-VOYAGE-R006.3
Consumer: arbora-city CITY-VOYAGE-R006.4
Consumer: arbora-city CITY-VOYAGE-R002.4

## Wire shape

The forms consume the shapes of [the source contract](../../source/contracts/arbora-operations.md) and [the mapping contract](../../mapping/contracts/arbora-reads.md) through `CitySource`; the voyage never calls Arbora itself. Added reads: `runs.get`, `runs.metrics` and `usage.read` for the budget, `evolution.schedules.list` for schedules, `multiplexer_status` for gate state. Event states read by a form are fixed by the provider machine:

| Kind | States used |
|---|---|
| `admission` | `admitted`, `refused`, `rate_limited` |
| `a2a_handoff` | `sent`, `accepted`, `completed`, `failed`, `rejected` |
| `sandbox` | `started`, `finished` |
| `query` | `ok`, `refused`, `error` |
| `release_gate` | `pending`, `running`, `passed`, `failed`, `waived` |

Added reads are served by `ARBORA-OPS-R964` (tenant provisioning), `ARBORA-OPS-R974` (run budget and usage), `ARBORA-OPS-R975` (peer tenant) and `ARBORA-OPS-R976` (cited sources and coverage of a query event).

## Refusal codes

`PLAN_EXPIRED` and `PLAN_CONSUMED` scrub a planned ship. `SCOPE_REQUIRED` removes the forms that depend on the refused read. `ILLEGAL_VOYAGE_EDGE` is local to the engine.

## Authoritative types

`src/source/schemas.ts` (the run, activity and event schemas); the provider models named by each row.

## Test vectors

`tests/fixtures/arbora/events.list.json` and one recorded response per added read.
