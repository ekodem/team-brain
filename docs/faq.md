# FAQ and troubleshooting

**Is this a shared live chat?** No. Each person talks to their own AI. The AIs share one memory (the brain), and see
each other's changes before every message (Claude Code also gets woken up within about a minute when idle).

**Does it work in normal website chats?** No: the AI must be able to run commands or use MCP tools (Claude Code,
Codex, Cursor, Copilot, Antigravity, the Claude desktop app via MCP).

**What does it cost?** Nothing extra. Each person pays for their own AI. GitHub private repos are free; the alerts
Action uses a few seconds of the free monthly Actions minutes per change.

**Two people edited the same thing.** Feeds, inboxes and chats are per person, so they rarely clash. If Git can't merge
automatically, `tb` says so: run `git pull --rebase`, keep **both** sides, then `tb sync`. Claims prevent most clashes.

**I'm offline.** Work normally; `tb` warns it couldn't reach GitHub and uploads next time.

**`node: command not found` in a hook.** Install Node.js LTS (Windows: `winget install OpenJS.NodeJS.LTS`), restart the app.

**The AI didn't log or claim.** Remind it once ("follow AGENTS.md"); the rules ask it to log every change.

**Something's off.** `node .brain/tb.mjs doctor` checks Node, Git, your name, access to the repo, hooks and uploads,
and says exactly what to fix.

**Upgrading.** `node .brain/tb.mjs update` (brains from 0.1.0: run it twice), check `git diff`, then `tb sync`.
Claude Code and Codex may ask you to approve the changed hooks.

**Can different teams share one brain?** Use one brain per team, with a folder per project in `projects/`.
