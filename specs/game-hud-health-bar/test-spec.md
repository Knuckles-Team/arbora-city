# GAME-HUD-HEALTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-HEALTH-R001 | Contract | Render health. | Health bar rendered. | `hud-health-bar/test-001.ts` |
| T-1002 | GAME-HUD-HEALTH-R002 | Contract | Update health. | Health bar updated. | `hud-health-bar/test-002.ts` |
| T-1003 | GAME-HUD-HEALTH-R003 | Contract | Change color. | Color changed. | `hud-health-bar/test-003.ts` |
| T-1004 | GAME-HUD-HEALTH-R004 | Contract | Damage health. | Bar decreases. | `hud-health-bar/test-004.ts` |
| T-1005 | GAME-HUD-HEALTH-R005 | Contract | Low health. | Bar pulses. | `hud-health-bar/test-005.ts` |
| T-1006 | GAME-HUD-HEALTH-R006 | Contract | Toggle health. | Visibility toggled. | `hud-health-bar/test-006.ts` |
