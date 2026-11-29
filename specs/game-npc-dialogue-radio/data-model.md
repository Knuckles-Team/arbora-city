# GAME-NPC-DIALOGUE-RADIO — Data model

Types this spec's rows add or use, by the file that owns them.

- `RadioType` (interface) in `src/game/npc/npc/dialogue/radio/define.ts`.
- `RadioChatter` (interface) in `src/game/npc/npc/dialogue/radio/chatter.ts`.
- `RadioMessage` (interface) in `src/game/npc/npc/dialogue/radio/message.ts`.
- `RadioTuningResult` (interface) in `src/game/npc/npc/dialogue/radio/tune.ts`.
- `EnemyRadioIntercept` (interface) in `src/game/npc/npc/dialogue/radio/enemy.ts`.
- `StaticProfile` (interface) in `src/game/npc/npc/dialogue/radio/static.ts`.
- Every record is plain data owned by `src/game/npc/npc/dialogue/radio/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
