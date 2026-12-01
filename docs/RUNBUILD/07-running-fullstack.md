# 07 · Running the Full Stack

Because frontend + backend share one server and the database is managed, **one terminal and one command** run everything.

## Method A - VS Code integrated terminal
Terminal 1:
```bash
cd apps/flatmate
npm run dev
```
Terminal 2 (optional, for checks while it runs):
```bash
cd apps/flatmate
npm run typecheck
```
Terminal 3 (database): **Not needed** - the database is remote.

## Method B - Separate terminal windows
Use Command Prompt, PowerShell, macOS Terminal or a Linux terminal; the commands are identical:
```bash
cd path/to/flatmate/apps/flatmate
npm run dev
```

## Method C - Single command
`npm run dev` in `apps/flatmate` **is** the single command. No `start:all` script exists.

## Method D - Docker
**Unavailable** - no `Dockerfile` or compose file exists.

## Method E - Zite editor (recommended, fully supported)
Open the workspace in the Zite editor; the **Preview** runs the latest build with the real database and sign-in.

## Expected result
Visit the printed URL → landing page → **Sign in** → email code → onboarding/dashboard.

Previous: [06](06-running-the-backend.md) · Next: [08](08-build-and-production.md)
