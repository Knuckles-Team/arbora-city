# CITY-WATER — Data model

## Types

| Type | Fields | Row |
|---|---|---|
| `WaveSet` | `height: number`, `direction: number`, `amplitudes: number[]`, `directions: number[]` | `CITY-WATER-R001.1` |
| `RiverRibbon` | `cells: Int32Array`, `width: Float32Array`, `depth: Float32Array`, `sink: 'ocean' \| 'lake'` | `CITY-WATER-R003.1` |
| `CausticsParams` | `intensity: number`, `density: number`, `scroll: [number, number]` | `CITY-WATER-R005.1` |
| `WaterBudget` | `passMs: number`, `drawCalls: number`, `instructions: number` | `CITY-WATER-R007.1` |

## Tables

| Table | Key | Value |
|---|---|---|
| Water draws | view | at most 6 per view: ocean, rivers, lakes, waterfalls, transient surface, water patch (`CITY-WATER-R007.1`) |
| Water pass budget | reference touch profile | at most 0.8 ms per frame (`CITY-WATER-R007.1`) |
| Node graph cap | water material | at most 100 instructions (`CITY-WATER-R007.1`) |
| Transient foam | depth change rate | 0 below 0.01 m per frame, 1 at 0.1 m per frame, fades over 5 s (`CITY-WATER-R009.2`) |
| Lake ice look | ice thickness of `CITY-PLANET-R024.3` | clear dark ice under 10 cm, white ice above (`CITY-WATER-R003.4`) |
