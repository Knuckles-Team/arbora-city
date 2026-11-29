# GAME-SCALE-HUMAN-PLAYERS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SCALE-HUMAN-PLAYERS-R001 | Contract | Player connects. | Player connected. | `scale-human-players/test-001.ts` |
| T-1002 | GAME-SCALE-HUMAN-PLAYERS-R002 | Contract | Spawn player. | Player spawned. | `scale-human-players/test-002.ts` |
| T-1003 | GAME-SCALE-HUMAN-PLAYERS-R003 | Contract | Player moves. | Position synced. | `scale-human-players/test-003.ts` |
| T-1004 | GAME-SCALE-HUMAN-PLAYERS-R004 | Contract | Player acts. | Actions broadcast. | `scale-human-players/test-004.ts` |
| T-1005 | GAME-SCALE-HUMAN-PLAYERS-R005 | Contract | Player disconnects. | Disconnect handled. | `scale-human-players/test-005.ts` |
| T-1006 | GAME-SCALE-HUMAN-PLAYERS-R006 | Contract | Update inventory. | Inventory managed. | `scale-human-players/test-006.ts` |
| T-1007 | GAME-SCALE-HUMAN-PLAYERS-R007 | Contract | Update stats. | Stats tracked. | `scale-human-players/test-007.ts` |
| T-1008 | GAME-SCALE-HUMAN-PLAYERS-R008 | Contract | Player dies. | Player respawned. | `scale-human-players/test-008.ts` |
| T-1009 | GAME-SCALE-HUMAN-PLAYERS-R009 | Contract | List players. | Players listed. | `scale-human-players/test-009.ts` |
| T-1010 | GAME-SCALE-HUMAN-PLAYERS-R010 | Contract | Kick player. | Player kicked. | `scale-human-players/test-010.ts` |
| T-1011 | GAME-SCALE-HUMAN-PLAYERS-R011 | Contract | Ban player. | Player banned. | `scale-human-players/test-011.ts` |
| T-1012 | GAME-SCALE-HUMAN-PLAYERS-R012 | Contract | Count. | Count returned. | `scale-human-players/test-012.ts` |
