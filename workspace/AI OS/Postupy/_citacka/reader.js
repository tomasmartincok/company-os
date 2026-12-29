/* Čítačka procesného manuálu. Beží priamo zo súboru (file://), bez servera a bez internetu.
   Modely prichádzajú ako doslovná kópia model.yaml zabalená v model.js; nič sa nesťahuje cez fetch. */
(function () {
  'use strict';
  const ID = /^[a-z][a-z0-9-]*$/;
  const base = 'Postupy/';
  const SYSTEM = 'Nastavenie systému', NONE = 'Bez kategórie';
  const entries = new Map();   // id -> { id, raw, model, compiled, error }
  const people = new Map();    // id -> { id, raw, meta, body, error }
  let order = [], pending = 0, registered = false, currentKey = null, renderToken = 0;
  let team = [], teamPending = 0, teamRegistered = false, started = false;

  const $ = sel => document.querySelector(sel);
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') node.className = v; else if (k === 'text') node.textContent = v; else node.setAttribute(k, v);
    }
    for (const child of [].concat(children || []).flat(Infinity)) if (child !== null && child !== undefined && child !== false) node.append(child);
    return node;
  }
  const svgIcon = d => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'icon');
    s.innerHTML = d;
    return s;
  };
  const ICONS = {
    team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    flow: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M6.5 10v4a3 3 0 0 0 3 3H14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    next: '<path d="m9 18 6-6-6-6"/>'
  };
  const plural = (n, one, few, many) => n + ' ' + (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
  const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /* Doslovný text modelu je v komentári funkcie; toString() vráti presný zdrojový text. */
  function yamlFrom(wrapper) {
    const src = Function.prototype.toString.call(wrapper);
    const a = src.indexOf('/*'), b = src.lastIndexOf('*/');
    if (a < 0 || b <= a) throw new Error('Súbor model.js nemá očakávaný tvar. Obnovte ho z model.yaml.');
    return src.slice(a + 2, b).replace(/^\r?\n/, '').replace(/\r?\n$/, '\n');
  }

  function settle() { if (!started && registered && teamRegistered && pending === 0 && teamPending === 0) { started = true; start(); } }

  function load(src, done) {
    const script = document.createElement('script');
    script.src = src;
    script.onload = script.onerror = done;
    document.head.append(script);
  }

  let cards = null, catalogError = '', demoMode = false;
  window.CompanyOS = {
    catalog(data) {
      try { cards = CompanyAnalysis.catalog(data); }
      catch (error) { catalogError = error.message; }
    },
    register(ids) {
      if (registered) return;
      registered = true;
      order = [];
      for (const id of Array.isArray(ids) ? ids : []) {
        if (typeof id !== 'string' || !ID.test(id) || entries.has(id)) continue;
        order.push(id);
        entries.set(id, { id, error: 'Súbor Postupy/' + id + '/model.js sa nenašiel alebo je poškodený.' });
        pending++;
        load(base + id + '/model.js', () => { pending--; settle(); });
      }
      settle();
    },
    team(ids) {
      if (teamRegistered) return;
      teamRegistered = true;
      team = [];
      for (const id of Array.isArray(ids) ? ids : []) {
        if (typeof id !== 'string' || !ID.test(id) || people.has(id)) continue;
        team.push(id);
        people.set(id, { id, error: 'Súbor Postupy/_tim/' + id + '.js sa nenašiel alebo je poškodený.' });
        teamPending++;
        load(base + '_tim/' + id + '.js', () => { teamPending--; settle(); });
      }
      settle();
    },
    profile(id, wrapper) {
      const person = people.get(id);
      if (!person) return;
      try {
        const raw = yamlFrom(wrapper);
        const head = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
        if (!head) throw new Error('Profil nemá hlavičku medzi riadkami ---.');
        const meta = jsyaml.load(head[1], { schema: jsyaml.CORE_SCHEMA });
        if (!meta || meta.name !== id) throw new Error('Súbor patrí zamestnancovi „' + id + '“, ale v hlavičke má name „' + (meta && meta.name) + '“.');
        person.raw = raw;
        person.meta = meta;
        person.body = raw.slice(head[0].length);
        person.error = null;
      } catch (error) {
        person.meta = null;
        person.error = error.message || String(error);
      }
    },
    model(id, wrapper) {
      const entry = entries.get(id);
      if (!entry) return;
      try {
        entry.raw = yamlFrom(wrapper);
        const model = jsyaml.load(entry.raw, { schema: jsyaml.CORE_SCHEMA });
        entry.compiled = ProcessEngine.compile(model);
        if (model.process.id !== id) throw new Error('Priečinok sa volá „' + id + '“, ale model má ID „' + model.process.id + '“.');
        entry.model = model;
        entry.error = null;
      } catch (error) {
        entry.model = null;
        entry.error = error.message || String(error);
      }
    }
  };

  function start() {
    mermaid.initialize({
      startOnLoad: false, securityLevel: 'strict', theme: 'base', fontFamily: 'Helvetica Neue, Helvetica, Arial, Segoe UI, sans-serif',
      themeVariables: { primaryColor: '#ffffff', primaryTextColor: '#000032', primaryBorderColor: '#9ba5b4', lineColor: '#5e6677', edgeLabelBackground: '#ffffff', fontSize: '15px' },
      flowchart: { htmlLabels: false, curve: 'basis', nodeSpacing: 32, rankSpacing: 46, padding: 14, useMaxWidth: false }
    });
    addEventListener('hashchange', route);
    route();
  }

  /* ---------- Údaje ---------- */

  function person(id) {
    const p = people.get(id), m = (p && p.meta) || {}, md = m.metadata || {};
    const name = md.display_name || id, role = md.role || '';
    const claude = ['/' + id], codex = ['@' + name, '$' + id];
    if (md.delegation === 'allowed') claude.push('@agent-' + id);
    const boss = typeof md.reports_to === 'string' && md.reports_to !== id && people.has(md.reports_to) ? md.reports_to : null;
    return { id, ok: !!(p && p.meta), name, role, description: m.description || '', claude, codex, delegation: md.delegation, boss };
  }
  /* Prvý odsek časti „Zodpovednosť“; inak popis z hlavičky. */
  function summary(id) {
    const p = people.get(id);
    const m = p && p.body && p.body.replace(/\r/g, '').match(/^## Zodpovednos[ťt][^\n]*\n+([\s\S]*?)(?:\n\s*\n|\n## |$)/m);
    return m ? m[1].replace(/\n/g, ' ').replace(/\*\*/g, '').trim() : person(id).description;
  }
  function processesOf(id) {
    const p = people.get(id);
    // Upgrades preserve personalised profiles, including older ones without the new links.
    return p && p.body ? order.filter(pid => {
      const employee = entries.get(pid)?.model?.marketing?.employee;
      return employee ? employee === id : p.body.includes('AI OS/Postupy/' + pid + '/');
    }) : [];
  }
  function staffOf(pid) { return team.filter(id => processesOf(id).includes(pid)); }
  const processLink = id => (['mapa','automatizacia','tim','postupy','prehlad','proces'].includes(id) ? '#proces/' : '#') + id;
  function processTitle(pid) { const e = entries.get(pid); return e && e.model ? e.model.process.title : pid; }
  function categoryOf(pid) { const e = entries.get(pid); return (e && e.model && e.model.process.category) || NONE; }
  /* Vlastné kategórie abecedne, systémové a nezaradené na konci. */
  function categories() {
    const names = [...new Set(order.map(categoryOf))];
    const rank = c => c === SYSTEM ? 2 : c === NONE ? 3 : 1;
    return names.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'sk'));
  }
  /* Farby TOMARCO: navy, korálová, hmlová. */
  const PALETTE = [['#000032', '#ffffff'], ['#eef0f4', '#000032'], ['#9ba5b4', '#000032'], ['#ff8992', '#000032'], ['#e6415a', '#000032']];
  function avatar(id, size) {
    const i = Math.max(0, team.indexOf(id)) % PALETTE.length, p = person(id);
    const a = el('span', { class: 'avatar' + (size ? ' ' + size : ''), 'aria-hidden': 'true', text: (p.name[0] || '?').toUpperCase() });
    a.style.background = PALETTE[i][0]; a.style.color = PALETTE[i][1];
    return a;
  }
  const codes = list => list.flatMap((c, i) => [i ? ' ' : null, el('code', { text: c })]).filter(x => x !== null);
  const bossText = p => p.boss ? 'nadriadený: ' + person(p.boss).name : 'podlieha priamo vám';

  /* ---------- Rám stránky ---------- */

  function shell(tab, side) {
    document.querySelectorAll('#karty a').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const nav = $('#zoznam'), layout = $('.layout');
    nav.replaceChildren();
    nav.hidden = !side;
    layout.classList.toggle('with-side', !!side);
    if (side) side(nav);
    return $('#obsah');
  }

  function route() {
    let hash = '';
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch { hash = ''; }
    const [a, b] = hash.split('/');
    let key;
    if (a === 'tim' && people.has(b)) key = 'tim/' + b;
    else if (a === 'tim') key = 'tim';
    else if (a === 'postupy') key = b ? 'postupy/' + b : 'postupy';
    else if (a === 'mapa' || a === 'automatizacia') key = a + '/' + (b || '');
    else if (a === 'proces' && entries.has(b)) key = 'proces/' + b;
    else if (entries.has(a)) key = a;
    else key = 'prehlad';
    if (key !== currentKey) {
      currentKey = key;
      if (key === 'prehlad') renderOverview();
      else if (key === 'tim') renderTeam();
      else if (key.startsWith('tim/')) renderPerson(b);
      else if (key === 'postupy' || key.startsWith('postupy/')) renderProcesses(b);
      else if (a === 'mapa' || a === 'automatizacia') renderCompany(a,b);
      else if (a === 'proces' && entries.has(b)) renderProcess(b);
      else renderProcess(key);
      if (!(entries.has(a) && b)) scrollTo(0, 0);
    }
    if (a === 'prehlad' && b) { const t = document.getElementById(b); if (t) t.scrollIntoView({ block: 'start' }); }
    if (b && entries.has(key)) activate(b, true);
    if (a === 'proces' && entries.has(b) && hash.split('/')[2]) activate(hash.split('/')[2], true);
  }

  const systemIds = new Set(['denny-zapis','system-nastavenie','system-tvorba-zamestnanca',
    'system-tvorba-postupu','spracovanie-inboxu','kontrola-second-brainu','vyhladavanie-informacii',
    'riesenie-problemov','mapovanie-firmy','hodnotenie-automatizacie','navrh-automatizacie']);
  function renderCompany(tab,pid) {
    const main=shell(tab);
    document.title=(tab==='mapa'?'Mapa firmy':'Automatizácia')+' · Procesný manuál';
    const toggle=el('button',{type:'button',text:demoMode?'Späť k mojej firme':'Vyskúšať ukážkovú firmu'});
    toggle.onclick=()=>{
      demoMode=!demoMode;
      currentKey=null;
      if (location.hash!=='#'+tab) location.hash=tab;
      else route();
    };
    main.replaceChildren(el('div',{class:'company-source'+(demoMode?' demo':'')},[
      el('strong',{text:demoMode?'Ukážková firma · fiktívne údaje':'Moja firma'}),toggle
    ]));
    try {
      const models=order.map(id=>entries.get(id).model).filter(m=>m && ((!systemIds.has(m.process.id) && !m.marketing?.employee)||m.context||m.automation));
      const graph=demoMode ? CompanyDemo() : CompanyAnalysis.build(models,cards||[],team.map(person).filter(p=>p.ok));
      if (!demoMode && !cards) main.append(el('div',{class:'error',text:catalogError||'Chýba register mapy. Overte Postupy/_mapa/register.js.'}));
      if (!demoMode) for (const id of order) if (entries.get(id).error) graph.issues.push('Nedostupný postup '+id);
      const view=el('div',{class:'company-view'});
      main.append(view);
      const render=tab==='mapa'?window.CompanyMapView:window.CompanyAutomationView;
      render(view,graph,el,pid && ID.test(pid)?'process:'+pid:null);
    } catch (error) {
      main.append(el('div',{class:'error',text:'Pohľad sa nepodarilo zostaviť. '+error.message}));
    }
  }

  /* ---------- Prehľad ---------- */

  function tile(href, icon, color, title, text, more) {
    const ic = el('span', { class: 'tile-icon' }, svgIcon(ICONS[icon]));
    ic.style.background = color[0]; ic.style.color = color[1];
    return el('a', { class: 'card tile', href }, [ic, el('strong', { class: 'tile-title', text: title }), el('span', { text }), el('span', { class: 'more', text: more + ' →' })]);
  }

  /* Vety, ktorými používateľ spúšťa postupy (process.say) a dve vety bez postupu. */
  const SAY_EXTRA = [
    ['Čo o mne vieš?', 'Kontrola, či asistent pozná váš profil. Najlepšie v novom rozhovore.'],
    ['Skontroluj tím.', 'Ak sa zamestnanec nedá zavolať, asistent preverí príčinu a navrhne opravu.']
  ];
  function sayings() {
    const rows = [];
    const first = pid => pid === 'system-nastavenie' ? 0 : 1;
    for (const pid of [...order].sort((a, b) => first(a) - first(b))) {
      const e = entries.get(pid), p = e && e.model && e.model.process;
      if (!p || !p.say) continue;
      rows.push(el('div', { class: 'say-row' }, [
        el('strong', { class: 'say-q', text: '„' + p.say + '“' }),
        el('span', { class: 'say-a' }, ['Spustí postup ', el('a', { href: processLink(pid), text: p.title })])
      ]));
    }
    for (const [q, a] of SAY_EXTRA) rows.push(el('div', { class: 'say-row' }, [el('strong', { class: 'say-q', text: '„' + q + '“' }), el('span', { class: 'say-a', text: a })]));
    return el('section', { class: 'card pad', id: 'vety' }, [
      el('h2', { text: 'Čo môžete povedať' }),
      el('p', { class: 'muted', text: 'Stačí napísať jednu z týchto viet. Asistent podľa nej spustí správny postup.' }),
      el('div', { class: 'sym-list' }, rows)
    ]);
  }

  function renderOverview() {
    document.title = 'Procesný manuál';
    const main = shell('prehlad');
    const cats = categories();
    const sample = team.find(id => person(id).delegation === 'allowed') || team.find(id => id !== 'asistent') || team[0] || 'nina';
    const s = person(sample);
    const row = (sym, app, code, text, accent) => el('div', { class: 'sym-row' }, [
      el('span', { class: 'sym' + (accent ? ' alt' : ''), text: sym }),
      el('span', { class: 'sym-app' }, [el('strong', { text: app }), el('br'), el('code', { text: code })]),
      el('span', { class: 'sym-text', text })
    ]);
    main.replaceChildren(
      el('section', { class: 'hero' }, [
        el('h1', { text: 'Vitajte vo svojom manuáli' }),
        el('p', { class: 'lead', text: 'Tu vidíte, kto vám pomáha a podľa akých postupov. Otvára sa priamo z priečinka, bez internetu.' })
      ]),
      el('section', { class: 'tiles' }, [
        tile('#tim', 'team', PALETTE[0], 'AI tím',
          team.length ? plural(team.length, 'zamestnanec', 'zamestnanci', 'zamestnancov') + ': ' + team.map(id => person(id).name).join(', ') + '. Kto komu odovzdáva prácu a ako ich zavoláte.' : 'Zoznam tímu sa nenačítal.',
          'Otvoriť AI tím'),
        tile('#postupy', 'flow', PALETTE[1], 'Postupy',
          order.length ? plural(order.length, 'postup', 'postupy', 'postupov') + ' v ' + plural(cats.length, 'kategórii', 'kategóriách', 'kategóriách') + '. Každý má mapu krokov a vyznačené miesta, kde rozhodujete vy.' : 'Manuál čaká na prvý postup.',
          'Otvoriť postupy'),
        tile('#mapa', 'flow', PALETTE[2], 'Mapa firmy',
          'Kto má čo na starosti, odkiaľ prichádzajú údaje a čo ovplyvní zmena.', 'Preskúmať väzby'),
        tile('#automatizacia', 'info', PALETTE[3], 'Automatizácia',
          'Porovnajte čas, náklady a riziká. Vyberte si jeden postup na skúšku.', 'Porovnať postupy')
      ]),
      sayings(),
      el('section', { class: 'card pad', id: 'znaky' }, [
        el('h2', { text: 'Ako zavolať zamestnanca' }),
        el('p', { class: 'muted', text: 'Znak pred menom závisí od aplikácie a od toho, či má zamestnanec pracovať s vami, alebo samostatne.' }),
        el('div', { class: 'sym-list' }, [
          row('/', 'Claude Code a Antigravity', '/' + s.id, 'Zamestnanec pracuje s vami priamo v tomto rozhovore.'),
          row('$', 'Codex', '$' + s.id, 'To isté v Codexe. Codex používa dolár namiesto lomky.'),
          row('@', 'Codex v ChatGPT', '@' + s.name, 'Napíšete @ a zamestnanca vyberiete z ponuky podľa mena. Výsledok je rovnaký ako pri $.'),
          row('@agent', 'Claude Code', '@agent-' + s.id, 'Pošlete ho pracovať samostatne ako subagenta. Úlohu urobí bokom a vráti hotový výsledok. Iba zamestnanci, ktorí to majú povolené.', true)
        ]),
        el('p', { class: 'muted small', text: 'V každej aplikácii funguje aj oslovenie menom: „' + s.name + ', …“' })
      ]),
      el('aside', { class: 'note' }, [svgIcon(ICONS.info), el('div', {}, [el('strong', { text: 'Ako sa upravuje: ' }),
        'postup aj zamestnanca meníte v rozhovore s asistentom, napríklad „Uprav postup ' + (order.length ? processTitle(order[0]) : '…') + '“. Táto stránka sa sama neupravuje; po zmene ju iba obnovte.'])])
    );
  }

  /* ---------- AI tím ---------- */

  function orgNode(id) {
    const p = person(id), kids = team.filter(x => person(x).boss === id);
    const card = el('a', { class: 'org-card' + (id === 'asistent' ? ' lead-card' : ''), href: '#tim/' + id }, [
      avatar(id, 'sm'), el('span', {}, [el('strong', { text: p.name }), el('br'), el('span', { class: 'muted', text: p.ok ? p.role : 'Profil treba opraviť' }),
        p.delegation === 'allowed' ? [el('br'), el('span', { class: 'muted small', text: 'môže pracovať aj samostatne' })] : null])
    ]);
    const children = kids.map(orgNode);
    if (id === (team.includes('asistent') ? 'asistent' : team.find(x => !person(x).boss))) {
      children.push(el('li', {}, el('div', { class: 'org-card ghost' }, el('span', {}, [el('strong', { text: '+ ďalší zamestnanec' }), el('br'), el('span', { class: 'muted small', text: '„Chcem si vytvoriť AI zamestnanca pre …“' })]))));
    }
    return el('li', {}, [card, children.length ? el('ul', {}, children) : null]);
  }

  function renderTeam() {
    document.title = 'AI tím — Procesný manuál';
    const main = shell('tim');
    const roots = team.filter(id => !person(id).boss);
    main.replaceChildren(
      el('section', { class: 'hero' }, [
        el('h1', { text: 'AI tím' }),
        el('p', { class: 'lead', text: 'Kto komu zadáva prácu. Vy rozhodujete, hlavný asistent vedie a odbornú prácu odovzdáva zamestnancom.' })
      ]),
      el('section', { class: 'card pad' }, [
        el('h2', { text: 'Štruktúra tímu' }),
        team.length ? el('div', { class: 'org' }, el('ul', {}, el('li', {}, [
          el('div', { class: 'org-card you' }, el('span', {}, [el('strong', { text: 'Vy' }), el('br'), 'zadávate prácu a rozhodujete'])),
          roots.length ? el('ul', {}, roots.map(orgNode)) : null
        ]))) : el('p', { class: 'empty', text: 'Zoznam tímu sa nenačítal. Povedzte asistentovi: „Skontroluj tím.“' })
      ]),
      el('section', {}, [
        el('div', { class: 'section-head' }, [el('h2', { text: 'Zamestnanci' }), el('a', { href: '#prehlad/znaky', text: 'Čo znamenajú znaky / $ @ →' })]),
        el('div', { class: 'grid' }, team.map(id => {
          const p = person(id), procs = processesOf(id);
          return el('a', { class: 'card person', href: '#tim/' + id }, [
            el('div', { class: 'person-head' }, [avatar(id), el('div', {}, [el('strong', { class: 'person-name', text: p.name }),
              el('div', { class: 'muted', text: p.ok ? p.role + ' · ' + bossText(p) : 'Profil treba opraviť' })])]),
            el('p', { text: p.ok ? summary(id) : people.get(id).error }),
            el('div', { class: 'cmds' }, [el('span', {}, ['Claude Code ', ...codes(p.claude)]), el('span', {}, ['Codex ', ...codes(p.codex)])]),
            el('div', { class: 'card-foot muted', text: procs.length ? 'Vedie ' + plural(procs.length, 'postup', 'postupy', 'postupov') : 'Zatiaľ bez vlastného postupu' })
          ]);
        }))
      ])
    );
  }

  /* Jednoduché zobrazenie Markdownu z profilu: nadpisy, odseky, zoznamy a tabuľky. Všetko ako text. */
  function inline(text) {
    const out = [];
    const re = /\*\*([^*]+)\*\*|`([^`]+)`|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      if (m[1]) out.push(el('strong', { text: m[1] }));
      else if (m[2]) out.push(el('code', { text: m[2] }));
      else out.push(m[4] || m[3].replace(/\.md$/, '').split('/').pop());
      last = re.lastIndex;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  function markdown(body) {
    const out = [], lines = body.replace(/\r/g, '').split('\n');
    let i = 0;
    const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim() || /^# /.test(line) || /^> \*\*Súvisí s/.test(line) || /^<!--/.test(line)) { i++; continue; }
      let m;
      if ((m = line.match(/^(#{2,4}) (.*)/))) { out.push(el(m[1].length === 2 ? 'h2' : 'h3', {}, inline(m[2]))); i++; continue; }
      if (/^\s*\|/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { if (!/^\s*\|[\s:|-]+\|\s*$/.test(lines[i])) rows.push(cells(lines[i])); i++; }
        out.push(el('div', { class: 'table' }, el('table', {}, [
          el('thead', {}, el('tr', {}, rows[0].map(c => el('th', {}, inline(c))))),
          el('tbody', {}, rows.slice(1).map(r => el('tr', {}, r.map(c => el('td', {}, inline(c))))))
        ])));
        continue;
      }
      if (/^\s*(- |\d+\. )/.test(line)) {
        const ordered = /^\s*\d+\. /.test(line), list = el(ordered ? 'ol' : 'ul', { class: 'md-list' });
        while (i < lines.length && /^\s*(- |\d+\. )/.test(lines[i])) { list.append(el('li', {}, inline(lines[i].replace(/^\s*(- |\d+\. )/, '')))); i++; }
        out.push(list);
        continue;
      }
      const para = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,4} |\s*\||\s*(- |\d+\. ))/.test(lines[i])) { para.push(lines[i].replace(/^> ?/, '')); i++; }
      out.push(el('p', {}, inline(para.join(' '))));
    }
    return out;
  }

  function errorBox(title, text, hint) {
    return el('div', { class: 'error', role: 'alert' }, [el('strong', { text: title }), el('p', { text }), el('p', { text: hint })]);
  }

  function renderPerson(id) {
    const raw = people.get(id), p = person(id);
    document.title = p.name + ' — Procesný manuál';
    const main = shell('tim');
    main.replaceChildren(el('a', { class: 'back', href: '#tim', text: '← AI tím' }));
    if (!p.ok) {
      main.append(el('h1', { text: id }), errorBox('Tento profil sa nedá zobraziť.', raw.error, 'Povedzte asistentovi: „Skontroluj tím a obnov manuál.“'));
      return;
    }
    const procs = processesOf(id), subs = team.filter(x => person(x).boss === id);
    const sub = [p.role, bossText(p)];
    if (subs.length) sub.push('vedie: ' + subs.map(x => person(x).name).join(', '));
    main.append(
      el('section', { class: 'person-hero' }, [avatar(id, 'lg'), el('div', {}, [el('h1', { text: p.name }), el('p', { class: 'lead', text: sub.filter(Boolean).join(' · ') })])]),
      el('div', { class: 'two-col' }, [
        el('article', { class: 'profile' }, [
          ...markdown(raw.body),
          el('p', { class: 'source', text: 'Zdroj: AI OS/Tím/' + id + '/SKILL.md. Zamestnanca meníte v rozhovore s asistentom, nie na tejto stránke.' })
        ]),
        el('aside', { class: 'side-cards' }, [
          el('div', { class: 'card pad' }, [
            el('h2', { class: 'small-h', text: 'Ako ho zavoláte' }),
            el('div', { class: 'kv' }, [el('span', { class: 'muted', text: 'Claude Code' }), el('div', {}, codes(p.claude))]),
            el('div', { class: 'kv' }, [el('span', { class: 'muted', text: 'Codex (ChatGPT)' }), el('div', {}, codes(p.codex))]),
            el('p', { class: 'muted small divider', text: 'Alebo ho oslovte menom: „' + p.name + ', …“' }),
            el('a', { class: 'small', href: '#prehlad/znaky', text: 'Čo znamenajú znaky →' })
          ]),
          el('div', { class: 'card pad' }, [
            el('h2', { class: 'small-h', text: procs.length ? 'Vedie ' + plural(procs.length, 'postup', 'postupy', 'postupov') : 'Postupy' }),
            procs.length ? el('ul', { class: 'plain' }, procs.map(pid => el('li', {}, el('a', { href: processLink(pid), text: processTitle(pid) }))))
              : el('p', { class: 'muted small', text: 'Zatiaľ bez vlastného postupu.' }),
            el('p', { class: 'muted small divider', text: p.delegation === 'allowed' ? 'Môže pracovať aj samostatne ako subagent.' : 'Pracuje priamo s vami v rozhovore.' })
          ])
        ])
      ])
    );
  }

  /* ---------- Postupy ---------- */

  function processSide(activeCat, activePid) {
    return nav => {
      const cats = categories();
      const link = (href, text, count, active, cls) => {
        const a = el('a', { href, class: cls || '' }, [el('span', { text }), count !== undefined ? el('span', { class: 'count', text: String(count) }) : null]);
        if (active) a.setAttribute('aria-current', 'page');
        return a;
      };
      nav.append(el('h2', { text: 'Kategórie' }), link('#postupy', 'Všetky postupy', order.length, !activeCat && !activePid));
      for (const c of cats) {
        const ids = order.filter(pid => categoryOf(pid) === c);
        nav.append(link('#postupy/' + slug(c), c, ids.length, activeCat === c && !activePid));
        if (activeCat === c) for (const pid of ids) nav.append(link(processLink(pid), processTitle(pid), undefined, pid === activePid, 'sub' + (entries.get(pid).model ? '' : ' has-error')));
      }
    };
  }

  function processRow(pid) {
    const e = entries.get(pid), p = e.model && e.model.process;
    const humans = e.compiled ? e.compiled.steps.filter(s => s.human).length : 0;
    const staff = staffOf(pid).map(id => person(id).name).join(', ');
    return el('a', { class: 'row' + (p ? '' : ' has-error'), href: processLink(pid) }, [
      el('div', { class: 'row-main' }, [el('strong', { text: processTitle(pid) }), el('span', { class: 'muted', text: p ? p.trigger : 'Model treba opraviť: ' + e.error })]),
      el('div', { class: 'row-meta' }, [
        humans ? el('span', { class: 'pill human', text: 'Rozhoduje človek: ' + humans }) : null,
        p ? el('span', { text: (staff || p.owner) + ' · v' + p.version }) : null,
        svgIcon(ICONS.next)
      ])
    ]);
  }

  function renderProcesses(catSlug) {
    const cats = categories(), active = cats.find(c => slug(c) === catSlug) || null;
    document.title = (active || 'Postupy') + ' — Procesný manuál';
    const main = shell('postupy', processSide(active, null));
    const shown = active ? [active] : cats;
    main.replaceChildren(
      el('section', { class: 'hero' }, [
        el('h1', { text: active || 'Postupy' }),
        el('p', { class: 'lead', text: 'Kroky, ktoré asistent pri opakovanej práci dodrží, vrátane miest, kde rozhodujete vy.' })
      ]),
      ...(order.length ? shown.map(c => el('section', { class: 'group' }, [
        active ? null : el('h2', { text: c }),
        el('div', { class: 'card list' }, order.filter(pid => categoryOf(pid) === c).map(processRow))
      ])) : [el('p', { class: 'empty', text: 'Manuál je pripravený a čaká na prvý postup.' })]),
      el('div', { class: 'hint' }, ['Nový postup vytvoríte vetou ', el('strong', { text: '„Chcem si popísať postup pre …“' }), '. Kategóriu navrhne asistent a vy ju potvrdíte.'])
    );
  }

  function meta(label, value) { return value ? el('div', {}, [el('dt', { text: label }), el('dd', { text: value })]) : null; }

  function stepDetails(step) {
    const rows = [];
    function row(label, values) {
      if (!values.length) return;
      rows.push(el('div', {}, [
        el('dt', { text: label }),
        values.map(text => el('dd', { text }))
      ]));
    }
    row('Vstupy', step.inputs);
    row('Podklady a pravidlá', step.references);
    row('Výstupy', step.outputs);
    row('Ako overiť výsledok', step.evidence);
    if (step.onFailure) row('Pri chybe', [step.onFailure]);
    return rows.length ? el('dl', { class: 'step-details' }, rows) : null;
  }

  function adLengths() {
    const field = (label, limit) => {
      const area = el('textarea', { rows: 3, spellcheck: 'false', autocomplete: 'off' });
      const result = el('div', { role: 'status', class: 'small' });
      area.addEventListener('input', () => {
        const counts = area.value.split(/\r?\n/).map(line => Array.from(line.normalize('NFC')).length);
        const invalid = counts.some(count => count > limit);
        area.setAttribute('aria-invalid', String(invalid));
        result.replaceChildren(...counts.flatMap((count, i) => count ? [
          el('div', { class: count > limit ? 'ad-long' : '', text: 'Riadok ' + (i+1) + ' · ' + count + '/' + limit +
            (count > limit ? ' · Skráťte o ' + (count-limit) : '') })
        ] : []));
      });
      return el('div', {}, [el('label', {}, [label, area]), result]);
    };
    return el('details', {class:'card pad ad-check'}, [
      el('summary', {text:'Skontrolovať dĺžku reklamných textov'}),
      el('p', {class:'small muted', text:'Vložte jeden text na riadok. Počítame aj medzery. Počítadlo je orientačné pre slovenčinu, texty nikam neposiela ani neukladá. Konečné limity overte v reklamnom účte.'}),
      field('Nadpisy do 30 znakov', 30), field('Popisy do 90 znakov', 90)
    ]);
  }

  function renderProcess(id) {
    const e = entries.get(id), cat = categoryOf(id);
    const main = shell('postupy', processSide(cat, id));
    main.replaceChildren(el('a', { class: 'back', href: '#postupy/' + slug(cat), text: '← ' + cat }));
    if (!e.model) {
      main.append(el('h1', { text: id }), errorBox('Tento postup sa nedá zobraziť.', e.error, 'Povedzte asistentovi: „Oprav model postupu ' + id + ' a obnov manuál.“'));
      return;
    }
    const p = e.model.process, steps = e.compiled.steps, staff = staffOf(id);
    document.title = p.title + ' — Procesný manuál';
    main.append(
      el('section', { class: 'hero' }, [el('h1', { text: p.title }), el('p', { class: 'lead', text: p.description })]),
      el('dl', { class: 'meta' }, [
        meta('Kedy sa použije', p.trigger), meta('Vstup', p.input), meta('Výsledok', p.output),
        el('div', {}, [el('dt', { text: 'Vykonáva' }), el('dd', {}, staff.length ? staff.flatMap((x, i) => [i ? ', ' : '', el('a', { href: '#tim/' + x, text: person(x).name })]) : p.owner)]),
        meta('Vlastník', p.owner), meta('Verzia', p.version + ' · ' + p.updated)
      ])
    );

    if (id === 'google-ads-texty') main.append(adLengths());
    const viewport = el('div', { class: 'viewport fit' }, el('div', { class: 'diagram' }));
    const scaleLabel = el('span', { class: 'scale', text: '' });
    const btn = (label, title) => el('button', { type: 'button', title: title || label, text: label });
    const minus = btn('−', 'Zmenšiť'), plus = btn('+', 'Zväčšiť'), fit = btn('Prispôsobiť'), big = btn('Celá obrazovka');
    const panel = el('section', { class: 'map', 'aria-label': 'Procesná mapa' }, [
      el('div', { class: 'toolbar' }, [el('h2', { text: 'Mapa postupu' }), el('span', { class: 'legend' }, [
        el('i', { class: 'k human' }), 'rozhoduje človek', el('i', { class: 'k decision' }), 'rozhodnutie', el('i', { class: 'k terminal' }), 'koniec'
      ]), minus, scaleLabel, plus, fit, big]),
      viewport
    ]);
    main.append(panel);

    main.append(el('h2', { class: 'steps-h', text: 'Kroky' }));
    const list = el('ol', { class: 'steps' });
    for (const s of steps) {
      const badges = [el('span', { class: 'pill', text: s.owner })];
      if (s.human) badges.push(el('span', { class: 'pill human', text: 'Rozhoduje človek' }));
      if (s.type === 'decision') badges.push(el('span', { class: 'pill', text: 'Rozhodnutie' }));
      if (s.type === 'terminal') badges.push(el('span', { class: 'pill end', text: 'Koniec' }));
      const item = el('li', { class: 'step', id: 'krok-' + s.id, 'data-step': s.id, tabindex: '-1' }, [
        el('span', { class: 'step-num', text: String(s.number) }),
        el('div', { class: 'step-body' }, [el('h3', { text: s.title }), el('p', { class: 'badges' }, badges), el('p', { text: s.detail })])
      ]);
      const body = item.lastChild;
      const details = stepDetails(s);
      if (details) body.append(details);
      if (s.branches.length) {
        const ul = el('ul', { class: 'branches' });
        for (const b of s.branches) ul.append(el('li', {}, [b.label + ' → ', el('a', { href: processLink(id) + '/' + b.target, text: 'krok ' + b.targetNumber })]));
        body.append(ul);
      }
      list.append(item);
    }
    main.append(list);
    if (e.model.notes && e.model.notes.length) {
      main.append(el('h2', { class: 'steps-h', text: 'Hranice a poznámky' }), el('ul', { class: 'notes' }, e.model.notes.map(n => el('li', { text: n }))));
    }
    main.append(el('p', { class: 'source', text: 'Zdroj: AI OS/Postupy/' + id + '/model.yaml. Táto stránka sa neupravuje; zmeny robí asistent v modeli.' }));
    drawMap(id, e, viewport, { minus, plus, fit, big, scaleLabel, panel });
  }

  async function drawMap(id, e, viewport, ui) {
    const token = ++renderToken, holder = viewport.firstChild;
    let svgEl, native = 700, scale = 1;
    try {
      const { svg } = await mermaid.render('mapa-' + token, e.compiled.mermaid);
      if (token !== renderToken) return;
      holder.innerHTML = svg;
      svgEl = holder.querySelector('svg');
      native = Math.max(320, svgEl.viewBox.baseVal.width || 700);
      svgEl.removeAttribute('style'); svgEl.removeAttribute('width'); svgEl.removeAttribute('height');
      svgEl.setAttribute('role', 'group');
      svgEl.setAttribute('aria-label', 'Procesná mapa. Uzly vedú na kroky v texte.');
      for (const s of e.compiled.steps) {
        const node = [...holder.querySelectorAll('.node')].find(n => n.id.startsWith('flowchart-step_' + s.id + '-'));
        if (!node) continue;
        const link = document.createElementNS('http://www.w3.org/2000/svg', 'a');
        link.setAttribute('href', processLink(id) + '/' + s.id);
        link.setAttribute('aria-label', 'Krok ' + s.number + ': ' + s.title);
        link.dataset.step = s.id;
        node.before(link); link.append(node);
        link.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); });
      }
    } catch (error) {
      holder.replaceChildren(el('p', { class: 'error', text: 'Mapu sa nepodarilo vykresliť. Celý postup je v krokoch nižšie.' }));
      console.error(error);
      return;
    }
    const current = () => viewport.classList.contains('fit') ? svgEl.getBoundingClientRect().width / native : scale;
    const label = () => { ui.scaleLabel.textContent = Math.round(current() * 100) + ' %'; };
    const apply = () => {
      viewport.classList.remove('fit');
      svgEl.style.maxWidth = '';
      svgEl.style.width = Math.round(native * scale) + 'px';
      label();
    };
    const fitWidth = () => { viewport.classList.add('fit'); svgEl.style.width = ''; svgEl.style.maxWidth = native + 'px'; label(); };
    fitWidth();
    ui.minus.onclick = () => { scale = Math.max(0.2, current() / 1.25); apply(); };
    ui.plus.onclick = () => { scale = Math.min(3, current() * 1.25); apply(); };
    ui.fit.onclick = fitWidth;
    if (ui.panel.requestFullscreen) ui.big.onclick = () => document.fullscreenElement ? document.exitFullscreen() : ui.panel.requestFullscreen();
    else ui.big.hidden = true;
    const stepId = location.hash.split('/')[location.hash.startsWith('#proces/') ? 2 : 1];
    if (stepId) activate(decodeURIComponent(stepId), false);
  }

  function activate(stepId, scroll) {
    const step = document.getElementById('krok-' + stepId);
    document.querySelectorAll('.step').forEach(s => s.classList.toggle('is-active', s === step));
    document.querySelectorAll('.diagram a[data-step]').forEach(a => a.classList.toggle('is-active', a.dataset.step === stepId));
    if (step && scroll) { step.scrollIntoView({ block: 'center', behavior: 'smooth' }); step.focus({ preventScroll: true }); }
  }

  /* Ak register.js chýba alebo sa nenačíta, čítačka to povie namiesto prázdnej stránky. */
  addEventListener('load', () => {
    /* Staršia inštalácia bez zoznamu tímu: manuál ukáže aspoň postupy. */
    if (!teamRegistered) { teamRegistered = true; settle(); }
    if (!registered) $('#obsah').replaceChildren(el('div', { class: 'error', role: 'alert' }, [
      el('strong', { text: 'Zoznam postupov sa nenačítal.' }),
      el('p', { text: 'Skontrolujte, že Manuál.html zostal v priečinku AI OS spolu s priečinkom Postupy.' })
    ]));
  });
})();
