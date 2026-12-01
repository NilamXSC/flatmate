# Indexes and Constraints

The Zite Database is managed by the platform; the project does **not** define custom indexes, foreign-key cascades, unique constraints or row-level security policies. Integrity is enforced in application code:

| Constraint | Enforcement | Strength |
|---|---|---|
| One profile per user | `findOne({ owner })` before create | App-level |
| Unique username | `usernameTaken()` + `CONFLICT` error | App-level (race possible) |
| One swipe per direction | `bulkCreate` upsert on `key` | Platform upsert - strong |
| One verification per kind | find → update or create | App-level |
| Messaging only between matches | `assertMatched` | App-level, every call |
| Linked records | link fields reference Profiles | Platform |
| Deletion | `deleteMyProfile` deletes swipes, messages, verifications, then profile | App-level; Reports are retained |

**Security policies:** there is no database-level per-row policy. All access goes through server functions that scope queries to the caller's profile ([authentication-and-authorization](../06-security/authentication-and-authorization.md)). Workspace editors can see all data in the Zite Database UI.

**Future:** platform-level unique constraint on `username`; SQL-based discovery to avoid the 2000-row in-memory load.
