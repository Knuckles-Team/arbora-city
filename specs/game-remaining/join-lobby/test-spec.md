# GAME-JOIN-LOBBY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-LOBBY-R001 | Contract | Create lobby. | Lobby created with code. | `join-lobby/test-001.ts` |
| T-1002 | GAME-JOIN-LOBBY-R002 | Contract | Share lobby. | Lobby code shared. | `join-lobby/test-002.ts` |
| T-1003 | GAME-JOIN-LOBBY-R003 | Contract | Share link. | Lobby link generated. | `join-lobby/test-003.ts` |
| T-1004 | GAME-JOIN-LOBBY-R004 | Contract | Enter lobby code. | Player joins lobby. | `join-lobby/test-004.ts` |
| T-1005 | GAME-JOIN-LOBBY-R005 | Contract | Open lobby link. | Player joins lobby. | `join-lobby/test-005.ts` |
| T-1006 | GAME-JOIN-LOBBY-R006 | Contract | Browse lobbies. | Lobby list shown. | `join-lobby/test-006.ts` |
| T-1007 | GAME-JOIN-LOBBY-R007 | Contract | Update lobby. | Lobby settings updated. | `join-lobby/test-007.ts` |
| T-1008 | GAME-JOIN-LOBBY-R008 | Contract | Set password. | Password required. | `join-lobby/test-008.ts` |
| T-1009 | GAME-JOIN-LOBBY-R009 | Contract | Leave lobby. | Player left lobby. | `join-lobby/test-009.ts` |
| T-1010 | GAME-JOIN-LOBBY-R010 | Contract | Destroy lobby. | Lobby destroyed. | `join-lobby/test-010.ts` |
