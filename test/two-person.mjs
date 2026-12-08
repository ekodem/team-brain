// Two-person end-to-end test using a local bare repo as "GitHub". Run: node test/two-person.mjs
// Eko (Claude Code hooks) and Akif (Codex hooks) share one brain; checks sync, news, claims, inbox,
// chat saving (#private too) and the secret guard. Leaves nothing behind.
import { spawnSync, spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-test-'));
let failed = 0;
const ok = (cond, what) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${what}`); if (!cond) failed++; };
const sh = (cmd, args, cwd, input) => {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', input, windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
const tb = (brain, args, input) => sh(process.execPath, [path.join(brain, '.brain', 'tb.mjs'), ...args], brain, input);
const hook = (brain, client, ev, payload = {}) => {
  const r = tb(brain, ['hook', client, ev], JSON.stringify(payload));
  try { return r.out.trim() ? JSON.parse(r.out) : {}; } catch { return { raw: r.out }; }
};

try {
  const origin = path.join(TMP, 'origin.git');
  sh('git', ['init', '-q', '--bare', '-b', 'main', origin], TMP);

  // Eko creates the brain (no GitHub), points it at the local "GitHub"
  let r = sh(process.execPath, [path.join(KIT, 'cli', 'tb.mjs'), 'new', 'test-brain', '--me', 'Eko', '--ai', 'Claude Code', '--dir', TMP, '--no-github'], TMP);
  const eko = path.join(TMP, 'test-brain');
  ok(fs.existsSync(path.join(eko, '.brain', 'tb.mjs')) && fs.existsSync(path.join(eko, 'members', 'eko.md')), 'new: brain created with Eko as member');
  sh('git', ['config', 'user.email', 'eko@example.invalid'], eko);
  sh('git', ['remote', 'add', 'origin', origin], eko);
  ok(sh('git', ['push', '-q', '-u', 'origin', 'main'], eko).code === 0, 'brain pushed to the shared repo');
  ok(/\[\[members\/eko\|Eko\]\]/.test(fs.readFileSync(path.join(eko, 'Home.md'), 'utf8')), 'Home.md lists Eko');

  // Akif joins
  r = sh(process.execPath, [path.join(eko, '.brain', 'tb.mjs'), 'join', origin, '--me', 'Akif', '--ai', 'Codex', '--dir', path.join(TMP, 'akif-pc')], TMP);
  const akif = path.join(TMP, 'akif-pc', 'origin');
  sh('git', ['config', 'user.email', 'akif@example.invalid'], akif);
  ok(fs.existsSync(path.join(akif, 'members', 'akif.md')), 'join: Akif cloned and set up');
  tb(akif, ['sync', '--quiet']);

  // Eko's session start sees Akif joined
  let o = hook(eko, 'claude', 'session-start', { session_id: 'aaaa1111' });
  const ctx = o.hookSpecificOutput?.additionalContext || '';
  ok(o.hookSpecificOutput?.hookEventName === 'SessionStart' && /You are working for Eko/.test(ctx), 'Claude session-start: brief injected');
  ok(/TEAM BRAIN UPDATE/.test(ctx) && /Akif/.test(ctx), 'Claude session-start: shows Akif joined');

  // Akif project + claim + log + message (Codex side)
  tb(akif, ['project', 'new', 'Website']);
  r = tb(akif, ['claim', 'website homepage', '--hours', '2']);
  ok(/Claimed/.test(r.out), 'claim recorded');
  tb(akif, ['log', 'Built the homepage hero', '--project', 'website', '--details', 'Added hero section; tested in browser', '--client', 'codex']);
  tb(akif, ['msg', 'eko', 'Can you review the homepage copy?']);

  // Eko: next message shows the update, inbox and claim
  o = hook(eko, 'claude', 'prompt', {});
  const news = o.hookSpecificOutput?.additionalContext || '';
  ok(/TEAM BRAIN UPDATE/.test(news) && /Built the homepage hero/.test(news), 'Claude prompt: teammate log shown');
  ok(/review the homepage copy/.test(news), 'Claude prompt: message shown');
  o = hook(eko, 'claude', 'prompt', {});
  ok(!o.hookSpecificOutput, 'Claude prompt: no repeat when nothing new');
  r = tb(eko, ['catchup']);
  ok(/Akif: website homepage/.test(r.out) && /review the homepage copy/.test(r.out), 'catchup: claim + inbox visible');

  // Eko works in Claude: a Stop hook saves the chat and uploads
  const tr = path.join(TMP, 'claude-transcript.jsonl');
  fs.writeFileSync(tr, [
    { type: 'user', timestamp: '2026-12-08T20:00:00Z', message: { role: 'user', content: 'Review Akif\'s homepage copy please' } },
    { type: 'user', isMeta: true, message: { role: 'user', content: '<command-name>x</command-name>' } },
    { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: 'Looks good; tightened the headline.' }, { type: 'tool_use', name: 'Edit', input: {} }] } },
    { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'ok' }] } },
  ].map((x) => JSON.stringify(x)).join('\n'));
  fs.writeFileSync(path.join(eko, 'projects', 'website', 'notes', 'copy.md'), '# Copy review\nHeadline tightened.\n');
  o = hook(eko, 'claude', 'stop', { session_id: 'bbbb2222cccc', transcript_path: tr });
  ok(/uploaded/.test(o.systemMessage || ''), 'Claude stop: uploaded');
  const chat = path.join(eko, 'chats', 'eko', '2026-12-08-bbbb2222.md');
  const chatText = fs.existsSync(chat) ? fs.readFileSync(chat, 'utf8') : '';
  ok(/Review Akif's homepage copy/.test(chatText) && /tightened the headline/.test(chatText) && !/tool_use|command-name/.test(chatText), 'chat saved as clean Markdown');

  // Akif (Codex) sees Eko's work + chat before his next message
  o = hook(akif, 'codex', 'prompt', { prompt: 'hi' });
  const akNews = o.hookSpecificOutput?.additionalContext || '';
  ok(/copy\.md|Headline tightened/.test(akNews) && /chats\/eko\//.test(akNews), 'Codex prompt: sees Eko\'s note and chat');
  ok(!o.systemMessage, 'Codex prompt: no warning-style systemMessage');

  // Codex chat (rollout format) + #private
  const cx = path.join(TMP, 'codex-rollout.jsonl');
  fs.writeFileSync(cx, [
    { timestamp: '2026-12-08T21:00:00Z', type: 'response_item', payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text: '<environment_context>x</environment_context>' }] } },
    { type: 'response_item', payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text: 'Add a footer' }] } },
    { type: 'response_item', payload: { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: 'Footer added.' }] } },
  ].map((x) => JSON.stringify(x)).join('\n'));
  hook(akif, 'codex', 'stop', { session_id: 'dddd3333', transcript_path: cx });
  const cxChat = path.join(akif, 'chats', 'akif', '2026-12-08-dddd3333.md');
  ok(fs.existsSync(cxChat) && /Footer added/.test(fs.readFileSync(cxChat, 'utf8')) && !/environment_context/.test(fs.readFileSync(cxChat, 'utf8')), 'Codex chat saved');
  fs.appendFileSync(cx, '\n' + JSON.stringify({ type: 'response_item', payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text: 'this is personal #private' }] } }));
  hook(akif, 'codex', 'stop', { session_id: 'dddd3333', transcript_path: cx });
  ok(!fs.existsSync(cxChat), '#private removes the chat');

  // Secret guard
  fs.writeFileSync(path.join(akif, 'projects', 'website', 'notes', 'keys.md'), 'token: ghp_' + 'A'.repeat(36) + '\n');
  fs.writeFileSync(path.join(akif, 'projects', 'website', 'notes', 'fine.md'), 'nothing secret\n');
  o = hook(akif, 'codex', 'stop', {});
  ok(/NOT uploaded projects\/website\/notes\/keys\.md/.test(o.systemMessage || ''), 'secret file blocked with a warning');
  const tracked = sh('git', ['ls-files'], akif).out;
  ok(!/keys\.md/.test(tracked) && /fine\.md/.test(tracked), 'only the safe file was committed');

  // Simultaneous edits to different files merge cleanly
  tb(eko, ['log', 'Eko change A', '--no-push']); tb(akif, ['log', 'Akif change B', '--no-push']);
  tb(eko, ['sync', '--quiet']); tb(akif, ['sync', '--quiet']); tb(eko, ['sync', '--quiet']);
  const ekoFeed = fs.readFileSync(path.join(eko, 'feed', 'akif.md'), 'utf8');
  ok(/Akif change B/.test(ekoFeed), 'concurrent work from both people merged');

  // Release + session end
  tb(akif, ['release']); ok(!/Akif \*\*/.test(fs.readFileSync(path.join(akif, 'claims.md'), 'utf8')) && !/\*\*Akif\*\*/.test(fs.readFileSync(path.join(akif, 'claims.md'), 'utf8')), 'release removes claim');
  r = tb(eko, ['search', 'homepage']);
  ok(/feed\/akif\.md/.test(r.out) && /chats\/eko\//.test(r.out), 'search finds feeds and chats');

  // ---------------- Phase 2
  // Clear commit messages
  tb(akif, ['log', 'Polished the footer', '--project', 'website']);
  ok(/^Akif: Polished the footer$/.test(sh('git', ['log', '-1', '--format=%s'], akif).out.trim()), 'commit message says what changed');

  // Live watcher: wakes (exit 2) when a teammate pushes; a newer watcher replaces an older one
  tb(eko, ['sync', '--quiet']);
  const startWatch = (args) => { const p = spawn(process.execPath, [path.join(eko, '.brain', 'tb.mjs'), 'watch', ...args], { cwd: eko, windowsHide: true });
    let err = ''; p.stderr.on('data', (d) => (err += d)); return { p, done: new Promise((res) => p.on('exit', (code) => res({ code, err }))) }; };
  const w1 = startWatch(['--interval', '1', '--lifetime', '60']);
  await new Promise((r2) => setTimeout(r2, 1500));
  const w2 = startWatch(['--interval', '1', '--lifetime', '60']);
  const r1 = await Promise.race([w1.done, new Promise((r2) => setTimeout(() => r2({ code: 'timeout' }), 8000))]);
  ok(r1.code === 0, 'older watcher steps aside for the newer one');
  tb(akif, ['msg', 'eko', 'Ping for the watcher']);
  const r2 = await Promise.race([w2.done, new Promise((r3) => setTimeout(() => r3({ code: 'timeout' }), 30000))]);
  ok(r2.code === 2 && /Akif just pushed/.test(r2.err) && /messaged eko/.test(r2.err), 'watcher wakes Claude when Akif pushes');
  if (r2.code === 'timeout') w2.p.kill();

  // Antigravity output format
  o = hook(akif, 'antigravity', 'session-start', {});
  ok(/You are working for Akif/.test(o.injectSteps?.[0]?.systemMessage?.systemMessage || ''), 'Antigravity session-start uses injectSteps');

  // MCP server
  const mcp = spawn(process.execPath, [path.join(akif, '.brain', 'tb.mjs'), 'mcp', '--client', 'cursor'], { cwd: akif, windowsHide: true });
  const replies = new Map(); let mbuf = '';
  mcp.stdout.on('data', (d) => { mbuf += d; let i; while ((i = mbuf.indexOf('\n')) >= 0) { const m = JSON.parse(mbuf.slice(0, i)); mbuf = mbuf.slice(i + 1); replies.set(m.id, m); } });
  const send = (id, method, params) => mcp.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  send(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
  mcp.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  send(2, 'tools/list', {});
  send(3, 'tools/call', { name: 'brain_log', arguments: { title: 'Logged over MCP', project: 'website' } });
  send(4, 'tools/call', { name: 'brain_read', arguments: { path: 'AGENTS.md' } });
  send(5, 'tools/call', { name: 'brain_write', arguments: { path: '../escape.md', content: 'x' } });
  send(6, 'tools/call', { name: 'brain_write', arguments: { path: 'projects/website/notes/mcp.md', content: '# Written over MCP\n' } });
  for (let i = 0; i < 100 && replies.size < 6; i++) await new Promise((r3) => setTimeout(r3, 200));
  mcp.kill();
  ok(replies.get(1)?.result?.serverInfo?.name === 'team-brain', 'MCP: initialize');
  ok((replies.get(2)?.result?.tools || []).some((t) => t.name === 'brain_catchup') && replies.get(2).result.tools.length >= 10, 'MCP: tools listed');
  ok(/Logged to feed\/akif\.md/.test(replies.get(3)?.result?.content?.[0]?.text || '') && /via Cursor/.test(fs.readFileSync(path.join(akif, 'feed', 'akif.md'), 'utf8')), 'MCP: brain_log works and signs the client');
  ok(/Team Brain/.test(replies.get(4)?.result?.content?.[0]?.text || ''), 'MCP: brain_read');
  ok(replies.get(5)?.result?.isError === true && !fs.existsSync(path.join(TMP, 'akif-pc', 'escape.md')), 'MCP: refuses paths outside the brain');
  ok(fs.existsSync(path.join(akif, 'projects', 'website', 'notes', 'mcp.md')), 'MCP: brain_write writes a note');

  // Alerts: the GitHub Action's notify step, posting to a local fake webhook
  let got = null;
  const srv = http.createServer((req, res) => { let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => { got = b; res.end('ok'); }); });
  await new Promise((r3) => srv.listen(0, '127.0.0.1', r3));
  const evFile = path.join(TMP, 'event.json');
  fs.writeFileSync(evFile, JSON.stringify({ compare: 'https://github.com/x/y/compare/a...b', repository: { name: 'test-brain' },
    commits: [{ message: 'Akif: Drafted the pricing page\n\n[feed] 2026-12-08', author: { name: 'Akif' } }, { message: 'Eko: messaged akif', author: { name: 'Eko' } }] }));
  const nr = await new Promise((res) => { const p = spawn(process.execPath, [path.join(akif, '.brain', 'tb.mjs'), 'notify', '--event', evFile], { cwd: akif, windowsHide: true,
    env: { ...process.env, TEAM_BRAIN_WEBHOOK: `http://127.0.0.1:${srv.address().port}/hook` } }); let out = ''; p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d)); p.on('exit', (code) => res({ code, out })); });
  srv.close();
  ok(nr.code === 0 && got && /\*\*Akif\*\*: Drafted the pricing page/.test(JSON.parse(got).content) && /\*\*Eko\*\*: messaged akif/.test(JSON.parse(got).content), 'alerts: push summary posted to the webhook');
  // live on/off writes only the personal settings file
  tb(eko, ['live', 'on']);
  const loc = path.join(eko, '.claude', 'settings.local.json');
  const ls = JSON.parse(fs.readFileSync(loc, 'utf8'));
  ok(ls.hooks?.Stop?.[0]?.hooks?.[0]?.asyncRewake === true && !ls.hooks.SessionStart && !ls.hooks.UserPromptSubmit, 'live on: watcher only on Stop, in the personal settings file');
  ok(!/watch/.test(fs.readFileSync(path.join(eko, '.claude', 'settings.json'), 'utf8')), 'shared settings never start the watcher');
  ok(!sh('git', ['ls-files', '.claude/settings.local.json'], eko).out.trim(), 'personal settings are not uploaded');
  tb(eko, ['live', 'off']);
  ok(!/watch/.test(fs.readFileSync(loc, 'utf8')), 'live off removes the watcher');
  // activity order: same-day entries without a time keep the feed's newest-first order
  fs.writeFileSync(path.join(eko, 'feed', 'zed.md'), ['# Feed: Zed', '', '## 2001-01-01 · third', '', '## 2001-01-01 · second', '', '## 2001-01-01 · first', ''].join('\n'));
  const order = tb(eko, ['catchup']).out; fs.rmSync(path.join(eko, 'feed', 'zed.md'));
  ok(order.indexOf('third') < order.indexOf('second') && order.indexOf('second') < order.indexOf('first'), 'activity keeps newest-first order for untimed entries');
  // doctor
  r = tb(eko, ['doctor']);
  ok(/OK   signed in as Eko/.test(r.out) && /OK   shared repo reachable/.test(r.out) && /Claude Code hooks present/.test(r.out), 'doctor checks the setup');
} finally {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
}
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
