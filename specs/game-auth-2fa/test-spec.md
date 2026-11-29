# GAME-AUTH-2FA — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-2FA-R001 | Unit | Exercise the behaviour of: Enable two-factor authentication. | The case passes and the game state matches the row. | `tests/game/auth-2fa/enable.test.ts::enable_two_factor_authentication` (planned) |
| T-1002 | GAME-AUTH-2FA-R002 | Unit | Exercise the behaviour of: Verify a two-factor code. | The case passes and the game state matches the row. | `tests/game/auth-2fa/index.test.ts::verify_a_two_factor_code` (planned) |
| T-1003 | GAME-AUTH-2FA-R003 | Unit | Exercise the behaviour of: Generate recovery codes. | The case passes and the game state matches the row. | `tests/game/auth-2fa/index.test.ts::generate_recovery_codes` (planned) |
| T-1004 | GAME-AUTH-2FA-R004 | Unit | Exercise the behaviour of: Use a recovery code. | The case passes and the game state matches the row. | `tests/game/auth-2fa/index.test.ts::use_a_recovery_code` (planned) |
| T-1005 | GAME-AUTH-2FA-R005 | Unit | Exercise the behaviour of: Manage trusted devices. | The case passes and the game state matches the row. | `tests/game/auth-2fa/devices.test.ts::manage_trusted_devices` (planned) |
| T-1006 | GAME-AUTH-2FA-R006 | Unit | Exercise the behaviour of: Revoke device trust. | The case passes and the game state matches the row. | `tests/game/auth-2fa/devices.test.ts::revoke_device_trust` (planned) |
| T-1007 | GAME-AUTH-2FA-R007 | Unit | Exercise the behaviour of: Disable two-factor authentication. | The case passes and the game state matches the row. | `tests/game/auth-2fa/disable.test.ts::disable_two_factor_authentication` (planned) |
| T-1008 | GAME-AUTH-2FA-R008 | Unit | Exercise the behaviour of: Force re-authentication. | The case passes and the game state matches the row. | `tests/game/auth-2fa/force.test.ts::force_re_authentication` (planned) |
