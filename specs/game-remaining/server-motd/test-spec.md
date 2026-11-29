# GAME-SERVER-MOTD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-MOTD-R001 | Contract | Display. | MOTD shown. | `server-motd/test-001.ts` |
| T-1002 | GAME-SERVER-MOTD-R002 | Contract | Persist. | MOTD persisted. | `server-motd/test-002.ts` |
| T-1003 | GAME-SERVER-MOTD-R003 | Contract | Rotate. | MOTD rotated. | `server-motd/test-003.ts` |
