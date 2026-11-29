# GAME-SAVE-VERSION-CHECK — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SAVE-VERSION-CHECK-R001 | Contract | Detect. | Version detected. | `save-version-check/test-001.ts` |
| T-1002 | GAME-SAVE-VERSION-CHECK-R002 | Contract | Handle. | Mismatch handled. | `save-version-check/test-002.ts` |
| T-1003 | GAME-SAVE-VERSION-CHECK-R003 | Contract | Upgrade. | Save upgraded. | `save-version-check/test-003.ts` |
