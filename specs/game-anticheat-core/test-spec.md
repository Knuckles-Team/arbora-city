# GAME-ANTICHEAT-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ANTICHEAT-CORE-R001 | Contract | Validate. | Validation passed. | `anticheat-core/test-001.ts` |
| T-1002 | GAME-ANTICHEAT-CORE-R002 | Contract | Check speed. | Speed validated. | `anticheat-core/test-002.ts` |
| T-1003 | GAME-ANTICHEAT-CORE-R003 | Contract | Check hit. | Timing validated. | `anticheat-core/test-003.ts` |
| T-1004 | GAME-ANTICHEAT-CORE-R004 | Contract | Log behavior. | Behavior logged. | `anticheat-core/test-004.ts` |
| T-1005 | GAME-ANTICHEAT-CORE-R005 | Contract | Warn player. | Warning issued. | `anticheat-core/test-005.ts` |
| T-1006 | GAME-ANTICHEAT-CORE-R006 | Contract | Ban player. | Player banned. | `anticheat-core/test-006.ts` |
