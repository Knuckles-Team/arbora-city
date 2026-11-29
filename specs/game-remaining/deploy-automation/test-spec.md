# GAME-DEPLOY-AUTOMATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-AUTOMATION-R001 | Contract | Click deploy. | Server deploys in under sixty seconds. | `deploy-automation/test-001.ts` |
| T-1002 | GAME-DEPLOY-AUTOMATION-R002 | Contract | Build container. | Docker image built. | `deploy-automation/test-002.ts` |
| T-1003 | GAME-DEPLOY-AUTOMATION-R003 | Contract | Push image. | Image pushed to registry. | `deploy-automation/test-003.ts` |
| T-1004 | GAME-DEPLOY-AUTOMATION-R004 | Contract | Provision. | Infrastructure provisioned. | `deploy-automation/test-004.ts` |
| T-1005 | GAME-DEPLOY-AUTOMATION-R005 | Contract | Apply config. | Configuration applied. | `deploy-automation/test-005.ts` |
| T-1006 | GAME-DEPLOY-AUTOMATION-R006 | Contract | Track deploy. | Deploy status shown. | `deploy-automation/test-006.ts` |
| T-1007 | GAME-DEPLOY-AUTOMATION-R007 | Contract | Rollback. | Server rolled back. | `deploy-automation/test-007.ts` |
| T-1008 | GAME-DEPLOY-AUTOMATION-R008 | Contract | Deploy multi-region. | Servers deployed in all regions. | `deploy-automation/test-008.ts` |
| T-1009 | GAME-DEPLOY-AUTOMATION-R009 | Contract | Check health. | Server passes health check. | `deploy-automation/test-009.ts` |
| T-1010 | GAME-DEPLOY-AUTOMATION-R010 | Contract | Scale servers. | Server count adjusted. | `deploy-automation/test-010.ts` |
