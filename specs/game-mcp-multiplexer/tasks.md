# GAME-MCP-MULTIPLEXER — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-MCP-MULTIPLEXER-R001 Implement and bind the test for Route MCP tool calls to correct module.
- [ ] T002 [US1] GAME-MCP-MULTIPLEXER-R002 Implement and bind the test for Compose multiple MCP tools into a workflow.
- [ ] T003 [US1] GAME-MCP-MULTIPLEXER-R003 Implement and bind the test for Execute independent tools in parallel.
