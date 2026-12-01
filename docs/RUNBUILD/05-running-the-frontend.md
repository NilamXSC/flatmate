# 05 · Running the Frontend

In Flatmate the frontend and backend are served by **one dev server** (Vite + TanStack Start). "Starting the frontend" starts both.

## Start
```bash
cd apps/flatmate
npm run dev        # runs: vite dev
```
**Expected (verified in sandbox):**
```text
Using secrets defined in .env.local
VITE v8.3.4  ready in ~7600 ms
➜  Local:   http://localhost:5173/
```
Open the **Local** URL printed in your terminal. 5173 is Vite's default; if it is busy Vite picks the next free port (5174…) - always use the printed URL.

## Stop / restart
- Stop: press `Ctrl + C` in the terminal.
- Restart: `Ctrl + C`, then `npm run dev` again.

## Build
```bash
npm run build      # runs: vite build
```
See [08](08-build-and-production.md).

## Preview
`npm run preview` - **Not configured** (no `preview` script exists).

## Troubleshooting
- Expose to phone on same Wi-Fi: `npx vite dev --host` (Vite flag; not separately tested).

Previous: [04](04-installation-commands.md) · Next: [06](06-running-the-backend.md)
