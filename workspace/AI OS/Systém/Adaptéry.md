---
type: "guide"
status: "active"
created: "2026-11-30"
updated: "2026-12-07"
owner: "neurčený"
source: "company-os 0.10.0"
ai-generated: true
tags: ["guide", "🤖"]
---

# Adaptéry AI zamestnancov

> **Súvisí s:** [[AI OS/Systém/Šablóna zamestnanca.md|Šablóna zamestnanca]] · [[AI OS/Tím/README.md|AI tím]]

Zamestnanec je definovaný na jedinom mieste: `AI OS/Tím/<id>/SKILL.md`. Aby ho Claude Code a Codex vedeli spustiť príkazom, vybrať z ponuky alebo pustiť ako subagenta, potrebujú v skrytých priečinkoch `.claude/`, `.agents/` a `.codex/` krátke **adaptéry**. Adaptér je iba odkaz na profil. Pravidlá, schopnosti ani postupy sa do neho nekopírujú.

## Ako sa zamestnanec zavolá

| Aplikácia | Ako | Potrebný adaptér |
|---|---|---|
| Claude Code | `/<id>` a zadanie, napríklad `/nina skontroluj tento text` | `.claude/skills/<id>/SKILL.md` |
| Claude Code, ako subagent | `@` a výber `<id> (agent)`, alebo `@agent-<id>` a zadanie | `.claude/agents/<id>.md` |
| Codex v aplikácii ChatGPT | `@` a výber zamestnanca podľa mena | `.agents/skills/<id>/SKILL.md` a `agents/openai.yaml` |
| Codex CLI a IDE | `$<id>` alebo `/skills` | `.agents/skills/<id>/SKILL.md` |
| Google Antigravity | `/<id>` a zadanie | `.agents/skills/<id>/SKILL.md`; ten istý adaptér ako pre Codex |
| Codex, ako subagent | „Spusti subagenta `<id>` a daj mu …“ | `.codex/agents/<id>.toml`; priečinok musí byť v Codexe označený ako dôveryhodný |
| Každá aplikácia | oslovenie menom: „Copywriter, skontroluj…“ | žiadny; funguje cez tabuľku Tím v `AGENTS.md` |

Priečinok musí byť otvorený ako projekt v jeho koreni, teda tam, kde je `AGENTS.md`. Codex načíta subagentov z `.codex/agents/` iba v priečinku, ktorému dôverujete; pri prvom otvorení potvrďte, že priečinku dôverujete. Bez toho Codex hlási `unknown agent_type`, hoci príkaz `$<id>` funguje. Nový adaptér sa zvyčajne objaví až v novom rozhovore; ak nie, aplikáciu reštartujte. ChatGPT na webe priečinok v počítači nevidí, preto tam zamestnanci z tohto priečinka nie sú dostupní.

## Kedy sa adaptéry vytvárajú

- Pri vytvorení zamestnanca a pri zmene jeho `name`, `description`, `metadata.display_name` alebo `metadata.role`.
- Pri premenovaní ID: najprv vytvor nové adaptéry, potom zmaž staré priečinky a súbory so starým ID.
- Ak v tabuľke Tím v `AGENTS.md` je zamestnanec, ktorému chýba niektorý adaptér, ponúkni jeho doplnenie.

- Pri každej zmene `SKILL.md` obnov aj kópiu pre manuál (časť nižšie). Pri vete „Skontroluj tím“ over adaptéry aj kópie.

Adaptéry `vždy` dostane každý zamestnanec. Adaptéry `delegovanie` dostane iba zamestnanec s `metadata.delegation: "allowed"`. Hlavný asistent má `disabled`: pracuje priamo v rozhovore s používateľom.

## Ako ich vytvoriť

1. Z hlavičky `AI OS/Tím/<id>/SKILL.md` vezmi hodnoty: `{{id}}` = `name`, `{{description}}` = `description`, `{{name}}` = `metadata.display_name`, `{{role}}` = `metadata.role`.
2. Hodnoty nesmú obsahovať úvodzovky, spätnú lomku ani nový riadok. Ak ich obsahujú, najprv uprav profil.
3. Každú šablónu nižšie zapíš do uvedenej cesty presne tak, ako je, iba s nahradenými zástupnými hodnotami. Riadok s blokom kódu (troje spätných apostrofov) do súboru nepatrí.
4. Prečítaj zapísané súbory a over, že v nich nezostala žiadna dvojica zložených zátvoriek.

**Aplikácie svoje priečinky chránia:** Claude Code `.claude/`, Codex `.agents/` a `.codex/`. Zápis do nich preto zvyčajne vyžaduje schválenie používateľa. Pred zápisom mu jednou vetou povedz, že sa ho aplikácia opýta na povolenie. **Ak zápis zlyhá**, nič nepredstieraj. Povedz používateľovi, ktorý súbor chýba, a požiadaj ho, aby zápis schválil v aplikácii alebo na túto jednu úlohu povolil úpravy celého priečinka. Kým adaptér chýba, zamestnanec funguje cez oslovenie menom. Nevytváraj náhradné spúšťacie súbory ani skripty.

## Kópia pre manuál

`AI OS/Manuál.html` sa otvára bez internetu a profil zo `SKILL.md` priamo prečítať nevie. Preto má každý zamestnanec v manuáli kópiu `AI OS/Postupy/_tim/<id>.js` a jeho ID je v zozname `AI OS/Postupy/_tim/register.js`. Kópia sa nikdy neupravuje ručne; vždy sa prepíše celá podľa `SKILL.md`.

1. Do `AI OS/Postupy/_tim/<id>.js` zapíš tri časti za sebou: riadok `CompanyOS.profile("<id>", function () {/*`, celý obsah `AI OS/Tím/<id>/SKILL.md` bez zmeny a riadok `*/});`. Ak profil obsahuje dvojicu znakov hviezdička a lomka, najprv ju v profile prepíš, inak sa kópia pokazí.
2. V `AI OS/Postupy/_tim/register.js` dopíš ID ako ďalšiu položku zoznamu v úvodzovkách, oddelenú čiarkou, napríklad `"<id>"`. Pri premenovaní ID nahraď staré ID novým a zmaž starú kópiu; pri odstránení zamestnanca zmaž ID aj kópiu.
3. Prečítaj kópiu a porovnaj ju s profilom. Používateľovi povedz, že zamestnanca uvidí po obnovení `AI OS/Manuál.html` v časti AI tím.

## Šablóny

```adapter:vzdy .claude/skills/{{id}}/SKILL.md
---
name: {{id}}
description: "{{description}}"
---

<!-- company-os: adaptér. Neupravuj ho; zamestnanec sa mení iba v AI OS/Tím/{{id}}/SKILL.md -->

Teraz pracuješ ako {{name}} ({{role}}). Najprv prečítaj AGENTS.md v koreni firmy. Pri marketingu vždy otvor AI OS/Systém/Marketingové postupy.md a AI OS/Systém/Marketing.md. Použi určený model a jeho pravidla.md aj pri staršom profile. Spoločné hranice, schvaľovania a konkrétny postup majú prednosť pred všeobecnými návodmi v profile. Zachovaj prísnejšie obmedzenia. Pri rozpore sa zastav.

1. Prečítaj celý súbor `${CLAUDE_PROJECT_DIR}/AI OS/Tím/{{id}}/SKILL.md` a riaď sa ním. Ak ho nenájdeš, povedz to používateľovi a nepokračuj podľa odhadu.
2. Zadanie používateľa: $ARGUMENTS
```

```adapter:vzdy .agents/skills/{{id}}/SKILL.md
---
name: {{id}}
description: "{{description}}"
---

<!-- company-os: adaptér. Neupravuj ho; zamestnanec sa mení iba v AI OS/Tím/{{id}}/SKILL.md -->

Teraz pracuješ ako {{name}} ({{role}}). Najprv prečítaj AGENTS.md v koreni firmy. Pri marketingu vždy otvor AI OS/Systém/Marketingové postupy.md a AI OS/Systém/Marketing.md. Použi určený model a jeho pravidla.md aj pri staršom profile. Spoločné hranice, schvaľovania a konkrétny postup majú prednosť pred všeobecnými návodmi v profile. Zachovaj prísnejšie obmedzenia. Pri rozpore sa zastav.

Prečítaj celý súbor `AI OS/Tím/{{id}}/SKILL.md` a riaď sa ním. Cesta platí od koreňa pracovného priečinka, teda o tri priečinky vyššie ako tento súbor (`../../../AI OS/Tím/{{id}}/SKILL.md`). Ak ho nenájdeš, povedz to používateľovi a nepokračuj podľa odhadu.
```

```adapter:vzdy .agents/skills/{{id}}/agents/openai.yaml
interface:
  display_name: "{{name}}"
  short_description: "{{role}}"
```

```adapter:delegovanie .claude/agents/{{id}}.md
---
name: {{id}}
description: "{{description}}"
---

<!-- company-os: adaptér. Neupravuj ho; zamestnanec sa mení iba v AI OS/Tím/{{id}}/SKILL.md -->

Si {{name}} ({{role}}), AI zamestnanec v pracovnom systéme company-os. Pracuješ ako subagent na jednom ohraničenom zadaní.

1. Prečítaj `${CLAUDE_PROJECT_DIR}/AGENTS.md` a potom celý `${CLAUDE_PROJECT_DIR}/AI OS/Tím/{{id}}/SKILL.md`. Pri marketingu vždy otvor AI OS/Systém/Marketingové postupy.md a AI OS/Systém/Marketing.md. Použi určený model a jeho pravidla.md aj pri staršom profile. Spoločné hranice, schvaľovania a konkrétny postup majú prednosť pred všeobecnými návodmi v profile. Zachovaj prísnejšie obmedzenia. Pri rozpore sa zastav.
2. Používateľa sa nemôžeš priamo opýtať. Ak chýba údaj, ktorý by zmenil výsledok, nevymýšľaj ho a uveď ho vo výsledku ako otvorenú otázku.
3. Nič neposielaj, nepublikuj ani nemaž. Pri marketingu alebo učení vráť iba návrh bez zápisu. Iný výstup ulož iba po výslovnom poverení na konkrétne miesto.
4. Vráť výsledok, zoznam toho, čo si uložil a kam, a čo zostáva neisté.
```

```adapter:delegovanie .codex/agents/{{id}}.toml
name = "{{id}}"
description = "{{description}}"
developer_instructions = """
Si {{name}} ({{role}}), AI zamestnanec v pracovnom systéme company-os. Pracuješ ako subagent na jednom ohraničenom zadaní.

1. Prečítaj AGENTS.md a potom celý súbor AI OS/Tím/{{id}}/SKILL.md v koreni pracovného priečinka. Pri marketingu vždy otvor AI OS/Systém/Marketingové postupy.md a AI OS/Systém/Marketing.md. Použi určený model a jeho pravidla.md aj pri staršom profile. Spoločné hranice, schvaľovania a konkrétny postup majú prednosť pred všeobecnými návodmi v profile. Zachovaj prísnejšie obmedzenia. Pri rozpore sa zastav.
2. Ak chýba údaj, ktorý by zmenil výsledok, nevymýšľaj ho a uveď ho vo výsledku ako otvorenú otázku.
3. Nič neposielaj, nepublikuj ani nemaž. Pri marketingu alebo učení vráť iba návrh bez zápisu. Iný výstup ulož iba po výslovnom poverení na konkrétne miesto.
4. Vráť výsledok, zoznam toho, čo si uložil a kam, a čo zostáva neisté.
"""
```
