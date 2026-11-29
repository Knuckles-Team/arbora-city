# GAME-PLAYER-GAMERTAG — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLAYER-GAMERTAG-R001 | Contract | Check a name. | Name availability confirmed or denied. | `player-gamertag/test-001.ts` |
| T-1002 | GAME-PLAYER-GAMERTAG-R002 | Contract | Register a name. | Name registered. | `player-gamertag/test-002.ts` |
| T-1003 | GAME-PLAYER-GAMERTAG-R003 | Contract | Request suggestions. | Suggested names listed. | `player-gamertag/test-003.ts` |
| T-1004 | GAME-PLAYER-GAMERTAG-R004 | Contract | Format a name. | Formatted name ready for display. | `player-gamertag/test-004.ts` |
| T-1005 | GAME-PLAYER-GAMERTAG-R005 | Contract | Change name. | Name changed. | `player-gamertag/test-005.ts` |
| T-1006 | GAME-PLAYER-GAMERTAG-R006 | Contract | Validate a name. | Name accepted or rejected. | `player-gamertag/test-006.ts` |
| T-1007 | GAME-PLAYER-GAMERTAG-R007 | Contract | Submit name. | Policy validated or rejected. | `player-gamertag/test-007.ts` |
| T-1008 | GAME-PLAYER-GAMERTAG-R008 | Contract | Two players claim name. | Conflict resolved by existing holder. | `player-gamertag/test-008.ts` |
