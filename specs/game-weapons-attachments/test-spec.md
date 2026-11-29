# GAME-WEAPONS-ATTACHMENTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-ATTACHMENTS-R001 | Contract | Define attachment. | Attachment created. | `weapons-attachments/test-001.ts` |
| T-1002 | GAME-WEAPONS-ATTACHMENTS-R002 | Contract | Equip attachment. | Attachment equipped. | `weapons-attachments/test-002.ts` |
| T-1003 | GAME-WEAPONS-ATTACHMENTS-R003 | Contract | Remove attachment. | Attachment removed. | `weapons-attachments/test-003.ts` |
| T-1004 | GAME-WEAPONS-ATTACHMENTS-R004 | Contract | Check compatibility. | Compatibility determined. | `weapons-attachments/test-004.ts` |
| T-1005 | GAME-WEAPONS-ATTACHMENTS-R005 | Contract | Apply attachment. | Weapon stats modified. | `weapons-attachments/test-005.ts` |
| T-1006 | GAME-WEAPONS-ATTACHMENTS-R006 | Contract | Hover attachment. | Attachment info shown. | `weapons-attachments/test-006.ts` |
| T-1007 | GAME-WEAPONS-ATTACHMENTS-R007 | Contract | Swap attachment. | Attachment swapped. | `weapons-attachments/test-007.ts` |
| T-1008 | GAME-WEAPONS-ATTACHMENTS-R008 | Contract | Filter attachments. | Filtered list shown. | `weapons-attachments/test-008.ts` |
