# GAME-MILESTONES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MILESTONES-R001 | Contract | Create a daily challenge. | Daily challenge created. | `milestones/test-001.ts` |
| T-1002 | GAME-MILESTONES-R002 | Contract | Perform challenge action. | Progress updated. | `milestones/test-002.ts` |
| T-1003 | GAME-MILESTONES-R003 | Contract | Complete challenge. | Challenge marked complete. | `milestones/test-003.ts` |
| T-1004 | GAME-MILESTONES-R004 | Contract | Claim reward. | Reward granted. | `milestones/test-004.ts` |
| T-1005 | GAME-MILESTONES-R005 | Contract | Create seasonal challenge. | Seasonal challenge created. | `milestones/test-005.ts` |
| T-1006 | GAME-MILESTONES-R006 | Contract | Reset daily challenges. | New daily challenges created. | `milestones/test-006.ts` |
| T-1007 | GAME-MILESTONES-R007 | Contract | Display challenges. | Active challenges shown. | `milestones/test-007.ts` |
| T-1008 | GAME-MILESTONES-R008 | Contract | Show history. | Challenge history displayed. | `milestones/test-008.ts` |
