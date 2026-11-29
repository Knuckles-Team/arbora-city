# GAME-INPUT-GAMEPAD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-INPUT-GAMEPAD-R001 | Contract | Connect gamepad. | Gamepad detected. | `input-gamepad/test-001.ts` |
| T-1002 | GAME-INPUT-GAMEPAD-R002 | Contract | Map gamepad buttons. | Buttons mapped to actions. | `input-gamepad/test-002.ts` |
| T-1003 | GAME-INPUT-GAMEPAD-R003 | Contract | Read gamepad. | Analog stick positions returned. | `input-gamepad/test-003.ts` |
| T-1004 | GAME-INPUT-GAMEPAD-R004 | Contract | Read triggers. | Trigger positions returned. | `input-gamepad/test-004.ts` |
| T-1005 | GAME-INPUT-GAMEPAD-R005 | Contract | Trigger vibration. | Gamepad vibrates. | `input-gamepad/test-005.ts` |
| T-1006 | GAME-INPUT-GAMEPAD-R006 | Contract | Change gamepad binding. | Binding changed. | `input-gamepad/test-006.ts` |
| T-1007 | GAME-INPUT-GAMEPAD-R007 | Contract | Connect gamepad. | Connection event fired. | `input-gamepad/test-007.ts` |
| T-1008 | GAME-INPUT-GAMEPAD-R008 | Contract | Use keyboard and mouse. | Gamepad input disabled. | `input-gamepad/test-008.ts` |
