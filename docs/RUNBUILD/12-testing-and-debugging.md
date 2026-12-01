# 12 · Testing and Debugging

| Check | Command | Status |
|---|---|---|
| Type checking | `npm run typecheck` (in `apps/flatmate` or root) | **Configured - verified passing** |
| Build verification | `npm run build` | **Configured - verified passing** |
| Unit / integration / E2E tests | - | **Not configured** (no test runner installed) |
| Frontend / backend tests | - | Not configured |
| Lint | - | **Not configured** (no ESLint config or script) |

Manual test cases: [../08-testing/test-cases.md](../08-testing/test-cases.md).

## Where to look
| What | Where |
|---|---|
| Browser errors | DevTools (`F12`) → Console |
| Server function calls | DevTools → Network, filter `_serverFn` |
| Server logs (local) | The terminal running `npm run dev` |
| Server logs (preview/live) | Zite editor → app → Logic tab → function → History |
| Database | Zite editor → Database (no separate DB logs) |
| Build errors | Terminal output of `npm run build` / `npm run typecheck` |

## Common problems
| Problem | Fix |
|---|---|
| Port 5173 in use | Vite picks another port automatically; or stop the other process ([11](11-windows-macos-linux.md)) |
| Missing dependencies | `npm install` in project root |
| Missing env vars | Restore `.env.local` ([03](03-environment-configuration.md)) |
| Database / API failure | Check workspace access, `.env.local`, Network tab error message |
| Auth errors / redirected to sign-in | Expected when signed out; sign in again |
| CORS errors | Not expected - app and server functions share one origin |
| Build failure | Run `npm run typecheck`, fix reported file:line |

More: [15](15-common-errors-and-solutions.md)

Previous: [11](11-windows-macos-linux.md) · Next: [13](13-database-and-migrations.md)
