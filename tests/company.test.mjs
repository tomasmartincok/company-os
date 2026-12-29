import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const yaml = require('../workspace/AI OS/Postupy/_citacka/js-yaml.min.js');
require('../workspace/AI OS/Postupy/_citacka/company.js');
require('../workspace/AI OS/Postupy/_citacka/demo.js');
const {build, catalog, evaluate} = globalThis.CompanyAnalysis;
const file = path => readFileSync(new URL('../workspace/AI OS/' + path, import.meta.url), 'utf8');
const read = text => yaml.load(text, {schema:yaml.CORE_SCHEMA});
const example = name => read(file('Systém/'+name+'.md').split('```yaml\n')[1].split('```')[0]);
const {automation:sample} = example('Hodnotenie procesov');
const {context} = example('Kontextová mapa');
const processModel = (id,ctx,assessment=sample) => ({
  process:{id,title:id,owner:'Peter'},nodes:[{human:true}],context:ctx,automation:assessment
});
const card = (kind,id,props={}) => ({kind,id,label:id,...props});

test('the published worked example is executable and matches an independent calculation',()=>{
  const a=evaluate(sample);
  assert.equal(a.hours,9);
  assert.equal(a.net,200);
  assert.equal(a.payback,6);
  assert.equal(a.score,82);
  assert.deepEqual(a.scenarios.map(s=>s.net),[137.5,200,262.5]);
  assert.deepEqual(evaluate({...sample}),a);
  assert.equal(a.components.reduce((s,c)=>s+c.weight,0),100);
  assert.equal(context.responsible_role,'obchodnik');
  assert.deepEqual(context.consumes,['dopyt','cennik']);
});

test('zero, unknown, manual exceptions, invalid values and negative savings are distinct',()=>{
  for (const bad of [null,undefined,-1,Infinity,NaN,'20',101]) {
    const a=evaluate({...sample,exceptions_percent:bad});
    assert.equal(a.score,null); assert.equal(a.hours,null); assert.equal(a.net,null);
  }
  assert.equal(evaluate({...sample,data_readiness:null}).score,null);
  assert.equal(evaluate({...sample,data_readiness:0}).score,70);
  assert.equal(evaluate({...sample,hourly_rate:null}).net,null);
  assert.equal(evaluate({...sample,setup_cost:null}).payback,null);
  assert.equal(evaluate({...sample,setup_cost:0}).payback,0);
  assert.equal(evaluate({...sample,exceptions_percent:100}).hours,-1);
  assert.equal(evaluate({...sample,monthly_cost:225}).payback,null);
  const a=evaluate({...sample,minutes_assisted:35});
  assert.equal(a.hours,-3.5); assert.equal(a.payback,null);
  assert.ok(a.scenarios[0].hours<a.hours && a.hours<a.scenarios[2].hours);
  assert.match(a.recommendation,/ručne/);
});

test('time brackets include exact boundaries and cap at five',()=>{
  for (const [hours,points] of [[0,0],[1,1],[2,2],[5,3],[10,4],[20,5],[90,5]]) {
    const a=evaluate({...sample,monthly_volume:60,minutes_current:hours,minutes_assisted:0,exceptions_percent:0,maintenance_hours_month:0});
    assert.equal(a.components[0].points,points);
    assert.ok(a.scenarios[2].hours<=hours);
  }
});

test('risk, sensitive data and explicit human decisions override a high score',()=>{
  const best={...sample,risk:'low',human_approval:false,minutes_current:90,rules_clarity:5,data_readiness:5,implementation_ease:5};
  assert.equal(evaluate(best).score,100);
  assert.equal(evaluate(best,[],true).approval,true);
  assert.equal(evaluate(best,[],false,true).approval,true);
  for (const risk of ['high',null,'unknown']) assert.equal(evaluate({...best,risk}).approval,true);
  assert.match(evaluate({...best,risk:'high'}).recommendation,/človeka/);
  const g=build([processModel('ponuka',context,best)],[card('source','cennik',{sensitivity:'sensitive'})]);
  assert.equal(g.assess('process:ponuka',{human_approval:false}).approval,true);
});

test('catalog projection, privacy, invalid ids and collisions',()=>{
  const r=card('source','cennik',{authority:'Sadzba',secret:'private',body:'ignored'});
  assert.deepEqual(catalog([r]),[card('source','cennik',{authority:'Sadzba'})]);
  assert.throws(()=>catalog([r,r]),/Duplicit/);
  assert.throws(()=>catalog([card('tool','../secret')]));
  assert.throws(()=>catalog([card('constructor','data')]));
  assert.equal(file('Postupy/_mapa/register.js').trim(),'CompanyOS.catalog([]);');
});

test('30 processes, 5 departments, 15 roles, 2 direct consumers, cycle and independent branch',()=>{
  const cards=[card('source','cennik',{owner:'r0',sensitivity:'internal',verified:'2026-12-29'}),card('tool','crm',{owner:'r0'})];
  for(let i=0;i<5;i++) cards.push(card('department','d'+i,{owner:'r'+i}));
  for(let i=0;i<15;i++) cards.push(card('role','r'+i,{person:'Osoba '+i,department:'d'+i%5}));
  const models=[];
  for(let i=0;i<30;i++) {
    cards.push(card('source','out'+i,{owner:'r0',sensitivity:'internal',verified:'2026-12-29'}));
    models.push(processModel('p'+i,{responsible_role:'r'+i%15,executor_role:'r1',approver_role:'r2',department:'d'+i%5,
      consumes:i===0||i===3?['cennik']:i===20?['out29']:['out'+(i-1)],produces:['out'+i],
      next:i===19?['p0']:[],ai_employee:'nina',tools:['crm']}));
  }
  const g=build(models,cards,[{id:'nina',name:'Nina'}]);
  assert.equal(g.nodes.filter(n=>n.kind==='process').length,30);
  assert.equal(g.nodes.filter(n=>n.missing).length,0);
  assert.deepEqual(g.impact('source:cennik').direct,['process:p0','process:p3']);
  const hits=g.impact('source:cennik').indirect;
  assert.deepEqual(new Set(hits),new Set(models.slice(0,20).filter((_,i)=>i!==0 && i!==3).map(m=>'process:'+m.process.id)));
  assert.equal(hits.length,18);
  assert.equal(g.impact('employee:nina').direct.length,30);
  assert.equal(g.impact('tool:crm').direct.length,30);
  assert.equal(g.impact('source:out29').indirect.includes('process:p29'),true);
});

test('missing cards, unresolved ownership and a legacy model are visible',()=>{
  const g=build([{process:{id:'stary',title:'Starý',owner:'Používateľ'},nodes:[]},processModel('ponuka',context)],[]);
  assert.ok(g.nodes.some(n=>n.id==='source:cennik' && n.missing));
  assert.equal(g.assess('process:stary').score,null);
  assert.match(g.issues.join(' '),/zodpovedná rola/);
  assert.match(g.issues.join(' '),/kontrola výsledku/);
  assert.ok(g.assess('process:ponuka').warnings.length>2);
});

test('changing a simulation does not mutate demo or real data',()=>{
  const demo=globalThis.CompanyDemo(), id='process:ponuka', before=demo.assess(id);
  assert.equal(demo.demo,true);
  assert.equal(demo.impact('source:cennik').indirect.length,3);
  assert.equal(demo.assess(id,{exceptions_percent:20}).hours.toFixed(2),'9.67');
  assert.deepEqual(demo.assess(id),before);
  assert.deepEqual(build([],[]).nodes,[]);
});

test('all three workflows have a read-only exit and a human gate before writes',()=>{
  for(const [id,write] of [['mapovanie-firmy','ulozenie'],['hodnotenie-automatizacie','zapis'],['navrh-automatizacie','ulozenie']]) {
    const m=read(file('Postupy/'+id+'/model.yaml'));
    const seen=new Set(), queue=[m.process.start];
    while(queue.length) {
      const current=queue.shift();
      if(seen.has(current))continue;
      seen.add(current);
      const n=m.nodes.find(n=>n.id===current);
      if(!n.human)queue.push(...(n.branches||[]).map(b=>b.target));
    }
    assert.ok(!seen.has(write));
    assert.ok(m.nodes.some(n=>n.type==='terminal' && seen.has(n.id)));
    assert.ok(m.nodes.some(n=>n.human && n.branches.some(b=>b.target===write)));
    assert.ok(file('Tím/asistent/SKILL.md').includes(id+'/model.yaml'));
    for (const step of m.nodes) for (const ref of step.references||[])
      assert.ok(readFileSync(new URL('../workspace/'+ref,import.meta.url)).length);
  }
});

test('a process reached via ownership stays direct even when next is shorter',()=>{
  const cards=[card('department','d',{owner:'boss'}),card('role','boss'),card('role','junior',{department:'d'})];
  for (const next of [[],['second']]) {
    const g=build([processModel('first',{responsible_role:'boss',next}),
      processModel('second',{executor_role:'junior',next:['third']}),processModel('third',{})],cards);
    assert.deepEqual(g.impact('role:boss'),{direct:['process:first','process:second'],indirect:['process:third']});
  }
});

test('blocked implementation and conflicting approval cannot recommend a pilot',()=>{
  const a={...sample,risk:'low',human_approval:false,evidence:'measured'};
  const blocked=evaluate({...a,implementation_ease:0});
  assert.equal(blocked.score,74);
  assert.match(blocked.recommendation,/prekážky/);
  const model=processModel('proposal',{responsible_role:'boss',consumes:['input']},a);
  model.nodes=[{evidence:['Kontrola']}];
  const check=(props={},approver_role)=>build([{...model,context:{...model.context,approver_role}}],
    [card('role','boss'),card('source','input',{owner:'boss',verified:'2026-01-02',access:'read',sensitivity:'internal',...props})]);
  const id='process:proposal';
  assert.match(check().assess(id).recommendation,/pilot/);
  assert.equal(check().assess(id,{exceptions_percent:20}).estimated,true);
  const clash=check({},'boss').assess(id);
  assert.equal(clash.approval,true);
  assert.match(clash.warnings.join(' '),/rozpor/);
  assert.equal(check({sensitivity:'Sensitive'}).assess(id).approval,true);
  for (const bad of [{access:'none'},{access:'unknown'},{sensitivity:'Sensitive'},{verified:'2026-02-31'},{owner:'unknown'}]) {
    const result=check(bad).assess(id);
    assert.ok(result.warnings.length);
    assert.doesNotMatch(result.recommendation,/pilot/);
  }
});
