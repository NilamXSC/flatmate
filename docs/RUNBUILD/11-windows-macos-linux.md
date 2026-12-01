# 11 · Windows, macOS and Linux

## Windows
- Install Node 22 LTS (.msi from nodejs.org) and Git for Windows.
- PowerShell / Windows Terminal:
  ```powershell
  cd C:\Users\<you>\flatmate
  npm install
  cd apps\flatmate
  npm run dev
  ```
- Command Prompt: same commands. Change drives with `D:`.
- Stop: `Ctrl + C`, then `Y` if asked "Terminate batch job".
- If PowerShell blocks `npm.ps1` scripts: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## macOS
```bash
# optional: Homebrew (https://brew.sh)
brew install node@22 git
cd ~/flatmate && npm install
cd apps/flatmate && npm run dev
```
Stop: `Ctrl + C`.

## Linux (Ubuntu/Debian example)
```bash
sudo apt update && sudo apt install -y git
# Node 22 via nvm (https://github.com/nvm-sh/nvm)
nvm install 22
cd ~/flatmate && npm install
cd apps/flatmate && npm run dev
```
Stop: `Ctrl + C`. The sandbox where commands were verified is Linux.

| Task | Windows | macOS / Linux |
|---|---|---|
| Path separator | `apps\flatmate` | `apps/flatmate` |
| Delete folder | `Remove-Item -Recurse -Force node_modules` | `rm -rf node_modules` |
| Find port user | `netstat -ano \| findstr :5173` | `lsof -i :5173` |

Previous: [10](10-running-in-other-editors.md) · Next: [12](12-testing-and-debugging.md)
