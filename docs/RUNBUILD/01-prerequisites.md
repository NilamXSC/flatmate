# 01 · Prerequisites

You need the tools below before you can work on Flatmate. Versions listed are the ones **verified in the project's Zite sandbox on 1 Dec 2026**.

| Tool | Version verified | What it does / why Flatmate needs it | Download |
|---|---|---|---|
| Node.js | v22.23.4 | Runs Vite, TypeScript and the `zitejs` CLI | https://nodejs.org/en/download |
| npm | 10.9.9 | Package manager (the repo uses **npm workspaces** + `package-lock.json`) | Comes with Node.js |
| Git | 2.53.0 | Clone the repository, view history | https://git-scm.com/downloads |
| VS Code (optional) | any | Recommended editor | https://code.visualstudio.com/ |
| Modern browser | Chrome, Edge, Firefox or Safari (recent) | Open the app and DevTools | - |
| Zite workspace access | - | The database, sign-in and file uploads are **Zite platform services**; there is no local database to install | https://zite.com |

Not needed: pnpm, yarn, bun, Docker, MongoDB/PostgreSQL installation, Python.

## Verify
```bash
node --version   # expect v22.x
npm --version    # expect 10.x
git --version
```
**Expected:** each prints a version number. If you see "command not found", install the tool and open a new terminal.

## Troubleshooting
- Older Node (≤18) may fail with Vite 8 - install Node 22 LTS (or use `nvm install 22`).

Next: [02 · Project setup](02-project-setup.md)
