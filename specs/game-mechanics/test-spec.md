# GAME-MECHANICS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MECHANICS-R001 | Contract | Exercise the behaviour of: Wanted level state. | The case passes and the game state matches the row. | `wanted.test.ts::wantedState` |
| T-1002 | GAME-MECHANICS-R001.1 | Contract | Exercise the behaviour of: Wanted decay. | The case passes and the game state matches the row. | `wanted.test.ts::wantedDecay` |
| T-1003 | GAME-MECHANICS-R002 | Contract | Exercise the behaviour of: Hostile detection. | The case passes and the game state matches the row. | `wanted.test.ts::hostileAction` |
| T-1004 | GAME-MECHANICS-R003 | Contract | Exercise the behaviour of: Police spawn. | The case passes and the game state matches the row. | `npcs.test.ts::policeSpawn` |
| T-1005 | GAME-MECHANICS-R004 | Contract | Exercise the behaviour of: Civilian flee. | The case passes and the game state matches the row. | `citizens.test.ts::civilianFlee` |
| T-1006 | GAME-MECHANICS-R004.1 | Contract | Exercise the behaviour of: Flee timing. | The case passes and the game state matches the row. | `citizens.test.ts::fleeTiming` |
| T-1007 | GAME-MECHANICS-R005 | Contract | Exercise the behaviour of: Vehicle entry. | The case passes and the game state matches the row. | `vehicle.test.ts::vehicleEnter` |
| T-1008 | GAME-MECHANICS-R005.1 | Contract | Exercise the behaviour of: Vehicle exit. | The case passes and the game state matches the row. | `vehicle.test.ts::vehicleExit` |
| T-1009 | GAME-MECHANICS-R006 | Contract | Exercise the behaviour of: Vehicle driving. | The case passes and the game state matches the row. | `vehicle.test.ts::vehicleDrive` |
| T-1010 | GAME-MECHANICS-R007 | Contract | Exercise the behaviour of: Mission structure. | The case passes and the game state matches the row. | `missions.test.ts::missionStructure` |
