/* Offline mapa. Zobrazuje iba vybranú položku, jej susedov a odvodený dosah. */
(function () {
  'use strict';
  const kinds = {
    process: 'Postup', department: 'Oddelenie', role: 'Rola',
    employee: 'AI zamestnanec', source: 'Dátový zdroj', tool: 'Nástroj'
  };
  const names = {
    department: 'Oddelenia', role: 'Roly', employee: 'AI zamestnanci',
    source: 'Dátové zdroje', tool: 'Nástroje', process: 'Postupy'
  };
  const collator = new Intl.Collator('sk', { numeric: true, sensitivity: 'base' });
  const clean = value => typeof value === 'string' ? value.trim() : '';

  window.CompanyMapView = function (main, graph, el, selectedId) {
    const wrap = el('div', { class: 'company-map' });
    main.append(wrap);
    const tag = (cls, text) => el('span', { class: 'cm-' + cls, text });
    const button = (cls, children, fn) => {
      const b = el('button', { type: 'button', class: 'cm-' + cls }, children);
      b.addEventListener('click', fn);
      return b;
    };
    const nodes = [...graph.nodes].sort((a, b) => collator.compare(a.label, b.label));
    const byId = new Map(nodes.map(n => [n.id, n]));
    const linked = (kind, key) => byId.get(kind + ':' + key);
    const ref = (kind, key) => {
      if (!clean(key)) return '';
      const card = linked(kind, key);
      if (!card || card.missing) return key + ' (chýba karta)';
      const who = clean(card.meta?.person);
      return who ? card.label + ' · ' + who : card.label;
    };
    const roleOf = n => linked('role', n.meta?.context?.responsible_role);
    const ownerOf = n => {
      const role = roleOf(n) || (n.kind !== 'process' && linked('role', n.meta?.owner));
      return clean(role?.meta?.person) || clean(n.meta?.person) || (!role ? clean(n.meta?.owner) : '');
    };
    const missing = nodes.filter(n => n.missing);
    const issues = graph.issues || [];
    const selectNode = n => el('option', { value: n.id, text: n.label + (n.missing ? ' · chýba' : '') });
    const sortedKinds = Object.keys(kinds);
    const count = kind => nodes.filter(n => n.kind === kind).length;
    const header = el('div', {class:'hero'}, [
      el('h1', {text:'Mapa firmy'}),
      el('p', {class:'lead', text:'Vyberte položku a zistite, kto s ňou pracuje a čo treba pri zmene preveriť.'})
    ]);
    wrap.append(header);
    if (!nodes.length) {
      wrap.append(el('section', {class:'card pad'}, [
        el('h2', {text:'Začnite jedným pracovným postupom'}),
        el('p', {text:'Povedzte asistentovi „Zmapujme našu firmu. Začnime posledným dopytom od zákazníka.“'}),
        el('a', {href:'#mapovanie-firmy', text:'Ako vzniká mapa firmy'})
      ]));
      if (issues.length) wrap.append(el('div', {class:'error'}, issues.map(text => el('p', {text}))));
      return;
    }

    const groups = new Map(nodes.map(n => [n.id, { in: [], out: [] }]));
    for (const edge of graph.edges) {
      if (!groups.has(edge.from) || !groups.has(edge.to)) continue;
      groups.get(edge.from).out.push({ node: byId.get(edge.to), label: edge.label });
      groups.get(edge.to).in.push({ node: byId.get(edge.from), label: edge.label });
    }
    function mapped(n) {
      return n.kind === 'process' && !n.missing && Object.keys(n.meta?.context || {}).length > 0;
    }
    const preferred = list => list.filter(mapped).sort((a,b) => groups.get(b.id).in.length - groups.get(a.id).in.length)[0] ||
      list.find(n => !n.missing && (groups.get(n.id).in.length || groups.get(n.id).out.length)) || list[0];
    const owners = [...new Set(nodes.map(ownerOf).filter(Boolean))].sort(collator.compare);
    const kind = el('select', {}, [el('option', {value:'', text:'Všetky typy'}),
      ...sortedKinds.filter(count).map(k => el('option', {value:k, text:names[k] + ' (' + count(k) + ')'}))]);
    const person = el('select');
    const item = el('select');
    const focusPane = el('section', {class:'cm-focus', 'aria-label':'Priame väzby'});
    const impactPane = el('section', {class:'cm-impact'});
    const status = el('span', {class:'cm-status', role:'status'});
    let current = byId.get(selectedId) || preferred(nodes);
    const history = [];
    const backwards = button('back', '← Späť', () => {
      if (!history.length) return;
      const previous = history.pop();
      kind.value = previous.kind;
      refresh(previous.person, previous.id);
      focusSelection();
    });
    const field = (label, input) => el('label', {}, [tag('caption', label), input]);
    const controls = el('div', {class:'cm-controls'}, [
      field('Typ položky', kind), field('Zodpovedná osoba', person),
      field('Položka mapy', item), backwards
    ]);
    wrap.append(controls, status);
    if (!graph.demo && !nodes.some(mapped)) {
      wrap.append(el('p', {class:'cm-tip'}, [
        'Firemné väzby doplníte v rozhovore. Skúste „Zmapujme jeden postup z mojej firmy.“ ',
        el('a', {href:'#mapovanie-firmy', text:'Otvoriť postup'})
      ]));
    }
    wrap.append(focusPane, impactPane);

    function focusSelection() {
      const title = focusPane.querySelector('h2');
      title.focus({preventScroll:true});
      const box = title.getBoundingClientRect();
      if (box.top < 0 || box.bottom > window.innerHeight) title.scrollIntoView({block:'center'});
    }
    function jump(id) {
      if (!byId.has(id) || id === current.id) return;
      history.push({id: current.id, kind:kind.value, person:person.value});
      const target = byId.get(id);
      if (kind.value !== target.kind) kind.value = '';
      refresh(person.value === ownerOf(target) ? person.value : '', id);
      focusSelection();
    }
    function refresh(who, id) {
      const pool = nodes.filter(n => !kind.value || n.kind === kind.value);
      const available = new Set(pool.map(ownerOf));
      person.replaceChildren(el('option', {value:'', text:'Všetci'}),
        ...owners.filter(o => available.has(o)).map(o => el('option', {value:o, text:o})));
      person.disabled = person.options.length < 2;
      if (who && available.has(who)) person.value = who;
      const list = pool.filter(n => !person.value || ownerOf(n) === person.value);
      item.replaceChildren();
      for (const k of sortedKinds) {
        const part = list.filter(n => n.kind === k);
        if (part.length) item.append(el('optgroup', {label:names[k]}, part.map(selectNode)));
      }
      current = list.find(n => n.id === id) || preferred(list);
      item.value = current.id;
      backwards.disabled = !history.length;
      const sides = groups.get(current.id);
      status.textContent = current.label + ' · Počet priamych väzieb ' + (sides.in.length + sides.out.length);
      focusPane.replaceChildren(detail(current), related(sides.in, 'in'), related(sides.out, 'out'));
      impactPane.replaceChildren(...impact(current));
    }
    for (const select of [kind, person, item]) {
      select.addEventListener('change', () => {
        history.length = 0;
        refresh(select === kind ? '' : person.value, item.value);
      });
    }

    function detail(n) {
      const m = n.meta || {}, c = m.context || {};
      const rows = [];
      function add(label, text) {
        if (clean(text)) rows.push(el('div', {}, [el('dt', {text:label}), el('dd', {text})]));
      }
      if (n.kind === 'process') {
        add('Oddelenie', ref('department', c.department) || m.category);
        add('Zodpovedá', ref('role', c.responsible_role) || ownerOf(n) || 'Neurčené');
        add('Vykonáva', ref('role', c.executor_role));
        add('Schvaľuje', ref('role', c.approver_role));
        add('AI zamestnanec', ref('employee', c.ai_employee));
        const score = graph.assess(n.id);
        if (score.score != null) {
          add(score.estimated ? 'Odhad potenciálu' : 'Potenciál automatizácie', score.score + ' / 100');
        }
        if (score.approval) add('Kontrola človekom', 'Povinná');
      } else if (n.kind === 'role') {
        add('Osoba', m.person || 'Neurčená');
        add('Oddelenie', ref('department', m.department));
        add('Zastúpenie', m.backup);
      } else if (n.kind === 'employee') {
        add('Zameranie', m.role);
      } else {
        add('Zodpovedá', ref('role', m.owner) || 'Neurčené');
        add('Umiestnenie', m.location);
        add('Rozhodujúci zdroj pre', m.authority);
        add('Citlivosť', ({internal:'Interné',sensitive:'Citlivé',public:'Verejné'})[m.sensitivity] || m.sensitivity);
        add('Prístup AI', ({none:'Bez prístupu',read:'Čítanie',write:'Zápis',unknown:'Neoverený'})[m.access] || m.access);
        add('Posledné overenie', m.verified);
      }
      const links = [];
      const id = n.id.split(':')[1];
      if (!n.missing && /^[a-z][a-z0-9-]*$/.test(id)) {
        if (n.kind === 'process') {
          if (!graph.demo) links.push(el('a', {href:'#proces/' + id, text:'Otvoriť postup'}));
          links.push(el('a', {href:'#automatizacia/' + id, text:'Hodnotenie →'}));
        } else if (n.kind === 'employee' && !graph.demo) {
          links.push(el('a', {href:'#tim/' + id, text:'Profil v AI tíme →'}));
        }
      }
      return el('div', {class:'cm-center'}, [
        tag('kind', kinds[n.kind]),
        el('h2', {tabindex:'-1', text:n.label}),
        n.missing ? el('p', {text:'Odkaz nemá platný záznam. Overte ID alebo doplňte podklad s asistentom.'})
          : rows.length ? el('dl', {}, rows) : null,
        links.length ? el('div', {class:'cm-links'}, links) : null
      ]);
    }

    function related(edges, side) {
      const incoming = side === 'in';
      const box = el('section', {class:'cm-side cm-' + side});
      const title = incoming ? 'Vstupné väzby' : 'Výstupné väzby';
      box.append(el('h3', {text:title + ' · ' + edges.length}));
      if (!edges.length) {
        box.append(tag('blank','Bez evidovaných väzieb'));
        return box;
      }
      // Jedna osoba môže za rovnaký postup zodpovedať aj ho vykonávať.
      const neighbors = new Map();
      for (const {node, label} of edges) {
        if (!neighbors.has(node.id)) neighbors.set(node.id, {node, labels:[]});
        neighbors.get(node.id).labels.push(label);
      }
      const all = [...neighbors.values()].sort((a,b) => Number(b.node.kind === 'source') - Number(a.node.kind === 'source'));
      const limit = 5;
      const list = el('ul');
      const more = button('more', '', () => {
        expanded = !expanded;
        fill();
      });
      let expanded = false;
      function fill() {
        list.replaceChildren(...all.slice(0, expanded ? all.length : limit).map(({node, labels}) => {
          const label = labels.join(' · ');
          const b = button('node' + (node.missing ? ' cm-missing' : ''), [
            tag('kind', kinds[node.kind] + (node.missing ? ' · chýba' : '')),
            el('strong', {text:node.label}),
            tag('relation', incoming ? label + ' →' : '→ ' + label)
          ], () => jump(node.id));
          return el('li', {}, b);
        }));
        more.textContent = expanded ? 'Zobraziť menej' : 'Ďalšie položky (' + (all.length - limit) + ')';
        more.setAttribute('aria-expanded', String(expanded));
      }
      fill();
      box.append(list);
      if (all.length > limit) box.append(more);
      return box;
    }

    function impact(n) {
      const {direct, indirect} = graph.impact(n.id);
      const links = (ids, title) => el('div', {}, [
        el('h3', {text:title + ' · ' + ids.length}),
        ...(ids.length ? ids.map(id => button('chip', byId.get(id)?.label || id, () => jump(id)))
          : [tag('blank', 'Žiadne zistené')])
      ]);
      return [
        el('h2', {text:'Čo treba pri zmene preveriť?'}),
        el('div', {class:'cm-affected'}, [
          links(direct, 'Priamo dotknuté postupy'),
          links(indirect, 'Nadväzujúce postupy')
        ]),
        el('p', {class:'cm-note', text:'Dosah vychádza z evidovaných väzieb. Pri chýbajúcich záznamoch môže byť neúplný.'})
      ];
    }

    function organization() {
      const roles = nodes.filter(n => n.kind === 'role' && !n.missing);
      const departments = nodes.filter(n => n.kind === 'department' && !n.missing);
      if (!roles.length && !departments.length) return;
      const content = el('div', {class:'cm-departments'});
      const grouped = new Map(departments.map(d => [d.id, []]));
      for (const role of roles) {
        const key = 'department:' + role.meta?.department;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(role);
      }
      for (const [id, members] of grouped) {
        const d = byId.get(id);
        const title = d ? button('dept', d.label, () => jump(id)) : tag('caption','Bez potvrdeného oddelenia');
        content.append(el('section', {}, [title, ...members.map(r => button('role', [
          el('strong', {text:r.label}), tag('note', r.meta?.person || 'Bez priradenej osoby'),
          tag('note', r.meta?.backup ? 'Zastúpenie · ' + r.meta.backup : 'Zastúpenie neurčené')
        ], () => jump(r.id))), !members.length && tag('blank','Žiadne priradené roly')]));
      }
      wrap.append(el('details', {class:'cm-fold'}, [
        el('summary', {text:'Organizačná štruktúra · Oddelenia (' + departments.length + ') a roly (' + roles.length + ')'}),
        content
      ]));
    }
    refresh('', current.id);
    organization();
    if (missing.length || issues.length) {
      wrap.append(el('details', {class:'cm-fold cm-alert'}, [
        el('summary', {text:'Na preverenie · chýbajúce záznamy a upozornenia'}),
        ...missing.map(node => button('chip', kinds[node.kind] + ' · ' + node.label, () => jump(node.id))),
        issues.length > 0 && el('ul', {}, issues.map(text => el('li', {text})))
      ]));
    }
  };
})();
