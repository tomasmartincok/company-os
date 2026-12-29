import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const read = file => readFileSync(new URL('../workspace/'+file,import.meta.url),'utf8');
const yaml = createRequire(import.meta.url)('../workspace/AI OS/Postupy/_citacka/js-yaml.min.js');
const guide = read('AI OS/Systém/Marketingové postupy.md');
const common = read('AI OS/Systém/Marketing.md');
const team = ['nina','timea'];
const profile = id => read('AI OS/Tím/'+id+'/SKILL.md');
const contracts = {
  'komunikacny-manual':['nina',/Rýchly profil/,/Štandardný manuál/,/Kompletný manuál/,/Pri kontrole manuál nemeň/],
  'redakcny-plan':['timea',/pondelok, streda, piatok/,/plán na schválenie/,/duplicity/],
  'napisat-prispevok':['nina',/jednu myšlienku/i,/prisposobenie-sietam/],
  'uprava-textu':['nina',/najviac 50 %/,/150 až 200 %/,/nesmie vymýšľať/],
  'prisposobenie-sietam':['nina',/najviac 3 hashtagy úplne na konci/,/bez emoji, bez hashtagov, bez prvého komentára/],
  'kontrola-pred-zverejnenim':['timea',/Výber variantu/,/schválenie/,/ručné použitie/],
  'sablony-prispevkov':['nina',/sablony\.md/,/zložená zátvorka/],
  'prispevok-z-fotky':['nina',/Neidentifikuj/,/upozorni na tváre/,/nevieš prečítať/],
  'clanok-na-siete':['nina',/celý článok/,/nikdy pre Google profil/],
  'blog-clanok':['nina',/schválenie/,/155 znakov/,/zdrojov/],
  newsletter:['nina',/78 znakov/,/120 znakov/,/odoslanie/],
  'texty-na-web':['nina',/Počkaj na schválenie/,/jedna hlavná výzva/i],
  'google-ads-texty':['nina',/30 znakov/,/90 znakov/,/vrátane medzier/],
  'vizualny-brief':['timea',/no text, no letters, no watermark/,/Logo do generátora nedávaj/],
  'prieskum-konkurencie':['timea',/Bez prístupu na web/,/URL/,/dátum/],
  'marketingova-strategia':['timea',/kapacitu a rozpočet/,/Bez východiskovej hodnoty/],
  'marketingovy-brief':['timea',/Vlastníka ani termín si nevymýšľaj/,/kartu projektu/],
  'odpovede-zakaznikom':['nina',/1 až 3 hviezdičky/,/súkromnú správu/,/nesľubuj/],
  'vyhodnotenie-obsahu':['timea',/pomer súčtov/,/nulovom/,/Duplicitné/]
};

// Walk all branches except the named decision. Even a single alternate path
// into the protected operation would make the gate ineffective.
function reachable(model,stop) {
  const graph=new Map(model.nodes.map(node=>[node.id,node]));
  const seen=new Set(), queue=[model.process.start];
  for(const key of queue) {
    if(seen.has(key))continue;
    seen.add(key);
    if(key!==stop)for(const edge of graph.get(key).branches||[])queue.push(edge.target);
  }
  return seen;
}

for(const [id,[owner,...checks]] of Object.entries(contracts)){
  test('marketing / '+id+' / role, instructions and all decision paths',()=>{
    const folder='AI OS/Postupy/'+id+'/', file=folder+'model.yaml';
    const model=yaml.load(read(file),{schema:yaml.CORE_SCHEMA});
    const rules=read(folder+'pravidla.md');
    assert.equal(model.process.category,'Marketing');
    assert.equal(model.marketing.employee,owner);
    assert.deepEqual(team.filter(person=>profile(person).includes(file)),[owner]);
    const links=guide.split('\n').filter(l=>l.includes(file));
    assert.equal(links.length,1);
    assert.ok(links[0].toLowerCase().includes('| '+owner+' |'));
    assert.equal(model.process.owner.toLowerCase(),owner);
    const start=model.nodes.find(n=>n.id===model.process.start);
    for(const ref of ['AI OS/Systém/Marketing.md',folder+'pravidla.md'])assert.ok(start.references.includes(ref));
    for(const n of model.nodes)for(const ref of n.references||[])assert.ok(read(ref).length);
    for(const check of checks)assert.match(rules,check);
    assert.ok(rules.includes('AI OS/Systém/Marketing.md'));
    const all=reachable(model);
    assert.equal(all.size,model.nodes.length);
    assert.ok(all.has('sprava'));
    const gate=(key,action)=>{
      assert.equal(model.nodes.find(n=>n.id===key)?.human,true);
      assert.ok(all.has(action));
      assert.ok(!reachable(model,key).has(action));
      assert.ok(reachable(model,key).has('sprava'));
    };
    if(id==='kontrola-pred-zverejnenim'){
      assert.ok(!all.has('ulozenie'));
      assert.ok(all.has('dohoda'));
    }else gate('suhlas','ulozenie');
    if(['blog-clanok','texty-na-web'].includes(id))gate('schvalenie_osnovy','navrh');
    if(id==='komunikacny-manual')assert.equal(model.nodes.find(n=>n.id==='audit').type,'terminal');
  });
}
test('brand isolation, manual delivery and opt-in learning are shared by all entry points',()=>{
  for(const body of [read('AGENTS.md'),...['asistent',...team].map(profile)]){
    for(const ref of ['Marketingové postupy.md','Marketing.md'])assert.ok(body.includes(ref));
  }
  for(const f of ['Register značiek','Komunikačný manuál','História obsahu','Vyhodnotenie obsahu']){
    const file='AI OS/Systém/Šablóny/'+f+'.md';
    assert.ok(common.includes(file));
    assert.match(read(file),/status: "draft"/);
  }
  for(const key of ['pred čítaním obsahu značiek','pracovný návrh','výnimku nepouži','ručne človek'])assert.ok(common.includes(key));
  const lib=read('AI OS/Postupy/sablony-prispevkov/sablony.md');
  const patterns=[...lib.matchAll(/~~~~text\n(.+)\n~~~~/g)].map(m=>m[1]);
  assert.equal(patterns.length,36);
  assert.equal(new Set(patterns).size,36);
  assert.doesNotMatch(lib,/Chcete sa k téme vrátiť/);
});

test('direct calls and delegates require marketing rules even with a legacy profile',()=>{
  for (const id of ['asistent', ...team]) {
    const paths=['.agents/skills/'+id+'/SKILL.md','.claude/skills/'+id+'/SKILL.md'];
    if(team.includes(id)) paths.push('.codex/agents/'+id+'.toml','.claude/agents/'+id+'.md');
    for(const path of paths){
      const body=read(path);
      for(const token of ['AGENTS.md','Marketing.md','Marketingové postupy.md','pravidla.md'])assert.ok(body.includes(token),path);
      assert.doesNotMatch(body,/profil zamestnanca má prednosť/);
    }
  }
});
