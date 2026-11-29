# GAME-NPC-DIALOGUE-AMBIENT — Data model

Types this spec's rows add or use, by the file that owns them.

- `AmbientDialogueType` (interface) in `src/game/npc/npc/dialogue/ambient/define.ts`.
- `ChatterPlayback` (interface) in `src/game/npc/npc/dialogue/ambient/play.ts`.
- `NearbyConversation` (interface) in `src/game/npc/npc/dialogue/ambient/nearby.ts`.
- `CooldownEntry` (interface) in `src/game/npc/npc/dialogue/ambient/cooldown.ts`.
- Every record is plain data owned by `src/game/npc/npc/dialogue/ambient/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
