# GAME-NPC-TASK-TYPES — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-NPC-TASK-TYPES-R001` | **Define task type.** The game defines an NPC task type. Caller chain: `src/game/npc/npc/index.ts` -> `src/game/npc/npc/task-types/define.ts` -> `getTaskType()`. Shape: `src/game/npc/npc/task-types/define.ts`, `src/game/npc/npc/task-types/index.ts` exports `TaskTypeDef`, `getTaskType`, `getAllTaskTypes`, `registerTaskType`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/npc-task-types/define.test.ts::define_task_type` (planned, unit): the row holds when this case passes. |
| `GAME-NPC-TASK-TYPES-R002` | **Assign task to NPC.** The game assigns a task to an NPC. Caller chain: `src/game/npc/npc/index.ts` -> `src/game/npc/npc/task-types/assign.ts` -> `assignTask()`. Shape: `src/game/npc/npc/task-types/assign.ts` exports `TaskAssignment`, `assignTask`, `getAssignment`, `clearAssignment`, `clearAllAssignments`; it reuses `getTaskType` from `src/game/npc/npc/task-types/define.ts`. Depends: GAME-NPC-TASK-TYPES-R001. | `tests/game/npc-task-types/assign.test.ts::assign_task_to_npc` (planned, unit): the row holds when this case passes. |
| `GAME-NPC-TASK-TYPES-R003` | **Track task completion.** The game tracks whether an NPC has completed a task. Caller chain: `src/game/npc/npc/index.ts` -> `src/game/npc/npc/task-types/track.ts` -> `trackCompletion()`. Shape: `src/game/npc/npc/task-types/track.ts` exports `TaskCompletionRecord`, `trackCompletion`, `isCompleted`, `getCompletion`, `getCompletedTasks`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/npc-task-types/track.test.ts::track_task_completion` (planned, unit): the row holds when this case passes. |
