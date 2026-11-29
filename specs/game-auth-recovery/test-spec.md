# GAME-AUTH-RECOVERY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-RECOVERY-R001 | Unit | Exercise the behaviour of: Request password reset. | The case passes and the game state matches the row. | `tests/game/auth-recovery/index.test.ts::request_password_reset` (planned) |
| T-1002 | GAME-AUTH-RECOVERY-R002 | Unit | Exercise the behaviour of: Process reset token. | The case passes and the game state matches the row. | `tests/game/auth-recovery/index.test.ts::process_reset_token` (planned) |
| T-1003 | GAME-AUTH-RECOVERY-R003 | Unit | Exercise the behaviour of: Verify email address. | The case passes and the game state matches the row. | `tests/game/auth-recovery/index.test.ts::verify_email_address` (planned) |
| T-1004 | GAME-AUTH-RECOVERY-R004 | Unit | Exercise the behaviour of: Add a recovery email. | The case passes and the game state matches the row. | `tests/game/auth-recovery/index.test.ts::add_a_recovery_email` (planned) |
| T-1005 | GAME-AUTH-RECOVERY-R005 | Unit | Exercise the behaviour of: Send security alert. | The case passes and the game state matches the row. | `tests/game/auth-recovery/alert.test.ts::send_security_alert` (planned) |
| T-1006 | GAME-AUTH-RECOVERY-R006 | Unit | Exercise the behaviour of: Review login history. | The case passes and the game state matches the row. | `tests/game/auth-recovery/history.test.ts::review_login_history` (planned) |
| T-1007 | GAME-AUTH-RECOVERY-R007 | Unit | Exercise the behaviour of: Revoke all sessions. | The case passes and the game state matches the row. | `tests/game/auth-recovery/index.test.ts::revoke_all_sessions` (planned) |
| T-1008 | GAME-AUTH-RECOVERY-R008 | Unit | Exercise the behaviour of: Delete an account. | The case passes and the game state matches the row. | `tests/game/auth-recovery/delete.test.ts::delete_an_account` (planned) |
