# Contract — Arbora data behind the city forms

Provider: arbora ARBORA-FLEET-R088
Provider: arbora ARBORA-FLEET-R090
Provider: arbora ARBORA-OPS-R916.1
Provider: arbora ARBORA-OPS-R960
Provider: arbora ARBORA-OPS-R961
Consumer: arbora-city CITY-MAPPING-R001.2
Consumer: arbora-city CITY-MAPPING-R001.3
Consumer: arbora-city CITY-MAPPING-R002

## Wire shape

The forms consume the shapes listed in [the source contract](../../source/contracts/arbora-operations.md) through `CitySource`; the mapping never calls Arbora itself. Each event `state` value a form reads is fixed by the provider machine:

| Kind | States |
|---|---|
| `admission` | `admitted`, `refused`, `rate_limited` |
| `release_gate` | `pending`, `running`, `passed`, `failed`, `waived` |
| `ci_gate` | `running`, `success`, `failure` |
| `alert` | `firing`, `resolved` |
| `security_audit` | `allow`, `warn`, `deny` |
| `remediation` | `proposed`, `approved`, `applied`, `rejected`, `failed` |
| `evolution_proposal` | `draft`, `evaluated`, `published`, `champion`, `retired` (the engine revision stages; `attrs.decision` is `approve` or `veto` after a review) |
| `a2a_handoff` | `sent`, `accepted`, `completed`, `failed`, `rejected` |
| `sandbox` | `started`, `finished` |
| `query` | `ok`, `refused`, `error` |
| `decision` | `committed`, `abstained` |

## Refusal codes

An unknown kind or state adds one feed line and no effect. Read refusals follow the source contract.

## Authoritative types

`src/source/schemas.ts` `ObserverEvent`; the provider event models named by `ARBORA-OPS-R960`.

## Test vectors

`tests/fixtures/arbora/events.list.json` holds one event per kind and state.
