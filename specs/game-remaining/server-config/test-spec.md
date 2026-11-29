# GAME-SERVER-CONFIG — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-CONFIG-R001 | Contract | Load. | Config loaded. | `server-config/test-001.ts` |
| T-1002 | GAME-SERVER-CONFIG-R002 | Contract | Validate. | Config validated. | `server-config/test-002.ts` |
| T-1003 | GAME-SERVER-CONFIG-R003 | Contract | Apply. | Defaults applied. | `server-config/test-003.ts` |
| T-1004 | GAME-SERVER-CONFIG-R004 | Contract | Reload. | Config reloaded. | `server-config/test-004.ts` |
