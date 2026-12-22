# Contract — Arbora operations read and written by the city source

Provider: arbora ARBORA-FLEET-R084
Provider: arbora ARBORA-FLEET-R087
Provider: arbora ARBORA-FLEET-R088
Provider: arbora ARBORA-FLEET-R090
Provider: arbora ARBORA-OPS-R915.1
Provider: arbora ARBORA-OPS-R916.1
Provider: arbora ARBORA-OPS-R960
Provider: arbora ARBORA-OPS-R961
Provider: arbora ARBORA-OPS-R915.2
Provider: arbora ARBORA-OPS-R007.3
Provider: arbora ARBORA-FLEET-R015
Provider: arbora ARBORA-OPS-R918.1
Provider: arbora ARBORA-OPS-R918.3
Provider: arbora ARBORA-IDENTITY-R019.7
Provider: arbora ARBORA-OPS-R022.2.3
Provider: arbora ARBORA-OPS-R962
Provider: arbora ARBORA-FLEET-R161
Provider: arbora ARBORA-OPS-R021.4.10
Consumer: arbora-city CITY-SOURCE-R001.3
Consumer: arbora-city CITY-SOURCE-R002
Consumer: arbora-city CITY-SOURCE-R004
Consumer: arbora-city CITY-SOURCE-R007
Consumer: arbora-city CITY-SOURCE-R007.1
Consumer: arbora-city CITY-SOURCE-R010

## Wire shape

The source calls `transport.invoke(op, params)`; the host forwards it to Arbora `invoke`. The operation list is `src/source/operations.json`. The new and changed shapes are:

- `fleet.city.classes` `{}` -> `{ connectors: [{ server, classes: [iri], closure: [iri], capabilities: [iri], tool_count }] }` (`ARBORA-FLEET-R090`).
- `fleet.city.projects` `{}` -> `{ projects: [{ project_id, title, role }], catalog_digest }` (`ARBORA-FLEET-R161`).
- `runs.outputs`: the shape is in [the agents contract](../../agents/contracts/arbora-reads.md) (`ARBORA-OPS-R021.4.10`).
- `events.list` `{ kinds?: [kind], after_seq?: int, limit?: 1..500 = 200 }` -> `{ events: [{ seq, kind, at, subject?, state?, refusal?, attrs }], next_after_seq }` (`ARBORA-OPS-R960`). Kinds: `admission`, `release_gate`, `ci_gate`, `alert`, `security_audit`, `remediation`, `evolution_proposal`, `a2a_handoff`, `sandbox`, `query`, `decision`.
- `fleet.city.activity` entries gain `tool`, `server`, `outcome` (`ok` | `refused` | `error`), `duration_ms` and `sandboxed` (`ARBORA-OPS-R916.1`).
- `inventory.machines.list` `{ limit?: 1..500 = 200, after?: string }` -> `{ machines: [{ id, name, lifecycle, parts: [{ kind, model? }], observations: { disk_used_fraction?, fan_rpm?: [number], temperature_c?, load_1m?, observed_at } }], next? }` (`ARBORA-OPS-R961`).
- `fleet.city.presence` `{}` -> `{ revision, interval_s, fresh, entities: [{ id, kind, x, y, heading, activity_state, target_ref, observed_at, expires_at?, self }] }`; `fleet.city.presence.heartbeat` `{ expected_revision, x, y, heading, activity_state, target_ref }` (`ARBORA-OPS-R915.1`, `ARBORA-OPS-R915.2`). `activity_state` is one of `walking`, `driving`, `flying`, `sailing` and `inside`.
- From the Arbora release that contains `ARBORA-OPS-R007.3`, any write accepts the request control `require_plan: true`: the reply is a preview with `plan_ref`; a read refuses `INVALID_ARGUMENT`. No release up to 0.1.11 serves it. An older Arbora runs a write at once when its operation asks for no confirmation, so the host reads the operation spec first and refuses such an unconfirmed write.
- `fleet.catalog.list` `{ summary: true, limit, cursor? }` -> `{ items: [], servers: [{ server, surfaces: { tools: { count, status } }, pack_status }], next_cursor? }` (`ARBORA-FLEET-R040.3`). `pack_status` is `served`, `registered_unpublished` or `not_in_fleet`.
- `fleet.catalog.list` `{ servers: [server], kinds: ['tool'], limit, cursor? }` -> `{ items: [{ id, kind, name, description, server, group, input_schema, schema_fingerprint }], next_cursor? }`; `fleet.call` `{ server, tool, arguments }` -> the tool result (`ARBORA-FLEET-R015`).
- `approvals.list` `{ state?, gate_class?, approver_role? }` and `approvals.get` `{ id }` -> items `{ id, op, plan_digest, proposer, gate_class, state, expires_at, preview, params }` (`ARBORA-OPS-R918.1`); `approvals.decide` `{ id, decision: 'granted' | 'denied', plan_digest, reason }` (`ARBORA-OPS-R918.3`, `ARBORA-IDENTITY-R019.7`).
- `evolution.proposals.list` `{ limit?, cursor? }` -> `{ items: [{ id, state, digest }], next_cursor? }` (`ARBORA-OPS-R022.2.3`); `evolution.proposals.decide` `{ proposal_id, decision: 'approve' | 'veto', proposal_digest, reason }` (`ARBORA-OPS-R962`).
- `fleet.city.layout` returns `{ version, districts, buildings, stale_overrides }` (`ARBORA-FLEET-R084`); `fleet.city.edit_layer.get` and `.put` read `{ version, edits, actor }` and write `{ edits, base_version }`; each edit claims one `cell` and at most one `pin` (`ARBORA-FLEET-R087`).
- `fleet.city.rules` returns the tenant `registry` merged by `CITY-MAPPING-R001.2` (`ARBORA-FLEET-R088`).

Writes return a plan first: `{ plan_ref, summary, expires_at }`; the confirm call resends the params with `plan_ref` and `execute: true`.

## Refusal codes

- `SCOPE_REQUIRED`, `HUMAN_UNDELEGATED`: the caller lacks the scope; the source degrades.
- `CURSOR_EXPIRED`: the cursor fell out of retention; the source resets and logs `stream.gap`.
- `REVISION_CONFLICT`: the heartbeat revision is stale; the source rereads and retries once.
- `RATE_LIMITED`: the source drops the heartbeat.
- `PLAN_EXPIRED`, `PLAN_CONSUMED`: the confirm is refused; the host shows the code.
- `SELF_APPROVAL`, `PLAN_MISMATCH`, `ALREADY_DECIDED`, `NOT_FOUND`: an approval or proposal decision is refused; the panel shows the code.
- `TRANSITION_REFUSED`: the proposal is not under review.
- `INVALID_ARGUMENT`: `require_plan` was sent on a read.

## Authoritative types

The zod schemas in `src/source/schemas.ts` of this repository; the Arbora parameter and result models named by each provider row.

## Test vectors

`tests/fixtures/arbora/*.json` holds one recorded response per operation. `tests/source/arbora.test.ts` parses each one. The provider rows test the same shapes in their own suites.
