# 08 · Build and Production

A **production build** compiles TypeScript/JSX, bundles and minifies code, and produces a Cloudflare Worker bundle plus static browser assets. Dev mode instead serves files on demand with hot reload.

## Build
```bash
cd apps/flatmate
npm run build      # vite build
```
**Verified on 1 Dec 2026:** exit code 0, ending with `✓ built in 2.31s`; server entry `dist/server/index.js` (~444 kB).

| Output | Location |
|---|---|
| Browser assets | `apps/flatmate/dist/client/` |
| Worker (server) bundle | `apps/flatmate/dist/server/` |

`dist/` is git-ignored. You do **not** need to build before publishing - the Zite platform builds on publish.

## Verify / find errors
- Success = `✓ built in …` and exit code 0 (`echo $?` → 0 on macOS/Linux, `echo $LASTEXITCODE` in PowerShell).
- Errors print file:line; run `npm run typecheck` for clearer type errors.

| Command | Status |
|---|---|
| `npm run preview` | Not configured |
| `npm start` | Not configured |
| Separate backend build | Not applicable (included) |

Production env vars: injected by the platform - see [03](03-environment-configuration.md).

Previous: [07](07-running-fullstack.md) · Next: [09](09-running-in-vscode.md)
