# CITY-AGENTS — Data model

## Types

| Type | Fields | Row |
|---|---|---|
| `Inhabitant` | `id: string`, `seed: number`, `name: string`, `packKey: string \| null`, `homePlot: number`, `state: AgentState`, `provenance: 'live' \| 'demo'` | `CITY-AGENTS-R001.1` |
| `Faction` | `packKey: string`, `emblem: 0..15`, `swatch: 0..11`, `status: 'active' \| 'error'` | `CITY-AGENTS-R002` |
| `Routine` | `scheduleId: string`, `expression: string`, `nextRunMs: number`, `paused: boolean`, `budget: { seconds: number; tokens: number }`, `ticks: ('done' \| 'failed' \| 'skipped' \| 'unknown')[]` | `CITY-AGENTS-R003.1` |
| `TaskView` | `taskId: string`, `state: 'queued' \| 'pending_approval' \| 'active' \| 'done' \| 'failed'`, `errorCode: string \| null` | `CITY-AGENTS-R004.1` |
| `Score` | `value: number`, `samples: number`, `stars: 0..5 \| 'unrated'` | `CITY-AGENTS-R006` |
| `InspectorRow` | `label: string`, `value: string \| null`, `op: string`, `readAtMs: number`, `gap: string \| null` | `CITY-AGENTS-R014` |

## Mapping tables

| Task state | Citizen state | Clip |
|---|---|---|
| `queued` | `tasked` | `walk` |
| `pending_approval` | `awaiting` | `idle` |
| `active` | `working` or `traveling` | `work` or `walk` |
| `done` | `committing` then `idle` | `carry` then `idle` |
| `failed` | `idle` | `fail` for 4 s |

## Ecosystem sources

| Inhabitant fact | Operation | Ontology class |
|---|---|---|
| Registered agent | `agents.library.list` | `cat:AgentAsset`, `core:Agent` |
| Routine | `evolution.schedules.list`, `schedules.runs` | `core:Schedule` |
| Current task | `agents.tasks.list`, `agents.tasks.get`, `runs.events` | `core:DurableRun`, `core:RunEvent` |
| Memory | `memory.list`, `memory.read` | none served |
| Faction | `ingest.packs.list`, `fleet.packs.status` | `cat:SpecialistPackage` |
| Reputation | `skills.measures.read`, `skills.eval.report` | `core:EvaluationRun` |
