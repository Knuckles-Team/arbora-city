# GAME-AUTH — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-AUTH-R001` | **Authenticate a player.** The game authenticates a player with credentials and returns a session token..
| `GAME-AUTH-R002` | **Register a new account.** The game creates a new player account with a unique identifier..
| `GAME-AUTH-R003` | **Refresh a session token.** The game refreshes an expired session token without requiring re-authentication..
| `GAME-AUTH-R004` | **Revoke a session token.** The game invalidates a session token, requiring re-authentication..
| `GAME-AUTH-R005` | **Validate a session token.** The game validates a session token and returns the associated player identity..
| `GAME-AUTH-R006` | **Handle login failure.** The game handles login failure with appropriate error messages and rate limiting..
| `GAME-AUTH-R007` | **Enforce password policy.** The game enforces password complexity requirements during registration and change..
| `GAME-AUTH-R008` | **Change a player password.** The game allows a player to change their password after verifying the old one..
