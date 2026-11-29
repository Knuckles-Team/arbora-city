# GAME-MECHANICS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-301 | GAME-MECHANICS-R001 | Contract | Set the wanted level to three. | The level stays at three until a hostile action or decay. | `wanted.test.ts::wantedState` |
| T-302 | GAME-MECHANICS-R002 | Contract | Fire a ray at a civilian. | The wanted level increases by one. | `wanted.test.ts::hostileAction` |
| T-303 | GAME-MECHANICS-R003 | Contract | Set the wanted level to three. | Three police NPC models spawn at the player position. | `npcs.test.ts::policeSpawn` |
| T-304 | GAME-MECHANICS-R004 | Contract | Set the wanted level to one with a player at the city center. | All civilians within fifty tiles change to fleeing state. | `citizens.test.ts::civilianFlee` |
| T-305 | GAME-MECHANICS-R005 | Contract | Place the player two tiles from a vehicle. | The player enters vehicle mode. | `vehicle.test.ts::vehicleEnter` |
| T-306 | GAME-MECHANICS-R006 | Contract | Press the w key in vehicle mode. | The vehicle moves forward with acceleration. | `vehicle.test.ts::vehicleDrive` |
| T-307 | GAME-MECHANICS-R007 | Contract | Create a mission with three objectives. | All objectives have incomplete status. | `missions.test.ts::missionStructure` |
| T-308 | GAME-MECHANICS-R001.1 | Contract | Run the wanted system for six minutes without hostile actions. | The wanted level reaches zero. | `wanted.test.ts::wantedDecay` |
| T-309 | GAME-MECHANICS-R004.1 | Contract | Fire a hostile ray at a civilian within the flee radius. | The civilian state changes to fleeing immediately. | `citizens.test.ts::fleeTiming` |
| T-310 | GAME-MECHANICS-R005.1 | Contract | Press the e key while in vehicle mode. | The player exits vehicle mode and the camera returns to walk mode. | `vehicle.test.ts::vehicleExit` |

## Negative and boundary cases

- T-302: The wanted level is already at five. The level must not increase beyond five.
- T-303: The wanted level is zero. No police units must spawn.
- T-305: The player is three tiles from a vehicle. The player must not enter.
- T-304: No civilians exist within the flee radius. No flee states must be set.

## Quality and release proof

Run `npx vitest run tests/mechanics.test.ts` on the `tests/` directory.
