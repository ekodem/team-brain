# Using each AI with a brain

Every brain ships the files below; nothing needs installing beyond Git and Node.js.

## Claude Code (Claude desktop app Code tab, terminal, IDE)
- Reads `CLAUDE.md`, which pulls in `AGENTS.md`. Skills in `.claude/skills/` load automatically.
- Hooks (`.claude/settings.json`): catch-up at start, team news before every message, upload + chat save after every
  reply, final save at the end. Optional and experimental: `node .brain/tb.mjs live on` wakes an idle Claude when a
  teammate pushes (per person; `live off` to stop).
- First time: start a chat in the brain folder and accept **trust this folder**.

## OpenAI Codex (CLI and app)
- Reads `AGENTS.md`; skills in `.agents/skills/`.
- Hooks (`.codex/hooks.json`): same events as Claude Code (no watcher). Approve them once with `/hooks`; Codex asks
  again whenever the hook file changes (e.g. after `tb update`).
- Plugin: `codex plugin marketplace add ekodem/claude-workspace`, then install **Team Brain** from `/plugins`.

## Antigravity CLI (Google; replaced Gemini CLI in June 2026)
- Reads `AGENTS.md`. Hooks in `.agents/hooks.json` (catch-up at start, upload after each turn).
- MCP tools via `.agents/mcp_config.json`.
- Status: built to Antigravity's docs; not yet tested on a real install.

## Cursor
- Reads `AGENTS.md`. MCP tools via `.cursor/mcp.json` (enable the `team-brain` server in Cursor's MCP settings).
- No automatic hooks yet: the rules tell the AI to run `tb catchup` at the start and `tb sync` after changes.
- Status: untested.

## GitHub Copilot (VS Code)
- Reads `AGENTS.md`. MCP tools via `.vscode/mcp.json` (start the `team-brain` server when VS Code offers).
- Status: untested.

## Claude desktop app, Chat tab
The Chat tab can't run hooks, but it can use the MCP tools. Settings > Developer > Edit config, then add (use your
brain's full path):
```json
{
  "mcpServers": {
    "team-brain": { "command": "node", "args": ["C:\\dev\\our-brain\\.brain\\tb.mjs", "mcp", "--client", "claude"] }
  }
}
```
Restart the app; ask "catch me up from the team brain".

## Obsidian (for humans)
Open the brain folder as a vault. Install the community plugin **Git** (by Vinzent), turn on "Pull on startup" and set
"Auto commit-and-sync interval" to 2 minutes. `Home.md` is the dashboard.

## Anything else
Any AI that can run shell commands can follow `AGENTS.md`. Any MCP client can run `node .brain/tb.mjs mcp`.
