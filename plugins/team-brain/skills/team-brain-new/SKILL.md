---
name: team-brain-new
description: Use when the user wants to create a new Team Brain (a shared workspace/brain/vault so several people and their different AIs can collaborate), or start a shared workspace for a team or project.
---

# Create a Team Brain

1. **Tools.** Check `git --version`, `node --version` (18+), and `gh auth status`. If something is missing,
   tell the user what you'll install and do it (Windows: `winget install Git.Git`, `winget install OpenJS.NodeJS.LTS`,
   `winget install GitHub.cli`). GitHub sign-in is the user's step: run `gh auth login --web` in a terminal they can
   see, then `gh auth setup-git`.
2. **Ask** for the brain's name (short, like `acme-brain`) and the user's name (how teammates will see them).
3. **Get the kit** into a temporary folder:
   `git clone --depth 1 https://github.com/ekodem/claude-workspace "<temp>/claude-workspace"`
4. **Create it:** `node "<temp>/claude-workspace/cli/tb.mjs" new <brain-name> --me "<Name>" --ai "<this AI, e.g. Claude Code or Codex>"`
   This makes the folder (Windows: `C:\dev\<brain-name>` if `C:\dev` exists, else `~/TeamBrains/<brain-name>`),
   a private GitHub repo, and pushes it. Add `--dir <parent>` to choose where.
5. **Invite teammates** (ask the user for each GitHub username, and confirm before sending):
   `gh api -X PUT repos/<owner>/<brain-name>/collaborators/<username> -f permission=push`
6. **Tell the user**, simply: which folder was made; to start a new chat in that folder and trust it (Codex: open it and
   approve the hooks with `/hooks`); then run `node .brain/tb.mjs doctor` there to check everything; and the message
   teammates paste to their own AI (see the team-brain-join skill), with the repo URL filled in.
