# GAME-SOUND-MUSIC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SOUND-MUSIC-R001 | Contract | Play music. | Music plays. | `sound-music/test-001.ts` |
| T-1002 | GAME-SOUND-MUSIC-R002 | Contract | Stop music. | Music stopped. | `sound-music/test-002.ts` |
| T-1003 | GAME-SOUND-MUSIC-R003 | Contract | Transition music. | Music transitions. | `sound-music/test-003.ts` |
| T-1004 | GAME-SOUND-MUSIC-R004 | Contract | Set volume. | Volume set. | `sound-music/test-004.ts` |
| T-1005 | GAME-SOUND-MUSIC-R005 | Contract | Enter combat. | Combat music plays. | `sound-music/test-005.ts` |
| T-1006 | GAME-SOUND-MUSIC-R006 | Contract | Exit combat. | Ambient music plays. | `sound-music/test-006.ts` |
| T-1007 | GAME-SOUND-MUSIC-R007 | Contract | Loop track. | Music loops. | `sound-music/test-007.ts` |
