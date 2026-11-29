# GAME-DATA-VERSIONING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DATA-VERSIONING-R001 | Contract | Record version change. | Version change recorded. | `data-versioning/test-001.ts` |
| T-1002 | GAME-DATA-VERSIONING-R002 | Contract | Query changelog. | Changelog returned. | `data-versioning/test-002.ts` |
| T-1003 | GAME-DATA-VERSIONING-R003 | Contract | Rollback to version N. | Data restored to version N. | `data-versioning/test-003.ts` |
| T-1004 | GAME-DATA-VERSIONING-R004 | Contract | Compare two versions. | Differences listed. | `data-versioning/test-004.ts` |
| T-1005 | GAME-DATA-VERSIONING-R005 | Contract | Archive old versions. | Old versions archived. | `data-versioning/test-005.ts` |
| T-1006 | GAME-DATA-VERSIONING-R006 | Contract | Tag a version. | Version tagged. | `data-versioning/test-006.ts` |
