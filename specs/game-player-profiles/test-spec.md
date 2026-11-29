# GAME-PLAYER-PROFILES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLAYER-PROFILES-R001 | Contract | Create a profile. | Profile created with defaults. | `player-profiles/test-001.ts` |
| T-1002 | GAME-PLAYER-PROFILES-R002 | Contract | Update name. | Display name changed. | `player-profiles/test-002.ts` |
| T-1003 | GAME-PLAYER-PROFILES-R003 | Contract | Upload an avatar. | Avatar image saved. | `player-profiles/test-003.ts` |
| T-1004 | GAME-PLAYER-PROFILES-R004 | Contract | Update bio. | Biography changed. | `player-profiles/test-004.ts` |
| T-1005 | GAME-PLAYER-PROFILES-R005 | Contract | View a profile. | Profile displayed. | `player-profiles/test-005.ts` |
| T-1006 | GAME-PLAYER-PROFILES-R006 | Contract | Block a player. | Player blocked. | `player-profiles/test-006.ts` |
| T-1007 | GAME-PLAYER-PROFILES-R007 | Contract | View profile with stats. | Statistics displayed. | `player-profiles/test-007.ts` |
| T-1008 | GAME-PLAYER-PROFILES-R008 | Contract | Select a badge. | Badge applied to profile. | `player-profiles/test-008.ts` |
