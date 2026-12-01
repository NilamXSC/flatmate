# 16 · All Commands Reference

## Quick start
```bash
git clone <repository-url> flatmate
cd flatmate
npm install
cd apps/flatmate
npm run dev        # open the printed http://localhost:5173/ URL
```

## Reference
| Task | Command | Directory | Purpose | Expected | Required? | Verified |
|---|---|---|---|---|---|---|
| Install dependencies | `npm install` | Project root | Installs workspace packages | `added … packages` | Required | Yes (repo already installed) |
| Clean install | `npm ci` | Project root | Exact lockfile install | Fresh `node_modules` | Optional | Not run |
| Start frontend | `npm run dev` | `apps/flatmate` | Vite dev server (frontend + backend) | `Local: http://localhost:5173/` | Required to run locally | **Yes** (HTTP 200) |
| Start backend | `npm run dev` (same server) | `apps/flatmate` | Server functions run in dev server | - | - | Yes |
| Build | `npm run build` | `apps/flatmate` | Production bundle to `dist/` | `✓ built in …` | Optional (platform builds on publish) | **Yes** |
| Type check | `npm run typecheck` | `apps/flatmate` or root | `zitejs check` | `All apps pass.` | Recommended | **Yes** |
| Production preview | - | - | Not configured | - | - | - |
| Start production server | - | - | Not configured (serverless) | - | - | - |
| Run tests | - | - | Not configured | - | - | - |
| Run lint | - | - | Not configured | - | - | - |
| Run migrations | - | - | Not configured | - | - | - |
| Seed database | - | - | No seed script (automatic demo activity on publish) | - | - | - |
| Start Docker | - | - | Not configured | - | - | - |
| Stop Docker | - | - | Not configured | - | - | - |
| Stop dev server | `Ctrl + C` | terminal | Stops Vite | Prompt returns | - | Yes |
| Add a package | `npm install <pkg> -w apps/flatmate --ignore-scripts` | Project root | Adds dependency | lockfile updated | Optional | Not run |

Previous: [15](15-common-errors-and-solutions.md) · Next: [17](17-clean-build-and-reset.md)
