# Installation Guide

Flatmate is a Zite workspace monorepo. The primary development environment is the **Zite editor** (code + preview + database). Local work is possible for reading code and type-checking.

## Requirements
- Node.js 22 (the sandbox uses v22.23.4)
- npm (workspaces)
- Access to the Zite workspace (database, auth and uploads are platform services)

## Steps
```bash
# 1. Clone the workspace repository (from your Zite / Git remote)
git clone <your-repo-url> flatmate && cd flatmate

# 2. Install dependencies for all workspaces
npm install

# 3. Type-check the app (regenerates route tree and generated types)
cd apps/flatmate
npm run typecheck
```

## Scripts (actual, `apps/flatmate/package.json`)
| Script | Command | Note |
|---|---|---|
| `npm run dev` | `vite dev` | Needs Zite platform bindings; use the Zite editor preview for a working app |
| `npm run build` | `vite build` | The platform builds on publish |
| `npm run typecheck` | `zitejs check` | Recommended local check |

Root script: `npm run typecheck` → `zitejs check`.

## Database setup
Tables already exist in the workspace's Zite Database - see [../09-deployment/database-setup.md](../09-deployment/database-setup.md).

## Demo data
Demo profiles already exist. Demo matches/conversations are seeded automatically when a member publishes a profile - see [accounts-and-credentials](accounts-and-credentials.md).

## Tests
No automated test suite exists. See [../08-testing/testing-strategy.md](../08-testing/testing-strategy.md).
