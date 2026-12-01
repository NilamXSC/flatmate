# Backend Architecture

The backend consists of **server functions** created with `signedInFn` from `zitejs/start`. Each is an exported constant in a `*.functions.ts` file; the browser calls it like a function and TanStack Start turns the call into an HTTP request handled by the Worker. There are **no** custom REST routes (`src/routes/api/` does not exist).

## Request lifecycle
1. Browser calls e.g. `swipe({ data: { id, action } })`.
2. Platform middleware resolves the session; `signedInFn` rejects anonymous callers.
3. zod validator checks `data`.
4. Handler calls `requireMe(context.user.id)` to load the caller's own profile (ownership is never taken from input).
5. Business logic + `zite.<table>` SDK calls.
6. Errors are thrown as `ZiteError(code, message)` - see [error-codes](../04-api/error-codes.md).

## Modules
| File | Functions |
|---|---|
| `profile.functions.ts` | checkUsername, getMe, saveProfile, updateSettings, deleteMyProfile, reportProblem |
| `discover.functions.ts` | listDiscover, swipe, undoPass, getPerson, listLikedMe |
| `matches.functions.ts` | listMatches, unmatch, blockProfile, reportProfile, listBlocked, unblockProfile |
| `messages.functions.ts` | getThread, sendMessage |
| `verification.functions.ts` | listMyVerifications, submitVerification, withdrawVerification, setVerificationVisibility |
| `dashboard.functions.ts` | getDashboard |

Server-only helpers: `flatmate.server.ts` (toView/toCard privacy mapping, swipeGraph, badgeMap, assertMatched) and `demo.server.ts`.
