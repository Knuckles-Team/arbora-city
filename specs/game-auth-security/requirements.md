# GAME-AUTH-SECURITY — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-AUTH-SECURITY-R001` | **Rate-limit login attempts.** The game limits login attempts per player to prevent brute-force attacks..
| `GAME-AUTH-SECURITY-R002` | **Lock an account.** The game temporarily locks an account after too many failed attempts..
| `GAME-AUTH-SECURITY-R003` | **Detect brute-force attacks.** The game detects and blocks brute-force login attempts from a single source..
| `GAME-AUTH-SECURITY-R004` | **Validate session origin.** The game validates that a session originates from a known device and location..
| `GAME-AUTH-SECURITY-R005` | **Alert on anomaly.** The game alerts the player on suspicious login activity..
| `GAME-AUTH-SECURITY-R006` | **Rotate session secrets.** The game rotates session secrets periodically to minimize theft impact..
| `GAME-AUTH-SECURITY-R007` | **Prevent session fixation.** The game prevents session fixation attacks by regenerating session IDs..
| `GAME-AUTH-SECURITY-R008` | **Monitor suspicious patterns.** The game monitors for credential stuffing and other attack patterns..
