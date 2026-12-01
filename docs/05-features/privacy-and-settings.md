# Privacy and Settings

Settings centre (`routes/_app/settings.tsx`) sections: account, visibility, privacy, notifications, discovery defaults, security, verification, help.

| Setting | Effect (enforced server-side in `toView`) |
|---|---|
| Discoverable | Off → hidden from discovery and dashboard |
| Photo visibility: Matches only | `photoUrl` blanked for non-matches |
| Show age | Off → age returned as null to others |
| Show verification badges | Off → badges hidden |
| Show last seen | Off → `lastActiveAt` hidden |
| Show online | Stored preference |
| Notification toggles | Stored only (no sender yet) |
| Blocked list | View and unblock |
| Report a problem | Creates a support report |
| Delete profile | Deletes profile and related data (AlertDialog confirm) |

Always private: date of birth, allergies, email (only returned to the owner).
