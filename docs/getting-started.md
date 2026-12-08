# Getting started

A **brain** is a private GitHub repo your team shares. Each person keeps their own AI (Claude, Codex, Cursor...)
and subscription; the brain keeps everyone and every AI up to date.

## What you need on each computer
- An AI that can run commands: Claude Code (Claude desktop app, **Code** tab), Codex, Cursor, VS Code Copilot or Antigravity.
- **Git**, **Node.js** (18 or newer) and the **GitHub CLI**. Your AI can install these for you.
- A GitHub account with access to the brain.

## 1. Create a brain (one person, once)
Pick one way:

- **Ask your AI** (Claude Code with the plugin, or Codex with the plugin, see below):
  > Create a team brain called our-brain for me.
- **GitHub template:** open the template repo, click **Use this template**, keep it **Private**, create it.
- **Command line:** `git clone https://github.com/ekodem/claude-workspace` then
  `node claude-workspace/cli/tb.mjs new our-brain --me "Your Name"`.

Then invite teammates: GitHub repo page > **Settings > Collaborators > Add people**.

## 2. Join a brain (everyone, once per computer)
Paste this to your AI, with your repo link and name filled in:
> Join the team brain at https://github.com/OWNER/our-brain on this computer: install Git, Node.js and GitHub CLI
> if they're missing, sign me in to GitHub, clone it, run `node .brain/tb.mjs setup --name "<my name>"` and
> `node .brain/tb.mjs doctor`, then tell me which folder to open.

You'll approve a GitHub sign-in in your browser once.

## 3. Work
1. Open the brain folder in your AI. **Claude Code:** new chat, choose the folder, say yes to "trust".
   **Codex:** open it there and approve the hooks with `/hooks`.
2. Say **"catch me up"**.
3. Work as normal. Your AI claims what it's editing, logs every change, and uploads automatically.
   When a teammate changes something, your AI tells you.

## Installing the plugins (optional; needed only to create/join from any chat)
- **Claude Code:** `/plugin marketplace add ekodem/claude-workspace`, then `/plugin install team-brain@claude-workspace`.
- **Codex:** `codex plugin marketplace add ekodem/claude-workspace`, then `/plugins` in Codex and install **Team Brain**.

## Good habits
- Keep each project in `projects/<name>/` with a README saying what it is and any project rules.
- Write `#private` in a chat you don't want saved for the team.
- Run `node .brain/tb.mjs doctor` whenever something seems off.
