# GAME-NPC-TASK-TYPES — Data model

Types this spec's rows add or use, by the file that owns them.

- `TaskTypeDef` (interface) in `src/game/npc/npc/task-types/define.ts`.
- `TaskAssignment` (interface) in `src/game/npc/npc/task-types/assign.ts`.
- `TaskCompletionRecord` (interface) in `src/game/npc/npc/task-types/track.ts`.
- Every record is plain data owned by `src/game/npc/npc/task-types/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
