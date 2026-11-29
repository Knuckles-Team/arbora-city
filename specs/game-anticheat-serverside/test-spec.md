# GAME-ANTICHEAT-SERVER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ANTICHEAT-SERVER-R001 | Contract | Validate position. | Position validated. | `anticheat-serverside/test-001.ts` |
| T-1002 | GAME-ANTICHEAT-SERVER-R002 | Contract | Validate damage. | Damage validated. | `anticheat-serverside/test-002.ts` |
| T-1003 | GAME-ANTICHEAT-SERVER-R003 | Contract | Verify. | State verified. | `anticheat-serverside/test-003.ts` |
| T-1004 | GAME-ANTICHEAT-SERVER-R004 | Contract | Kick. | Client kicked. | `anticheat-serverside/test-004.ts` |
