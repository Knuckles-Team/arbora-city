# Contract — Arbora operations for a shared planet

Provider: arbora ARBORA-FLEET-R160.1
Provider: arbora ARBORA-FLEET-R160.2
Provider: arbora ARBORA-FLEET-R160.3
Provider: arbora ARBORA-FLEET-R160.4
Provider: arbora ARBORA-FLEET-R160.5
Provider: arbora ARBORA-FLEET-R160.6
Provider: arbora-city CITY-PLANET-R019.5
Consumer: arbora ARBORA-FLEET-R160.2
Consumer: understory UNDERSTORY-SURFACES-R030.4
Consumer: arbora-city CITY-SOURCE-R014.2
Consumer: arbora-city CITY-SOURCE-R014.3
Consumer: arbora-city CITY-SOURCE-R014.7

## Wire shape

- The planet operations use `ref` = `{ world_id, body_id, recipe_version }`. An entry is `{ seq, client_id, kind, op, params, bounds, edit_level, actor, tick, grant_id?, approval_id? }`. The city engine owns the names, the types and the limits: arbora-city CITY-PLANET-R019.5, table "Edit entry" in its data-model.md. Arbora adds `grant_id` only. An entry without `params.grid` is at most 1 KiB of JSON, and a grid at most 32 KiB of raw bytes. A brick key is 32 lowercase hexadecimal digits in requests and answers.
- `fleet.city.planet.policy` `{ world_id }` -> `{ world_id, world_revision, policy, free_build, player_fire, bodies, recipe_version, rights, grant? }` (`ARBORA-FLEET-R160.1`).
- `fleet.city.planet.edits` `{ ref, after_seq, limit?: 1..1000, folded? }` -> `{ entries, next_after_seq, end_seq, world_revision }`; `fleet.city.planet.edits.append` `{ ref, grant_id, expected_seq, entries: 1..256 }` -> `{ last_seq }` (`ARBORA-FLEET-R160.2`).
- `fleet.city.planet.snapshots` `{ ref, brick_keys: 1..64, cursor? }` -> `{ records: [{ brick_key, last_seq, digest, bytes_b64 }], next_cursor?, world_revision }`; `fleet.city.planet.snapshots.put` `{ ref, grant_id, records: 1..64 }` -> `{ stored, kept }`; `fleet.city.planet.edits.trim` `{ ref, grant_id, seqs: 1..4096 }` -> `{ trimmed }` (`ARBORA-FLEET-R160.3`).
- `fleet.city.planet.grant.open` `{ world_id, writer, actions, max_brush_m, edits_per_s, ends_at }` -> `{ grant_id, ends_at }`; `fleet.city.planet.grant.end` `{ world_id, grant_id }` -> `{ state, ended_at }` (`ARBORA-FLEET-R160.4`).
- `fleet.city.planet.brush.approve` `{ ref, entry }` -> `{ approval_id, expires_at }` (`ARBORA-FLEET-R160.5`).
- `fleet.city.planet.world.create` `{ world_id, policy, visibility, bodies, recipe_version, members, free_build?: false, player_fire?: false }` -> `{ world_id }` (`ARBORA-FLEET-R160.6`).
- `fleet.city.planet.world.change` -> `{ change, hidden_entries }`. The request is `{ world_id, expected_revision }` with one of these forms: `{ change: 'policy', policy?, visibility?, free_build?, player_fire?, members? }`, `{ change: 'recipe', recipe_version }`, `{ change: 'restore', body_id, to_seq }`, `{ change: 'reset' }` or `{ change: 'delete' }` (`ARBORA-FLEET-R160.6`). A `policy` change holds one or more of its optional fields. An unknown field refuses.

The policy, the edits and the snapshots are reads. The append, the snapshot write and the trim run without a plan, because the confirmed grant covers them. The end of a grant needs no plan either, because it only takes a right away. All other writes return a plan first, as in [arbora-operations.md](arbora-operations.md).

## Refusal codes

- `PLANET_GRANT_REQUIRED`, `PLANET_GRANT_EXCEEDED`: no open grant covers the call, or the rate or a brush of at most 32 m is above the grant; the writer stops and shows the code.
- `PLANET_APPROVAL_REQUIRED`, `PLANET_RIGHT_REQUIRED`, `PLANET_OWNER_REQUIRED`: the action needs its own preview, the `terraform` right or the owner.
- `PLANET_TRIM_UNCOVERED`: a number to trim has no snapshot; the answer holds the lowest one and nothing is trimmed.
- `WORLD_CHANGED`: `expected_revision` is not the revision of the world; the client reads the policy again.
- `EDIT_SEQ_CONFLICT`: another writer appended; the answer holds `end_seq`. The writer loads the missing entries, puts its unsent ones behind them and tries once more; a second conflict stops it and tells the person.
- `PLANET_LOG_FULL`: the writer folds and trims before it appends again.
- `PLANET_RESTORE_UNAVAILABLE`: the restore point is older than 30 days.
- `INVALID_ARGUMENT`: a value is outside its limit.
- `NOT_FOUND`: the world is unknown, deleted or closed to the caller.

## Authoritative types

The zod schemas in `src/source/schemas.ts` of this repository; the Arbora parameter and result models named by each provider row.

## Test vectors

`tests/source/planetEdits.test.ts` (new) replays the recorded request and answer of each operation.
