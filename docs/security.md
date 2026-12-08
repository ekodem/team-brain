# Privacy and security

## Who can see what
- A brain is a **private** GitHub repo. Only people you add as collaborators can read it.
- Everything in the brain is visible to **every** member: notes, feeds, inboxes, claims and **saved chats**.
- Chats are saved automatically from Claude Code and Codex. Write `#private` anywhere in a chat to keep it out
  (if it was already saved, it is removed at the next save). Git history still holds earlier versions.

## Secrets
- Before every upload, `tb` scans new lines for API keys, tokens, private keys and Discord/Slack webhook URLs
  (patterns for OpenAI, Anthropic, GitHub, AWS, Google, Slack, Discord). A file that matches is **not uploaded**,
  and your AI is told which file and why.
- It's a safety net, not a guarantee: never paste passwords or keys into the brain or into chats.
- The alerts webhook is stored as a **GitHub Actions secret**, never in the brain.

## Hooks run code on your computer
- The brain's hooks run `node .brain/tb.mjs` on your computer with your permissions. Claude Code asks you to trust the
  folder, and Codex asks you to approve the hooks, before they run. Codex asks again whenever the hook file changes.
- Only join brains from people you trust, and review changes to `.brain/`, `.claude/`, `.codex/` and `.agents/`
  (`git log -p -- .brain .claude .codex .agents`).

## Data leaves your computer only to
- GitHub (the brain repo), and
- the Discord/Slack channel you choose for alerts (one line per change: who and what), if you turn alerts on.
Each person's AI provider processes what their own AI reads, as usual.
