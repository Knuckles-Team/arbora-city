# GAME-PERSISTENCE-ENCRYPTION — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-PERSISTENCE-ENCRYPTION-R001` | **Encrypt save data.** The game encrypts save data before writing. Caller chain: `src/game/persist/index.ts` -> `src/game/persist/encryption/index.ts` -> `src/game/persist/encryption/encrypt.ts` -> `encryptSaveData()`. Shape: `src/game/persist/encryption/encrypt.ts` exports `encryptSaveData`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/persist-encryption/encrypt.test.ts::encrypt_save_data` (planned, unit): the row holds when this case passes. |
| `GAME-PERSISTENCE-ENCRYPTION-R002` | **Decrypt save data.** The game decrypts save data when reading. Caller chain: `src/game/persist/index.ts` -> `src/game/persist/encryption/index.ts` -> `src/game/persist/encryption/decrypt.ts` -> `decryptSaveData()`. Shape: `src/game/persist/encryption/decrypt.ts` exports `decryptSaveData`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/persist-encryption/decrypt.test.ts::decrypt_save_data` (planned, unit): the row holds when this case passes. |
| `GAME-PERSISTENCE-ENCRYPTION-R003` | **Manage encryption keys.** The game manages encryption key storage and rotation. Caller chain: `src/game/persist/index.ts` -> `src/game/persist/encryption/keys.ts` -> `generateKey()`. Shape: `src/game/persist/encryption/keys.ts` exports `generateKey`, `rotateKey`, `getKey`, `getAllKeys`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/persist-encryption/keys.test.ts::manage_encryption_keys` (planned, unit): the row holds when this case passes. |
