/* Shared by the offline manual and the release tests. No network, writes or actions. */
(function (root) {
  'use strict';
  const slug = /^[a-z][a-z0-9-]*$/;
  const valid = value => typeof value === 'string' && slug.test(value);
  const text = value => typeof value === 'string' && value.trim() !== '';
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const number = value => Number.isFinite(value) && value >= 0;
  const level = value => /^L[0-3]$/.test(value) ? value : '—';
  const fields = {
    department: ['owner'], role: ['department', 'person', 'backup'],
    source: ['owner','location','sensitivity','verified','access','authority'],
    tool: ['owner','location','sensitivity','verified','access','authority']
  };
  const labels = {department:'Oddelenie', role:'Rola', employee:'AI zamestnanec', source:'Zdroj', tool:'Nástroj', process:'Postup'};
  // Explicit projection. No card bodies, paths, credentials or arbitrary properties.
  function catalog(records) {
    if (!Array.isArray(records)) throw Error('Register mapy musí obsahovať zoznam.');
    const seen = new Set();
    return records.map(r => {
      if (!object(r) || !Object.hasOwn(fields,r.kind) || !valid(r.id) || !text(r.label))
        throw Error('Karta potrebuje platné kind, id a label.');
      const id = r.kind + ':' + r.id;
      if (seen.has(id)) throw Error('Duplicitná karta ' + id);
      seen.add(id);
      const item = {kind:r.kind, id:r.id, label:r.label.trim()};
      for (const key of fields[r.kind]) {
        if (r[key] == null) continue;
        if (!text(r[key])) throw Error('Skontrolujte ' + id + ' – ' + key);
        item[key] = r[key].trim();
      }
      return item;
    });
  }
  const weights = [
    ['hours','Úspora času',25], ['repeatability','Opakovateľnosť',20],
    ['rules_clarity','Jasnosť pravidiel',15], ['data_readiness','Pripravenosť dát',15],
    ['business_value','Prínos pre firmu',15], ['implementation_ease','Jednoduchosť zavedenia',10]
  ];
  const scoreBand = s => s == null ? 'Chýbajú údaje' : s >= 80 ? 'Prioritný pilot' : s >= 65 ? 'Vysoký potenciál' :
    s >= 45 ? 'Doplniť proces alebo podklady' : s >= 25 ? 'Čiastočná asistencia' : 'Nízka priorita';
  function forecast(a, factor) {
    const {monthly_volume:n,minutes_current:before,minutes_assisted:after,exceptions_percent:exceptions,
      maintenance_hours_month:maintenance,hourly_rate:rate,monthly_cost:cost,setup_cost:setup} = a;
    let hours = null, net = null, payback = null;
    if ([n,before,after,exceptions,maintenance].every(number) && exceptions <= 100) {
      // Only standard cases change. Clamp best-case time at zero, even when AI adds work.
      const saved = Math.min(before, before-after + (factor-1)*Math.abs(before-after));
      const result = n*(1-exceptions/100)*saved/60-maintenance;
      if (Number.isFinite(result)) hours = result;
    }
    if (hours != null && number(rate) && number(cost) && Number.isFinite(hours*rate-cost)) net = hours*rate-cost;
    if (net > 0 && number(setup) && Number.isFinite(setup/net)) payback = setup/net;
    return {hours,net,payback};
  }
  function evaluate(a, gaps=[], hasHuman=false, sensitive=false) {
    const scenarios = ['Konzervatívny','Realistický','Optimistický'].map((label,i)=>({
      label, ...forecast(a,[0.75,1,1.25][i])
    }));
    const {hours,net,payback} = scenarios[1];
    const components = weights.map(([key,label,weight])=>{
      const points = key === 'hours' ? hours == null ? null : hours <= 0 ? 0 : hours < 2 ? 1 :
        hours < 5 ? 2 : hours < 10 ? 3 : hours < 20 ? 4 : 5 :
        Number.isInteger(a[key]) && a[key]>=0 && a[key]<=5 ? a[key] : null;
      return {label,weight,points};
    });
    const score = components.some(c=>c.points==null) ? null : Math.round(components.reduce((s,c)=>s+c.points*c.weight,0)/5);
    const warnings = [...new Set(gaps)];
    const risk = ['low','medium','high'].includes(a.risk) ? a.risk : 'unknown';
    const approval = hasHuman || a.human_approval !== false || risk !== 'low' || sensitive;
    const current = level(a.current_level), target = level(a.target_level);
    const estimated = a.evidence !== 'measured';
    if (risk==='unknown') warnings.push('Riziko zatiaľ nie je posúdené.');
    if (risk==='high' || sensitive) warnings.push('Riziková práca alebo citlivé údaje vyžadujú samostatnú kontrolu človekom.');
    if (estimated) warnings.push('Predbežný odhad. Overte vstupy meraním.');
    if (score == null) warnings.push('Skóre chýba. Doplňte časové údaje a päť kritérií od 0 do 5.');
    if (net == null || !number(a.setup_cost)) warnings.push('Neúplné náklady alebo hodnota práce. Návratnosť nie je potvrdená.');
    if (target==='L3') warnings.push('Integrácia vyžaduje samostatné technické overenie a súhlas.');
    if (a.implementation_ease===0) warnings.push('Zavedenie zatiaľ nie je možné.');
    if (approval) warnings.push('Zachovať schválenie človekom.');
    let recommendation = scoreBand(score);
    if (hours!=null && hours<=0 || net!=null && net<=0) recommendation='Ponechať ručne alebo zjednodušiť';
    else if (a.implementation_ease===0) recommendation='Najprv odstrániť prekážky zavedenia';
    else if (risk==='high' || sensitive) recommendation='Iba asistovaný návrh s kontrolou človeka';
    else if (gaps.length || score==null || risk==='unknown' || a.rules_clarity<2 || a.data_readiness<2)
      recommendation='Najprv doplniť podklady a pravidlá';
    else if (current==='L3') recommendation='Overiť výsledky existujúcej automatizácie';
    else if (score>=65) recommendation=estimated ? 'Overiť odhad na malej vzorke' : 'Vyskúšať kontrolovaný pilot';
    return {hours,net,payback,scenarios,components,score,band:scoreBand(score),warnings,risk,approval,
      current,target,estimated,recommendation};
  }

  function build(models, cards, employees=[], demo=false) {
    const nodes = [], edges = [], issues = [], byId = new Map(), downstream = new Map(), processes = new Map();
    function add(kind,key,label,meta={},missing=false) {
      const id = kind+':'+key;
      if (byId.has(id)) throw Error('Duplicitné ID ' + id);
      const node={id,kind,label,meta,missing};
      nodes.push(node); byId.set(id,node);
      return node;
    }
    for (const {kind,id,label,...meta} of catalog(cards)) add(kind,id,label,meta);
    for (const model of models) {
      const p=model.process;
      if (!valid(p.id) || !text(p.title)) throw Error('Neplatná karta postupu.');
      const context=object(model.context)?model.context:{};
      const automation=object(model.automation)?model.automation:{};
      const node=add('process',p.id,p.title,{owner:p.owner,category:p.category,context,automation});
      const gaps = [];
      if (model.context!=null && !object(model.context) || model.automation!=null && !object(model.automation))
        gaps.push('Neplatný formát context alebo automation.');
      processes.set(node.id,{node,model,gaps,human:context.approver_role!=null || model.nodes.some(s=>s.human===true),sensitive:false});
    }
    const staff=new Map(employees.map(e=>[e.id,e]));
    function resolve(kind,key) {
      const id=kind+':'+key;
      if (!byId.has(id)) {
        const emp=kind==='employee' && staff.get(key);
        if (emp) add(kind,key,emp.name,{role:emp.role});
        else add(kind,key,key,{},true);
      }
      return byId.get(id);
    }
    function edge(from,to,label,propagate=true) {
      edges.push({from,to,label});
      if (propagate) {
        if (!downstream.has(from)) downstream.set(from,new Set());
        downstream.get(from).add(to);
      }
    }
    function resourceGaps(item) {
      if (!['source','tool'].includes(item.kind)) return [];
      const {owner,verified,sensitivity,access}=item.meta;
      const date=Date.parse(verified);
      const gaps=[];
      if (!valid(owner) || !byId.has('role:'+owner) || byId.get('role:'+owner).missing)
        gaps.push(item.label+' – overte vlastníka.');
      if (!Number.isFinite(date) || new Date(date).toISOString().slice(0,10)!==verified)
        gaps.push(item.label+' – doplňte platný dátum overenia.');
      if (!['internal','sensitive','public'].includes(sensitivity))
        gaps.push(item.label+' – overte citlivosť údajov.');
      if (!['read','write'].includes(access))
        gaps.push(item.label+' – chýba potvrdený prístup.');
      return gaps;
    }
    for (const item of nodes.slice()) {
      if (item.kind==='process') continue;
      const {department,owner}=item.meta;
      for (const [kind,key,label] of [['department',department,'Zahŕňa'],['role',owner,'Zodpovedá za']]) {
        if (!key) continue;
        if (!valid(key)) { issues.push(item.label+' – neplatné ID '+key); continue; }
        const linked=resolve(kind,key);
        edge(linked.id,item.id,label);
        if (linked.missing) issues.push(item.label+' – chýba karta '+key);
      }
      if (item.kind==='role' && !item.meta.backup) issues.push(item.label+' – chýba údaj o zastupovaní.');
      issues.push(...resourceGaps(item));
    }
    for (const entry of processes.values()) {
      const {node,model,gaps}=entry, c=node.meta.context;
      function link(kind,key,label,out=false) {
        if (key==null) return;
        if (!valid(key)) { gaps.push('Neplatné ID pre väzbu „'+label+'“.'); return; }
        const target=resolve(kind,key);
        if (target.missing) gaps.push(labels[kind]+' „'+key+'“ nemá kartu.');
        if (kind==='source' || kind==='tool') {
          if (target.meta.sensitivity==='sensitive') entry.sensitive=true;
          if (!['public','internal','sensitive'].includes(target.meta.sensitivity)) entry.human=true;
          gaps.push(...resourceGaps(target));
        }
        if (out) edge(node.id,target.id,label);
        else edge(target.id,node.id,label);
      }
      link('department',c.department,'Zastrešuje');
      link('role',c.responsible_role,'Zodpovedá');
      link('role',c.executor_role,'Vykonáva');
      link('role',c.approver_role,'Schvaľuje');
      link('employee',c.ai_employee,'Pomáha');
      for (const [field,kind,label] of [['consumes','source','Vstup'],['produces','source','Výstup'],['tools','tool','Nástroj'],['next','process','Nadväzuje']]) {
        if (c[field]==null) continue;
        if (!Array.isArray(c[field])) {gaps.push('Pole '+field+' má byť zoznam.');continue;}
        for (const key of new Set(c[field])) link(kind,key,label,field==='produces'||field==='next');
      }
      if (!c.responsible_role && (!text(node.meta.owner)||/^(neurčený|používateľ|nezistené)$/iu.test(node.meta.owner))) gaps.push('Chýba zodpovedná rola.');
      if (!Array.isArray(c.consumes)||!c.consumes.length) gaps.push('Chýba prepojený vstup.');
      if (!model.nodes.some(s=>s.human || s.evidence?.length)) gaps.push('Chýba kontrola výsledku.');
      if (entry.human && node.meta.automation.human_approval===false)
        gaps.push('Overte rozpor medzi kontrolou človekom a hodnotením postupu.');
      if ((entry.human || node.meta.automation.human_approval===true) && !c.approver_role) gaps.push('Doplňte rolu schvaľovateľa.');
      for (const gap of new Set(gaps)) issues.push(node.label+' – '+gap);
    }
    // Resolve every direct use before following any process further, even if a
    // short path via next reaches the same process as a longer ownership path.
    function impact(id) {
      const seen=new Set([id]), direct=[], indirect=[], queue=[id];
      function visit(work, hits) {
        for (const from of work) {
          for (const to of downstream.get(from)||[]) {
            if (seen.has(to)) continue;
            seen.add(to);
            if (processes.has(to)) hits.push(to);
            if (hits===indirect || !processes.has(to)) work.push(to);
          }
        }
      }
      visit(queue,direct);
      visit([...direct],indirect);
      return {direct,indirect};
    }
    function assess(id,overrides={}) {
      const entry=processes.get(id);
      if (!entry) return evaluate({},['Chýba model postupu.']);
      const a={...entry.node.meta.automation};
      for (const k of ['monthly_volume','minutes_current','minutes_assisted','exceptions_percent','maintenance_hours_month','hourly_rate','monthly_cost','setup_cost'])
        if (Object.hasOwn(overrides,k)) { a[k]=overrides[k]; a.evidence='estimated'; }
      return evaluate(a,entry.gaps,entry.human,entry.sensitive);
    }
    return {nodes,edges,issues,impact,assess,demo};
  }
  root.CompanyAnalysis={build,catalog,evaluate};
})(globalThis);
