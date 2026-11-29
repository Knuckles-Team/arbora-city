# GAME-DEPLOY-CLOUD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-CLOUD-R001 | Contract | Connect to provider. | Cloud provider connected. | `deploy-cloud/test-001.ts` |
| T-1002 | GAME-DEPLOY-CLOUD-R002 | Contract | Create instance. | VM instance created. | `deploy-cloud/test-002.ts` |
| T-1003 | GAME-DEPLOY-CLOUD-R003 | Contract | Install on instance. | Game server installed. | `deploy-cloud/test-003.ts` |
| T-1004 | GAME-DEPLOY-CLOUD-R004 | Contract | Player count changes. | Instances scaled. | `deploy-cloud/test-004.ts` |
| T-1005 | GAME-DEPLOY-CLOUD-R005 | Contract | Destroy instance. | Instance destroyed. | `deploy-cloud/test-005.ts` |
| T-1006 | GAME-DEPLOY-CLOUD-R006 | Contract | Check costs. | Costs reported. | `deploy-cloud/test-006.ts` |
| T-1007 | GAME-DEPLOY-CLOUD-R007 | Contract | Select region. | Region selected. | `deploy-cloud/test-007.ts` |
| T-1008 | GAME-DEPLOY-CLOUD-R008 | Contract | Monitor health. | Health data collected. | `deploy-cloud/test-008.ts` |
