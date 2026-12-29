/* Prehľad a nezáväzný prepočet v pamäti. Výpočty aj kontrolné podmienky dodáva graf. */
(function () {
  'use strict';
  const fields = [
    ['monthly_volume', 'Prípadov za mesiac', 'ks'],
    ['exceptions_percent', 'Ručné výnimky', '%'],
    ['minutes_current', 'Čas dnes na prípad', 'min'],
    ['minutes_assisted', 'Čas s AI aj s kontrolou', 'min'],
    ['maintenance_hours_month', 'Údržba za mesiac', 'h'],
    ['hourly_rate', 'Hodnota hodiny práce', '€/h'],
    ['monthly_cost', 'Nástroje za mesiac', '€'],
    ['setup_cost', 'Jednorazové zavedenie', '€']
  ];
  const format = new Intl.NumberFormat('sk-SK', { maximumFractionDigits: 2 });
  const num = (n, unit = '') => Number.isFinite(n) ? format.format(n) + unit : '—';
  const riskNames = new Map([['low', 'Nízke'], ['medium', 'Stredné'], ['high', 'Vysoké'], ['unknown', 'Neznáme']]);
  const riskName = a => riskNames.get(a.risk) || a.risk || 'Neznáme';
  const levels = a => (a.current || '—') + ' → ' + (a.target || '—');
  const payback = a => Number.isFinite(a.net) && a.net <= 0 ? 'Nevráti sa' : num(a.payback, ' mes.');
  const pageSize = 7;

  window.CompanyAutomationView = function (main, graph, el, selectedId) {
    const txt = (tag, text, cls) => el(tag, { text, class: cls });
    const button = (label, action) => {
      const b = txt('button', label);
      b.type = 'button';
      b.addEventListener('click', action);
      return b;
    };
    const notes = items => el('ul', { class: 'av-notes' }, items.map(line => txt('li', line)));
    const block = (label, content, cls = '') => el('details', { class: 'av-fold ' + cls }, [
      txt('summary', label), el('div', { class: 'av-fold-body' }, content)
    ]);
    const score = a => el('span', { class: 'av-score' }, [
      txt('b', num(a.score)), txt('span', ' / 100', 'small muted')
    ]);
    const rows = graph.nodes.filter(n => n.kind === 'process' && !n.missing)
      .map(node => ({ node, saved: graph.assess(node.id) }))
      .sort((a, b) => (b.saved.score ?? -1) - (a.saved.score ?? -1) || a.node.label.localeCompare(b.node.label, 'sk'));
    const root = el('div', { class: 'av' });
    main.append(root);
    root.append(el('section', { class: 'hero' }, [
      txt('h1', 'Automatizácia'),
      txt('p', 'Porovnajte čas, náklady a riziko. Skóre pomáha vybrať skúšku. Žiadny proces sa tu nespúšťa.', 'lead')
    ]));
    if (graph.issues.length) {
      root.append(block('Čo treba preveriť vo firme (' + graph.issues.length + ')', notes(graph.issues), 'av-alert card'));
    }
    if (!rows.length) {
      root.append(el('section', { class: 'card av-start' }, [
        txt('h2', 'Začnite jednou opakovanou úlohou'),
        txt('p', 'V rozhovore skúste „Oliver, zmapujme prvý proces.“ Uveďte, ako často ho robíte, ako dlho trvá a kto kontroluje výsledok.'),
        txt('p', 'Kým nemáte vlastné údaje, môžete si výpočet vyskúšať na ukážke.', 'muted'),
        el('a', { href: '#mapovanie-firmy', text: 'Ako zmapovať firmu →' })
      ]));
      return;
    }

    // Poradie vychádza z uložených hodnôt. Zmeny kalkulačky nemenia poradie ani zdroj.
    const drafts = new Map();
    let selected = rows.find(row => row.node.id === selectedId) || rows[0];
    let page = Math.floor(rows.indexOf(selected) / pageSize);
    const list = el('div', { class: 'av-list' });
    const pager = el('div', { class: 'av-pager' });
    const detail = el('section', { class: 'av-detail', 'aria-labelledby': 'av-focus' });
    const ranked = el('section', { class: 'av-ranked' }, [
      txt('h2', 'Poradie podľa skóre'),
      txt('p', 'Uložené hodnoty · úspora za mesiac', 'small muted'),
      list, pager,
      block('Čo znamenajú úrovne?', [
        txt('p', 'Šípka vedie od súčasného stavu k navrhovanému.'),
        notes(['L0 · ručná práca', 'L1 · AI pomáha s jednotlivou úlohou', 'L2 · AI postupuje podľa pravidiel, človek kontroluje výsledok', 'L3 · prepojené systémy vykonávajú povolené kroky']),
        txt('p', 'Pomlčka označuje chýbajúci údaj. Skóre ešte nepotvrdzuje pripravenosť na automatizáciu.')
      ])
    ]);
    root.append(el('div', { class: 'av-grid' }, [ranked, detail]));

    function renderList() {
      list.replaceChildren();
      for (const row of rows.slice(page * pageSize, (page + 1) * pageSize)) {
        const { node, saved } = row;
        const b = button('', () => {
          selected = row;
          renderList();
          renderDetail();
          const title = detail.querySelector('h2');
          title.focus({ preventScroll: true });
          if (title.getBoundingClientRect().top < 0 || title.getBoundingClientRect().bottom > window.innerHeight || ranked.getBoundingClientRect().bottom <= detail.getBoundingClientRect().top) {
            title.scrollIntoView({ block: 'start' });
          }
        });
        b.className = 'av-item';
        b.setAttribute('aria-pressed', String(row === selected));
        b.append(txt('strong', node.label), score(saved),
          txt('span', levels(saved) + ' · ' + riskName(saved) + ' riziko', 'small muted'),
          txt('span', num(saved.hours, ' h'), 'small av-end'));
        list.append(b);
      }
      pager.replaceChildren();
      if (rows.length > pageSize) {
        const prev = button('Predošlé', () => { page--; renderList(); });
        const next = button('Ďalšie', () => { page++; renderList(); });
        prev.disabled = page === 0;
        next.disabled = (page + 1) * pageSize >= rows.length;
        pager.append(prev, txt('span', (page + 1) + ' / ' + Math.ceil(rows.length / pageSize), 'small'), next);
      }
    }

    function breakdown(a) {
      return [
        txt('strong', 'Pásmo skóre · ' + a.band),
        txt('p', 'Každé kritérium má 0 až 5 bodov. Do súčtu prispieva svojou váhou násobenou podielom získaných bodov. Chýbajúce údaje sa nepovažujú za nulu.', 'small muted'),
        ...a.components.map(c => el('div', { class: 'av-criterion' }, [
          txt('span', c.label), txt('span', 'Váha ' + num(c.weight, ' %'), 'small muted'),
          txt('strong', num(c.points) + ' / 5')
        ]))
      ];
    }

    function estimates(a) {
      return el('table', { class: 'av-scenarios' }, [
        txt('caption', 'Mesačné výsledky a návratnosť'),
        el('thead', {}, el('tr', {}, ['Scenár', 'Čas', 'Prínos', 'Návratnosť'].map(t => el('th', { scope: 'col', text: t })))),
        el('tbody', {}, a.scenarios.map(s => el('tr', {}, [
          el('th', { scope: 'row', text: s.label }),
          ...[num(s.hours, ' h'), num(s.net, ' €'), payback(s)].map((t, i) =>
            el('td', {}, [txt('span', ['Čas', 'Prínos', 'Návratnosť'][i], 'av-mobile'), txt('span', t)]))
        ])))
      ]);
    }

    function renderDetail() {
      const { node, saved } = selected;
      const pid = node.id.slice('process:'.length);
      const data = node.meta.automation || {};
      const trial = drafts.get(node.id) || {};
      drafts.set(node.id, trial);
      const heading = el('h2', { id: 'av-focus', tabindex: '-1', text: node.label });
      const links = el('div', { class: 'av-links' }, [
        el('a', { href: '#mapa/' + pid, text: 'Mapa firmy' }),
        !graph.demo && el('a', { href: '#proces/' + pid, text: 'Otvoriť postup' })
      ]);
      const intro = el('div', { class: 'av-intro' }, [
        el('div', {}, [heading, txt('p', [node.meta.category, node.meta.owner].filter(Boolean).join(' · '), 'small muted')]),
        links
      ]);
      const summary = el('div', { class: 'av-summary', 'aria-live': 'polite' });
      const conditions = el('div', { class: 'av-conditions' });
      const factors = block('Ako vzniklo skóre?', []);
      const inputs = new Map();
      const calculator = el('div', { class: 'av-inputs' });
      const notice = el('p', { class: 'av-validation', role: 'alert' });
      const scenarios = el('div', {});
      const reset = button('Obnoviť hodnoty', () => {
        for (const key of Object.keys(trial)) delete trial[key];
        for (const [key, input] of inputs) input.value = data[key] ?? '';
        update();
      });
      const results = Number.isFinite(data.actual_hours_saved) || Number.isFinite(data.actual_net)
        ? el('section', { class: 'av-actual' }, [
          txt('h3', 'Výsledky pilotu' + (data.measured_on ? ' · ' + data.measured_on : '')),
          txt('p', 'Mesačná úspora ' + num(data.actual_hours_saved, ' h') + ' · čistý prínos ' + num(data.actual_net, ' €'))
        ]) : null;

      function update() {
        let invalid = false;
        for (const input of inputs.values()) {
          input.setAttribute('aria-invalid', String(!input.validity.valid));
          if (!input.validity.valid) invalid = true;
        }
        notice.textContent = invalid ? 'Zadajte nezáporné čísla. Výnimky môžu tvoriť najviac 100 %.' : '';
        const changed = Object.keys(trial).length > 0;
        reset.disabled = !changed && !invalid;
        const a = changed ? graph.assess(node.id, trial) : saved;
        summary.replaceChildren(
          txt('p', changed ? 'Skúšobný prepočet' : (a.estimated ? 'Predbežný odhad' : 'Uložené hodnoty'), 'av-eyebrow'),
          el('div', { class: 'av-headline' }, [score(a), txt('strong', a.recommendation || a.band || 'Chýbajú údaje')]),
          el('div', { class: 'av-metrics' }, [
            ['Úspora za mesiac', num(a.hours, ' h')], ['Čistý prínos mesačne', num(a.net, ' €')], ['Návratnosť', payback(a)]
          ].map(([label, amount]) => el('div', {}, [txt('span', label, 'small muted'), txt('strong', amount)])))
        );
        const warnings = a.warnings.filter(w => !a.approval || w !== 'Zachovať schválenie človekom.');
        conditions.replaceChildren(
          txt('p', levels(a) + ' · ' + riskName(a) + ' riziko', 'small'),
          txt('p', a.approval ? 'Vyžaduje sa schválenie človekom.' : 'Pred zavedením overte oprávnenia a potrebné schválenia.', 'av-gate'),
          ...(warnings.length ? [notes(warnings)] : [])
        );
        factors.querySelector('.av-fold-body').replaceChildren(...breakdown(a));
        scenarios.replaceChildren(estimates(a));
        for (const panel of [summary, factors, scenarios]) panel.hidden = invalid;
      }

      for (const [key, label, unit] of fields) {
        const input = el('input', { type: 'number', name: key, min: 0, step: 'any', placeholder: 'Nezistené', inputmode: 'decimal' });
        if (key === 'exceptions_percent') input.max = '100';
        input.value = Object.hasOwn(trial, key) ? trial[key] ?? '' : data[key] ?? '';
        input.addEventListener('input', () => {
          const value = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : null;
          if (value === (data[key] ?? null)) delete trial[key];
          else trial[key] = value;
          update();
        });
        inputs.set(key, input);
        calculator.append(el('label', {}, [
          txt('span', label),
          el('span', { class: 'av-field' }, [input, txt('span', unit)])
        ]));
      }
      detail.replaceChildren(
        intro, summary, conditions, factors, ...(results ? [results] : []),
        el('section', { class: 'av-calc' }, [
          el('div', { class: 'section-head' }, [txt('h3', 'Kalkulačka návratnosti'), reset]),
          txt('p', 'Zmeny slúžia len na porovnanie v tejto záložke. Pôvodné údaje zostanú zachované.', 'small muted'),
          calculator, notice, scenarios,
          txt('p', 'Výnimky zostávajú ručné. Od úspory času odpočítavame údržbu a od hodnoty uvoľneného času mesačné náklady. Prínos závisí od využitia uvoľnenej kapacity.', 'small muted'),
          txt('p', 'Scenáre menia rozdiel času na prípad o ±25 % pri rovnakých nákladoch, najviac do výšky pôvodného času. Pomlčka znamená, že údaje na výpočet chýbajú.', 'small muted')
        ]),
        txt('p', 'V rozhovore skúste „Oliver, prever, či sa oplatí upraviť postup ' + node.label + ' a čo má zostať na rozhodnutí človeka.“', 'av-prompt'),
        button('Späť na poradie ↑', () => {
          page = Math.floor(rows.indexOf(selected) / pageSize);
          renderList();
          list.querySelector('[aria-pressed="true"]').focus();
        })
      );
      update();
    }
    renderList();
    renderDetail();
  };
})();
