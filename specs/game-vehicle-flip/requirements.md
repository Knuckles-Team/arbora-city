# GAME-VEHICLE-FLIP — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-VEHICLE-FLIP-R001` | **Detect vehicle flip.** The game detects a vehicle is flipped. Caller chain: `src/game/vehicles/vehicles/vehicle-flip.ts` -> `VehicleFlipSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-flip.ts` exports `VehicleFlipSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-flip/vehicle-flip.test.ts::detect_vehicle_flip` (planned, unit): the row holds when this case passes. |
| `GAME-VEHICLE-FLIP-R002` | **Recover from flip.** The game allows the player to recover from a flip. Caller chain: `src/game/vehicles/vehicles/vehicle-flip.ts` -> `VehicleFlipSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-flip.ts` exports `VehicleFlipSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-flip/vehicle-flip.test.ts::recover_from_flip` (planned, unit): the row holds when this case passes. |
| `GAME-VEHICLE-FLIP-R003` | **Apply flip damage.** The game applies damage when a vehicle flips. Caller chain: `src/game/vehicles/vehicles/vehicle-flip.ts` -> `VehicleFlipSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-flip.ts` exports `VehicleFlipSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-flip/vehicle-flip.test.ts::apply_flip_damage` (planned, unit): the row holds when this case passes. |
