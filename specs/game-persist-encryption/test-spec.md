# GAME-PERSISTENCE-ENCRYPTION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PERSISTENCE-ENCRYPTION-R001 | Unit | Exercise the behaviour of: Encrypt save data. | The case passes and the game state matches the row. | `tests/game/persist-encryption/encrypt.test.ts::encrypt_save_data` (planned) |
| T-1002 | GAME-PERSISTENCE-ENCRYPTION-R002 | Unit | Exercise the behaviour of: Decrypt save data. | The case passes and the game state matches the row. | `tests/game/persist-encryption/decrypt.test.ts::decrypt_save_data` (planned) |
| T-1003 | GAME-PERSISTENCE-ENCRYPTION-R003 | Unit | Exercise the behaviour of: Manage encryption keys. | The case passes and the game state matches the row. | `tests/game/persist-encryption/keys.test.ts::manage_encryption_keys` (planned) |
