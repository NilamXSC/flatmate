# 04 · Installation Commands

All commands run in the **project root**.

| Command | When | Expected |
|---|---|---|
| `npm install` | First install / after pulling changes | Installs all workspace packages, updates lockfile if needed |
| `npm ci` | Clean, reproducible install from `package-lock.json` | Deletes `node_modules` and installs exact locked versions |
| `npm install <pkg> -w apps/flatmate --ignore-scripts` | Add a package to the app | Updates `apps/flatmate/package.json` and the lockfile |

```bash
npm install
# or, for a clean reproducible install:
npm ci
```

Frontend/backend separate installs: **Not applicable** (single app).

Previous: [03](03-environment-configuration.md) · Next: [05](05-running-the-frontend.md)
