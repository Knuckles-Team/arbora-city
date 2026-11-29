# GAME-AUTH-2FA — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-AUTH-2FA-R001` | **Enable two-factor authentication.** The game enables two-factor authentication for a player account..
| `GAME-AUTH-2FA-R002` | **Verify a two-factor code.** The game verifies a time-based two-factor code during login..
| `GAME-AUTH-2FA-R003` | **Generate recovery codes.** The game generates recovery codes for two-factor authentication recovery..
| `GAME-AUTH-2FA-R004` | **Use a recovery code.** The game accepts a recovery code as an alternative to a time-based code..
| `GAME-AUTH-2FA-R005` | **Manage trusted devices.** The game manages a list of trusted devices for reduced 2FA prompts..
| `GAME-AUTH-2FA-R006` | **Revoke device trust.** The game revokes trust from a previously trusted device..
| `GAME-AUTH-2FA-R007` | **Disable two-factor authentication.** The game disables two-factor authentication after verifying identity..
| `GAME-AUTH-2FA-R008` | **Force re-authentication.** The game forces re-authentication with 2FA for all sessions..
