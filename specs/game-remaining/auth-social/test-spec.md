# GAME-AUTH-SOCIAL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-SOCIAL-R001 | Contract | Initiate OAuth login. | OAuth redirect URL returned. | `auth-social/test-001.ts` |
| T-1002 | GAME-AUTH-SOCIAL-R002 | Contract | Receive OAuth callback. | Provider token exchanged for game token. | `auth-social/test-002.ts` |
| T-1003 | GAME-AUTH-SOCIAL-R003 | Contract | Process OAuth identity. | Game account linked or created. | `auth-social/test-003.ts` |
| T-1004 | GAME-AUTH-SOCIAL-R004 | Contract | Link OAuth to existing account. | Accounts linked successfully. | `auth-social/test-004.ts` |
| T-1005 | GAME-AUTH-SOCIAL-R005 | Contract | Disconnect OAuth account. | Account unlinked. | `auth-social/test-005.ts` |
| T-1006 | GAME-AUTH-SOCIAL-R006 | Contract | List connected accounts. | Connected accounts listed. | `auth-social/test-006.ts` |
| T-1007 | GAME-AUTH-SOCIAL-R007 | Contract | Validate provider response. | Response validated as authentic. | `auth-social/test-007.ts` |
| T-1008 | GAME-AUTH-SOCIAL-R008 | Contract | OAuth error occurs. | Error message shown to player. | `auth-social/test-008.ts` |
