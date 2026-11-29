# GAME-AUTH-SECURITY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-SECURITY-R001 | Unit | Exercise the behaviour of: Rate-limit login attempts. | The case passes and the game state matches the row. | `tests/game/auth-security/ratelimit.test.ts::rate_limit_login_attempts` (planned) |
| T-1002 | GAME-AUTH-SECURITY-R002 | Unit | Exercise the behaviour of: Lock an account. | The case passes and the game state matches the row. | `tests/game/auth-security/lock.test.ts::lock_an_account` (planned) |
| T-1003 | GAME-AUTH-SECURITY-R003 | Unit | Exercise the behaviour of: Detect brute-force attacks. | The case passes and the game state matches the row. | `tests/game/auth-security/detect.test.ts::detect_brute_force_attacks` (planned) |
| T-1004 | GAME-AUTH-SECURITY-R004 | Unit | Exercise the behaviour of: Validate session origin. | The case passes and the game state matches the row. | `tests/game/auth-security/origin.test.ts::validate_session_origin` (planned) |
| T-1005 | GAME-AUTH-SECURITY-R005 | Unit | Exercise the behaviour of: Alert on anomaly. | The case passes and the game state matches the row. | `tests/game/auth-security/anomaly.test.ts::alert_on_anomaly` (planned) |
| T-1006 | GAME-AUTH-SECURITY-R006 | Unit | Exercise the behaviour of: Rotate session secrets. | The case passes and the game state matches the row. | `tests/game/auth-security/rotate.test.ts::rotate_session_secrets` (planned) |
| T-1007 | GAME-AUTH-SECURITY-R007 | Unit | Exercise the behaviour of: Prevent session fixation. | The case passes and the game state matches the row. | `tests/game/auth-security/fixation.test.ts::prevent_session_fixation` (planned) |
| T-1008 | GAME-AUTH-SECURITY-R008 | Unit | Exercise the behaviour of: Monitor suspicious patterns. | The case passes and the game state matches the row. | `tests/game/auth-security/monitor.test.ts::monitor_suspicious_patterns` (planned) |
