import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../workspace');
const yaml = createRequire(import.meta.url)('../workspace/AI OS/Postupy/_citacka/js-yaml.min.js');
const read = file => readFileSync(path.join(root, file), 'utf8');
const parse = text => yaml.load(text, {schema: yaml.CORE_SCHEMA});
const guide = name => read('AI OS/Systém/' + name + '.md');
const model = name => parse(read('AI OS/Postupy/' + name + '/model.yaml'));
const ids = name => new Map(model(name).nodes.map(node => [node.id, node]));
const targets = node => (node.branches || []).map(b => b.target);
const routing = read('AGENTS.md') + read('AI OS/Tím/asistent/SKILL.md');

test('six distinct, linked templates with typed fields and no real customer data', () => {
  const types = {Klient:'client', Projekt:'project', Stretnutie:'meeting', Rozhodnutie:'decision', Poznatok:'knowledge', Nápad:'idea'};
  const home = 'AI OS/Systém/Šablóny';
  assert.equal(readdirSync(path.join(root,home)).length, 15);
  for (const [name, type] of Object.entries(types)) {
    const file = home + '/' + name + '.md';
    assert.ok(guide('Ukladanie').includes(file));
    const meta = parse(read(file).split('---\n')[1]);
    assert.equal(meta.type, type);
    assert.equal(meta.status, 'draft');
    assert.equal(meta.owner, 'neurčený');
    if (['client','project'].includes(type)) {
      for (const field of ['stav', 'ďalší_krok', 'čaká_na', 'termín', 'posledný_kontakt', 'dokončené'])
        assert.ok(Object.hasOwn(meta,field), field);
    }
    if (type === 'knowledge') assert.deepEqual(meta.sources, []);
  }
});

test('project list derives one row per path, questions do not change the list', () => {
  const guideText = guide('Ukladanie');
  assert.match(guideText, /Jeden riadok na cestu/);
  assert.match(guideText, /samotnej otázke nič nezapisuj/);
  assert.match(read('Práca/README.md'), /Stav .*Termín .*Čaká na .*Ďalší krok/);
  assert.match(routing, /Ukladanie.md/);
});

test('manual example is valid and new process references resolve', () => {
  const require = createRequire(import.meta.url);
  require('../workspace/AI OS/Postupy/_citacka/engine.js');
  const example = parse(guide('Model postupu').split('```yaml\n')[1].split('```')[0]);
  assert.ok(globalThis.ProcessEngine.compile(example).steps.some(s => s.inputs.length && s.onFailure));
  for (const name of ['riesenie-problemov','vyhladavanie-informacii','kontrola-second-brainu','system-tvorba-postupu']) {
    assert.ok(routing.includes(name + '/model.yaml'));
    for (const step of model(name).nodes)
      for (const ref of step.references ?? []) assert.ok(read(ref).length > 0);
  }
});

test('resume requires a unique task, evidence and permission before proceeding', () => {
  const text = guide('Pokračovanie');
  assert.ok(routing.includes('Pokračovanie.md'));
  for (const marker of ['identifikátora', 'process.version', 'Posledný overený krok', 'human: true', 'neopakuj ju', 'verziu, obsah, adresáta']) assert.ok(text.includes(marker), marker);
});

test('search splits verified, conflicting and missing sources and asks on ambiguity', () => {
  const graph = ids('vyhladavanie-informacii');
  assert.equal(graph.get('spresnenie').type,'terminal');
  assert.ok(targets(graph.get('rozsah')).includes('spresnenie'));
  assert.deepEqual(targets(graph.get('zhoda')).sort(),['chyba','odpoved','rozpor']);
  for (const id of targets(graph.get('zhoda'))) assert.equal(graph.get(id).type,'terminal');
  assert.match(graph.get('rozpor').detail,/obe hodnoty/);
  assert.match(graph.get('odpoved').detail,/stranu/);
  assert.match(graph.get('chyba').detail,/Nevymýšľať/);
});

test('quick, scoped and complete checks all report findings before edits', () => {
  const graph = ids('kontrola-second-brainu');
  assert.deepEqual(targets(graph.get('rozsah')).sort(),['oblast','prechod','rychla']);
  for (const id of targets(graph.get('rozsah'))) assert.deepEqual(targets(graph.get(id)),['hladanie']);
  assert.match(graph.get('rychla').detail,/sedem dní/);
  assert.match(graph.get('prechod').detail,/25 súborov/);
  assert.ok(targets(graph.get('sprava')).includes('hotovo'));
  assert.equal(graph.get('schvalenie').human,true);
  assert.deepEqual([...graph.values()].filter(n => targets(n).includes('opravy')).map(n=>n.id),['schvalenie']);
});

test('all diagnostic paths have an exit without a repair, positive approval is mandatory', () => {
  const graph = ids('riesenie-problemov');
  assert.equal(graph.get('otvorenie').type,'terminal');
  assert.deepEqual(targets(graph.get('vyber')).sort(),['dokument','manual','pamat','tim']);
  for (const id of targets(graph.get('vyber'))) assert.deepEqual(targets(graph.get(id)),['zaver']);
  assert.ok(targets(graph.get('zaver')).includes('sprava'));
  assert.ok(graph.get('suhlas').human);
  assert.deepEqual([...graph.values()].filter(n=>targets(n).includes('oprava')).map(n=>n.id),['suhlas']);
  assert.equal(graph.get('suhlas').branches.find(b=>b.label==='Nie').target,'sprava');
  assert.match(read('Začnite tu.md'),/Keď niečo nefunguje/);
});

test('learning distinguishes five scopes and requires approval even for always', () => {
  const rules = guide('Pravidlá učenia');
  assert.ok(routing.includes('Pravidlá učenia.md'));
  assert.match(read('AI OS/Tím/nina/SKILL.md'), /Bez potvrdenia pravidlo neukladaj/);
  assert.match(read('AGENTS.md'), /prednosť pred sekciou Naučené opravy/);
  for (const key of ['Osobná preferencia','Firemné pravidlo','Jeden klient','Zmena pracovného postupu','Jednorazová úprava']) assert.ok(rules.includes(key));
  assert.match(rules,/výslovné potvrdenie.*„vždy“/);
});
