# GAME-SAVE-VERSION-CHECK — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-SAVE-VERSION-CHECK-R001` | **Detect save version.** The game detects the version of a save file. Caller chain: `src/game/save/index.ts` -> `src/game/save/version-check/index.ts` -> `src/game/save/version-check/detect.ts` -> `detectSaveVersion()`. Shape: `src/game/save/version-check/detect.ts` exports `detectSaveVersion`, `detectVersionFromData`, `isSupportedVersion`, `hasUpgradePath`, `getUpgradePath`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/save-version-check/detect.test.ts::detect_save_version` (planned, unit): the row holds when this case passes. |
| `GAME-SAVE-VERSION-CHECK-R002` | **Handle version mismatch.** The game handles a save file version mismatch. Caller chain: `src/game/save/index.ts` -> `src/game/save/version-check/index.ts` -> `src/game/save/version-check/mismatch.ts` -> `handleVersionMismatch()`. Shape: `src/game/save/version-check/mismatch.ts` exports `handleVersionMismatch`; it reuses `detectSaveVersion` from `src/game/save/version-check/detect.ts`. Depends: GAME-SAVE-VERSION-CHECK-R001. | `tests/game/save-version-check/mismatch.test.ts::handle_version_mismatch` (planned, unit): the row holds when this case passes. |
| `GAME-SAVE-VERSION-CHECK-R003` | **Upgrade save version.** The game upgrades a save file to the current version. Caller chain: `src/game/save/index.ts` -> `src/game/save/version-check/index.ts` -> `src/game/save/version-check/upgrade.ts` -> `upgradeSaveVersion()`. Shape: `src/game/save/version-check/upgrade.ts` exports `upgradeSaveVersion`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/save-version-check/upgrade.test.ts::upgrade_save_version` (planned, unit): the row holds when this case passes. |
