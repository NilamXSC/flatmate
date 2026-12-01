# Database Schema

Source of truth: `.zite/db.ts` (generated). Five application tables plus platform-managed users.

| Table | Purpose | Approx. records (1 Dec 2026) |
|---|---|---|
| Profiles | One profile per member, plus demo profiles | 28 demo + 1 member |
| Swipes | Like / Pass / Block edges between profiles | varies |
| Messages | Chat messages | varies |
| Reports | Abuse reports and support requests | varies |
| Verifications | Verification submissions and statuses | 0 at audit time |
| *(platform)* Users | Email, name of signed-in people | managed by Zite Auth |

## Entities not present as tables
| Requested entity | How it is handled |
|---|---|
| Users | Zite Auth; linked via `Profiles.owner` (user field) |
| Preferences | Columns on Profiles + `details` JSON (`pref*`, `req*`) |
| Likes / Blocks | Rows in **Swipes** with `action` = Like / Block |
| Matches | Derived: two reciprocal Likes |
| Conversations | Derived: `Messages.conversationKey` |
| Notifications | Not implemented (unread counts computed from Messages) |

Field-level details: [data-dictionary.md](data-dictionary.md). Relationships: [entity-relationship-diagram.md](entity-relationship-diagram.md).

## Demo vs registered accounts
- **Demo profiles**: `isDemo = true`, **no `owner`** - they are not linked to any login, so nobody can sign in as them.
- **Registered profiles**: created by `saveProfile` with `owner = context.user.id`, `isDemo = false`, `termsAcceptedAt` set.

## Username uniqueness
Usernames are normalised to lower case and checked by `usernameTaken()` (a query on `Profiles.username`) in both `checkUsername` and `saveProfile` (returns `CONFLICT`). There is **no database-level unique constraint**, so two simultaneous saves of the same new username could in theory both succeed. See [indexes-and-constraints.md](indexes-and-constraints.md).
