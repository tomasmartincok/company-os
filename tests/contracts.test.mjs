import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const yaml = require('../workspace/AI OS/Postupy/_citacka/js-yaml.min.js');
require('../workspace/AI OS/Postupy/_citacka/engine.js');
const {compile} = globalThis.ProcessEngine;

// A customer's schema 1 model from before step-level inputs and outputs.
function example() {
  return yaml.load(`
schemaVersion: 1
process:
  id: ponuka
  title: Ponuka
  version: "1.0"
  updated: "2026-12-29"
  owner: Obchod
  trigger: Nový dopyt
  description: Kontrola návrhu ponuky
  start: navrh
nodes:
  - id: navrh
    type: action
    title: Spracovať dopyt
    owner: Obchod
    detail: Porovnať položky s cenníkom.
    evidence: [Všetky ceny majú zdroj]
    branches:
      - { label: Overiť, target: suhlas }
  - id: suhlas
    type: decision
    title: Schvaľujete návrh?
    owner: Obchod
    human: true
    detail: Počkať na potvrdenie.
    branches:
      - { label: Áno, target: hotovo }
      - { label: Upraviť, target: navrh }
  - id: hotovo
    type: terminal
    title: Schválené
    owner: Obchod
    detail: Návrh je pripravený.
`, {schema: yaml.CORE_SCHEMA});
}

test('schema 1 accepts old steps without additional instructions', () => {
  const {steps} = compile(example());
  assert.deepEqual(steps[0].evidence, ['Všetky ceny majú zdroj']);
  for (const step of steps) {
    for (const field of ['inputs', 'references', 'outputs']) assert.deepEqual(step[field], []);
    assert.equal(step.onFailure, '');
  }
});

test('step data stays out of the graph and cannot redirect a human decision', () => {
  const model = example();
  const original = compile(model);
  const fields = yaml.load(`
inputs: ["Inbox/dopyt.md", "Vysvetlenie zákazníka"]
references: ["Práca/Firma/Cenník 2026.md"]
outputs: ["Návrh <ponuka> & výpočet"]
on_failure: >-
  Zastaviť prácu a vyžiadať opravu.
`);
  Object.assign(model.nodes[0], fields);
  model.nodes[1].on_failure = 'hotovo';
  const {steps, mermaid} = compile(model);
  assert.deepEqual(steps[0].inputs, fields.inputs);
  assert.deepEqual(steps[0].references, fields.references);
  assert.deepEqual(steps[0].outputs, fields.outputs);
  assert.equal(steps[0].onFailure, fields.on_failure);
  assert.equal(steps[1].human, true);
  assert.equal(steps[1].branches[1].isReturn, true);
  assert.deepEqual(steps.map(s => s.branches), original.steps.map(s => s.branches));
  assert.equal(mermaid, original.mermaid);
});

test('invalid optional instructions name the offending field and step', () => {
  const model = example();
  for (const field of ['inputs', 'references', 'outputs', 'on_failure']) {
    const invalid = field === 'on_failure' ? ['', '  ', ['text']] : [[], 'text', [''], ['text', '  '], [1]];
    for (const value of [...invalid, null, false, {target: 'hotovo'}]) {
      model.nodes[0][field] = value;
      assert.throws(() => compile(model), new RegExp(field + '.*navrh'));
    }
    delete model.nodes[0][field];
  }
});
