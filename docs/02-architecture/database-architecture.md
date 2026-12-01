# Database Architecture

Flatmate uses the workspace's **Zite Database**, a managed relational store. Tables are defined in the Zite schema and exposed through generated types in `.zite/db.ts`. Five tables exist: **Profiles, Swipes, Messages, Reports, Verifications**. Platform users (email, name) are stored by Zite Auth, not in an app table.

Design choices:
- **Swipes as a single edge table.** Like, Pass and Block are one row per directed pair, keyed `"<fromId>_<toId>"`. Matches are *derived* (two reciprocal Likes) rather than stored, so they can never drift out of sync.
- **Conversations are derived.** Messages carry a `conversationKey` = sorted pair of profile ids (`pairKey`). There is no Conversations table.
- **Semi-structured answers.** The extended questionnaire (`details`) and settings (`settingsJson`) are JSON strings validated by zod on read and write, keeping the schema small while the questionnaire evolves.

Details: [database-schema](../03-database/database-schema.md) · [ER diagram](../03-database/entity-relationship-diagram.md) · [data dictionary](../03-database/data-dictionary.md)
