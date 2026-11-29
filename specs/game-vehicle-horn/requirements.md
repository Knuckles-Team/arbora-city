# GAME-VEHICLE-HORN — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-VEHICLE-HORN-R001` | **Activate vehicle horn.** The game activates the vehicle horn sound. Caller chain: `src/game/vehicles/vehicles/vehicle-horn.ts` -> `VehicleHornSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-horn.ts` exports `VehicleHornSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-horn/vehicle-horn.test.ts::activate_vehicle_horn` (planned, unit): the row holds when this case passes. |
| `GAME-VEHICLE-HORN-R002` | **Deactivate vehicle horn.** The game stops the vehicle horn sound. Caller chain: `src/game/vehicles/vehicles/vehicle-horn.ts` -> `VehicleHornSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-horn.ts` exports `VehicleHornSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-horn/vehicle-horn.test.ts::deactivate_vehicle_horn` (planned, unit): the row holds when this case passes. |
| `GAME-VEHICLE-HORN-R003` | **Set horn duration.** The game sets the maximum horn duration. Caller chain: `src/game/vehicles/vehicles/vehicle-horn.ts` -> `VehicleHornSystemImpl`; no production importer yet, so the owning change wires it from `src/game/vehicles/vehicles/index.ts` (planned). Shape: `src/game/vehicles/vehicles/vehicle-horn.ts` exports `VehicleHornSystemImpl`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/vehicle-horn/vehicle-horn.test.ts::set_horn_duration` (planned, unit): the row holds when this case passes. |
