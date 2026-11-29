# GAME-SERVER-HOSTING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-HOSTING-R001 | Contract | Call createDedicatedServer. | A server process starts on a network port. | `server-hosting/test-001.ts` |
| T-1002 | GAME-SERVER-HOSTING-R002 | Contract | Apply a server config. | The server runs with the applied configuration. | `server-hosting/test-002.ts` |
| T-1003 | GAME-SERVER-HOSTING-R003 | Contract | Trigger auto-provision. | A new server instance is created and starts. | `server-hosting/test-003.ts` |
| T-1004 | GAME-SERVER-HOSTING-R004 | Contract | Deploy to cloud. | The cloud server starts and is reachable. | `server-hosting/test-004.ts` |
| T-1005 | GAME-SERVER-HOSTING-R005 | Contract | Collect server metrics. | CPU, memory, player count, and network metrics are returned. | `server-hosting/test-005.ts` |
| T-1006 | GAME-SERVER-HOSTING-R006 | Contract | Request a restart. | The server stops and restarts preserving state. | `server-hosting/test-006.ts` |
| T-1007 | GAME-SERVER-HOSTING-R007 | Contract | Request an update. | The server updates to the new version. | `server-hosting/test-007.ts` |
| T-1008 | GAME-SERVER-HOSTING-R008 | Contract | Trigger resource scaling. | Resources are allocated proportionally. | `server-hosting/test-008.ts` |
| T-1009 | GAME-SERVER-HOSTING-R009 | Contract | Trigger backup. | Server state is saved to a backup file. | `server-hosting/test-009.ts` |
| T-1010 | GAME-SERVER-HOSTING-R010 | Contract | Collect server logs. | Logs are collected and stored locally. | `server-hosting/test-010.ts` |
| T-1011 | GAME-SERVER-HOSTING-R011 | Contract | Configure ports. | Server ports are configured and open. | `server-hosting/test-011.ts` |
| T-1012 | GAME-SERVER-HOSTING-R012 | Contract | Set server name. | Server name and description are applied. | `server-hosting/test-012.ts` |
| T-1013 | GAME-SERVER-HOSTING-R013 | Contract | Set a password. | Clients must provide the password to join. | `server-hosting/test-013.ts` |
| T-1014 | GAME-SERVER-HOSTING-R014 | Contract | Shut down the server. | The server stops after the grace period. | `server-hosting/test-014.ts` |
| T-1015 | GAME-SERVER-HOSTING-R015 | Contract | Request server status. | Status page shows current health data. | `server-hosting/test-015.ts` |
