# GAME-AUTH-RECOVERY — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-AUTH-RECOVERY-R001` | **Request password reset.** The game sends a password reset link to the player's verified email..
| `GAME-AUTH-RECOVERY-R002` | **Process reset token.** The game validates a password reset token and allows setting a new password..
| `GAME-AUTH-RECOVERY-R003` | **Verify email address.** The game verifies a player's email address through a confirmation link..
| `GAME-AUTH-RECOVERY-R004` | **Add a recovery email.** The game allows adding a secondary recovery email address..
| `GAME-AUTH-RECOVERY-R005` | **Send security alert.** The game sends a security alert for suspicious login activity..
| `GAME-AUTH-RECOVERY-R006` | **Review login history.** The game shows the player's recent login history with device and location info..
| `GAME-AUTH-RECOVERY-R007` | **Revoke all sessions.** The game terminates all active player sessions for security reasons..
| `GAME-AUTH-RECOVERY-R008` | **Delete an account.** The game processes a permanent account deletion request after a waiting period..
