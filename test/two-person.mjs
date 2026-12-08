// Two-person end-to-end test using a local bare repo as "GitHub". Run: node test/two-person.mjs
// Eko (Claude Code hooks) and Akif (Codex hooks) share one brain; checks sync, news, claims, inbox,
// chat saving (#private too) and the secret guard. Leaves nothing behind.
import { spawnSync } from 'node:child_process';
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
} finally {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {}
}
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
