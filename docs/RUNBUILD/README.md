# RUNBUILD - Flatmate Run & Build Manual

Step-by-step guide to **Clone → Install → Configure → Run → Test → Build → Deploy** Flatmate.

## The real stack (inspected 1 Dec 2026)
| Question | Answer |
|---|---|
| Frontend | React 19 + TanStack Start/Router 1.17x, built with **Vite 8.3.4** |
| Backend | TanStack Start **server functions** in the same app (no Express, no separate server) |
| Database | **Zite Database** (managed, remote) |
| Auth | Zite Auth (email one-time code) |
| Package manager | **npm** workspaces (`package-lock.json`) |
| Scripts in `apps/flatmate` | `dev`, `build`, `typecheck` only |
| Docker / tests / lint / migrations | Not configured |
| Deployment | Zite Publish → Cloudflare Workers |

## Verification legend
- **Verified** - command actually run in the project's Linux sandbox (`npm run dev` → HTTP 200 at `http://localhost:5173/`; `npm run build` ✓; `npm run typecheck` ✓).
- **Not tested** - general instructions (Windows/macOS steps, other editors, running outside the Zite environment).
- **Not configured** - the project has no such command.

## Contents
1. [Prerequisites](01-prerequisites.md)
2. [Project setup](02-project-setup.md)
3. [Environment configuration](03-environment-configuration.md)
4. [Installation commands](04-installation-commands.md)
5. [Running the frontend](05-running-the-frontend.md)
6. [Running the backend](06-running-the-backend.md)
7. [Running the full stack](07-running-fullstack.md)
8. [Build and production](08-build-and-production.md)
9. [Running in VS Code](09-running-in-vscode.md)
10. [Other editors](10-running-in-other-editors.md)
11. [Windows, macOS, Linux](11-windows-macos-linux.md)
12. [Testing and debugging](12-testing-and-debugging.md)
13. [Database and migrations](13-database-and-migrations.md)
14. [Deployment](14-deployment.md)
15. [Common errors](15-common-errors-and-solutions.md)
16. [All commands reference](16-all-commands-reference.md)
17. [Clean build and reset](17-clean-build-and-reset.md)

Back to [main documentation](../README.md).
