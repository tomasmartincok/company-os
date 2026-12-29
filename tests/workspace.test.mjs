import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import os from 'node:os';
import {build, zip, adapterTemplates, expectedAdapters} from '../scripts/build-workspace.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'workspace');
const expectedProcesses = ['blog-clanok', 'clanok-na-siete', 'denny-zapis', 'google-ads-texty', 'hodnotenie-automatizacie', 'komunikacny-manual', 'kontrola-pred-zverejnenim', 'kontrola-second-brainu', 'mapovanie-firmy', 'marketingova-strategia', 'marketingovy-brief', 'napisat-prispevok', 'navrh-automatizacie', 'newsletter', 'odpovede-zakaznikom', 'prieskum-konkurencie', 'prispevok-z-fotky', 'prisposobenie-sietam', 'redakcny-plan', 'riesenie-problemov', 'sablony-prispevkov', 'spracovanie-inboxu', 'system-nastavenie', 'system-tvorba-postupu', 'system-tvorba-zamestnanca', 'texty-na-web', 'uprava-textu', 'vizualny-brief', 'vyhladavanie-informacii', 'vyhodnotenie-obsahu'];
async function walk(dir, prefix = '') {
  const out = [];
  for (const e of await fs.readdir(dir, {withFileTypes: true})) {
    const name = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...await walk(path.join(dir, e.name), name)); else out.push(name.normalize('NFC'));
  }
  return out;
}

test('workspace models are valid, registered and model.js copies are exact', async () => {
  const result = await build({check: true});
  assert.equal(result.status, 'PASS');
  assert.equal(result.writes, 0);
  assert.deepEqual(result.processes, expectedProcesses);
  assert.deepEqual(result.team, ['asistent', 'nina', 'timea']);
});

test('the manual shows the team from exact copies of every SKILL.md', async () => {
  const dir = path.join(root, 'AI OS', 'Postupy', '_tim');
  const register = await fs.readFile(path.join(dir, 'register.js'), 'utf8');
  assert.deepEqual(JSON.parse(register.match(/CompanyOS\.team\((\[[\s\S]*?\])\);/)[1]), ['asistent', 'nina', 'timea']);
  for (const id of ['asistent', 'nina', 'timea']) {
    const skill = await fs.readFile(path.join(root, 'AI OS', 'Tím', id, 'SKILL.md'), 'utf8');
    const copy = await fs.readFile(path.join(dir, `${id}.js`), 'utf8');
    assert.equal(copy, `CompanyOS.profile("${id}", function () {/*\n${skill}*/});\n`);
  }
  const html = await fs.readFile(path.join(root, 'AI OS', 'Manuál.html'), 'utf8');
  assert.ok(html.includes('src="Postupy/_tim/register.js"'));
  const guide = await fs.readFile(path.join(root, 'AI OS', 'Systém', 'Adaptéry.md'), 'utf8');
  assert.ok(guide.includes('AI OS/Postupy/_tim/<id>.js') && guide.includes('CompanyOS.profile("<id>", function () {/*'));
});

test('every process has a category and the manual has tabs for overview, team and processes', async () => {
  for (const id of expectedProcesses) {
    const yaml = await fs.readFile(path.join(root, 'AI OS', 'Postupy', id, 'model.yaml'), 'utf8');
    assert.match(yaml, /^  category: \S/m, `${id}: chýba category`);
  }
  const html = await fs.readFile(path.join(root, 'AI OS', 'Manuál.html'), 'utf8');
  for (const tab of ['#prehlad', '#tim', '#postupy', '#mapa', '#automatizacia']) assert.ok(html.includes(`href="${tab}"`), tab);
  const nina = await fs.readFile(path.join(root, 'AI OS', 'Tím', 'nina', 'SKILL.md'), 'utf8');
  assert.match(nina, /^  reports_to: "asistent"$/m);
});

test('reports_to must name another employee', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'cos-'));
  try {
    await fs.cp(root, tmp, {recursive: true});
    const file = path.join(tmp, 'AI OS', 'Tím', 'nina', 'SKILL.md');
    await fs.writeFile(file, (await fs.readFile(file, 'utf8')).replace('reports_to: "asistent"', 'reports_to: "nikto"'));
    process.env.COMPANY_OS_ROOT = tmp;
    const copy = await import(`../scripts/build-workspace.mjs?boss=${Date.now()}`);
    delete process.env.COMPANY_OS_ROOT;
    await assert.rejects(copy.build({check: true}), /reports_to/);
  } finally { await fs.rm(tmp, {recursive: true, force: true}); }
});

test('root stays small: six files, five visible folders and the adapter folders', async () => {
  const all = (await fs.readdir(root, {withFileTypes: true})).filter(e => e.name !== '.DS_Store');
  assert.deepEqual(all.filter(e => e.name.startsWith('.')).map(e => e.name).sort(), ['.agents', '.claude', '.codex']);
  const entries = all.filter(e => !e.name.startsWith('.'));
  assert.equal(entries.filter(e => e.isFile()).length, 6);
  assert.equal(entries.filter(e => e.isDirectory()).length, 5);
});

test('every note has full metadata and every wiki link resolves from the root', async () => {
  const files = await walk(root), set = new Set(files);
  for (const name of files.filter(f => f.endsWith('.md') && !['AGENTS.md', 'CLAUDE.md'].includes(f) && !f.startsWith('.') && !f.endsWith('/SKILL.md'))) {
    const text = await fs.readFile(path.join(root, name), 'utf8');
    const head = text.match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(head, `${name}: chýba hlavička`);
    for (const key of ['type', 'status', 'created', 'updated', 'owner', 'source', 'ai-generated', 'tags']) assert.match(head[1], new RegExp(`^${key}: `, 'm'), `${name}: ${key}`);
    for (const [, target] of text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '').matchAll(/\[\[([^\]|#]+)/g)) {
      assert.ok(!target.startsWith('.'), `${name}: relatívny odkaz ${target}`);
      assert.ok(set.has(target.replace(/\\$/, '').normalize('NFC')), `${name}: odkaz na neexistujúci súbor ${target}`);
    }
  }
});

test('paths the browser loads are ASCII and AGENTS.md carries no setup instructions', async () => {
  const html = await fs.readFile(path.join(root, 'AI OS', 'Manuál.html'), 'utf8');
  for (const [, src] of html.matchAll(/(?:src|href)="([^"]+)"/g)) assert.match(src, /^[\x21-\x7e]+$/);
  const agents = await fs.readFile(path.join(root, 'AGENTS.md'), 'utf8');
  assert.ok(agents.split('\n').length < 60);
  assert.doesNotMatch(agents, /Node|Git\b|checksum|hash|manifest|inštaláci/iu);
});

test('every shipped file carries the version from VERSION', async () => {
  const version = (await fs.readFile(path.resolve(root, '..', 'VERSION'), 'utf8')).trim();
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.equal((await build({check: true})).version, version);
  let stamped = 0;
  for (const name of (await walk(root)).filter(f => f.endsWith('.md') || f.includes('/_tim/'))) {
    for (const [, found] of (await fs.readFile(path.join(root, name), 'utf8')).matchAll(/source: "company-os ([^"]*)"/g)) {
      assert.equal(found, version, name);
      stamped += 1;
    }
  }
  assert.ok(stamped > 0);
});

test('zip marks names as UTF-8', () => {
  const bytes = zip([{name: 'Moja firma/Začnite tu.md', data: Buffer.from('x')}]);
  assert.equal(bytes.readUInt16LE(6) & 0x0800, 0x0800);
  assert.ok(bytes.includes(Buffer.from('Začnite tu.md', 'utf8')));
});

test('every team member is a SKILL.md listed in AGENTS.md and in the team index', async () => {
  const team = path.join(root, 'AI OS', 'Tím');
  const agents = await fs.readFile(path.join(root, 'AGENTS.md'), 'utf8');
  const index = await fs.readFile(path.join(team, 'README.md'), 'utf8');
  for (const e of (await fs.readdir(team, {withFileTypes: true})).filter(e => e.isDirectory())) {
    const files = await fs.readdir(path.join(team, e.name));
    assert.ok(files.includes('SKILL.md'), `${e.name}: chýba SKILL.md`);
    assert.ok(!files.some(f => /^(profil|pokyny)\.md$/.test(f)), `${e.name}: starý názov profilu`);
    assert.ok(agents.includes(`AI OS/Tím/${e.name}/SKILL.md`), `${e.name}: chýba v AGENTS.md`);
    assert.ok(index.includes(`AI OS/Tím/${e.name}/SKILL.md`), `${e.name}: chýba v indexe tímu`);
  }
});

test('adapter templates cover Claude Code and Codex skills and subagents', async () => {
  const targets = (await adapterTemplates()).map(t => `${t.when} ${t.target}`).sort();
  assert.deepEqual(targets, [
    'delegovanie .claude/agents/{{id}}.md',
    'delegovanie .codex/agents/{{id}}.toml',
    'vzdy .agents/skills/{{id}}/SKILL.md',
    'vzdy .agents/skills/{{id}}/agents/openai.yaml',
    'vzdy .claude/skills/{{id}}/SKILL.md',
  ]);
});

test('the workspace ships Oliver as a skill and Nina and Timea as skills and subagents', async () => {
  assert.deepEqual([...(await expectedAdapters()).keys()].sort(), [
    '.agents/skills/asistent/SKILL.md', '.agents/skills/asistent/agents/openai.yaml',
    '.agents/skills/nina/SKILL.md', '.agents/skills/nina/agents/openai.yaml',
    '.claude/agents/nina.md', '.claude/skills/asistent/SKILL.md', '.claude/skills/nina/SKILL.md',
    '.codex/agents/nina.toml', '.codex/agents/timea.toml',
    '.agents/skills/timea/SKILL.md', '.agents/skills/timea/agents/openai.yaml',
    '.claude/agents/timea.md', '.claude/skills/timea/SKILL.md',
  ].sort());
  const skill = await fs.readFile(path.join(root, '.claude', 'skills', 'asistent', 'SKILL.md'), 'utf8');
  assert.match(skill, /^---\nname: asistent\ndescription: "/);
  assert.ok(skill.includes('${CLAUDE_PROJECT_DIR}/AI OS/Tím/asistent/SKILL.md'));
  const toml = await fs.readFile(path.join(root, '.codex', 'agents', 'nina.toml'), 'utf8');
  assert.match(toml, /^name = "nina"\ndescription = "Nina — [^"\n]+"\ndeveloper_instructions = """\n/);
  assert.ok(toml.includes('AI OS/Tím/nina/SKILL.md') && toml.endsWith('"""\n'));
  const agent = await fs.readFile(path.join(root, '.claude', 'agents', 'nina.md'), 'utf8');
  assert.match(agent, /^---\nname: nina\ndescription: "Nina/);
  const yaml = await fs.readFile(path.join(root, '.agents', 'skills', 'nina', 'agents', 'openai.yaml'), 'utf8');
  assert.match(yaml, /display_name: "Nina"/);
});

test('the daily note process has a human decision and is linked from Oliver', async () => {
  const yaml = await fs.readFile(path.join(root, 'AI OS', 'Postupy', 'denny-zapis', 'model.yaml'), 'utf8');
  assert.match(yaml, /human: true/);
  assert.match(yaml, /Denník\/RRRR-MM-DD\.md/);
  const oliver = await fs.readFile(path.join(root, 'AI OS', 'Tím', 'asistent', 'SKILL.md'), 'utf8');
  assert.ok(oliver.includes('AI OS/Postupy/denny-zapis/model.yaml'));
  assert.ok(oliver.includes('AI OS/Tím/nina/SKILL.md'));
});

test('a new employee modelled on Nina gets all five adapters from the same templates', async () => {
  const nina = await fs.readFile(path.join(root, 'AI OS', 'Tím', 'nina', 'SKILL.md'), 'utf8');
  const body = nina.replace('name: nina', 'name: obchod').replace('display_name: "Nina"', 'display_name: "Dávid"').replace('description: "Nina', 'description: "Dávid');
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'cos-'));
  try {
    await fs.cp(root, tmp, {recursive: true});
    await fs.mkdir(path.join(tmp, 'AI OS', 'Tím', 'obchod'));
    await fs.writeFile(path.join(tmp, 'AI OS', 'Tím', 'obchod', 'SKILL.md'), body);
    process.env.COMPANY_OS_ROOT = tmp;
    const copy = await import(`../scripts/build-workspace.mjs?copy=${Date.now()}`);
    delete process.env.COMPANY_OS_ROOT;
    const out = await copy.build({pack: false});
    for (const f of ['.claude/skills/obchod/SKILL.md', '.claude/agents/obchod.md', '.agents/skills/obchod/SKILL.md', '.agents/skills/obchod/agents/openai.yaml', '.codex/agents/obchod.toml'])
      assert.ok(out.adapters.includes(f), f);
    assert.deepEqual(out.team, ['asistent', 'nina', 'obchod', 'timea']);
    assert.equal(await fs.readFile(path.join(tmp, 'AI OS', 'Postupy', '_tim', 'obchod.js'), 'utf8'), `CompanyOS.profile("obchod", function () {/*\n${body}*/});\n`);
    const toml = await fs.readFile(path.join(tmp, '.codex', 'agents', 'obchod.toml'), 'utf8');
    assert.match(toml, /^name = "obchod"\ndescription = "Dávid/);
    assert.doesNotMatch(toml, /\{\{/);
    assert.equal((await copy.build({check: true})).status, 'PASS');
  } finally { await fs.rm(tmp, {recursive: true, force: true}); }
});

test('install and README point to shipped files only', async () => {
  const install = await fs.readFile(path.join(root, '..', 'INSTALL.md'), 'utf8');
  for (const [, f] of install.matchAll(/`(\.(?:claude|agents|codex)\/[^`]+)`/g)) {
    if (f.includes('<')) continue;
    await fs.access(path.join(root, f));
  }
  const readme = await fs.readFile(path.join(root, '..', 'README.md'), 'utf8');
  assert.match(readme, /INSTALL\.md/);
  assert.doesNotMatch(readme + install, /copywriter\b/);
});

test('inbox processing and the Second Brain check keep the wiki linked and ask before changes', async () => {
  const procs = path.join(root, 'AI OS', 'Postupy');
  const oliver = await fs.readFile(path.join(root, 'AI OS', 'Tím', 'asistent', 'SKILL.md'), 'utf8');
  for (const [id, say] of [['spracovanie-inboxu', 'Spracuj inbox.'], ['kontrola-second-brainu', 'Skontroluj Second Brain.']]) {
    const yaml = await fs.readFile(path.join(procs, id, 'model.yaml'), 'utf8');
    assert.match(yaml, /human: true/, `${id}: chýba rozhodnutie človeka`);
    assert.ok(yaml.includes(`  say: ${say}\n`), `${id}: chýba veta`);
    assert.ok(oliver.includes(`AI OS/Postupy/${id}/model.yaml`), `${id}: chýba u Olivera`);
  }
  const inbox = await fs.readFile(path.join(procs, 'spracovanie-inboxu', 'model.yaml'), 'utf8');
  for (const rule of ['AI OS/Systém/Metadáta.md', 'Súvisí s', 'Znalosti/Zdroje', 'Spracované']) assert.ok(inbox.includes(rule), rule);
  const readme = await fs.readFile(path.join(root, 'Inbox', 'README.md'), 'utf8');
  assert.match(readme, /^## Spracované$/m);
  const agents = await fs.readFile(path.join(root, 'AGENTS.md'), 'utf8');
  assert.ok(agents.includes('spracovanie-inboxu') && agents.includes('kontrola-second-brainu'));
});

test('every process has a sentence and the overview lists them under Čo môžete povedať', async () => {
  const procs = path.join(root, 'AI OS', 'Postupy');
  for (const id of (await fs.readdir(procs, {withFileTypes: true})).filter(e => e.isDirectory() && !e.name.startsWith('_')).map(e => e.name)) {
    const yaml = await fs.readFile(path.join(procs, id, 'model.yaml'), 'utf8');
    assert.match(yaml, /^  say: \S/m, `${id}: chýba say`);
  }
  const reader = await fs.readFile(path.join(procs, '_citacka', 'reader.js'), 'utf8');
  assert.ok(reader.includes("'Čo môžete povedať'") && reader.includes('p.say'));
  const engine = await fs.readFile(path.join(procs, '_citacka', 'engine.js'), 'utf8');
  assert.ok(engine.includes("'say'"));
});
