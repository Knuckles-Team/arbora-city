# GAME-SERVER-CREATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-CREATION-R001 | Contract | Open creation wizard. | Wizard displays step one. | `server-creation/test-001.ts` |
| T-1002 | GAME-SERVER-CREATION-R002 | Contract | Request templates. | Templates displayed with descriptions. | `server-creation/test-002.ts` |
| T-1003 | GAME-SERVER-CREATION-R003 | Contract | Select and customize a template. | Template configured with custom settings. | `server-creation/test-003.ts` |
| T-1004 | GAME-SERVER-CREATION-R004 | Contract | Deploy configured server. | Server is deployed and running. | `server-creation/test-004.ts` |
| T-1005 | GAME-SERVER-CREATION-R005 | Contract | Save a preset. | Preset is saved. | `server-creation/test-005.ts` |
| T-1006 | GAME-SERVER-CREATION-R006 | Contract | Quick create from preset. | Server created with preset settings. | `server-creation/test-006.ts` |
| T-1007 | GAME-SERVER-CREATION-R007 | Contract | Validate a template config. | Config passes or fails validation. | `server-creation/test-007.ts` |
| T-1008 | GAME-SERVER-CREATION-R008 | Contract | Save a custom template. | Custom template is saved. | `server-creation/test-008.ts` |
| T-1009 | GAME-SERVER-CREATION-R009 | Contract | Clone a server config. | Clone created with same settings. | `server-creation/test-009.ts` |
| T-1010 | GAME-SERVER-CREATION-R010 | Contract | Delete a template. | Template is removed. | `server-creation/test-010.ts` |
