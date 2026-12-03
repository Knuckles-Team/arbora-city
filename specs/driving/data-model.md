# CITY-DRIVING — Data model

## Types

| Type | Fields | Row |
|---|---|---|
| `DrivingProfile` | `kind: string`, `mass: number`, `accel: number`, `topKmh: number`, `brake: number`, `gears: number[]`, `torque: [number, number][]`, `tyre: { peakSlip: number, falloff: number }`, `fuelL: number` | `CITY-DRIVING-R001.1`, `CITY-DRIVING-R009.1` |
| `VehicleRecord` | `id: string`, `kind: string`, `damage: 0..100`, `engine: 0..100`, `fuel: number`, `paint: { color: 0..23, finish: 0..3 }`, `decals: Decal[]`, `accessories: string[]`, `stolen: boolean`, `trunk: ItemStack[]` | `CITY-DRIVING-R004.1` |
| `EngineState` | `machine: 'Off' \| 'Starting' \| 'Running' \| 'Stalled' \| 'Failed'`, `rpm: number`, `gear: number` | `CITY-DRIVING-R011` |
| `RaceRun` | `route: string`, `machine: RaceState`, `lap: number`, `checkpoint: number`, `lapTimesMs: number[]` | `CITY-DRIVING-R006.1` |

## Tables

| Table | Key | Value |
|---|---|---|
| Surface grip | surface or weather | asphalt 1.0, dirt 0.6, grass 0.45, snow 0.35, rain 0.7, ice 0.2 |
| Fuel use | vehicle kind | litres per 100 km at cruise |
| Trunk slots | vehicle kind | stacks |
