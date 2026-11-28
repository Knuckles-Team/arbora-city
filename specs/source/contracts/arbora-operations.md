# Contract — Arbora operations read and written by the city source

Provider: arbora ARBORA-FLEET-R084
Provider: arbora ARBORA-FLEET-R087
Provider: arbora ARBORA-FLEET-R088
Provider: arbora ARBORA-FLEET-R090
Provider: arbora ARBORA-OPS-R915.1
Provider: arbora ARBORA-OPS-R916.1
Provider: arbora ARBORA-OPS-R960
Provider: arbora ARBORA-OPS-R961
Consumer: arbora-city CITY-SOURCE-R001.3
Consumer: arbora-city CITY-SOURCE-R002
Consumer: arbora-city CITY-SOURCE-R004
Consumer: arbora-city CITY-SOURCE-R007

## Wire shape

The source calls `transport.invoke(op, params)`; the host forwards it to Arbora `invoke`. The operation list is `src/source/operations.json`. The new and changed shapes are:

- `fleet.city.classes` `{}` -> `{ connectors: [{ server, classes: [iri], closure: [iri], capabilities: [iri], tool_count }] }` (`ARBORA-FLEET-R090`).
- `events.list` `{ kinds?: [kind], after_seq?: int, limit?: 1..500 = 200 }` -> `{ events: [{ seq, kind, at, subject?, state?, refusal?, attrs }], next_after_seq }` (`ARBORA-OPS-R960`). Kinds: `admission`, `release_gate`, `ci_gate`, `alert`, `security_audit`, `remediation`, `evolution_proposal`, `a2a_handoff`, `sandbox`, `query`, `decision`.
- `fleet.city.activity` entries gain `tool`, `server`, `outcome` (`ok` | `refused` | `error`), `duration_ms` and `sandboxed` (`ARBORA-OPS-R916.1`).
- `inventory.machines.list` `{ limit?: 1..500 = 200, after?: string }` -> `{ machines: [{ id, name, lifecycle, parts: [{ kind, model? }], observations: { disk_used_fraction?, fan_rpm?: [number], temperature_c?, load_1m?, observed_at } }], next? }` (`ARBORA-OPS-R961`).
- `fleet.city.presence` `{}` -> `{ revision, interval_s, people: [{ id, x, y, heading, at }] }`; `fleet.city.presence.heartbeat` `{ expected_revision, x, y, heading }` (`ARBORA-OPS-R915.1`).
- `fleet.city.layout` returns `{ version, districts, buildings, stale_overrides }` (`ARBORA-FLEET-R084`); `fleet.city.edit_layer.get` and `.put` read and write the tenant's road and zone edits with `base_version` (`ARBORA-FLEET-R087`).
- `fleet.city.rules` returns the tenant `registry` merged by `CITY-MAPPING-R001.2` (`ARBORA-FLEET-R088`).

Writes return a plan first: `{ plan_ref, summary, expires_at }`; the confirm call resends the params with `plan_ref` and `execute: true`.

## Refusal codes

- `SCOPE_REQUIRED`, `HUMAN_UNDELEGATED`: the caller lacks the scope; the source degrades.
- `CURSOR_EXPIRED`: the cursor fell out of retention; the source resets and logs `stream.gap`.
- `REVISION_CONFLICT`: the heartbeat revision is stale; the source rereads and retries once.
- `RATE_LIMITED`: the source drops the heartbeat.
- `PLAN_EXPIRED`, `PLAN_CONSUMED`: the confirm is refused; the host shows the code.

## Authoritative types

The zod schemas in `src/source/schemas.ts` of this repository; the Arbora parameter and result models named by each provider row.

## Test vectors

`tests/fixtures/arbora/*.json` holds one recorded response per operation. `tests/source/arbora.test.ts` parses each one. The provider rows test the same shapes in their own suites.
