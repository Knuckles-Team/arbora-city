# GAME-DEPLOY-METRICS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-METRICS-R001 | Contract | Collect. | CPU collected. | `deploy-metrics/test-001.ts` |
| T-1002 | GAME-DEPLOY-METRICS-R002 | Contract | Collect. | Memory collected. | `deploy-metrics/test-002.ts` |
| T-1003 | GAME-DEPLOY-METRICS-R003 | Contract | Collect. | Players collected. | `deploy-metrics/test-003.ts` |
| T-1004 | GAME-DEPLOY-METRICS-R004 | Contract | Set. | Threshold set. | `deploy-metrics/test-004.ts` |
| T-1005 | GAME-DEPLOY-METRICS-R005 | Contract | Trigger. | Alert triggered. | `deploy-metrics/test-005.ts` |
| T-1006 | GAME-DEPLOY-METRICS-R006 | Contract | Display. | Dashboard shown. | `deploy-metrics/test-006.ts` |
