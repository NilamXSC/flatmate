# 13 · Database and Migrations

- **Technology:** Zite Database (managed by the platform). Not MongoDB, not a local PostgreSQL.
- **Connection:** server code imports `zite` from `zitejs/db`; credentials are handled by the platform (`ZITE_BASE_ID` in `.env.local` locally). No connection string to configure.
- **Schema:** five tables - see [../03-database/database-schema.md](../03-database/database-schema.md). Types are generated into `.zite/db.ts`.

| Task | Command | Status |
|---|---|---|
| Initialise DB | - | Not applicable (provisioned with workspace) |
| Migrations | - | **Not configured** - schema changes are made in the Zite Database / editor |
| Seed demo accounts | - | **No seed script.** 28 demo profiles already exist; per-user demo matches/chats are created automatically when a user publishes a profile (`src/lib/demo.server.ts`) |
| Verify connectivity | Run the app, open `/dashboard` | Data appears |
| Backup / restore | Zite editor → Database → Backups | Platform feature |

## Resetting development data
There is **no reset command**. Deleting rows or tables in the Zite Database is **permanent** and the workspace database is shared by preview **and** the published app - there is no separate local database. ⚠️ Take a named backup first and never bulk-delete as routine troubleshooting.

Previous: [12](12-testing-and-debugging.md) · Next: [14](14-deployment.md)
