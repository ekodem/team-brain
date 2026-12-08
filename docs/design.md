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

## Roadmap
- **Phase 2**: background watcher that wakes an idle Claude when a teammate pushes (`asyncRewake` hook);
  Discord/Slack activity feed via a GitHub Action; Antigravity and Cursor hook adapters; MCP server exposing the
  `tb` commands to clients without a shell.
- **Phase 3**: GitHub template repo, plugin directory listings, single-file binary (no Node needed), docs site.
