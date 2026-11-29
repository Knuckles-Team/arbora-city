# GAME-DEPLOY-PANEL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-PANEL-R001 | Contract | Open panel. | Dashboard displayed. | `deploy-gamepanel/test-001.ts` |
| T-1002 | GAME-DEPLOY-PANEL-R002 | Contract | Start from panel. | Server started. | `deploy-gamepanel/test-002.ts` |
| T-1003 | GAME-DEPLOY-PANEL-R003 | Contract | Stop from panel. | Server stopped. | `deploy-gamepanel/test-003.ts` |
| T-1004 | GAME-DEPLOY-PANEL-R004 | Contract | Restart from panel. | Server restarted. | `deploy-gamepanel/test-004.ts` |
| T-1005 | GAME-DEPLOY-PANEL-R005 | Contract | Open monitor. | Metrics displayed in real time. | `deploy-gamepanel/test-005.ts` |
| T-1006 | GAME-DEPLOY-PANEL-R006 | Contract | Change config. | Configuration changed. | `deploy-gamepanel/test-006.ts` |
| T-1007 | GAME-DEPLOY-PANEL-R007 | Contract | View logs. | Logs displayed. | `deploy-gamepanel/test-007.ts` |
| T-1008 | GAME-DEPLOY-PANEL-R008 | Contract | Access panel. | Authentication required. | `deploy-gamepanel/test-008.ts` |
