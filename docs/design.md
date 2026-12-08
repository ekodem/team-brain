# Design

## Goal
Give a team the collaboration features of a shared AI workspace (shared instructions, knowledge, chats, activity,
skills) while every member keeps their own AI vendor and subscription. Minimal setup, no server, nothing paid.

## Building blocks (state of the ecosystem, Dec 2026)
- **AGENTS.md** is the cross-vendor instructions file (Agentic AI Foundation / Linux Foundation). Codex, Cursor,
  Copilot and Antigravity CLI read it; Claude Code reads `CLAUDE.md`, which imports it with `@AGENTS.md`.
- **Lifecycle hooks** exist in Claude Code, Codex (on by default; project hooks in `.codex/hooks.json`, trusted
  via `/hooks`) and Antigravity CLI. Same JSON shape in Claude Code and Codex, so one program serves both.
- **Git** gives history, offline work, merging and access control for free.
- **Obsidian** reads a folder of Markdown as a vault; the Obsidian Git plugin syncs it.

## Brain layout
```
AGENTS.md  CLAUDE.md  Home.md  README.md  claims.md
members/<person>.md      feed/<person>.md      inbox/<person>.md      chats/<person>/*.md
projects/<name>/{README.md,tasks.md,decisions.md,notes/}
.brain/tb.mjs  .brain/config.json  .brain/.local/ (per-PC state, gitignored)
.claude/settings.json  .claude/skills/   .codex/hooks.json  .agents/skills/
```
Per-person files (feed, inbox, chats) mean two people almost never edit the same file, so merges stay clean.

## Sync model
- **Pull** (`git pull --rebase --autostash`) at session start and before every message.
- **News**: each PC remembers the last commit its AI was told about (`.brain/.local/state-<person>.json`).
  Commits by other people since then are summarised: commit list, new lines in shared notes, changed chats/files.
- **Push** after every AI turn: `git add -A`, drop files whose new lines match secret patterns, commit as
  `<Name>: <areas> (<time>)`, push; on rejection pull --rebase and retry.
- **Session end**: save the chat, then a detached `tb sync` (Codex gives SessionEnd hooks only ~1-3 seconds).

## Chats
The Stop hook passes `transcript_path`; `tb` extracts user and assistant text (Claude Code JSONL; Codex rollout
JSONL, best effort), drops tool calls and system reminders, and writes `chats/<person>/<date>-<session>.md`.
`#private` in any user message removes and skips that chat.

## Live wake-ups (experimental, opt-in)
Tested on Claude Code 2.1.296: an `asyncRewake` hook on **SessionStart or UserPromptSubmit blocks the session** until it
exits (the watcher would freeze startup), so it is never attached there. `tb live on` adds it to the person's own
`.claude/settings.local.json` as a **Stop** hook only (re-armed after every reply); the docs say Stop hooks with
`asyncRewake` run in the background, but this hasn't been verified in a signed-in session yet.
`tb watch`: every 60 s it
fetches; if `origin` has commits by someone else that this PC hasn't been told about, it prints a short note to stderr and
exits 2, which wakes Claude (even when idle) with that note as a system reminder. A lock file keeps only the newest watcher
per person alive; each gives up after 55 minutes (hook timeout 60 minutes).

## Alerts
`.github/workflows/team-brain-alerts.yml` runs on every push when the `TEAM_BRAIN_WEBHOOK` secret exists. It checks out
`.brain/` only and runs `tb notify`, which posts one line per commit to Discord or Slack. `tb alerts set <url>` sends a test
message and stores the URL as the secret, so it never enters the brain.

## MCP server
`tb mcp` speaks MCP (JSON-RPC over stdio) and wraps the CLI: catchup, log, claim, release, message, inbox, search, sync,
read and write (paths confined to the brain, secrets refused). Configs: `.cursor/mcp.json`, `.vscode/mcp.json`,
`.agents/mcp_config.json`.

## Phase 3 (0.3.0)
- Done: GitHub template repo (`scripts/build-template.mjs --push`), Codex plugin packaging (portable `plugin.json`,
  `.agents/plugins/marketplace.json`, icon/logo), `tb doctor`, full docs (`docs/`), launch checklist.
- Deliberately not done:
  - **Single-file binary.** The join flow installs Node.js automatically, Codex users already have it, and a binary
    would need per-OS builds and signing; revisit if teams ask.
  - **Hosted dashboard / docs site.** `Home.md` in Obsidian is the dashboard; GitHub renders `docs/`. A site needs the
    repo public first.
- Waiting on the owner: making the repos public and submitting to the Claude and Codex plugin directories
  (see `launch-checklist.md`); verifying Cursor hooks (Cursor's docs currently redirect elsewhere).
