---
type: "guide"
status: "active"
created: "2026-12-29"
updated: "2026-12-29"
owner: "neurčený"
source: "company-os 0.10.0"
ai-generated: true
tags: ["guide", "🤖"]
---

# Kontextová mapa firmy

> **Súvisí s:** [[AI OS/Postupy/mapovanie-firmy/model.yaml|Mapovanie]] · [[AI OS/Systém/Model postupu.md|Model postupu]] · [[AI OS/Systém/Hodnotenie procesov.md|Hodnotenie]]

## Od jedného prípadu k mape

Začni otázkou na posledný reálny prípad. Pomenuj výsledok a človeka, ktorý ho preberá. Ukáž jednoduchú cestu od vstupu k výsledku, zvyšok dopĺňaj podľa potreby. Jednotlivec môže pôsobiť vo viacerých rolách aj bez oddelenia. Mapovanie je dobrovoľné. Staršie firemné postupy sa zobrazia aj bez prepojení. Dodané pomocné postupy zostávajú mimo mapy, kým im vlastník nedoplní väzby alebo hodnotenie.

Najprv nájdi existujúce karty podľa ID a názvu. Potvrdené záznamy ukladaj k firme v jej existujúcej štruktúre. Pri novej firme začni v `Práca/Firma/`. Vytvor len potrebný podpriečinok. Pri vlastných názvoch priečinkov sa riaď dohodnutou mapou. Nevytváraj duplikáty.

| Kde | Vzor a význam |
|---|---|
| Oddelenia | [[AI OS/Systém/Šablóny/Oddelenie.md\|Oddelenie]] s rolou vedúceho |
| Roly | [[AI OS/Systém/Šablóny/Rola.md\|Rola]] s oddelením, osobou a zastupovaním |
| Dátové zdroje | [[AI OS/Systém/Šablóny/Dátový zdroj.md\|Dátový zdroj]] s rozsahom platnosti |
| Nástroje | [[AI OS/Systém/Šablóny/Nástroj.md\|Nástroj]] s vlastníkmi a prístupmi |
| Automatizácie | [[AI OS/Systém/Šablóny/Automatizácia.md\|Plán skúšky]] s odkazom na konkrétny model |

## Záznamy

Použi pravidlá z Ukladania a Metadát. Doplň skutočné dátumy, vlastníka dokumentu, zdroj a názov, odstráň zástupné texty. Horné `owner` je vlastník dokumentu. Vo vnorenom poli `map` uvádzaj iba potvrdené, na zobrazenie schválené údaje.

- `kind` je department, role, source alebo tool. `id` je stabilný identifikátor v rámci druhu, začína písmenom a obsahuje iba a–z, 0–9 a pomlčky. `label` je čitateľný názov. Pri premenovaní názvu ponechaj ID. Pri zmene ID najprv nájdi všetky dotknuté väzby.
- Oddelenie má `owner` s ID vedúcej roly. Rola má `department` s ID oddelenia, `person` a `backup` ako krátke zobrazované mená alebo dohodnuté označenia. Neznáme zastúpenie uveď ako null.
- Zdroj alebo nástroj má `owner` s ID roly, `location` ako všeobecné umiestnenie, `authority` ako údaj, pre ktorý je rozhodujúci, `verified` ako dátum posledného overenia v úvodzovkách, `sensitivity` ako public, internal alebo sensitive a `access` ako none, read, write alebo unknown. Prístup eviduje technickú možnosť. Vždy over aktuálne povolenia. Súkromnú cestu k originálu nechaj len v prístupnej karte.
- Pole `map` nikdy neobsahuje prihlasovacie údaje, súkromné URL, konkrétne ceny zákazníkov ani texty zmlúv. Mapa je viditeľná pre každého s prístupom k priečinku. Zobrazenie citlivosti nepresadzuje prístupové práva.

## Väzby v model.yaml

Tieto polia patria vedľa process a nodes. Použi iba potvrdené väzby. Nasledujúci príklad slúži na ukážku formátu.

```yaml
context:
  department: obchod
  responsible_role: obchodnik
  executor_role: obchodnik
  approver_role: veduci
  ai_employee: nina
  consumes: [dopyt, cennik]
  produces: [ponuka]
  tools: [crm]
  next: [objednavka]
```

Rozlišuj zodpovednú rolu, vykonávateľa a schvaľovateľa. AI odkazuje na ID existujúceho profilu a nepovoľuje delegovanie. Zoznamy vstupov a výstupov používajú ID zdrojov. Odovzdanie je vidieť, keď jeden postup vytvára a ďalší používa ten istý zdroj. Voliteľné next obsahuje ID nadväzujúcich postupov. Nevymýšľaj prepojenia podľa podobnosti názvu.

Pri otázke na dosah zmeny nájdi všetky priame použitia a ďalej sleduj výstupy a vetvy next. Cykly prejdi iba raz. Vypíš čo treba skontrolovať a prečo vrátane vlastníka a cesty k modelu. Evidované väzby odlíš od domnienok. Pri chýbajúcej karte označ rozsah ako neúplný. Nikdy automaticky nemeň minulé dohody.

## Obnova offline manuálu

1. Pred zápisom ukáž používateľovi dotknuté súbory a metadáta, ktoré sa zobrazia. Po potvrdení obnov dotknuté modely podľa Modelu postupu. Karty zostávajú zdrojom pravdy. Výstupy pilotu drž v karte, potvrdené mesačné súhrny v automation modelu.
2. V `AI OS/Postupy/_mapa/register.js` obnov iba metadáta. Načítaj pôvodný register ako text, zachovaj nepozmenené záznamy a ich poradie. Z vnorených polí map vyber len vyššie uvedené kľúče. Záznam nahraď podľa dvojice kind a id, novú dvojicu pridaj raz. Pri duplicite, chýbajúcom zdroji, neznámom formáte alebo konflikte zastav a ukáž problém. Odstránenie karty vyžaduje samostatné potvrdenie.
3. Súbor obsahuje jediný obal `CompanyOS.catalog(...);`. Vlož doň zoznam objektov serializovaný ako JSON s dvojitými úvodzovkami a escapovanými hodnotami. Vložené texty nikdy nepridávaj ako kód. Nekopíruj doň procesy, obsah kariet, mená súborov ani tajomstvá. Manuál číta procesy z model.js a AI tím z existujúcich profilov.

```js
CompanyOS.catalog([{"kind":"role","id":"obchodnik","label":"Obchodník","person":"Peter","backup":null}]);
```

4. Skontroluj zhodu so zdrojovými kartami a väzbami. Obnov stránku manuálu, vypni ukážku a over oddelenie, rolu, vstup, výsledok a dosah aspoň jednej zmeny. Nedostupnú kontrolu priznaj. Načítavaj iba dôveryhodné miestne súbory.

Pri žiadosti o informácie sa iba číta. Ukážková firma je oddelená a žiadne z jej údajov sa nepreberajú do firemných kariet.
