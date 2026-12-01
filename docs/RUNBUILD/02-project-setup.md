# 02 · Project Setup

Flatmate is an **npm workspaces monorepo**. There are **no separate frontend and backend folders**: one app, `apps/flatmate`, contains pages (frontend) and server functions (backend).

```text
.                       ← project root: run npm install here
├── package.json        ← workspaces: apps/*, automations/*, packages/*
├── package-lock.json   ← lockfile (npm)
├── apps/flatmate/      ← THE app (frontend + backend)
│   ├── src/routes/     ← pages (frontend)
│   └── src/lib/*.functions.ts ← server functions (backend)
├── packages/components ← shared UI components
└── .zite/db.ts         ← generated database SDK
```

## Steps
```bash
git clone <repository-url> flatmate
cd flatmate
npm install
```
- Dependencies are installed into the root `node_modules/` (workspaces are linked there).
- Environment values live in `.env.local` - see [03](03-environment-configuration.md).

## Verify
```bash
cd apps/flatmate
npm run typecheck
```
**Expected (verified):** `route tree ✓`, `tsgo --noEmit ✓`, `loaders ✓`, `All apps pass.`

## Troubleshooting
- `ERESOLVE` peer errors: the repo's `.npmrc` sets `legacy-peer-deps`; make sure you run `npm install` from the **root**.

Previous: [01](01-prerequisites.md) · Next: [03](03-environment-configuration.md)
