# GAME-DATA-MIGRATION — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-DATA-MIGRATION-R001` | **Detect data version.** The game detects the version of a save file..
| `GAME-DATA-MIGRATION-R002` | **Apply a migration step.** The game applies one step of migration from one version to the next..
| `GAME-DATA-MIGRATION-R003` | **Roll back a migration.** The game rolls back a migration if it fails..
| `GAME-DATA-MIGRATION-R004` | **Validate migrated data.** The game validates data after migration for integrity..
| `GAME-DATA-MIGRATION-R005` | **Generate migration scripts.** The game generates migration scripts between any two schema versions..
| `GAME-DATA-MIGRATION-R006` | **Preserve data on migration.** The game preserves all existing data during migration..
