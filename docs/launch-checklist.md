# Public launch checklist

Everything is ready; these steps are the owner's call because they make the project public.

1. **Use it for a few days** with your own team (Claude Code + Codex) and fix anything rough.
2. **Real-client checks still open:** Claude Code wake-ups (`tb live on`) in a real signed-in chat: confirm a reply never waits on the watcher, then consider turning it on by default; Codex hooks on a real install;
   Antigravity, Cursor and Copilot MCP configs.
3. **Make the repos public:** `ekodem/team-brain` (kit) and `ekodem/team-brain-template` (template). (Done 2026-12-08.)
   Before that, check the history has no personal data (`git log -p`).
4. **Claude Code plugin directory:** submit `plugins/team-brain` (Claude's plugin directory / Anthropic Directory).
5. **Codex plugin directory:** submit the same folder (it has a portable `plugin.json`, icon and logo, and no hooks,
   so it's eligible).
6. **Obsidian:** optional community listing later; brains already work as vaults.
7. **Announce:** README GIF of two people on different AIs syncing; post the template link.
8. **After launch:** watch issues; release with `node scripts/build-template.mjs --push` after each kit change.
