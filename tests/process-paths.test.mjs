import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';

const base = new URL('../workspace/AI OS/Postupy/', import.meta.url);
const yaml = createRequire(import.meta.url)('../workspace/AI OS/Postupy/_citacka/js-yaml.min.js');

function graph(name) {
  const {process, nodes} = yaml.load(readFileSync(new URL(name + '/model.yaml', base), 'utf8'));
  const byId = new Map(nodes.map(n => [n.id, n]));
  function next(id, label) {
    const choices = byId.get(id)?.branches ?? [];
    const branch = label ? choices.find(b => b.label === label) : choices.length === 1 && choices[0];
    assert.ok(branch, name + ': ' + id + ' → ' + (label ?? 'jediný krok'));
    return branch.target;
  }
  // Explore all alternatives, including retries, without passing a required gate.
  function reachable(start = process.start, stop) {
    const seen = new Set();
    function visit(id) {
      if (seen.has(id) || id === stop) return;
      seen.add(id);
      for (const b of byId.get(id).branches ?? []) visit(b.target);
    }
    visit(start);
    return [...seen];
  }
  return {next, reachable, node: id => byId.get(id)};
}

test('Inbox: odklad zostane viditeľný a obíde zápis úspechu', () => {
  const {node, next, reachable} = graph('spracovanie-inboxu');
  const hold = next('rozhodnutie', 'Nechať v Inboxe');
  assert.notEqual(hold, 'zaznam');
  assert.match(node(hold).detail, /dôvod.*podmienku/iu);
  assert.ok(!reachable(hold, 'nove').includes('zaznam'));
  assert.ok(reachable(hold).includes('nove'));
  assert.match(node('nove').detail, /staršie.*odložen/iu);
  assert.equal(next('prepojenie'), 'zaznam');
  assert.ok(!reachable('nove', 'ulozenie').includes('zaznam'));
  const lint = graph('kontrola-second-brainu');
  assert.match(lint.node('hladanie').detail, /odložen/iu);
});

test('Zamestnanec: odmietnutie povolenia a odklad po chybe čakajú na overenie', () => {
  const {node, next, reachable} = graph('system-tvorba-zamestnanca');
  assert.equal(node('povolenie').human, true);
  assert.match(node('adaptery').evidence.join(' '), /zamietnut/iu);
  const fail = next('test', 'Nefunguje');
  const hold = next(fail, 'Odložiť');
  assert.equal(next('povolenie', 'Teraz nie'), hold);
  assert.equal(next('test', 'Skúšku odložiť'), hold);
  assert.equal(next(fail, 'Skúsiť znova'), 'test');
  assert.deepEqual(reachable(hold).filter(id => node(id).type === 'terminal'), ['caka']);
  assert.match(node(hold).detail, /Pracovnej tabuli/iu);
  assert.ok(!reachable(undefined, 'test').includes('hotovo'));
  assert.ok(reachable(next('test', 'Funguje')).includes('hotovo'));
  assert.equal(node('test').human, true);
});

test('Denník: prvý aj ďalší zápis vyžadujú potvrdenie, zrušenie nič nezakladá', () => {
  const {node, next, reachable} = graph('denny-zapis');
  const before = reachable(undefined, 'potvrdenie');
  assert.ok(!before.includes('zalozenie') && !before.includes('ulozenie'));
  assert.equal(node('potvrdenie').human, true);
  assert.equal(next('navrh'), 'potvrdenie');
  assert.match(graph('system-nastavenie').node('zapis').detail, /odmietnutí.*bez zápisu/iu);
  assert.equal(next('potvrdenie', 'Zmeniť'), 'navrh');
  assert.equal(node(next('potvrdenie', 'Zrušiť')).type, 'terminal');
  const check = next('potvrdenie', 'Áno');
  assert.equal(next(check, 'Nie'), 'zalozenie');
  assert.equal(next('zalozenie'), 'ulozenie');
  assert.equal(next(check, 'Áno'), 'ulozenie');
  assert.match(node('ulozenie').detail, /na koniec/);
});

test('Postup sa dá uložiť pred vznikom profilu a priradiť po jeho vytvorení', () => {
  const {node, next, reachable} = graph('system-tvorba-postupu');
  const check = next('manual', 'Áno');
  assert.equal(next(check, 'Áno'), 'prepojenie');
  const waiting = next(check, 'Nie');
  assert.match(node(waiting).detail, /Pracovnej tabuli/iu);
  assert.ok(!reachable(waiting).includes('prepojenie'));
  assert.ok(!reachable(undefined, 'potvrdenie').includes('ulozenie'));
  assert.equal(next('manual', 'Manuál ukazuje chybu'), 'ulozenie');
  const team = graph('system-tvorba-zamestnanca');
  assert.match(team.node('vytvorenie').detail, /postup.*Pracovnej tabule/iu);
});
