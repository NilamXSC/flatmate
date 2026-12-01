# 09 · Running Flatmate in VS Code

1. Install VS Code from https://code.visualstudio.com/ and open it.
2. **File → Open Folder…** → select the project root (the folder containing `package.json` and `apps/`).
3. Open the terminal: `` Ctrl + ` `` (macOS: `` Ctrl + ` `` as well).
4. Verify tools:
   ```bash
   node --version
   npm --version
   ```
5. Install: `npm install`
6. Environment: make sure `.env.local` exists ([03](03-environment-configuration.md)).
7. Start (frontend + backend together):
   ```bash
   cd apps/flatmate
   npm run dev
   ```
8. `Ctrl + click` the `http://localhost:5173/` link.
9. Stop with `Ctrl + C`.

**Multiple terminals:** click **+** in the terminal panel (or `` Ctrl + Shift + ` ``) - use one for `npm run dev`, another for `npm run typecheck`.

## Extensions (all optional)
| Extension | Why |
|---|---|
| Tailwind CSS IntelliSense | Class name autocomplete |
| ESLint | Not configured in this project - optional |
| Prettier | Formatting (no project config) |
| Markdown Preview Mermaid Support | View diagrams in `docs/` |

Previous: [08](08-build-and-production.md) · Next: [10](10-running-in-other-editors.md)
