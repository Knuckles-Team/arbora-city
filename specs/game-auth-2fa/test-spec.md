# GAME-AUTH-2FA — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-2FA-R001 | Contract | Enable 2FA. | 2FA enabled and recovery codes generated. | `auth-2fa/test-001.ts` |
| T-1002 | GAME-AUTH-2FA-R002 | Contract | Submit 2FA code. | Code verified or rejected. | `auth-2fa/test-002.ts` |
| T-1003 | GAME-AUTH-2FA-R003 | Contract | Generate recovery codes. | Recovery codes generated and displayed. | `auth-2fa/test-003.ts` |
| T-1004 | GAME-AUTH-2FA-R004 | Contract | Submit recovery code. | Login proceeds with recovery code. | `auth-2fa/test-004.ts` |
| T-1005 | GAME-AUTH-2FA-R005 | Contract | Register a device as trusted. | Device added to trusted list. | `auth-2fa/test-005.ts` |
| T-1006 | GAME-AUTH-2FA-R006 | Contract | Revoke device trust. | Device removed from trusted list. | `auth-2fa/test-006.ts` |
| T-1007 | GAME-AUTH-2FA-R007 | Contract | Disable 2FA. | 2FA disabled. | `auth-2fa/test-007.ts` |
| T-1008 | GAME-AUTH-2FA-R008 | Contract | Force re-auth. | All sessions require 2FA re-validation. | `auth-2fa/test-008.ts` |
