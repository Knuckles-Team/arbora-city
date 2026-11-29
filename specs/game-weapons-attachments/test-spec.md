# GAME-WEAPONS-ATTACHMENTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-ATTACHMENTS-R001 | Unit | Exercise the behaviour of: Define an attachment type. | The case passes and the game state matches the row. | `tests/game/weapons-attachments/define.test.ts::define_an_attachment_type` (planned) |
| T-1002 | GAME-WEAPONS-ATTACHMENTS-R002 | Unit | Exercise the behaviour of: Equip an attachment. | The case passes and the game state matches the row. | `tests/game/weapons-attachments/equip.test.ts::equip_an_attachment` (planned) |
| T-1003 | GAME-WEAPONS-ATTACHMENTS-R003 | Unit | Exercise the behaviour of: Unequip an attachment. | The case passes and the game state matches the row. | `tests/game/weapons-attachments/equip.test.ts::unequip_an_attachment` (planned) |
| T-1004 | GAME-WEAPONS-ATTACHMENTS-R004 | Unit | Exercise the behaviour of: Validate attachment compatibility. | The case passes and the game state matches the row. | `tests/game/weapons-attachments/compat.test.ts::validate_attachment_compatibility` (planned) |
| T-1005 | GAME-WEAPONS-ATTACHMENTS-R005 | Unit | Exercise the behaviour of: Apply attachment stats. | The case passes and the game state matches the row. | `tests/game/weapons-attachments/stats.test.ts::apply_attachment_stats` (planned) |
| T-1006 | GAME-WEAPONS-ATTACHMENTS-R006 | Unit | Exercise the behaviour of: Display attachment info. | The case passes and the game state matches the row. | `tests/game/weapons-attachments/display.test.ts::display_attachment_info` (planned) |
| T-1007 | GAME-WEAPONS-ATTACHMENTS-R007 | Unit | Exercise the behaviour of: Swap attachments. | The case passes and the game state matches the row. | `tests/game/weapons-attachments/equip.test.ts::swap_attachments` (planned) |
| T-1008 | GAME-WEAPONS-ATTACHMENTS-R008 | Unit | Exercise the behaviour of: Filter attachments. | The case passes and the game state matches the row. | `tests/game/weapons-attachments/filter.test.ts::filter_attachments` (planned) |
