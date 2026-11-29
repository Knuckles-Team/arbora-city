# GAME-VEHICLE-CRASH — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-VEHICLE-CRASH-R001` | **Detect vehicle crash.** The game detects a vehicle crash event. Caller chain: `src/game/vehicles/vehicles/vehicle-crash.ts` -> `VehicleCrashSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-crash.ts` exports `VehicleCrashSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-crash/vehicle-crash.test.ts::detect_vehicle_crash` (planned, unit): the row holds when this case passes. |
| `GAME-VEHICLE-CRASH-R002` | **Calculate crash damage.** The game calculates damage based on crash impact. Caller chain: `src/game/vehicles/vehicles/vehicle-crash.ts` -> `VehicleCrashSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-crash.ts` exports `VehicleCrashSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-crash/vehicle-crash.test.ts::calculate_crash_damage` (planned, unit): the row holds when this case passes. |
| `GAME-VEHICLE-CRASH-R003` | **Play crash sound.** The game plays a crash sound effect. Caller chain: `src/game/vehicles/vehicles/vehicle-crash.ts` -> `VehicleCrashSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-crash.ts` exports `VehicleCrashSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-crash/vehicle-crash.test.ts::play_crash_sound` (planned, unit): the row holds when this case passes. |
