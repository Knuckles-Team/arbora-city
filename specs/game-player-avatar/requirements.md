# GAME-PLAYER-AVATAR — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-PLAYER-AVATAR-R001` | **Select avatar parts.** The game selects avatar appearance parts. Caller chain: `src/game/player/index.ts` -> `src/game/player/avatar.ts` -> `selectAvatarPart()`. Shape: `src/game/player/avatar.ts` exports `selectAvatarPart`, `changeAvatarColor`, `previewAvatar`, `saveAvatar`; it reuses `setAvatarColor` from `src/game/player/profiles.ts`. Depends: none. | `tests/game/player-avatar/avatar.test.ts::select_avatar_parts` (planned, unit): the row holds when this case passes. |
| `GAME-PLAYER-AVATAR-R002` | **Change avatar colors.** The game changes avatar appearance colors. Caller chain: `src/game/player/index.ts` -> `src/game/player/avatar.ts` -> `selectAvatarPart()`. Shape: `src/game/player/avatar.ts` exports `selectAvatarPart`, `changeAvatarColor`, `previewAvatar`, `saveAvatar`; it reuses `setAvatarColor` from `src/game/player/profiles.ts`. Depends: none. | `tests/game/player-avatar/avatar.test.ts::change_avatar_colors` (planned, unit): the row holds when this case passes. |
| `GAME-PLAYER-AVATAR-R003` | **Preview avatar.** The game previews the avatar in 3D. Caller chain: `src/game/player/index.ts` -> `src/game/player/avatar.ts` -> `selectAvatarPart()`. Shape: `src/game/player/avatar.ts` exports `selectAvatarPart`, `changeAvatarColor`, `previewAvatar`, `saveAvatar`; it reuses `setAvatarColor` from `src/game/player/profiles.ts`. Depends: none. | `tests/game/player-avatar/avatar.test.ts::preview_avatar` (planned, unit): the row holds when this case passes. |
| `GAME-PLAYER-AVATAR-R004` | **Save avatar.** The game saves the avatar to the player profile. Caller chain: `src/game/player/index.ts` -> `src/game/player/avatar.ts` -> `selectAvatarPart()`. Shape: `src/game/player/avatar.ts` exports `selectAvatarPart`, `changeAvatarColor`, `previewAvatar`, `saveAvatar`; it reuses `setAvatarColor` from `src/game/player/profiles.ts`. Depends: none. | `tests/game/player-avatar/avatar.test.ts::save_avatar` (planned, unit): the row holds when this case passes. |
