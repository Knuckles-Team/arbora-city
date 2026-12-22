# Contract — Arbora data behind the inhabitants

Provider: arbora ARBORA-OPS-R912
Provider: arbora ARBORA-OPS-R023
Provider: arbora ARBORA-OPS-R021.4
Provider: arbora ARBORA-OPS-R022.2.2
Provider: arbora ARBORA-OPS-R022.2.9
Provider: arbora ARBORA-OPS-R844
Provider: arbora ARBORA-OPS-R845
Provider: arbora ARBORA-OPS-R954
Provider: arbora ARBORA-OPS-R960
Consumer: arbora-city CITY-AGENTS-R001.1
Consumer: arbora-city CITY-AGENTS-R003.1
Consumer: arbora-city CITY-AGENTS-R004.1
Consumer: arbora-city CITY-AGENTS-R005.1
Consumer: arbora-city CITY-AGENTS-R006
Provider: arbora ARBORA-FLEET-R041.16
Provider: arbora ARBORA-OPS-R020.6.7
Provider: arbora ARBORA-OPS-R022.2.8
Provider: arbora ARBORA-OPS-R024.4
Provider: arbora ARBORA-OPS-R844.1
Provider: arbora ARBORA-OPS-R955
Provider: arbora ARBORA-RELEASE-R003.4.12
Provider: arbora ARBORA-OPS-R966
Provider: arbora ARBORA-OPS-R967
Provider: arbora ARBORA-OPS-R968
Provider: arbora ARBORA-OPS-R969
Provider: arbora ARBORA-OPS-R021.4.10
Provider: arbora ARBORA-DEPLOY-R019
Consumer: arbora-city CITY-AGENTS-R002
Consumer: arbora-city CITY-AGENTS-R003.3
Consumer: arbora-city CITY-AGENTS-R004.2
Consumer: arbora-city CITY-AGENTS-R005.2
Consumer: arbora-city CITY-AGENTS-R007.1
Consumer: arbora-city CITY-AGENTS-R007.2
Consumer: arbora-city CITY-AGENTS-R010
Consumer: arbora-city CITY-AGENTS-R015
Consumer: arbora-city CITY-AGENTS-R016

## Wire shape

The forms consume the shapes listed in [the source contract](../../source/contracts/arbora-operations.md) through `CitySource`. The operations this spec adds to `src/source/operations.json` are `agents.library.list`, `evolution.schedules.list`, `schedules.runs`, `memory.list`, `memory.read`, `ingest.packs.list`, `fleet.packs.status` and `skills.measures.read`, all reads. Task states are `queued`, `pending_approval`, `active`, `done` and `failed`.

`runs.outputs` `{ run_id, task_id, cursor? }` -> `{ availability, outputs: [{ output_id, kind, title, author_agent_id, step_index, created_at_ms, ref, readable }], next_cursor }` with at most 100 outputs for each page (`ARBORA-OPS-R021.4.10`). An output with `readable: false` has no `title` and no `ref`.

The browser proof runs `arbora-sandbox up` and `arbora-sandbox down` (`ARBORA-DEPLOY-R019`): a local stack without sign-in and with fixture connectors.

## Refusal codes

A refused read keeps the last valid snapshot and names the code (`SCOPE_REQUIRED`, `UNAVAILABLE`). An unknown task state adds one feed line and no effect.

## Authoritative types

`src/source/schemas.ts` (the owning change adds `agentLibraryItemSchema`, `scheduleSchema` and `taskSchema`).

## Test vectors

`tests/fixtures/arbora/agents.library.list.json`, `evolution.schedules.list.json` and `agents.tasks.list.json` (planned).

## Quality and release proof

`pnpm test -- tests/engine/agents` runs every row.
