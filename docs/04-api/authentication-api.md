# Authentication API

Flatmate implements **no authentication endpoints of its own**. Sign-in, code delivery, sessions and sign-out are provided by the Zite platform.

| Action | Mechanism |
|---|---|
| Sign in | Redirect to `loginHref(returnUrl)` from `zitejs/start` (done by `_app.tsx`), or `loginWithRedirect()` from `zitejs/auth` |
| Sign out | `logout()` from `zitejs/auth` |
| Current user (server) | `context.user` in server functions: `{ id, email, name, emailVerified, ... }` |
| Current user (client) | Router context `context.user` |
| Registration | Same email-code flow - first sign-in creates the account |
| Password / forgot password | **Not applicable** - no passwords exist |

Unauthenticated calls to any `signedInFn` are rejected by the platform, which sends the visitor to sign in.
