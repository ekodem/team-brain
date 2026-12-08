# Claude Workspace: Team Brain

**Shared memory and live coordination for teams whose members use different AIs and subscriptions.**
Eko uses Claude, Akif uses Codex, someone else uses Cursor: everyone keeps their own plan, and one private Git
repo (the *brain*) keeps all of them, and their AIs, in step. No server, no extra subscription.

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
