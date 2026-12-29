---
type: "guide"
status: "active"
created: "2026-11-23"
updated: "2026-12-29"
owner: "neurčený"
source: "company-os 0.10.0"
ai-generated: true
tags: ["guide", "🤖"]
---

# Model postupu

> **Súvisí s:** [[AI OS/Tím/asistent/SKILL.md|Hlavný asistent]] · [[AI OS/Systém/Šablóna zamestnanca.md|Šablóna zamestnanca]]

Každý pracovný postup má priečinok `AI OS/Postupy/<id>/`. Jediný zdroj je `model.yaml`. Z neho číta AI pri práci aj `AI OS/Manuál.html` pri zobrazení.

## Zvoľte rozsah podľa práce

Obidva varianty používajú rovnaký formát. Pri tvorbe sa riaďte [[AI OS/Postupy/system-tvorba-postupu/model.yaml|postupom tvorby]].

- **Jednoduchý postup** má jednu hlavnú cestu. Pri zápise zo stretnutia overte dostupnosť poznámok, pripravte návrh a porovnajte rozhodnutia s poznámkami. Ak podklad chýba, vypýtajte si ho. Po potvrdení človekom uložte zápis a overte, že ho možno otvoriť.
- **Pokročilý postup** má samostatné vetvy. Pri objednávke skontrolujte dostupnosť. Pri skladovej položke pripravte návrh termínu, pri chýbajúcej vyžiadajte termín od zodpovednej osoby. Pred odoslaním overte položky aj termín a vyžiadajte si schválenie presného obsahu a príjemcu.

V oboch prípadoch vyplňte `process.input` a `process.output`, kroky zapíšte do `nodes` a do `evidence` uveďte, ako výsledok overiť. Ak kontrola zlyhá, zastavte ďalšiu prácu a vráťte sa ku kroku, kde chyba vznikla.

## Dodané marketingové postupy

Voliteľné `marketing.employee` označuje ID zamestnanca, ktorému patrí dodaný marketingový postup aj pri zachovanom staršom profile. Pri zmene priradenia zosúlaď ID, vlastníka, profil a kópie. Tento údaj nedáva oprávnenia. Vlastný postup vytvorený podľa vzoru má vlastné ID a priradenie podľa jeho profilu. Do firemnej mapy sa dodané postupy zaradia až po doplnení vlastného kontextu alebo hodnotenia.

## Väzby a meranie

Na úrovni celého modelu vedľa `process` a `nodes` možno doplniť `context` podľa [[AI OS/Systém/Kontextová mapa.md|mapy firmy]] a `automation` podľa [[AI OS/Systém/Hodnotenie procesov.md|metodiky]]. ID a odkazy ostávajú stabilné aj po zmene názvu. Pôvodný postup bez týchto polí funguje ďalej. Nedopĺňaj odhady bez označenia. Údaj o úrovni nenahrádza žiadny krok `human: true`.

## Podklady konkrétneho kroku

V schéme 1 sú nasledujúce polia na úrovni kroku voliteľné. Vyplň len potrebné. Prvé tri sú zoznamy neprázdnych textov. Uveď cesty od koreňa, názov prílohy alebo konkrétny údaj od človeka. Pri opakovanom postupe uveď, ako vybrať správny súbor pre daného klienta a úlohu. Chýbajúci vstup nikdy nedopĺňaj z iného projektu.

| Pole | Úloha |
|---|---|
| `inputs` | Vstupy tejto zákazky alebo výsledok skoršieho kroku |
| `references` | Stále pravidlá, platný cenník, šablóna |
| `outputs` | Čo vznikne a kde, prípadne len odpoveď v chate |
| `evidence` | Ako overiť výsledok pred pokračovaním |
| `on_failure` | Jedna textová inštrukcia, čo zastaviť a čo treba opraviť. Prechod medzi krokmi vždy určuje vetva v `branches`. |

Ak polia chýbajú, platí pôvodný opis a vstup a výstup celého postupu. Staršie modely netreba prepisovať. Pred pokračovaním po chybe over opravu aj potrebné schválenie.

## Súbory postupu

| Súbor | Úloha |
|---|---|
| `model.yaml` | zdroj; iba tento súbor sa upravuje |
| `model.js` | presná kópia modelu pre manuál; ručne sa nemení |

`<id>` aj ID krokov sú bez diakritiky a medzier. ID postupu: malé písmená, číslice, pomlčky. ID kroku: malé písmená, číslice, podčiarkovník.

## Tvar modelu

```yaml
schemaVersion: 1
process:
  id: priprava-ponuky
  title: Príprava cenovej ponuky
  category: Obchod     # voliteľné; skupina, v ktorej sa postup zobrazí v manuáli
  say: Priprav ponuku pre …   # voliteľné; krátka veta, ktorou ho používateľ spustí; manuál ju ukáže v Prehľade
  version: "1.0"
  updated: "2026-11-23"
  owner: Meno človeka
  trigger: Používateľ požiada o návrh ponuky.
  input: Dopyt klienta a platný cenník.
  output: Návrh ponuky na kontrolu v rozhovore.
  description: Prepočítať dopyt podľa cenníka a predložiť ho na schválenie.
  start: vstup
owners:            # voliteľné; ak je zoznam uvedený, každý vlastník kroku v ňom musí byť
  - Meno človeka
  - Meno zamestnanca
notes:             # voliteľné; hranice a čo robiť pri chybe
  - Zamestnanec nič neodosiela.
nodes:
  - id: vstup
    type: decision
    title: Máme dopyt aj platný cenník?
    owner: Meno zamestnanca
    detail: Overiť číslo dopytu a platnosť cenníka.
    branches:
      - { label: Áno, target: prvy_krok }
      - { label: Nie, target: chyba }
  - id: chyba
    type: terminal
    title: Čakáme na podklady
    owner: Meno zamestnanca
    detail: Vypýtať chýbajúci dokument.
  - id: prvy_krok
    type: action            # action, decision alebo terminal
    title: Prepočítať rozpočet podľa cenníka
    map_title: Rozpočet   # voliteľné
    owner: Meno zamestnanca
    human: false            # true, ak v kroku rozhoduje alebo koná človek
    detail: Porovnať položky dopytu s platným cenníkom.
    inputs: ["Dopyt vybraný podľa čísla zákazky v karte klienta"]
    references: ["Schválený cenník z odkazu v Prehľad firmy.md"]
    outputs: ["Návrh rozpočtu v rozhovore"]
    on_failure: Pri chýbajúcej cene zastaviť kalkuláciu a vypýtať si potvrdenie.
    evidence:               # voliteľné; podľa čoho sa spozná, že je hotovo
      - Každá položka má zdroj ceny a súčet bol overený
    branches:
      - label: Pokračovať
        target: kontrola
  - id: kontrola
    type: decision
    title: Potvrdzujete návrh?
    owner: Meno človeka
    human: true
    detail: Počkať na kontrolu návrhu a súčtu.
    branches:
      - { label: Áno, target: hotovo }
      - { label: Upraviť, target: vstup }
  - id: hotovo
    type: terminal
    title: Návrh je potvrdený
    owner: Meno zamestnanca
    detail: Ponechať schválený návrh v rozhovore. Nič neodosielať.
```

Pravidlá, ktoré manuál kontroluje:

- `action` má aspoň jednu vetvu, `decision` aspoň dve, `terminal` žiadnu.
- Každá vetva vedie na existujúci krok.
- Ku každému kroku vedie cesta zo začiatku a z každého kroku sa dá dostať ku koncu.
- Postup má aspoň jeden krok typu `terminal`.
- Model nesmie obsahovať dvojicu znakov `*/`.

Dobrý postup má vstup, výsledok, vlastníka, aspoň jeden krok s `human: true` a vetvu pre prípad, že chýba podklad.

## Po každej zmene modelu

1. Ulož `model.yaml` a zvýš `version` aj `updated`.
2. Vytvor `model.js` nanovo: prvý riadok `CompanyOS.model("<id>", function () {/*`, potom presný obsah `model.yaml` bez akejkoľvek zmeny, posledný riadok `*/});`.
3. Over, že text medzi prvým a posledným riadkom `model.js` je zhodný s `model.yaml`.
4. Pri novom postupe pridaj riadok s jeho ID do `AI OS/Postupy/register.js`.
5. Požiadaj používateľa, aby otvoril alebo obnovil `AI OS/Manuál.html` a potvrdil, že postup vidí bez chybovej hlášky. Ak manuál ukáže chybu, oprav model a zopakuj kroky 1 až 3.

Priečinok `AI OS/Postupy/_citacka/` a súbor `AI OS/Manuál.html` nemeň.
