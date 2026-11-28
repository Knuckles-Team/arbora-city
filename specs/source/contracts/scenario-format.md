# Contract — the scenario format

Provider: arbora-city CITY-SOURCE-R011.1
Consumer: arbora ARBORA-DEPLOY-R019.9
Consumer: arbora-city CITY-SOURCE-R011.2
Consumer: arbora-city CITY-PACKAGE-R004.3

## Wire shape

A scenario is one JSON document: `{ version: 1, id, title, seed?, duration_s, steps }`.

- `id` matches `[a-z0-9-]{1,48}`; `title` has at most 80 characters; `duration_s` is 1 to 3600.
- `steps` holds at most 2000 items `{ at_s, stream, entry }`. `at_s` runs from 0 to `duration_s` in steps of 0.05 and never decreases.
- `stream` is one of `events.list`, `fleet.city.activity`, `runs.events`, `fleet.status`, `inventory.machines.list`, `work.items.list`, `ingest.jobs.list`, `a2a.peer.list`, `evolution.proposals.list`, `fleet.city.presence`.
- `entry` is one item of that operation's result (see the Arbora operations contract), with two changes: its subject is `{ role: <role key> }` instead of a server id, and it holds no `seq` or `at` field, because the player (in the demo source) or Arbora (in a sandbox) sets both.
- The bundled set is the 14 files of `scenarios/`; `dist/scenarios/scenario.schema.json` is the generated JSON Schema.

A driver outside the demo source maps a role subject to one connector of the fixture fleet that serves the role, and emits the entry as a real Arbora operation call or a connector event. It sends each step at `at_s` of its own clock.

## Refusal codes

- `SCENARIO_INVALID` with `path`, the JSON path of the first fault: an unknown key, a secret-named key, an unsorted step, more than 2000 steps or an unknown stream.
- `SCENARIO_ROLE_ABSENT`: the role has no connector in the running fleet; the run refuses at start.
- `SCENARIO_NOT_FOUND`: no bundled scenario has the requested id.

## Authoritative types

`ScenarioSchema` (zod) in `src/source/scenario.ts` of this repository; the generated `scenario.schema.json`.

## Test vectors

`scenarios/*.json` hold the 14 valid documents. `tests/source/scenario.test.ts` holds the refusal vectors.
