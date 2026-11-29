# GAME-DIALOGUE-REACTIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DIALOGUE-REACTIONS-R001 | Contract | Track mood. | Mood tracked. | `dialogue-reactions/test-001.ts` |
| T-1002 | GAME-DIALOGUE-REACTIONS-R002 | Contract | Select reaction. | Reaction selected. | `dialogue-reactions/test-002.ts` |
| T-1003 | GAME-DIALOGUE-REACTIONS-R003 | Contract | Modify mood. | Mood modified. | `dialogue-reactions/test-003.ts` |
| T-1004 | GAME-DIALOGUE-REACTIONS-R004 | Contract | Show reaction. | Reaction text shown. | `dialogue-reactions/test-004.ts` |
| T-1005 | GAME-DIALOGUE-REACTIONS-R005 | Contract | Play animation. | Animation played. | `dialogue-reactions/test-005.ts` |
| T-1006 | GAME-DIALOGUE-REACTIONS-R006 | Contract | Play sound. | Sound played. | `dialogue-reactions/test-006.ts` |
| T-1007 | GAME-DIALOGUE-REACTIONS-R007 | Contract | Decay mood. | Mood returns to neutral. | `dialogue-reactions/test-007.ts` |
| T-1008 | GAME-DIALOGUE-REACTIONS-R008 | Contract | Select dialogue. | Mood-based node selected. | `dialogue-reactions/test-008.ts` |
