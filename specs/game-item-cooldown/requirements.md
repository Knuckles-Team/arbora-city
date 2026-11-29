# GAME-ITEMS-COOLDOWN — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ITEMS-COOLDOWN-R001` | **Set item cooldown.** The game sets a cooldown period for an item. Caller chain: `src/game/items/items/cooldown/index.ts` -> `src/game/items/items/cooldown/set.ts` (planned). Shape: `src/game/items/items/cooldown/set.ts` (planned); it exports one function for this row, `set_item_cooldown`, and reuses the shared helpers in `src/game/items/items/cooldown/` that exist when the owning change lands. Depends: none. | `tests/game/item-cooldown/set.test.ts::set_item_cooldown` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-COOLDOWN-R002` | **Display cooldown timer.** The game displays the item cooldown timer. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/cooldown/display.ts` -> `buildCooldownDisplay()`. Shape: `src/game/items/items/cooldown/display.ts` exports `CooldownState`, `CooldownDisplay`, `buildCooldownDisplay`, `tickCooldownForDisplay`, `formatTime`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-cooldown/display.test.ts::display_cooldown_timer` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-COOLDOWN-R003` | **Interrupt cooldown on damage.** The game interrupts an item cooldown when the player is damaged. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/cooldown/interrupt.ts` -> `interruptOnDamage()`. Shape: `src/game/items/items/cooldown/interrupt.ts` exports `InterruptResult`, `interruptOnDamage`, `resetCooldown`, `setCooldown`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-cooldown/interrupt.test.ts::interrupt_cooldown_on_damage` (planned, unit): the row holds when this case passes. |
