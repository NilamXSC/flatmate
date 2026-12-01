# Entity Relationship Diagram

Source: [../11-diagrams/entity-relationship-diagram.mmd](../11-diagrams/entity-relationship-diagram.mmd)

```mermaid
erDiagram
  AUTH_USER ||--o| PROFILES : owner
  PROFILES ||--o{ SWIPES : fromProfile
  PROFILES ||--o{ SWIPES : toProfile
  PROFILES ||--o{ MESSAGES : sender
  PROFILES ||--o{ MESSAGES : recipient
  PROFILES ||--o{ REPORTS : reporter
  PROFILES ||--o{ REPORTS : reportedProfile
  PROFILES ||--o{ VERIFICATIONS : profile
```

## Key relationships
- **User → Profile (0..1):** enforced in code by `findMyProfile` (one profile per owner looked up with `findOne`).
- **Profile ↔ Profile via Swipes:** directed edge; `key` = `fromId_toId` ensures one row per direction (upsert with `matchOn: ['key']`).
- **Match** = Swipe(A→B, Like) ∧ Swipe(B→A, Like) ∧ no Block either way.
- **Messages** belong to a pair via `conversationKey = sort([A, B]).join('_')`.
- **Verifications:** at most one per (profile, kind) - enforced in code (find then update/create).
