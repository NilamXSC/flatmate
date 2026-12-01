# 10 · Running in Other Editors and Terminals

The commands are **the same everywhere** - editors only open the folder and provide a terminal. None of these editors has special Flatmate build support.

| Environment | How to open | Run |
|---|---|---|
| VS Code | [09](09-running-in-vscode.md) | `npm run dev` |
| WebStorm / IntelliJ IDEA (Ultimate, JS plugin) | File → Open → project root; it detects `package.json` scripts (npm tool window) | double-click `dev` under `apps/flatmate` or use the terminal |
| Cursor / Windsurf / Antigravity (VS Code-based) | File → Open Folder | integrated terminal, same as VS Code |
| Windows Terminal / PowerShell / Command Prompt | `cd C:\path\to\flatmate\apps\flatmate` | `npm run dev` |
| macOS Terminal / Linux terminal | `cd ~/path/to/flatmate/apps/flatmate` | `npm run dev` |

Only VS Code-style workflows were described from general tool behaviour; none of these editors were tested specifically.

Previous: [09](09-running-in-vscode.md) · Next: [11](11-windows-macos-linux.md)
