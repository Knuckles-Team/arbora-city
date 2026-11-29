# CITY-DISCOVERY — Data model

## Types

| Type | Fields | Row |
|---|---|---|
| `ClassCell` | `classKey: string`, `lit: boolean`, `litAtMs: number \| null` | `CITY-DISCOVERY-R001.1` |
| `Bay` | `sourceId: string`, `incremental: boolean`, `recordType: string`, `records: number`, `lastJobId: string \| null`, `freshness: 'fresh' \| 'aging' \| 'stale'` | `CITY-DISCOVERY-R002.1` |
| `Harvest` | `jobId: string`, `running: boolean`, `pileSteps: 0..10`, `errorCode: string \| null`, `engineCode: string \| null` | `CITY-DISCOVERY-R002.2` |
| `RefineryUnit` | `packKey: string`, `status: 'active' \| 'error'`, `stage: 'intake' \| 'press' \| 'dock' \| 'unmapped'` | `CITY-DISCOVERY-R003.1` |
| `Anomaly` | `kind: 'drift' \| 'quarantine' \| 'screening' \| 'connector'`, `place: string`, `code: string`, `detectedAtMs: number` | `CITY-DISCOVERY-R005` |

## Numbers

| Rule | Value |
|---|---|
| Fog return | 30 minutes |
| Search beam | 1.5 s + 0.1 s per hit, at most 4 s, at most 8 beams |
| Impact rings | 6 hops, 10 m per hop, 0.5 s apart |
| Bays per building | 6 |
| Pile steps | min(10, ceil(log2(records + 1))) |
| Freshness | under 1 h fresh, under 24 h aging |
| Pallets | min(12, ceil(committed / 100)) |
| Crates per yard stack | 8 |

## Ecosystem sources

| Form | Operation or event | Ontology class |
|---|---|---|
| Fog and survey | `graph.schema.read`, `graph.stats.read`, `graph.nodes.list`, `graph.impact.read`, event `query` | none: served graph classes |
| Bay and harvest | `ingest.sources.list`, `ingest.sources.status`, `ingest.jobs.list`, `ingest.jobs.status` | `core:Dataset` records by type |
| Refinery | `ingest.packs.list`, `ingest.jobs.status` | `cat:SpecialistPackage` |
| Drift and quarantine | `ingest.drift.list`, `ingest.drift.get` | none served |
| Screening | event `admission` with `CONTENT_QUARANTINED` | none |
