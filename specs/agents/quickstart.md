# CITY-AGENTS — Quickstart

The shortest path that shows the inhabitants working.

1. Run the agents suite: `pnpm test -- tests/engine/agents`.
2. The scenario `tests/engine/agents/roster.test.ts::one_citizen_per_registered_agent` builds a roster from the fixture and counts citizens.
3. The scenario `tests/engine/agents/task.test.ts::every_task_state_maps_and_illegal_edges_refuse` walks every state pair.
