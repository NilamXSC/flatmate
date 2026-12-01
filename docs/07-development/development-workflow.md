# Development Workflow

1. Make changes in the Zite editor (AI-assisted or code editor) or locally.
2. Run `npm run typecheck` in `apps/flatmate`.
3. Verify in the editor preview (preview runs use the latest build).
4. Inspect data in the Zite Database UI.
5. Check server-function logs in the app's Logic tab.
6. Publish from the editor when ready.

Git history is maintained by the platform (one commit per editing turn). Schema changes are made through the Zite Database, which regenerates `.zite/db.ts`.
