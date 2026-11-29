# GAME-HUD-PING-DISPLAY — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-HUD-PING-DISPLAY-R001` | **Display ping value.** The game displays the current ping value. Caller chain: `src/game/hud/index.ts` -> `src/game/hud/ping-display/value.ts` -> `setPingValue()`. Shape: `src/game/hud/ping-display/value.ts`, `src/game/hud/types.ts` exports `PingOptions`, `setPingValue`, `getPingValue`, `createPingDisplayState`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` (unit): the row holds when this case passes. |
| `GAME-HUD-PING-DISPLAY-R002` | **Color code ping.** The game colors the ping indicator by quality. Caller chain: `src/game/hud/index.ts` -> `src/game/hud/ping-display/color.ts` -> `colorPingByQuality()`. Shape: `src/game/hud/ping-display/color.ts` exports `colorPingByQuality`, `getColorForPing`, `getPingLabel`; it holds the behaviour in one module and reuses no helper from another module. Depends: GAME-HUD-PING-DISPLAY-R001. | `tests/game/hud-ping-display/color.test.ts::color_code_ping` (planned, unit): the row holds when this case passes. |
| `GAME-HUD-PING-DISPLAY-R003` | **Show ping icon.** The game shows a ping status icon. Caller chain: `src/game/hud/index.ts` -> `src/game/hud/ping-display/icon.ts` -> `getPingIcon()`. Shape: `src/game/hud/ping-display/icon.ts` exports `getPingIcon`, `getIconForQuality`, `getColorForQuality`; it holds the behaviour in one module and reuses no helper from another module. Depends: GAME-HUD-PING-DISPLAY-R001. | `tests/game/hud-ping-display/icon.test.ts::show_ping_icon` (planned, unit): the row holds when this case passes. |
