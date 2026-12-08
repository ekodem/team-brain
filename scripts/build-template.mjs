// Builds the ready-to-use brain template (template/ + .brain/tb.mjs) into dist/team-brain-template.
//   node scripts/build-template.mjs          build only
//   node scripts/build-template.mjs --push   also publish it to github.com/<owner>/team-brain-template (private,
//                                            marked as a GitHub template repo: "Use this template" makes a new brain)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(KIT, 'dist', 'team-brain-template');
const OWNER = process.env.TB_OWNER || 'ekodem', REPO = `${OWNER}/team-brain-template`;
const WIN_GH = path.join('C:', 'Program Files', 'GitHub CLI', 'gh.exe');
const ghBin = process.platform === 'win32' && fs.existsSync(WIN_GH) ? WIN_GH : 'gh';
const sh = (cmd, args, cwd = OUT) => { const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', windowsHide: true }); return { ok: r.status === 0, out: ((r.stdout || '') + (r.stderr || '')).trim() }; };
const version = fs.readFileSync(path.join(KIT, 'cli', 'tb.mjs'), 'utf8').match(/const VERSION = '([^']+)'/)[1];
const push = process.argv.includes('--push');

// keep an existing clone's .git so pushes are incremental
if (fs.existsSync(OUT)) {
  for (const e of fs.readdirSync(OUT)) if (e !== '.git') fs.rmSync(path.join(OUT, e), { recursive: true, force: true });
} else {
  fs.mkdirSync(OUT, { recursive: true });
}
if (push && !fs.existsSync(path.join(OUT, '.git'))) {
  const exists = sh(ghBin, ['repo', 'view', REPO], KIT).ok;
  if (exists) { fs.rmSync(OUT, { recursive: true, force: true }); const c = sh('git', ['clone', '-q', `https://github.com/${REPO}.git`, OUT], KIT); if (!c.ok) throw new Error(c.out); for (const e of fs.readdirSync(OUT)) if (e !== '.git') fs.rmSync(path.join(OUT, e), { recursive: true, force: true }); }
  else { sh('git', ['init', '-q', '-b', 'main']); }
}
fs.cpSync(path.join(KIT, 'template'), OUT, { recursive: true });
fs.mkdirSync(path.join(OUT, '.brain'), { recursive: true });
fs.copyFileSync(path.join(KIT, 'cli', 'tb.mjs'), path.join(OUT, '.brain', 'tb.mjs'));
fs.writeFileSync(path.join(OUT, '.brain', 'config.json'), JSON.stringify({ kit: 'https://github.com/ekodem/claude-workspace', version, chats: true }, null, 2) + '\n');
const readme = fs.readFileSync(path.join(OUT, 'README.md'), 'utf8');
fs.writeFileSync(path.join(OUT, 'README.md'), `> **New brain from the Team Brain template?** Keep the repo **private**, invite your teammates
> (Settings > Collaborators), then on each PC ask your AI: *"Clone <this repo's URL>, run
> \`node .brain/tb.mjs setup --name "<my name>"\`, then \`node .brain/tb.mjs doctor\`, and tell me which folder to open."*
> (Delete this note when you like.)

${readme}`);
console.log(`Built ${OUT} (tb ${version})`);

if (push) {
  sh('git', ['config', 'user.name', 'Team Brain']); sh('git', ['config', 'user.email', 'team-brain@users.noreply.github.com']);
  sh('git', ['add', '-A']);
  const c = sh('git', ['commit', '-q', '-m', `Sync with Team Brain kit ${version}`]);
  if (!sh(ghBin, ['repo', 'view', REPO], KIT).ok) {
    const r = sh(ghBin, ['repo', 'create', REPO, '--private', '--source', '.', '--push', '--description', 'Team Brain template: Use this template to start a shared brain for a team using different AIs']);
    if (!r.ok) throw new Error(r.out);
  } else {
    if (!sh('git', ['remote']).out) sh('git', ['remote', 'add', 'origin', `https://github.com/${REPO}.git`]);
    if (c.ok) { const p = sh('git', ['push', '-q', '-u', 'origin', 'main']); if (!p.ok) throw new Error(p.out); }
  }
  const t = sh(ghBin, ['repo', 'edit', REPO, '--template'], KIT);
  console.log(`Published ${REPO}${t.ok ? ' (marked as a template)' : ' (could not mark as template: ' + t.out + ')'}`);
}
