# Data Privacy

| Data | Who can see it |
|---|---|
| Email | Owner only (`getMe`) |
| Date of birth | Owner only; others see age unless hidden |
| Allergies | Owner only (stripped in `toView`) |
| Photo | Everyone or matches only (setting) |
| Last active | Hidden when `showLastSeen = false` |
| Messages | The two matched participants |
| Verification evidence | Owner (status only) and workspace editors |
| All data | Workspace editors in the Zite Database |

**Deletion:** `deleteMyProfile` removes profile, swipes, messages and verification records. Not removed: Reports rows (kept for safety review) and the platform login account (can be removed by a workspace editor from the Users page).

**Retention:** no automatic retention schedule is implemented (Planned).
