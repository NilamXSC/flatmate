# 15 · Common Errors and Solutions

| Error message / symptom | Cause | Solution |
|---|---|---|
| `node: command not found` | Node not installed / not on PATH | Install Node 22, reopen terminal |
| `npm ERR! Missing script: "dev"` | Wrong folder | `cd apps/flatmate` first |
| `Missing script: "start"` / `"preview"` / `"test"` / `"lint"` | Not configured in this project | Use `npm run dev` / `npm run build` / `npm run typecheck` |
| `Port 5173 is in use, trying another one…` | Another server running | Use printed port or stop the other process |
| `Cannot find module '@project/components/...'` | Install not run from root | `npm install` in root |
| `ERESOLVE unable to resolve dependency tree` | Peer conflicts | Run from root (uses `.npmrc`), or `npm ci` |
| Type errors in `npm run typecheck` | Code error | Fix file:line shown |
| "Please finish setting up your profile first" | No profile yet | Complete onboarding |
| "You can only message people you have matched with" | Not a mutual match | Expected behaviour |
| Redirected to sign-in repeatedly | Session expired / cookies blocked | Allow cookies, sign in again |
| Data doesn't load locally | `.env.local` missing | See [03](03-environment-configuration.md) |
| PowerShell: "running scripts is disabled" | Execution policy | See [11](11-windows-macos-linux.md) |

Previous: [14](14-deployment.md) · Next: [16](16-all-commands-reference.md)
