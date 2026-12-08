<p align="center"><img src="plugins/team-brain/assets/logo.png" width="96" alt="Team Brain logo"></p>

<h1 align="center">Team Brain</h1>

<p align="center"><b>One shared brain for a team whose members use different AIs.</b><br>
Claude Code · Codex · Cursor · GitHub Copilot · Antigravity · Obsidian</p>

<p align="center">
  <img alt="Version 0.3.1" src="https://img.shields.io/badge/version-0.3.1-7c3aed">
  <img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-22c55e">
  <img alt="Windows, macOS, Linux" src="https://img.shields.io/badge/runs%20on-Windows%20%7C%20macOS%20%7C%20Linux-0ea5e9">
  <img alt="No server" src="https://img.shields.io/badge/server-none-f59e0b">
  <img alt="Standard AGENTS.md" src="https://img.shields.io/badge/rules-AGENTS.md-64748b">
</p>

Everyone keeps their own AI and their own subscription. Team Brain turns a **private GitHub repo** into the team's
shared memory: rules every AI follows, what everyone is doing, who's working on what, messages, saved chats and live
updates, so each person's AI always knows what the others did. Open the same folder in **Obsidian** to browse it as a
second brain. No server, no extra subscription, nothing to host.

**Requirements:** Git, Node.js 18+ and a GitHub account. That's all it installs; no packages, no accounts, no services.
**Works on:** Windows, macOS and Linux, wherever your AI coding tool runs. Phones: browse and edit through Obsidian.
**Built on:** Git + GitHub (private repo; Actions for optional alerts) · one dependency-free Node.js program
(`.brain/tb.mjs`) · plain Markdown · the `AGENTS.md` standard · Claude Code / Codex / Antigravity hooks · MCP.

| Claude Team/Workspace feature | Team Brain |
|---|---|
| Shared project instructions | `AGENTS.md` (read by Codex, Cursor, Copilot, Antigravity) + `CLAUDE.md` |
| Shared knowledge and files | `projects/<name>/` notes, tasks, decisions, files |
| Shared chats | every AI chat saved to `chats/<person>/` automatically (`#private` opts out) |
| See teammates' activity | per-person feeds; a **TEAM BRAIN UPDATE** appears in your AI before your next message (optional, experimental: wake an idle Claude with `tb live on`) |
| Notifications | optional Discord/Slack channel: every change posted by a GitHub Action (`tb alerts set <webhook>`) |
| Use from any AI app | built-in **MCP server** (`tb mcp`): Cursor, Copilot, Antigravity, Claude desktop chat |
| Avoid stepping on each other | `claims.md` with expiring claims |
| Messages | per-person inboxes your teammate's AI reads at start |
| Shared skills and plugins | `.claude/skills/` + `.agents/skills/` travel with the brain |
| Admin, members | GitHub collaborators + `members/` |
| Human view | open the folder in **Obsidian** (graph, search, phone) |

## Quick start

**Create a brain** (once per team), any of:
- **Template:** open [team-brain-template](https://github.com/ekodem/team-brain-template), click **Use this template**, keep it private.
- **Claude Code plugin:** `/plugin marketplace add ekodem/claude-workspace`, `/plugin install team-brain@claude-workspace`,
  then ask: *"Create a team brain called our-brain for me."*
- **Codex plugin:** `codex plugin marketplace add ekodem/claude-workspace`, install **Team Brain** from `/plugins`, then ask the same.
- **By hand:** `git clone https://github.com/ekodem/claude-workspace && node claude-workspace/cli/tb.mjs new our-brain --me "Your Name"`

**Join a brain** (once per PC). Paste to any AI that can run commands:
> Join the team brain at https://github.com/OWNER/our-brain on this computer: install Git, Node.js and GitHub CLI
> if missing, sign me in to GitHub, clone it, run `node .brain/tb.mjs setup --name "<my name>"` and
> `node .brain/tb.mjs doctor`, then tell me which folder to open.

Then open that folder in your AI and trust it.

**Docs:** [Getting started](docs/getting-started.md) · [Commands](docs/commands.md) · [Each AI](docs/clients.md) ·
[Privacy & security](docs/security.md) · [FAQ](docs/faq.md) · [Design](docs/design.md) · [Launch checklist](docs/launch-checklist.md)

## How it works
```
 Eko (Claude Code) --hooks--+                      +--hooks-- Akif (Codex)
                            |-- private Git repo --|
 Sam (Cursor) --AGENTS.md---+   (the brain)        +-- Obsidian (humans, any device)
```
- **`.brain/tb.mjs`**: one dependency-free Node program inside every brain: `catchup`, `sync`, `log`, `claim`,
  `release`, `msg`, `inbox`, `search`, `project new`, `setup`, `update`.
- **Claude Code** (`.claude/settings.json`) and **Codex** (`.codex/hooks.json`) hooks: catch-up at session start,
  team news before every message, upload + chat save after every turn, final save at session end.
- **Live wake-ups (experimental, opt-in per person: `tb live on`)**: a background watcher attached after each Claude Code reply
  checks GitHub every minute and wakes Claude when a teammate pushes. Not yet verified in a signed-in Claude session.
- **Antigravity** hooks (`.agents/hooks.json`) catch up at start and upload after each turn.
- **MCP server** (`tb mcp`) gives any MCP client the same tools: `brain_catchup`, `brain_log`, `brain_claim`, `brain_release`,
  `brain_message`, `brain_inbox`, `brain_search`, `brain_sync`, `brain_read`, `brain_write`. Configs ship for Cursor, VS Code and Antigravity.
- **Alerts**: `.github/workflows/team-brain-alerts.yml` posts each push to Discord or Slack once `tb alerts set <webhook>` is run.
- **Other AIs** follow `AGENTS.md` and run `tb sync` themselves.
- Uploads skip files that look like they contain secrets (API keys, tokens, private keys, webhook URLs).

## Supported clients
| Client | Rules | Automatic sync | Saved chats | Status |
|---|---|---|---|---|
| Claude Code (desktop app Code tab, CLI, IDE) | `CLAUDE.md` -> `AGENTS.md` | hooks (+ optional wake-ups) | yes | hooks tested in real Claude Code; wake-ups experimental |
| OpenAI Codex (CLI, app) | `AGENTS.md` | hooks (approve once with `/hooks`) | yes (best effort) | tested with simulated Codex input |
| Antigravity CLI | `AGENTS.md` | hooks (`.agents/hooks.json`) + MCP | not yet | built to docs, untested |
| Cursor | `AGENTS.md` | MCP tools (`.cursor/mcp.json`) | not yet | untested |
| GitHub Copilot (VS Code) | `AGENTS.md` | MCP tools (`.vscode/mcp.json`) | not yet | untested |
| Claude desktop chat tab | n/a | MCP tools (add server manually) | no | untested |
| Obsidian | n/a | Obsidian Git plugin | read only | n/a |

## Limits (honest)
- No single live chat shared between people. Updates arrive before your next message, not instantly.
- Works in AI *coding* tools (they can run commands), not in plain website chats.
- Everyone needs Git, Node.js 18+ and access to the private repo.
- Saved chats are visible to the whole team; use `#private` for anything personal.

See [docs/design.md](docs/design.md) for the design and roadmap. MIT licensed.
