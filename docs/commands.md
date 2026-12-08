# Commands

Run inside a brain folder as `node .brain/tb.mjs <command>` (shown as `tb` here). AIs run these for you.

| Command | What it does |
|---|---|
| `tb catchup` | Pull the latest; show team news since you last looked, active claims, your inbox, recent activity, projects. |
| `tb sync` | Pull, then upload everything. Files that look like they contain secrets are held back with a warning. |
| `tb log "<title>" [--project p] [--details "..."] [--client claude]` | Add an entry to your feed (newest first) and upload. |
| `tb claim "<what>" [--hours 2]` | Tell the team you're working on something; shows other active claims. Claims expire on their own. |
| `tb release ["<what>"]` | Drop all your claims, or only the ones matching. |
| `tb msg <person> "<text>"` | Leave a message in a teammate's inbox; their AI sees it at its next session. |
| `tb inbox [--done]` | Show your unread messages, or mark them all handled. |
| `tb search "<text>"` | Search notes, feeds, projects and saved chats. |
| `tb project new <name>` | Create `projects/<name>/` with README, tasks, decisions and notes. |
| `tb setup --name "<Name>" [--ai "Codex"]` | Sign this computer's work as you (once per computer). |
| `tb doctor` | Check this computer's setup and say exactly what to fix. |
| `tb update` | Upgrade the brain's tool, hook and MCP files, alerts workflow and core rules from the kit. |
| `tb alerts set <webhook-url>` / `tb alerts off` | Post every change to a Discord or Slack channel (URL kept as a GitHub secret). |
| `tb mcp [--client cursor]` | Run as an MCP server for AI apps that use MCP. |
| `tb live on` / `tb live off` | Experimental: wake an idle Claude Code when a teammate pushes (just you, this PC). |
| `tb watch` | The background watcher behind `tb live`. |
| `tb hook <client> <event>` | Used by the hooks (Claude Code, Codex, Antigravity). |
| `tb save-chat <transcript> [--client claude]` | Save a chat transcript by hand. |
| `tb notify --event <file>` | Used by the alerts GitHub Action. |

From the kit (not inside a brain): `node cli/tb.mjs new <name> --me "<Name>" [--dir <parent>] [--no-github]`
and `node cli/tb.mjs join <repo-url> --me "<Name>" [--dir <parent>]`.

## MCP tools
`brain_catchup`, `brain_log`, `brain_claim`, `brain_release`, `brain_message`, `brain_inbox`, `brain_search`,
`brain_sync`, `brain_read` (any file in the brain), `brain_write` (a `.md` note in the brain; uploads straight away).
