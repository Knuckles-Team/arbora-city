# GAME-PLAYER-EQUIPMENT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLAYER-EQUIPMENT-R001 | Contract | Define slots. | Equipment slots created. | `player-equipment/test-001.ts` |
| T-1002 | GAME-PLAYER-EQUIPMENT-R002 | Contract | Assign item to slot. | Item assigned to slot. | `player-equipment/test-002.ts` |
| T-1003 | GAME-PLAYER-EQUIPMENT-R003 | Contract | Save preset. | Loadout preset saved. | `player-equipment/test-003.ts` |
| T-1004 | GAME-PLAYER-EQUIPMENT-R004 | Contract | Switch to preset. | Loadout switched. | `player-equipment/test-004.ts` |
| T-1005 | GAME-PLAYER-EQUIPMENT-R005 | Contract | Rename a preset. | Preset renamed. | `player-equipment/test-005.ts` |
| T-1006 | GAME-PLAYER-EQUIPMENT-R006 | Contract | Delete a preset. | Preset deleted. | `player-equipment/test-006.ts` |
| T-1007 | GAME-PLAYER-EQUIPMENT-R007 | Contract | Equip items. | Compatibility validated. | `player-equipment/test-007.ts` |
| T-1008 | GAME-PLAYER-EQUIPMENT-R008 | Contract | Copy equipment. | Equipment copied. | `player-equipment/test-008.ts` |
