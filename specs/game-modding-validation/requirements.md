# GAME-MODDING-VALIDATION — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-MODDING-VALIDATION-R001` | **Validate mod format.** The game validates the mod file format. Caller chain: `src/game/modding/validation/index.ts` -> `src/game/modding/validation/format.ts` -> `validateFormat()`. Shape: `src/game/modding/validation/format.ts` exports `ValidationResult`, `validateFormat`, `validateModFile`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/modding-validation/format.test.ts::validate_mod_format` (planned, unit): the row holds when this case passes. |
| `GAME-MODDING-VALIDATION-R002` | **Check mod security.** The game checks mod permissions for security. Caller chain: `src/game/modding/validation/index.ts` -> `src/game/modding/validation/security.ts` -> `checkSecurity()`. Shape: `src/game/modding/validation/security.ts` exports `SecurityLevel`, `SecurityCheckResult`, `checkSecurity`, `checkManifestSecurity`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/modding-validation/security.test.ts::check_mod_security` (planned, unit): the row holds when this case passes. |
| `GAME-MODDING-VALIDATION-R003` | **Check mod version.** The game checks mod compatibility with game version. Caller chain: `src/game/modding/validation/index.ts` -> `src/game/modding/validation/security.ts` -> `checkSecurity()`. Shape: `src/game/modding/validation/security.ts`, `src/game/modding/validation/version.ts` exports `SecurityLevel`, `SecurityCheckResult`, `checkSecurity`, `checkManifestSecurity`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/modding-validation/security.test.ts::check_mod_version` (planned, unit): the row holds when this case passes. |
