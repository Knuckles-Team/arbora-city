# GAME-HUD-DAMAGE-INDICATOR — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-DAMAGE-INDICATOR-R001 | Contract | Damage. | Flash shown. | `hud-damage-indicator/test-001.ts` |
| T-1002 | GAME-HUD-DAMAGE-INDICATOR-R002 | Contract | Damage. | Direction shown. | `hud-damage-indicator/test-002.ts` |
| T-1003 | GAME-HUD-DAMAGE-INDICATOR-R003 | Contract | Damage. | Bar updated. | `hud-damage-indicator/test-003.ts` |
| T-1004 | GAME-HUD-DAMAGE-INDICATOR-R004 | Contract | Hit. | Pulse shown. | `hud-damage-indicator/test-004.ts` |
