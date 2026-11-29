# GAME-MCP-CORE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-MCP-CORE-R001 Implement and bind the test for Host an MCP JSON-RPC server.
- [ ] T002 [US1] GAME-MCP-CORE-R002 Implement and bind the test for Register MCP tools dynamically.
- [ ] T003 [US1] GAME-MCP-CORE-R003 Implement and bind the test for Generate JSON schemas for tool parameters.
- [ ] T004 [US1] GAME-MCP-CORE-R004 Implement and bind the test for Handle JSON-RPC requests and responses.
