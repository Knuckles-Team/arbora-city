# GAME-SAVE-CHECKPOINTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SAVE-CHECKPOINTS-R001 | Contract | Create. | Checkpoint created. | `save-checkpoints/test-001.ts` |
| T-1002 | GAME-SAVE-CHECKPOINTS-R002 | Contract | Load. | Checkpoint loaded. | `save-checkpoints/test-002.ts` |
| T-1003 | GAME-SAVE-CHECKPOINTS-R003 | Contract | Show. | Marker shown. | `save-checkpoints/test-003.ts` |
| T-1004 | GAME-SAVE-CHECKPOINTS-R004 | Contract | Auto. | Auto checkpoint created. | `save-checkpoints/test-004.ts` |
