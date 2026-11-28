# Contract — avatar presence heartbeat

Provider: arbora ARBORA-OPS-R915.1, ARBORA-OPS-R915.2
Consumer: arbora-city CITY-AVATAR-R008, CITY-AVATAR-R011 through CITY-SOURCE-R007.1

## Wire shape

`fleet.city.presence.heartbeat` `{ expected_revision: int, x: number, y: number, heading: number, activity_state?: 'walking' | 'driving' | 'flying' | 'sailing' | 'inside', target_ref?: string }` -> `{ revision }`. The body is flat; no wrapper object. The presence snapshot marks the caller's own entity with `self: true` and carries each entity's `activity_state` and `target_ref`. The avatar sends at most one heartbeat per 5 s through `CITY-SOURCE-R007`.

## Refusal codes

- `REVISION_CONFLICT`: reread presence, retry once.
- `RATE_LIMITED`: drop the heartbeat.
- `HUMAN_UNDELEGATED`: stop sending for the session.

## Authoritative types

`HeartbeatParams` of the provider row; `HeartbeatSchema` in `src/source/schemas.ts`.

## Test vectors

`tests/fixtures/arbora/fleet.city.presence.heartbeat.json`.
