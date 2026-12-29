// Nástroj správcu: overí modely postupov a AI zamestnancov v workspace/, obnoví kópie model.js,
// kópie profilov pre manuál (AI OS/Postupy/_tim) a adaptéry zamestnancov (.claude, .agents, .codex) a zostaví ZIP pre účastníkov.
// Účastník Node nepotrebuje; stiahne hotový ZIP. Adaptéry u neho vytvára AI podľa tých istých
// šablón v AI OS/Systém/Adaptéry.md, preto generátor číta šablóny priamo z tohto návodu.
//   node scripts/build-workspace.mjs           obnoví model.js, adaptéry a zostaví outputs/company-os.zip
//   node scripts/build-workspace.mjs --check   iba overí, nič nezapíše
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// COMPANY_OS_ROOT slúži iba testom, ktoré overujú kópiu pracovného priestoru.
const root = process.env.COMPANY_OS_ROOT || path.join(repo, 'workspace');
const procs = path.join(root, 'AI OS', 'Postupy');
const TOP = 'Moja firma';
const require = createRequire(import.meta.url);
const jsyaml = require(path.join(procs, '_citacka', 'js-yaml.min.js'));
require(path.join(procs, '_citacka', 'engine.js'));
const fail = message => { throw new Error(message); };

export const wrap = (id, yaml) => `CompanyOS.model("${id}", function () {/*\n${yaml}*/});\n`;

export async function processIds() {
  const entries = await fs.readdir(procs, {withFileTypes: true});
  return entries.filter(e => e.isDirectory() && !e.name.startsWith('_')).map(e => e.name).sort();
}

export async function checkModels({write = false} = {}) {
  const ids = await processIds();
  const register = await fs.readFile(path.join(procs, 'register.js'), 'utf8');
  const listed = [...register.matchAll(/"([a-z][a-z0-9-]*)"/g)].map(m => m[1]);
  if (new Set(listed).size !== listed.length) fail('register.js obsahuje duplicitu.');
  if ([...listed].sort().join() !== ids.join()) fail(`register.js (${listed.join(', ')}) nesedí s priečinkami (${ids.join(', ')}).`);
  for (const id of ids) {
    const yaml = await fs.readFile(path.join(procs, id, 'model.yaml'), 'utf8');
    if (yaml.includes('*/')) fail(`${id}: model obsahuje */.`);
    if (!yaml.endsWith('\n') || yaml.includes('\r')) fail(`${id}: model musí končiť novým riadkom a používať LF.`);
    const model = jsyaml.load(yaml, {schema: jsyaml.CORE_SCHEMA});
    globalThis.ProcessEngine.compile(model);
    if (model.process.id !== id) fail(`${id}: ID v modeli je ${model.process.id}.`);
    const target = path.join(procs, id, 'model.js'), expected = wrap(id, yaml);
    if (write) await fs.writeFile(target, expected);
    else if (await fs.readFile(target, 'utf8').catch(() => null) !== expected) fail(`${id}: model.js nie je presná kópia model.yaml.`);
  }
  return ids;
}

const team = path.join(root, 'AI OS', 'Tím');
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const UNSAFE = /["\\\n\r]|\{\{/;

export async function adapterTemplates() {
  const text = await fs.readFile(path.join(root, 'AI OS', 'Systém', 'Adaptéry.md'), 'utf8');
  const out = [...text.matchAll(/^```adapter:(vzdy|delegovanie) (\S+)\n([\s\S]*?)^```$/gm)]
    .map(([, when, target, body]) => ({when, target, body}));
  if (out.length < 5) fail(`Adaptéry.md: očakávam aspoň 5 šablón, našiel som ${out.length}.`);
  return out;
}

export async function roles() {
  const out = [];
  for (const e of (await fs.readdir(team, {withFileTypes: true})).filter(e => e.isDirectory()).sort((a, b) => a.name < b.name ? -1 : 1)) {
    const file = path.join(team, e.name, 'SKILL.md');
    const text = await fs.readFile(file, 'utf8').catch(() => fail(`AI OS/Tím/${e.name}: chýba SKILL.md.`));
    const head = text.match(/^---\n([\s\S]*?)\n---\n/) || fail(`${e.name}/SKILL.md: chýba hlavička.`);
    const meta = jsyaml.load(head[1], {schema: jsyaml.CORE_SCHEMA});
    const m = meta.metadata || {};
    const role = {id: meta.name, description: meta.description, name: m.display_name, role: m.role, delegation: m.delegation, reportsTo: m.reports_to};
    if (role.id !== e.name) fail(`${e.name}/SKILL.md: name ${role.id} sa nezhoduje s priečinkom.`);
    if (!ID.test(role.id) || role.id.length > 64) fail(`${e.name}: neplatné ID.`);
    if (typeof role.description !== 'string' || !role.description || role.description.length > 1024) fail(`${e.name}: description musí mať 1 až 1024 znakov.`);
    for (const k of ['description', 'name', 'role']) if (typeof role[k] !== 'string' || !role[k] || UNSAFE.test(role[k])) fail(`${e.name}: ${k} chýba alebo obsahuje úvodzovky, spätnú lomku či nový riadok.`);
    if (!['allowed', 'disabled'].includes(role.delegation)) fail(`${e.name}: delegation musí byť allowed alebo disabled.`);
    for (const k of Object.keys(meta)) if (!['name', 'description', 'metadata', 'license', 'compatibility', 'allowed-tools'].includes(k)) fail(`${e.name}/SKILL.md: pole ${k} nepatrí do hlavičky, daj ho pod metadata.`);
    for (const [k, v] of Object.entries(m)) if (typeof v !== 'string') fail(`${e.name}/SKILL.md: metadata.${k} musí byť text v úvodzovkách.`);
    out.push(role);
  }
  const ids = new Set(out.map(r => r.id));
  for (const r of out) {
    if (r.reportsTo === undefined) continue;
    if (!ids.has(r.reportsTo) || r.reportsTo === r.id) fail(`${r.id}/SKILL.md: reports_to ${r.reportsTo} nie je iný zamestnanec v AI OS/Tím.`);
    const seen = new Set([r.id]);
    for (let up = r.reportsTo; up; up = out.find(x => x.id === up).reportsTo) {
      if (seen.has(up)) fail(`${r.id}/SKILL.md: reports_to tvorí kruh.`);
      seen.add(up);
    }
  }
  return out;
}

export async function expectedAdapters() {
  const templates = await adapterTemplates(), files = new Map();
  for (const r of await roles()) for (const t of templates) {
    if (t.when === 'delegovanie' && r.delegation !== 'allowed') continue;
    const fill = s => s.replace(/\{\{(id|name|role|description)\}\}/g, (_, k) => r[k]);
    const body = fill(t.body);
    if (body.includes('{{')) fail(`Šablóna ${t.target}: neznáma zástupná hodnota.`);
    files.set(fill(t.target), body);
  }
  return files;
}

/* Manuál.html číta zamestnancov z presných kópií SKILL.md v AI OS/Postupy/_tim (cesta bez diakritiky). */
const TEAM_COPY = path.join(procs, '_tim');
export const wrapProfile = (id, text) => `CompanyOS.profile("${id}", function () {/*\n${text}*/});\n`;
export const teamRegister = ids => '/* Zoznam AI tímu v manuáli. Jeden riadok na zamestnanca; názov je zhodný s priečinkom v AI OS/Tím. */\n'
  + 'CompanyOS.team([\n' + ids.map(id => `  "${id}"`).join(',\n') + '\n]);\n';

export async function checkTeam({write = false} = {}) {
  const ids = (await roles()).map(r => r.id);
  const regFile = path.join(TEAM_COPY, 'register.js');
  const current = await fs.readFile(regFile, 'utf8').catch(() => null);
  const listed = current ? [...current.matchAll(/"([a-z0-9-]+)"/g)].map(m => m[1]) : [];
  if (write) {
    await fs.mkdir(TEAM_COPY, {recursive: true});
    const ordered = [...listed.filter(id => ids.includes(id)), ...ids.filter(id => !listed.includes(id)).sort((a, b) => (a === 'asistent' ? -1 : b === 'asistent' ? 1 : a < b ? -1 : 1))];
    await fs.writeFile(regFile, teamRegister(ordered));
  } else {
    if (!current) fail('Chýba AI OS/Postupy/_tim/register.js. Spusti build.');
    if (new Set(listed).size !== listed.length || [...listed].sort().join() !== [...ids].sort().join()) fail(`_tim/register.js (${listed.join(', ')}) nesedí s tímom (${ids.join(', ')}).`);
  }
  const present = (await fs.readdir(TEAM_COPY).catch(() => [])).filter(f => f !== 'register.js' && f !== '.DS_Store');
  const stale = present.filter(f => !ids.includes(f.replace(/\.js$/, '')) || !f.endsWith('.js'));
  if (stale.length) fail(`Kópie profilov bez zamestnanca: ${stale.join(', ')}. Zmaž ich.`);
  for (const id of ids) {
    const text = await fs.readFile(path.join(team, id, 'SKILL.md'), 'utf8');
    if (text.includes('*/') || text.includes('\r')) fail(`${id}/SKILL.md nesmie obsahovať */ ani znak CR.`);
    const target = path.join(TEAM_COPY, `${id}.js`), expected = wrapProfile(id, text);
    if (write) await fs.writeFile(target, expected);
    else if (await fs.readFile(target, 'utf8').catch(() => null) !== expected) fail(`_tim/${id}.js nie je presná kópia AI OS/Tím/${id}/SKILL.md.`);
  }
  return ids;
}

/* Verzia balíka má jediný zdroj: súbor VERSION v koreni repozitára. Dodané súbory ju nesú v poli source. */
const STAMP = /^(\s*source: )"company-os [^"\n]*"$/gm;
export async function checkVersion({write = false} = {}) {
  const version = (await fs.readFile(path.join(repo, 'VERSION'), 'utf8')).trim();
  if (!/^\d+\.\d+\.\d+$/.test(version)) fail(`VERSION: neplatná verzia „${version}“.`);
  for (const f of (await tree(root)).filter(f => f.name.endsWith('.md'))) {
    const text = f.data.toString('utf8'), stamped = text.replace(STAMP, `$1"company-os ${version}"`);
    if (stamped === text) continue;
    if (write) await fs.writeFile(path.join(root, ...f.name.split('/')), stamped);
    else fail(`${f.name}: pole source nesie inú verziu než VERSION (${version}). Spusti build.`);
  }
  return version;
}

const ADAPTER_DIRS = ['.claude', '.agents', '.codex'];

export async function checkAdapters({write = false} = {}) {
  const expected = await expectedAdapters();
  const present = (await tree(root)).map(f => f.name).filter(n => ADAPTER_DIRS.some(d => n.startsWith(d + '/')));
  const stale = present.filter(n => !expected.has(n));
  if (stale.length) fail(`Adaptéry bez zamestnanca: ${stale.join(', ')}. Zmaž ich alebo doplň profil.`);
  for (const [name, body] of expected) {
    const target = path.join(root, ...name.split('/'));
    if (write) { await fs.mkdir(path.dirname(target), {recursive: true}); await fs.writeFile(target, body); }
    else if (await fs.readFile(target, 'utf8').catch(() => null) !== body) fail(`Adaptér ${name} chýba alebo nezodpovedá šablóne. Spusti build.`);
  }
  return [...expected.keys()].sort();
}

async function tree(dir, prefix = '') {
  const out = [];
  for (const entry of (await fs.readdir(dir, {withFileTypes: true})).sort((a, b) => a.name < b.name ? -1 : 1)) {
    if (entry.name === '.DS_Store') continue;
    const name = (prefix ? prefix + '/' : '') + entry.name.normalize('NFC');
    if (entry.isSymbolicLink()) fail(`Symlink v workspace: ${name}`);
    if (entry.isDirectory()) out.push(...await tree(path.join(dir, entry.name), name));
    else if (entry.isFile()) out.push({name, data: await fs.readFile(path.join(dir, entry.name))});
  }
  return out;
}

/* ZIP s príznakom UTF-8 (bit 11), aby Windows aj macOS zobrazili diakritiku v názvoch správne. */
export function zip(files) {
  const local = [], central = []; let offset = 0;
  const time = 0, date = ((2026 - 1980) << 9) | (11 << 5) | 23;
  for (const {name, data} of files) {
    const fname = Buffer.from(name, 'utf8'), body = zlib.deflateRawSync(data, {level: 9}), crc = zlib.crc32(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(8, 8);
    head.writeUInt16LE(time, 10); head.writeUInt16LE(date, 12); head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(body.length, 18); head.writeUInt32LE(data.length, 22); head.writeUInt16LE(fname.length, 26);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(0x0314, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(time, 12); cen.writeUInt16LE(date, 14); cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(body.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(fname.length, 28);
    cen.writeUInt32LE((0o100644 << 16) >>> 0, 38); cen.writeUInt32LE(offset, 42);
    local.push(head, fname, body); central.push(cen, fname);
    offset += 30 + fname.length + body.length;
  }
  const dir = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, dir, end]);
}

export async function build({check = false, pack = true} = {}) {
  if (pack && !check && (await fs.readFile(path.join(procs, '_mapa', 'register.js'), 'utf8')).trim() !== 'CompanyOS.catalog([]);')
    fail('Distribučný balík musí mať prázdny register mapy firmy.');
  const version = await checkVersion({write: !check});
  const ids = await checkModels({write: !check});
  const adapters = await checkAdapters({write: !check});
  const teamIds = await checkTeam({write: !check});
  const files = (await tree(root)).map(f => ({name: `${TOP}/${f.name}`, data: f.data}));
  // Never package a user's brand manual, imported material, project or daily note.
  if (pack && !check) {
    for (const f of files) {
      const key = f.name.slice(TOP.length + 1);
      if (/^(Znalosti|Práca|Denník|Inbox)\/(?!README\.md$)/u.test(key))
        fail('Distribučný balík obsahuje pracovné údaje mimo základných prehľadov.');
    }
  }
  const keys = new Set();
  for (const f of files) { const k = f.name.toLowerCase(); if (keys.has(k)) fail(`Kolízia názvov: ${f.name}`); keys.add(k); }
  if (check || !pack) return {status: 'PASS', version, processes: ids, team: teamIds, adapters, files: files.length, writes: check ? 0 : undefined};
  const out = path.join(repo, 'outputs', 'company-os.zip');
  await fs.mkdir(path.dirname(out), {recursive: true});
  const bytes = zip(files);
  await fs.writeFile(out, bytes);
  return {status: 'PASS', version, processes: ids, team: teamIds, adapters, files: files.length, output: out, bytes: bytes.length};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(JSON.stringify(await build({check: process.argv.includes('--check')}), null, 2)); }
  catch (error) { console.error('CHYBA: ' + error.message); process.exitCode = 1; }
}
