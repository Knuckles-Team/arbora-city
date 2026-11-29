# GAME-SCALE-MONITORING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SCALE-MONITORING-R001 | Contract | Collect CPU. | CPU metrics collected. | `scale-monitoring/test-001.ts` |
| T-1002 | GAME-SCALE-MONITORING-R002 | Contract | Collect memory. | Memory metrics collected. | `scale-monitoring/test-002.ts` |
| T-1003 | GAME-SCALE-MONITORING-R003 | Contract | Collect network. | Network metrics collected. | `scale-monitoring/test-003.ts` |
| T-1004 | GAME-SCALE-MONITORING-R004 | Contract | Collect players. | Player count collected. | `scale-monitoring/test-004.ts` |
| T-1005 | GAME-SCALE-MONITORING-R005 | Contract | Collect bus. | Bus metrics collected. | `scale-monitoring/test-005.ts` |
| T-1006 | GAME-SCALE-MONITORING-R006 | Contract | Threshold exceeded. | Alert triggered. | `scale-monitoring/test-006.ts` |
| T-1007 | GAME-SCALE-MONITORING-R007 | Contract | High load detected. | Scaling triggered. | `scale-monitoring/test-007.ts` |
| T-1008 | GAME-SCALE-MONITORING-R008 | Contract | Open dashboard. | Dashboard shown. | `scale-monitoring/test-008.ts` |
| T-1009 | GAME-SCALE-MONITORING-R009 | Contract | Log history. | History recorded. | `scale-monitoring/test-009.ts` |
| T-1010 | GAME-SCALE-MONITORING-R010 | Contract | Generate report. | Report generated. | `scale-monitoring/test-010.ts` |
