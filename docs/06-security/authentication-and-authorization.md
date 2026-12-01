# Authentication and Authorisation

## Authentication
Zite Auth, email code only, open signup, external access mode. The `_app` layout redirects signed-out visitors (`loginHref`, `reloadDocument: true`).

## Authorisation rules (server-enforced)
| Resource | Rule | Code |
|---|---|---|
| Own profile | Looked up by `owner = context.user.id` | `findMyProfile`, `requireMe` |
| Other profiles | Only public view (`toView`); hidden if blocked; hidden if unpublished/undiscoverable unless matched | `getPerson`, `toView` |
| Swipes | Always written as `fromProfile = me` | `swipe`, `blockProfile` |
| Messages | Only between matched, unblocked pairs | `assertMatched` |
| Verifications | Filtered by `profile = me` | `verification.functions.ts` |
| Reviewer actions | Workspace editors via Zite Database UI | Platform |

There is **no admin role inside the app**. Moderation and verification review require workspace-editor access to the database.
