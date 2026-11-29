# GAME-MULTIPLAYER-VOTING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MULTIPLAYER-VOTING-R001 | Contract | Create. | Vote created. | `multiplayer-voting/test-001.ts` |
| T-1002 | GAME-MULTIPLAYER-VOTING-R002 | Contract | Cast. | Vote recorded. | `multiplayer-voting/test-002.ts` |
| T-1003 | GAME-MULTIPLAYER-VOTING-R003 | Contract | Count. | Votes counted. | `multiplayer-voting/test-003.ts` |
| T-1004 | GAME-MULTIPLAYER-VOTING-R004 | Contract | Check. | Threshold checked. | `multiplayer-voting/test-004.ts` |
| T-1005 | GAME-MULTIPLAYER-VOTING-R005 | Contract | Execute. | Result executed. | `multiplayer-voting/test-005.ts` |
| T-1006 | GAME-MULTIPLAYER-VOTING-R006 | Contract | Show. | Progress shown. | `multiplayer-voting/test-006.ts` |
