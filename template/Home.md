# Team Brain

Shared memory for our team and our AIs. Every person uses their own AI and subscription; everything syncs
through Git. Rules for the AIs: [[AGENTS]].

## Team
<!-- team-brain:members -->
- (none yet)
<!-- /team-brain:members -->

## Projects
<!-- team-brain:projects -->
- (none yet: `tb project new <name>`)
<!-- /team-brain:projects -->

## Right now
- [[claims|Who's working on what]]
- Each member's page links to their feed (what they did) and inbox (messages for them).
- Saved AI chats: `chats/<person>/`

## Using this brain
- **With an AI:** open this folder in Claude Code or Codex (trust the folder when asked). Other AIs
  (Cursor, Copilot, Antigravity) read `AGENTS.md` and run `node .brain/tb.mjs sync` themselves.
- **In Obsidian (optional):** Open folder as vault, pick this folder. Then Settings > Community plugins > install
  **Git** (by Vinzent) > enable it, turn on "Pull on startup", and set "Auto commit-and-sync interval" to 2 minutes.
- **Commands:** `node .brain/tb.mjs help`
