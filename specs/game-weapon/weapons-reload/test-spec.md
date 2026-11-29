# GAME-WEAPONS-RELOAD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-RELOAD-R001 | Contract | Trigger reload. | Reload started. | `weapons-reload/test-001.ts` |
| T-1002 | GAME-WEAPONS-RELOAD-R002 | Contract | Fire during reload. | Reload interrupted. | `weapons-reload/test-002.ts` |
| T-1003 | GAME-WEAPONS-RELOAD-R003 | Contract | Quick reload. | Partial reload completed. | `weapons-reload/test-003.ts` |
| T-1004 | GAME-WEAPONS-RELOAD-R004 | Contract | Reload in progress. | Progress tracked. | `weapons-reload/test-004.ts` |
| T-1005 | GAME-WEAPONS-RELOAD-R005 | Contract | Reload finishes. | Magazine filled. | `weapons-reload/test-005.ts` |
| T-1006 | GAME-WEAPONS-RELOAD-R006 | Contract | Reload with no ammo. | Reload rejected. | `weapons-reload/test-006.ts` |
| T-1007 | GAME-WEAPONS-RELOAD-R007 | Contract | Track animation. | Animation state set. | `weapons-reload/test-007.ts` |
| T-1008 | GAME-WEAPONS-RELOAD-R008 | Contract | Reload plays. | Reload sound played. | `weapons-reload/test-008.ts` |
