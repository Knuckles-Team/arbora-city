# GAME-ANIMATIONS-WEAPON — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ANIMATIONS-WEAPON-R001 | Unit | Exercise the behaviour of: Animate weapon idle sway. | The case passes and the game state matches the row. | `tests/game/animations-weapon/test-001.test.ts::T-1001: calculateSway should return sway values` |
| T-1002 | GAME-ANIMATIONS-WEAPON-R002 | Unit | Exercise the behaviour of: Play weapon draw. | The case passes and the game state matches the row. | `tests/game/animations-weapon/test-002.test.ts::T-1002: playWeaponDraw should play weapon draw animation` |
| T-1003 | GAME-ANIMATIONS-WEAPON-R003 | Unit | Exercise the behaviour of: Play weapon fire. | The case passes and the game state matches the row. | `tests/game/animations-weapon/test-003.test.ts::T-1003: playWeaponFire should play weapon fire animation` |
| T-1004 | GAME-ANIMATIONS-WEAPON-R004 | Unit | Exercise the behaviour of: Play weapon reload. | The case passes and the game state matches the row. | `tests/game/animations-weapon/test-004.test.ts::T-1004: playWeaponReload should play weapon reload animation` |
| T-1005 | GAME-ANIMATIONS-WEAPON-R005 | Unit | Exercise the behaviour of: Play weapon ready. | The case passes and the game state matches the row. | `tests/game/animations-weapon/test-005.test.ts::T-1005: playWeaponReady should play weapon ready animation` |
| T-1006 | GAME-ANIMATIONS-WEAPON-R006 | Unit | Exercise the behaviour of: Play weapon holster. | The case passes and the game state matches the row. | `tests/game/animations-weapon/test-006.test.ts::T-1006: playWeaponHolster should play weapon holster animation` |
| T-1007 | GAME-ANIMATIONS-WEAPON-R007 | Integration | Exercise the behaviour of: Sync fire with muzzle. | The case passes and the game state matches the row. | `tests/game/animations-weapon/test-007.test.ts::T-1007: hookCore should accept core hook functions` |
| T-1008 | GAME-ANIMATIONS-WEAPON-R008 | Unit | Exercise the behaviour of: Blend reload per weapon. | The case passes and the game state matches the row. | `tests/game/animations-weapon/test-008.test.ts::T-1008: blendReload should return a blend value` |
