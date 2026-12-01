# API Overview

Flatmate has **no public REST API**. All client-server communication uses **TanStack Start server functions** created with `signedInFn` (zitejs). The browser imports a function and calls it:

```ts
import { swipe } from '../lib/discover.functions';
const result = await swipe({ data: { id: profileId, action: 'Like' } });
```

At runtime the framework sends an HTTP request to a framework-managed internal endpoint (under the reserved `/_serverFn` path, with a generated id). These URLs are an implementation detail and are not documented as stable endpoints. `GET` functions are reads; `POST` functions are writes.

| Property | Value for every function |
|---|---|
| Authentication | Required (signed-in Zite user) |
| Ownership | Derived from `context.user.id` → caller's profile; never from input |
| Validation | zod schema on input |
| Errors | `ZiteError` codes → [error-codes.md](error-codes.md) |

## Function index
| Group | Function | Method | Doc |
|---|---|---|---|
| Profile | checkUsername, getMe, saveProfile, deleteMyProfile | GET/POST | [profile-api](profile-api.md) |
| Settings | updateSettings, reportProblem | POST | [settings-and-verification-api](settings-and-verification-api.md) |
| Discovery | listDiscover, getPerson, swipe, undoPass, listLikedMe | GET/POST | [discovery-and-matching-api](discovery-and-matching-api.md) |
| Matches & safety | listMatches, unmatch, blockProfile, unblockProfile, listBlocked, reportProfile | GET/POST | [discovery-and-matching-api](discovery-and-matching-api.md) |
| Messaging | getThread, sendMessage | GET/POST | [messaging-api](messaging-api.md) |
| Verification | listMyVerifications, submitVerification, withdrawVerification, setVerificationVisibility | GET/POST | [settings-and-verification-api](settings-and-verification-api.md) |
| Dashboard | getDashboard | GET | [discovery-and-matching-api](discovery-and-matching-api.md) |
| Auth | (platform) | - | [authentication-api](authentication-api.md) |

Notifications: no API exists (Planned).
