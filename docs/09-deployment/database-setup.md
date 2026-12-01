# Database Setup

The Zite Database is provisioned with the workspace; no migrations or SQL scripts exist. The five tables (Profiles, Swipes, Messages, Reports, Verifications) were created through Zite schema operations, and `.zite/db.ts` is regenerated automatically.

To recreate in a new workspace: create the tables and fields listed in [data-dictionary](../03-database/data-dictionary.md) (link fields to Profiles, select options as listed), or clone/export the workspace from the Zite editor.

**Demo data:** the 28 demo profiles were inserted earlier during development using one-off scripts; there is no checked-in profile seed file. Per-user demo activity is seeded at runtime by `seedDemoActivity` (`src/lib/demo.server.ts`).
