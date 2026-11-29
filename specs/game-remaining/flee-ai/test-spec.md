# GAME-FLEE-AI — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-FLEE-AI-R001 | Contract | Threat present. | Threat detected by nearby citizens. | `flee-ai/test-001.ts` |
| T-1002 | GAME-FLEE-AI-R002 | Contract | Citizen detects threat. | Citizen enters flee state. | `flee-ai/test-002.ts` |
| T-1003 | GAME-FLEE-AI-R003 | Contract | Citizen in flee state. | Escape path calculated. | `flee-ai/test-003.ts` |
| T-1004 | GAME-FLEE-AI-R004 | Contract | Citizen executing flee. | Citizen moves away from threat. | `flee-ai/test-004.ts` |
| T-1005 | GAME-FLEE-AI-R005 | Contract | Threat removed. | Citizen exits flee state. | `flee-ai/test-005.ts` |
| T-1006 | GAME-FLEE-AI-R006 | Contract | Violence detected. | Nearby citizens begin fleeing. | `flee-ai/test-006.ts` |
| T-1007 | GAME-FLEE-AI-R007 | Contract | Law enforcement present. | Nearby citizens react. | `flee-ai/test-007.ts` |
| T-1008 | GAME-FLEE-AI-R008 | Contract | Citizen panicked. | Citizen recovers to normal. | `flee-ai/test-008.ts` |
