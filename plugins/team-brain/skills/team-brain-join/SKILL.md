---
name: team-brain-join
description: Use when the user wants to join an existing Team Brain (a shared team workspace/brain repo) on this computer, or set up a new computer for one.
---

# Join a Team Brain

1. **Tools.** Check `git --version`, `node --version` (18+), and `gh auth status`. Install what's missing after telling
   the user (Windows: `winget install Git.Git`, `winget install OpenJS.NodeJS.LTS`, `winget install GitHub.cli`).
   GitHub sign-in is the user's step: `gh auth login --web` in a terminal they can see, then `gh auth setup-git`.
   They must have accepted the GitHub invite to the brain's repo.
2. **Ask** for the brain's repo URL (if not given) and the user's name as teammates know them.
3. **Download it:** `git -c core.longpaths=true clone <repo-url> <folder>`. Use `C:\dev\<repo-name>` on Windows if
   `C:\dev` exists, otherwise `~/TeamBrains/<repo-name>`. If it's already there, `git pull` instead.
4. **Sign in:** in that folder run `node .brain/tb.mjs setup --name "<Name>" --ai "<this AI>"`,
   then `node .brain/tb.mjs sync` and `node .brain/tb.mjs doctor` (fix anything it flags).
5. **Tell the user**, simply: "Start a new chat and choose the folder <folder>. Say yes when it asks to trust it.
   Then type: catch me up." Codex users: open Codex in that folder and approve its hooks with `/hooks`.

Message a teammate can paste to their own AI (fill in the URL):
> Join the team brain at <repo-url> on this computer: install Git, Node.js and GitHub CLI if missing, sign me in to
> GitHub, clone it, run `node .brain/tb.mjs setup --name "<my name>"`, then tell me which folder to open.
