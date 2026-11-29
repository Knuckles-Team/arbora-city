# GAME-SERVER-MANAGEMENT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-MANAGEMENT-R001 | Contract | Authenticate with admin credentials. | Admin session is created. | `server-management/test-001.ts` |
| T-1002 | GAME-SERVER-MANAGEMENT-R002 | Contract | Query server list. | All servers listed with status. | `server-management/test-002.ts` |
| T-1003 | GAME-SERVER-MANAGEMENT-R003 | Contract | Execute kick command. | Player is removed from the server. | `server-management/test-003.ts` |
| T-1004 | GAME-SERVER-MANAGEMENT-R004 | Contract | View player list. | All connected players shown. | `server-management/test-004.ts` |
| T-1005 | GAME-SERVER-MANAGEMENT-R005 | Contract | Add a ban. | Player is banned. | `server-management/test-005.ts` |
| T-1006 | GAME-SERVER-MANAGEMENT-R006 | Contract | Schedule maintenance. | Scheduled task is created. | `server-management/test-006.ts` |
| T-1007 | GAME-SERVER-MANAGEMENT-R007 | Contract | Update game mode. | Game mode is changed. | `server-management/test-007.ts` |
| T-1008 | GAME-SERVER-MANAGEMENT-R008 | Contract | Execute an admin command. | Action is logged. | `server-management/test-008.ts` |
| T-1009 | GAME-SERVER-MANAGEMENT-R009 | Contract | Enable remote access. | Remote connection is established. | `server-management/test-009.ts` |
| T-1010 | GAME-SERVER-MANAGEMENT-R010 | Contract | Assign admin role. | Role is assigned with correct permissions. | `server-management/test-010.ts` |
