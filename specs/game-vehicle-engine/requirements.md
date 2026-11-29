# GAME-VEHICLE-ENGINE — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-VEHICLE-ENGINE-R001` | **Track engine health.** The game tracks the engine health value. Caller chain: `src/game/vehicles/vehicles/vehicle-engine.ts` -> `VehicleEngineSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-engine.ts` exports `VehicleEngineSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-engine/vehicle-engine.test.ts::track_engine_health` (planned, unit): the row holds when this case passes. |
| `GAME-VEHICLE-ENGINE-R002` | **Reduce engine power.** The game reduces engine power as health decreases. Caller chain: `src/game/vehicles/vehicles/vehicle-engine.ts` -> `VehicleEngineSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-engine.ts` exports `VehicleEngineSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-engine/vehicle-engine.test.ts::reduce_engine_power` (planned, unit): the row holds when this case passes. |
| `GAME-VEHICLE-ENGINE-R003` | **Fail engine.** The game fails the engine when health reaches zero. Caller chain: `src/game/vehicles/vehicles/vehicle-engine.ts` -> `VehicleEngineSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-engine.ts` exports `VehicleEngineSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-engine/vehicle-engine.test.ts::fail_engine` (planned, unit): the row holds when this case passes. |
